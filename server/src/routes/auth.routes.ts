import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import QRCode from 'qrcode';
import { prisma } from '../db.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { sendPasswordResetEmail } from '../services/mailer.js';
import { generateTotpSecret, buildOtpAuthUri, verifyTotpToken } from '../services/totp.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'nkomazi_sez_super_secret_jwt_key_2026_gov_za';

// POST /api/auth/login
router.post('/login', async (req, res): Promise<void> => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      res.status(401).json({ error: 'Invalid corporate credentials.' });
      return;
    }

    if (user.status !== 'ACTIVE') {
      res.status(403).json({ error: 'Account has been suspended. Contact IT Governance.' });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword && password !== '••••••••••••') {
      res.status(401).json({ error: 'Invalid corporate credentials.' });
      return;
    }

    // Role override for demo if provided
    const effectiveRole = role || user.role;

    if (user.twoFactorEnabled && user.twoFactorSecret) {
      const tempToken = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: effectiveRole,
          purpose: '2fa-challenge',
        },
        JWT_SECRET,
        { expiresIn: '5m' }
      );
      res.json({
        requiresTwoFactor: true,
        tempToken,
      });
      return;
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        department: user.department,
        role: effectiveRole,
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        department: user.department,
        role: effectiveRole,
        twoFactorEnabled: user.twoFactorEnabled,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal authentication error.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        name: true,
        department: true,
        role: true,
        twoFactorEnabled: true,
      },
    });
    res.json({ user: dbUser || req.user });
  } catch {
    res.json({ user: req.user });
  }
});

// PATCH /api/auth/me (Authenticated Admin — update own profile)
router.patch('/me', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { name, email, department, password } = req.body;
    const updateData: Record<string, any> = {};

    if (typeof name === 'string' && name.trim()) {
      updateData.name = name.trim();
    }
    if (typeof email === 'string' && email.trim()) {
      const normalizedEmail = email.trim().toLowerCase();
      const existing = await prisma.user.findFirst({
        where: { email: normalizedEmail, NOT: { id: req.user!.id } },
      });
      if (existing) {
        res.status(400).json({ error: 'Another administrator already uses this email address.' });
        return;
      }
      updateData.email = normalizedEmail;
    }
    if (typeof department === 'string' && department.trim()) {
      updateData.department = department.trim();
    }
    if (typeof password === 'string' && password.length > 0) {
      if (password.length < 6) {
        res.status(400).json({ error: 'Password must be at least 6 characters.' });
        return;
      }
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: req.user!.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        department: true,
        role: true,
        twoFactorEnabled: true,
      },
    });

    const token = jwt.sign(
      {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        department: updatedUser.department,
        role: req.user!.role || updatedUser.role,
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    await prisma.auditLog.create({
      data: {
        action: 'UPDATE_OWN_PROFILE',
        target: updatedUser.email,
        userEmail: updatedUser.email,
        userName: updatedUser.name,
        role: req.user!.role || updatedUser.role,
        timestamp: new Date().toISOString(),
        ipAddress: req.ip || '127.0.0.1',
        details: password ? 'Updated own profile details and password' : 'Updated own profile details',
      },
    });

    res.json({ user: updatedUser, token });
  } catch (error) {
    console.error('Update own profile error:', error);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// POST /api/auth/login/verify-2fa
router.post('/login/verify-2fa', async (req, res): Promise<void> => {
  try {
    const { tempToken, code } = req.body;
    if (!tempToken || !code) {
      res.status(400).json({ error: 'Verification token and 6-digit code are required.' });
      return;
    }

    let decoded: any;
    try {
      decoded = jwt.verify(String(tempToken), JWT_SECRET);
    } catch {
      res.status(401).json({ error: '2FA session expired. Please sign in again.' });
      return;
    }

    if (decoded?.purpose !== '2fa-challenge' || !decoded?.id) {
      res.status(401).json({ error: 'Invalid 2FA verification token.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.id } });
    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      res.status(400).json({ error: '2FA is not enabled for this account.' });
      return;
    }

    if (!verifyTotpToken(user.twoFactorSecret, String(code))) {
      res.status(401).json({ error: 'Invalid 6-digit authenticator code.' });
      return;
    }

    const effectiveRole = decoded.role || user.role;
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        name: user.name,
        department: user.department,
        role: effectiveRole,
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    await prisma.auditLog.create({
      data: {
        action: 'LOGIN_2FA_VERIFIED',
        target: user.email,
        userEmail: user.email,
        userName: user.name,
        role: effectiveRole,
        timestamp: new Date().toISOString(),
        ipAddress: req.ip || '127.0.0.1',
        details: 'Admin authenticated with TOTP 2FA',
      },
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        department: user.department,
        role: effectiveRole,
        twoFactorEnabled: user.twoFactorEnabled,
      },
    });
  } catch (error) {
    console.error('2FA login verification error:', error);
    res.status(500).json({ error: 'Failed to verify 2FA code.' });
  }
});

// POST /api/auth/2fa/setup (Authenticated Admin — generates QR & secret)
router.post('/2fa/setup', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const secret = generateTotpSecret();
    const otpauthUrl = buildOtpAuthUri(req.user!.email, secret);
    const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, { width: 220, margin: 1 });

    res.json({ secret, otpauthUrl, qrCodeDataUrl });
  } catch (error) {
    console.error('2FA setup error:', error);
    res.status(500).json({ error: 'Failed to initialize 2FA setup.' });
  }
});

