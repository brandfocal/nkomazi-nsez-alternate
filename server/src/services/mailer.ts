import nodemailer from 'nodemailer';

export interface InviteEmailPayload {
  toEmail: string;
  name: string;
  department: string;
  role: string;
  tempPassword: string;
  invitedBy: string;
}

export interface MailResult {
  sent: boolean;
  reason?: string;
}

/**
 * Shared email delivery helper:
 * 1. Uses Resend HTTPS API (port 443) when RESEND_API_KEY is configured (ideal for Railway/PaaS where SMTP ports are blocked).
 * 2. Falls back to self-hosted/corporate SMTP via nodemailer when SMTP_* variables are configured.
 */
async function deliverEmail(params: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<MailResult> {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (resendApiKey) {
    const resendFrom =
      process.env.RESEND_FROM?.trim() ||
      process.env.SMTP_FROM?.trim() ||
      'Mpumalanga Nkomazi Special Economic Zone <onboarding@resend.dev>';

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: resendFrom,
          to: [params.to],
          subject: params.subject,
          text: params.text,
          html: params.html,
        }),
      });

      if (!res.ok) {
        const errBody: any = await res.json().catch(() => ({}));
        return {
          sent: false,
          reason: errBody?.message || `Resend API error (${res.status})`,
        };
      }

      return { sent: true };
    } catch (error: any) {
      console.error('[Mailer] Resend delivery failed:', error);
      return {
        sent: false,
        reason: error?.message || 'Resend API request failed.',
      };
    }
  }

  const host = process.env.SMTP_HOST?.trim();
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user || 'noreply@nkomazisez.gov.za';

  if (!host || !user || !pass) {
    console.info(`[Mailer] Email not configured. Skipping delivery to ${params.to}.`);
    return {
      sent: false,
      reason: 'Email delivery is not configured (set RESEND_API_KEY or SMTP_* variables).',
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    await transporter.sendMail({
      from: `"Mpumalanga Nkomazi Special Economic Zone Portal" <${from}>`,
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });

    return { sent: true };
  } catch (error: any) {
    console.error('[Mailer] Failed to send email via SMTP:', error);
    return {
      sent: false,
      reason: error?.message || 'SMTP delivery failed.',
    };
  }
}

/**
 * Sends an administrator onboarding email via Resend HTTPS API or corporate SMTP.
 */
export async function sendAdminInviteEmail(payload: InviteEmailPayload): Promise<MailResult> {
  const portalUrl = process.env.ADMIN_PORTAL_URL?.trim() || 'http://localhost:5174/admin/login';
  const roleLabel = payload.role === 'SUPER_ADMIN' ? 'Super Administrator' : 'Standard Administrator';

  return deliverEmail({
    to: payload.toEmail,
    subject: 'Your Mpumalanga Nkomazi Special Economic Zone Admin Portal Account',
    text: [
      `Hello ${payload.name},`,
      '',
      `${payload.invitedBy} has provisioned an administrator account for you on the Mpumalanga Nkomazi Special Economic Zone Portal.`,
      '',
      `Role: ${roleLabel}`,
      `Department: ${payload.department}`,
      `Portal URL: ${portalUrl}`,
      `Email: ${payload.toEmail}`,
      `Temporary Password: ${payload.tempPassword}`,
      '',
      'Please sign in and keep these credentials confidential in accordance with POPIA compliance standards.'
    ].join('\n'),
    html: `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="background: #023A23; padding: 24px 28px; color: #ffffff;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #F2AE37; font-weight: 700;">Mpumalanga Nkomazi Special Economic Zone</p>
          <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Administrator Portal Invitation</h1>
        </div>
        <div style="padding: 28px; color: #1f2937; font-size: 14px; line-height: 1.6;">
          <p style="margin-top: 0;">Hello <strong>${payload.name}</strong>,</p>
          <p><strong>${payload.invitedBy}</strong> has provisioned an administrator account for you on the Mpumalanga Nkomazi Special Economic Zone Governance Portal.</p>
          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 20px 0;">
            <p style="margin: 4px 0;"><strong>Role:</strong> ${roleLabel}</p>
            <p style="margin: 4px 0;"><strong>Department:</strong> ${payload.department}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> ${payload.toEmail}</p>
            <p style="margin: 4px 0;"><strong>Temporary Password:</strong> <code style="background: #eef2ff; padding: 2px 6px; border-radius: 4px;">${payload.tempPassword}</code></p>
          </div>
          <p style="margin: 24px 0;">
            <a href="${portalUrl}" style="display: inline-block; background: #023A23; color: #ffffff; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-weight: 600;">
              Sign In to Admin Portal
            </a>
          </p>
          <p style="font-size: 12px; color: #6b7280; margin-bottom: 0;">
            Please keep these credentials confidential in accordance with POPIA security guidelines.
          </p>
        </div>
      </div>
    `
  });
}

export interface ResetEmailPayload {
  toEmail: string;
  name: string;
  resetUrl: string;
}

/**
 * Sends a 30-minute password recovery link to an admin user via Resend HTTPS API or SMTP.
 */
