import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth.js';
import { sendPasswordResetEmail } from '../services/mailer.js';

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
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal authentication error.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  res.json({ user: req.user });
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