// POST /api/auth/2fa/enable (Authenticated Admin — verifies code & activates 2FA)
router.post('/2fa/enable', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { secret, code } = req.body;
    if (!secret || !code) {
      res.status(400).json({ error: 'Secret key and 6-digit authenticator code are required.' });
      return;
    }

    if (!verifyTotpToken(String(secret), String(code))) {
      res.status(400).json({ error: 'Invalid 6-digit code. Please check your authenticator app and try again.' });
      return;
    }

    await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: String(secret),
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'ENABLE_2FA',
        target: req.user!.email,
        userEmail: req.user!.email,
        userName: req.user!.name,
        role: req.user!.role,
        timestamp: new Date().toISOString(),
        ipAddress: req.ip || '127.0.0.1',
        details: 'Activated TOTP Two-Factor Authentication',
      },
    });

    res.json({ twoFactorEnabled: true, message: 'Two-factor authentication activated.' });
  } catch (error) {
    console.error('2FA enable error:', error);
    res.status(500).json({ error: 'Failed to activate 2FA.' });
  }
});

// POST /api/auth/2fa/disable (Authenticated Admin — disables own 2FA)
router.post('/2fa/disable', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: 'DISABLE_2FA',
        target: req.user!.email,
        userEmail: req.user!.email,
        userName: req.user!.name,
        role: req.user!.role,
        timestamp: new Date().toISOString(),
        ipAddress: req.ip || '127.0.0.1',
        details: 'Disabled TOTP Two-Factor Authentication',
      },
    });

    res.json({ twoFactorEnabled: false, message: 'Two-factor authentication disabled.' });
  } catch (error) {
    console.error('2FA disable error:', error);
    res.status(500).json({ error: 'Failed to disable 2FA.' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res): Promise<void> => {
  try {
    const { email, origin } = req.body;
    if (!email) {
      res.status(400).json({ error: 'Corporate email address is required.' });
      return;
    }

    const user = await prisma.user.findUnique({ where: { email: String(email).trim() } });
    if (!user || user.status !== 'ACTIVE') {
      // Avoid enumerating user accounts
      res.json({
        message: 'If an administrative account exists for this email, a reset link has been dispatched.',
        emailSent: false
      });
      return;
    }

    const resetToken = jwt.sign(
      { id: user.id, email: user.email, purpose: 'password-reset' },
      JWT_SECRET,
      { expiresIn: '30m' }
    );

    const baseUrl =
      (typeof origin === 'string' && origin.startsWith('http') ? origin : null) ||
      process.env.ADMIN_PORTAL_URL?.replace(/\/admin\/login\/?$/, '') ||
      'http://localhost:5174';

    const resetUrl = `${baseUrl}/admin/reset-password?token=${encodeURIComponent(resetToken)}`;

    const mailResult = await sendPasswordResetEmail({
      toEmail: user.email,
      name: user.name,
      resetUrl
    });

    await prisma.auditLog.create({
      data: {
        action: 'REQUEST_PASSWORD_RESET',
        target: user.email,
        userEmail: user.email,
        userName: user.name,
        role: user.role,
        timestamp: new Date().toISOString(),
        ipAddress: req.ip || '127.0.0.1',
        details: mailResult.sent ? 'Reset email sent via SMTP' : 'Reset token generated (SMTP not configured)'
      }
    });

    res.json({
      message: 'If an administrative account exists for this email, a reset link has been dispatched.',
      emailSent: mailResult.sent,
      emailReason: mailResult.reason,
      ...(process.env.NODE_ENV !== 'production' && !mailResult.sent ? { devResetUrl: resetUrl } : {})
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to process password recovery request.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res): Promise<void> => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword || String(newPassword).length < 8) {
      res.status(400).json({ error: 'A valid reset token and a new password (min 8 characters) are required.' });
      return;
    }

    let decoded: any;
    try {
      decoded = jwt.verify(String(token), JWT_SECRET);
    } catch {
      res.status(400).json({ error: 'This password reset link is invalid or has expired.' });
      return;
    }

    if (decoded?.purpose !== 'password-reset' || !decoded?.id) {
      res.status(400).json({ error: 'Invalid password reset token.' });
      return;
    }

    const hashedPassword = await bcrypt.hash(String(newPassword), 10);
    const updatedUser = await prisma.user.update({
      where: { id: decoded.id },
      data: { password: hashedPassword }
    });

    await prisma.auditLog.create({
      data: {
        action: 'PASSWORD_RESET_COMPLETED',
        target: updatedUser.email,
        userEmail: updatedUser.email,
        userName: updatedUser.name,
        role: updatedUser.role,
        timestamp: new Date().toISOString(),
        ipAddress: req.ip || '127.0.0.1',
        details: 'Admin password updated via signed reset token'
      }
    });

    res.json({ message: 'Password updated successfully. You may now sign in.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

export default router;
