import { Router, Response } from 'express';
import { prisma } from '../db.js';
import { authenticateToken, requireSuperAdmin, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/settings (Public / Admin)
router.get('/', async (req, res): Promise<void> => {
  try {
    let settings = await prisma.siteSettings.findFirst();
    if (!settings) {
      settings = await prisma.siteSettings.create({
        data: {
          primaryPhone: '+27 (0) 13 752 4000',
          primaryEmail: 'info@nkomazisez.co.za',
          physicalAddress: 'Nkomazi SEZ Precinct, Komatipoort / Lebombo Border Corridor, Mpumalanga, 1340',
          officeHours: 'Monday – Friday: 08:00 – 16:30 CAT',
          linkedinUrl: 'https://linkedin.com/company/nkomazi-sez',
          twitterUrl: 'https://x.com/NkomaziSEZ',
          alertBannerText: 'Official Notice: RFP NSEZ/ENG/2026/020 is open for submission.',
          alertBannerActive: true
        }
      });
    }
    res.json(settings);
  } catch (error) {
    console.error('Fetch settings error:', error);
    res.status(500).json({ error: 'Failed to retrieve site settings.' });
  }
});

// PUT /api/settings (Super Admin only)
router.put('/', authenticateToken, requireSuperAdmin, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const user = req.user!;
    const b = req.body || {};
    const data: Record<string, any> = {
      ...(b.primaryPhone !== undefined || b.contactPhone !== undefined
        ? { primaryPhone: b.primaryPhone ?? b.contactPhone }
        : {}),
      ...(b.primaryEmail !== undefined || b.generalEmail !== undefined
        ? { primaryEmail: b.primaryEmail ?? b.generalEmail }
        : {}),
      ...(b.physicalAddress !== undefined && { physicalAddress: b.physicalAddress }),
      ...(b.officeHours !== undefined && { officeHours: b.officeHours }),
      ...(b.linkedinUrl !== undefined || b.socialLinkedIn !== undefined
        ? { linkedinUrl: b.linkedinUrl ?? b.socialLinkedIn }
        : {}),
      ...(b.twitterUrl !== undefined || b.socialTwitter !== undefined
        ? { twitterUrl: b.twitterUrl ?? b.socialTwitter }
        : {}),
      ...(b.alertBannerText !== undefined || b.bannerText !== undefined
        ? { alertBannerText: b.alertBannerText ?? b.bannerText }
        : {}),
      ...(b.alertBannerActive !== undefined || b.bannerEnabled !== undefined
        ? { alertBannerActive: Boolean(b.alertBannerActive ?? b.bannerEnabled) }
        : {}),
      ...(b.contactConfirmationTitle !== undefined && { contactConfirmationTitle: b.contactConfirmationTitle }),
      ...(b.contactConfirmationMessage !== undefined && { contactConfirmationMessage: b.contactConfirmationMessage }),
      ...(b.msmeConfirmationTitle !== undefined && { msmeConfirmationTitle: b.msmeConfirmationTitle }),
      ...(b.msmeConfirmationMessage !== undefined && { msmeConfirmationMessage: b.msmeConfirmationMessage }),
      ...(b.careersConfirmationMessage !== undefined && { careersConfirmationMessage: b.careersConfirmationMessage }),
      ...(b.tendersConfirmationMessage !== undefined && { tendersConfirmationMessage: b.tendersConfirmationMessage }),
      ...(b.newsConfirmationMessage !== undefined && { newsConfirmationMessage: b.newsConfirmationMessage }),
      ...(b.emailConfirmationSubject !== undefined && { emailConfirmationSubject: b.emailConfirmationSubject }),
      ...(b.emailConfirmationBody !== undefined && { emailConfirmationBody: b.emailConfirmationBody }),
    };

    const settings = await prisma.siteSettings.findFirst();

    let updated;
    if (settings) {
      updated = await prisma.siteSettings.update({
        where: { id: settings.id },
        data
      });
    } else {
      updated = await prisma.siteSettings.create({
        data: {
          primaryPhone: data.primaryPhone || '+27 (0) 13 752 4000',
          primaryEmail: data.primaryEmail || 'info@nkomazisez.co.za',
          physicalAddress: data.physicalAddress || 'Komatipoort, Mpumalanga, 1340',
          officeHours: data.officeHours || 'Monday – Friday: 08:00 – 16:30 CAT',
          ...data,
        }
      });
    }

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_SITE_SETTINGS',
        target: 'Public Contact & Site Directory',
        userEmail: user.email,
        userName: user.name,
        role: user.role,
        timestamp: new Date().toISOString(),
        ipAddress: req.ip || '127.0.0.1'
      }
    });

    res.json(updated);
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: 'Failed to update site settings.' });
  }
});

export default router;
