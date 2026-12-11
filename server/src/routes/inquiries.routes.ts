import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { sendInquiryNotificationEmail, sendInquiryConfirmationEmail } from '../services/mailer.js';

const router = Router();

// GET /api/inquiries (Admin)
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(inquiries);
  } catch (error) {
    console.error('Fetch inquiries error:', error);
    res.status(500).json({ error: 'Failed to retrieve inquiries.' });
  }
});

// POST /api/inquiries (Public Contact & Enterprise Hub forms)
router.post('/', async (req, res): Promise<void> => {
  try {
    const { type, name, email, phone, company, organization, subject, message } = req.body;

    if (!name || !email || !message) {
      res.status(400).json({ error: 'Name, email, and message are required.' });
      return;
    }

    const inquiryType = type || 'GENERAL_CONTACT';
    const resolvedCompany = company || organization || '';
    const resolvedMessage = subject ? `Subject: ${subject}\n\n${message}` : message;

    const inquiry = await prisma.inquiry.create({
      data: {
        type: inquiryType,
        name,
        email,
        phone: phone || '',
        company: resolvedCompany,
        message: resolvedMessage,
        status: 'NEW'
      }
    });

    // Dispatch email notifications for real form submissions (skip internal download-tracking pings)
    let emailSent = false;
    if (String(email).toLowerCase() !== 'downloads@nkomazisez.co.za') {
      try {
        const settings = await prisma.siteSettings.findFirst();
        const overrideRecipient = process.env.INQUIRY_NOTIFICATION_EMAIL?.trim();

        let recipientEmail = overrideRecipient || settings?.primaryEmail || 'info@nkomazisez.co.za';
        if (!overrideRecipient) {
          if (inquiryType === 'INVESTOR_LEAD') {
            recipientEmail = 'invest@nkomazisez.co.za';
          } else if (inquiryType === 'TENDER_QUERY') {
            recipientEmail = 'tenders@nkomazisez.co.za';
          }
        }

        const [notifyRes] = await Promise.all([
          sendInquiryNotificationEmail({
            inquiryId: inquiry.id,
            type: inquiryType,
            name,
            email,
            phone: phone || '',
            company: resolvedCompany,
            subject,
            message,
            recipientEmail,
          }),
          sendInquiryConfirmationEmail({
            inquiryId: inquiry.id,
            type: inquiryType,
            name,
            email,
            phone: phone || '',
            company: resolvedCompany,
            subject,
            message,
            customSubject: settings?.emailConfirmationSubject,
            customBody: settings?.emailConfirmationBody,
          }),
        ]);
        emailSent = notifyRes.sent;
      } catch (mailErr) {
        console.error('Inquiry email dispatch error:', mailErr);
      }
    }

    res.status(201).json({
      message: 'Your inquiry has been received by Mpumalanga Nkomazi Special Economic Zone administration.',
      inquiryId: inquiry.id,
      emailSent,
    });
  } catch (error) {
    console.error('Submit inquiry error:', error);
    res.status(500).json({ error: 'Failed to submit inquiry.' });
  }
});

// PATCH /api/inquiries/:id/status (Admin)
router.patch('/:id/status', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status } = req.body;

    const updated = await prisma.inquiry.update({
      where: { id },
      data: { status }
    });

    res.json(updated);
  } catch (error) {
    console.error('Update inquiry status error:', error);
    res.status(500).json({ error: 'Failed to update inquiry status.' });
  }
});

export default router;