export async function sendPasswordResetEmail(payload: ResetEmailPayload): Promise<MailResult> {
  return deliverEmail({
    to: payload.toEmail,
    subject: 'Password Reset Request — Mpumalanga Nkomazi Special Economic Zone Admin Portal',
    text: [
      `Hello ${payload.name},`,
      '',
      'A password reset was requested for your Mpumalanga Nkomazi Special Economic Zone Admin Portal account.',
      'Reset your password using this single-use link (valid for 30 minutes):',
      payload.resetUrl,
      '',
      'If you did not request this reset, you can safely ignore this email.'
    ].join('\n'),
    html: `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="background: #023A23; padding: 24px 28px; color: #ffffff;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #F2AE37; font-weight: 700;">Mpumalanga Nkomazi Special Economic Zone</p>
          <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Admin Password Recovery</h1>
        </div>
        <div style="padding: 28px; color: #1f2937; font-size: 14px; line-height: 1.6;">
          <p style="margin-top: 0;">Hello <strong>${payload.name}</strong>,</p>
          <p>We received a request to reset the password for your Mpumalanga Nkomazi Special Economic Zone Admin Portal account. Click the button below to choose a new password (this link expires in 30 minutes):</p>
          <p style="margin: 24px 0;">
            <a href="${payload.resetUrl}" style="display: inline-block; background: #F2AE37; color: #023A23; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-weight: 700;">
              Reset My Password
            </a>
          </p>
          <p style="font-size: 12px; color: #6b7280; word-break: break-all;">
            Or copy this link: ${payload.resetUrl}
          </p>
          <p style="font-size: 12px; color: #6b7280; margin-bottom: 0;">
            If you did not request this reset, please ignore this email.
          </p>
        </div>
      </div>
    `
  });
}

export interface InquiryEmailPayload {
  inquiryId: string;
  type: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  subject?: string;
  message: string;
  recipientEmail: string;
}

/**
 * Notifies the Nkomazi SEZ team when a visitor submits any public website form.
 */
export async function sendInquiryNotificationEmail(payload: InquiryEmailPayload): Promise<MailResult> {
  const formLabel = payload.type.replace(/_/g, ' ');
  const subjectLine = payload.subject
    ? `[${formLabel}] ${payload.subject}`
    : `New Website Submission (${formLabel}) — ${payload.name}`;

  return deliverEmail({
    to: payload.recipientEmail,
    subject: subjectLine,
    text: [
      `New submission received via the Mpumalanga Nkomazi Special Economic Zone website.`,
      '',
      `Reference ID: ${payload.inquiryId}`,
      `Form Type: ${formLabel}`,
      `Name: ${payload.name}`,
      `Email: ${payload.email}`,
      ...(payload.phone ? [`Phone: ${payload.phone}`] : []),
      ...(payload.company ? [`Organisation: ${payload.company}`] : []),
      ...(payload.subject ? [`Subject: ${payload.subject}`] : []),
      '',
      'Message / Details:',
      payload.message,
    ].join('\n'),
    html: `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="background: #023A23; padding: 22px 28px; color: #ffffff;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #F2AE37; font-weight: 700;">Mpumalanga Nkomazi Special Economic Zone</p>
          <h1 style="margin: 6px 0 0; font-size: 19px; font-weight: 700;">New Website Form Submission</h1>
        </div>
        <div style="padding: 26px 28px; color: #1f2937; font-size: 14px; line-height: 1.6;">
          <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px 16px; margin-bottom: 18px;">
            <p style="margin: 4px 0;"><strong>Form Type:</strong> ${formLabel}</p>
            <p style="margin: 4px 0;"><strong>Reference:</strong> <code>${payload.inquiryId}</code></p>
            <p style="margin: 4px 0;"><strong>Name:</strong> ${payload.name}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> ${payload.email}</p>
            ${payload.phone ? `<p style="margin: 4px 0;"><strong>Phone:</strong> ${payload.phone}</p>` : ''}
            ${payload.company ? `<p style="margin: 4px 0;"><strong>Organisation:</strong> ${payload.company}</p>` : ''}
            ${payload.subject ? `<p style="margin: 4px 0;"><strong>Subject:</strong> ${payload.subject}</p>` : ''}
          </div>
          <p style="margin: 0 0 6px; font-weight: 700; color: #023A23;">Message / Details:</p>
          <p style="margin: 0; white-space: pre-line; background: #ffffff; border-left: 3px solid #28B674; padding: 10px 14px;">${payload.message}</p>
        </div>
      </div>
    `
  });
}

/**
 * Sends a confirmation receipt to the visitor who submitted a public website form.
 */
export async function sendInquiryConfirmationEmail(
  payload: Omit<InquiryEmailPayload, 'recipientEmail'> & {
    customSubject?: string | null;
    customBody?: string | null;
  }
): Promise<MailResult> {
  const formLabel = payload.type.replace(/_/g, ' ');
  const subject =
    payload.customSubject?.trim() ||
    'We Received Your Submission — Mpumalanga Nkomazi Special Economic Zone';
  const bodyNote =
    payload.customBody?.trim() ||
    'A representative from our team will review your details and follow up with you shortly.';

  return deliverEmail({
    to: payload.email,
    subject,
    text: [
      `Hello ${payload.name},`,
      '',
      `Thank you for contacting the Mpumalanga Nkomazi Special Economic Zone (${formLabel}).`,
      `Your reference number is: ${payload.inquiryId}`,
      '',
      bodyNote,
    ].join('\n'),
    html: `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
        <div style="background: #023A23; padding: 22px 28px; color: #ffffff;">
          <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #F2AE37; font-weight: 700;">Mpumalanga Nkomazi Special Economic Zone</p>
          <h1 style="margin: 6px 0 0; font-size: 19px; font-weight: 700;">Submission Received</h1>
        </div>
        <div style="padding: 26px 28px; color: #1f2937; font-size: 14px; line-height: 1.6;">
          <p style="margin-top: 0;">Hello <strong>${payload.name}</strong>,</p>
          <p>Thank you for reaching out to the Mpumalanga Nkomazi Special Economic Zone. We have logged your <strong>${formLabel}</strong> submission.</p>
          <p style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px 14px;">
            <strong>Reference ID:</strong> <code>${payload.inquiryId}</code>
          </p>
          <p style="font-size: 13px; color: #4b5563; margin-bottom: 0;">
            ${bodyNote}
          </p>
        </div>
      </div>
    `
  });
}
