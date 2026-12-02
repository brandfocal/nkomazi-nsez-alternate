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
 * Sends an administrator onboarding email via self-hosted/corporate SMTP.
 * Gracefully skips sending if SMTP credentials are not yet configured in .env.
 */
export async function sendAdminInviteEmail(payload: InviteEmailPayload): Promise<MailResult> {
  const host = process.env.SMTP_HOST?.trim();
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user || 'noreply@nkomazisez.gov.za';
  const portalUrl = process.env.ADMIN_PORTAL_URL?.trim() || 'http://localhost:5174/admin/login';

  if (!host || !user || !pass) {
    console.info(`[Mailer] SMTP not configured. Skipping email invite to ${payload.toEmail}.`);
    return {
      sent: false,
      reason: 'SMTP credentials are not configured in server/.env.'
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass }
    });

    const roleLabel = payload.role === 'SUPER_ADMIN' ? 'Super Administrator' : 'Standard Administrator';

    await transporter.sendMail({
      from: `"Mpumalanga Nkomazi SEZ Portal" <${from}>`,
      to: payload.toEmail,
      subject: 'Your Mpumalanga Nkomazi SEZ Admin Portal Account',
      text: [
        `Hello ${payload.name},`,
        '',
        `${payload.invitedBy} has provisioned an administrator account for you on the Mpumalanga Nkomazi SEZ Portal.`,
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
            <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #F2AE37; font-weight: 700;">Mpumalanga Nkomazi SEZ</p>
            <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Administrator Portal Invitation</h1>
          </div>
          <div style="padding: 28px; color: #1f2937; font-size: 14px; line-height: 1.6;">
            <p style="margin-top: 0;">Hello <strong>${payload.name}</strong>,</p>
            <p><strong>${payload.invitedBy}</strong> has provisioned an administrator account for you on the Mpumalanga Nkomazi SEZ Governance Portal.</p>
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

    return { sent: true };
  } catch (error: any) {
    console.error('[Mailer] Failed to send admin invite email:', error);
    return {
      sent: false,
      reason: error?.message || 'SMTP delivery failed.'
    };
  }
}

export interface ResetEmailPayload {
  toEmail: string;
  name: string;
  resetUrl: string;
}

/**
 * Sends a 30-minute password recovery link to an admin user via SMTP.
 */
export async function sendPasswordResetEmail(payload: ResetEmailPayload): Promise<MailResult> {
  const host = process.env.SMTP_HOST?.trim();
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const secure = process.env.SMTP_SECURE === 'true';
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user || 'noreply@nkomazisez.gov.za';

  if (!host || !user || !pass) {
    console.info(`[Mailer] SMTP not configured. Skipping password reset email to ${payload.toEmail}.`);
    return {
      sent: false,
      reason: 'SMTP credentials are not configured in server/.env.'
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass }
    });

    await transporter.sendMail({
      from: `"Mpumalanga Nkomazi SEZ Portal" <${from}>`,
      to: payload.toEmail,
      subject: 'Password Reset Request — Mpumalanga Nkomazi SEZ Admin Portal',
      text: [
        `Hello ${payload.name},`,
        '',
        'A password reset was requested for your Mpumalanga Nkomazi SEZ Admin Portal account.',
        `Reset your password using this single-use link (valid for 30 minutes):`,
        payload.resetUrl,
        '',
        'If you did not request this reset, you can safely ignore this email.'
      ].join('\n'),
      html: `
        <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 580px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
          <div style="background: #023A23; padding: 24px 28px; color: #ffffff;">
            <p style="margin: 0; font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #F2AE37; font-weight: 700;">Mpumalanga Nkomazi SEZ</p>
            <h1 style="margin: 6px 0 0; font-size: 20px; font-weight: 700;">Admin Password Recovery</h1>
          </div>
          <div style="padding: 28px; color: #1f2937; font-size: 14px; line-height: 1.6;">
            <p style="margin-top: 0;">Hello <strong>${payload.name}</strong>,</p>
            <p>We received a request to reset the password for your Mpumalanga Nkomazi SEZ Admin Portal account. Click the button below to choose a new password (this link expires in 30 minutes):</p>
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

    return { sent: true };
  } catch (error: any) {
    console.error('[Mailer] Failed to send password reset email:', error);
    return {
      sent: false,
      reason: error?.message || 'SMTP delivery failed.'
    };
  }
}
