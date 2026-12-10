import React, { useState, useEffect } from 'react';
import { NavLink, Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  LayoutDashboard,
  Briefcase,
  FileText,
  FolderDown,
  CheckSquare,
  Users,
  LogOut,
  Globe,
  ShieldCheck,
  ShieldAlert,
  Menu,
  X,
  Bell,
  Sparkles,
  ArrowRight,
  Settings,
  Newspaper,
  TrendingUp,
  Inbox,
  Search,
  Command,
  FileCheck2,
  User,
  ChevronDown,
  KeyRound,
  Edit,
  FileBarChart2
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { apiClient } from '../services/apiClient';
import {
  loadFromStorage,
  saveToStorage,
  INITIAL_APPROVALS,
  INITIAL_INQUIRIES,
  INITIAL_OPPORTUNITIES,
  INITIAL_TENDERS,
  INITIAL_NEWS,
  INITIAL_CAREERS,
  STORAGE_KEYS
} from '../mockData';
import { ApprovalRequest, InquiryItem, OpportunityItem, TenderItem, NewsArticleItem, CareerItem, AdminUser } from '../types';

export const AdminLayout: React.FC = () => {
  const { user, isSuperAdmin, logout, updateTwoFactorStatus, updateProfile } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');

  // 2FA Modal State
  const [twoFactorModalOpen, setTwoFactorModalOpen] = useState(false);
  const [twoFactorQr, setTwoFactorQr] = useState<string | null>(null);
  const [twoFactorSecret, setTwoFactorSecret] = useState<string>('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorError, setTwoFactorError] = useState<string | null>(null);
  const [twoFactorLoading, setTwoFactorLoading] = useState(false);
  const [twoFactorFallbackMode, setTwoFactorFallbackMode] = useState(false);

  // Edit Profile Modal State
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [profileDepartment, setProfileDepartment] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  const handleOpenProfileModal = () => {
    setAccountMenuOpen(false);
    setProfileName(user?.name || '');
    setProfileEmail(user?.email || '');
    setProfileDepartment(user?.department || 'Operations');
    setProfilePassword('');
    setProfileError(null);
    setProfileModalOpen(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim() || !profileEmail.trim()) {
      setProfileError('Name and email address are required.');
      return;
    }
    if (profilePassword && profilePassword.length < 6) {
      setProfileError('New password must be at least 6 characters.');
      return;
    }
    setProfileError(null);
    setProfileSaving(true);
    try {
      await updateProfile({
        name: profileName.trim(),
        email: profileEmail.trim(),
        department: profileDepartment.trim() || 'Operations',
        ...(profilePassword ? { password: profilePassword } : {}),
      });
      if (user) {
        const storedUsers = loadFromStorage<AdminUser[]>(STORAGE_KEYS.USERS, []);
        const updatedUsers = storedUsers.map((u) =>
          u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase()
            ? {
                ...u,
                name: profileName.trim(),
                email: profileEmail.trim().toLowerCase(),
                department: profileDepartment.trim() || 'Operations',
              }
            : u
        );
        saveToStorage(STORAGE_KEYS.USERS, updatedUsers);
        window.dispatchEvent(new Event('nkomazi_storage_update'));
      }
      setProfileModalOpen(false);
    } catch (err: any) {
      setProfileError(err?.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const syncUserTwoFactorInStore = (enabled: boolean) => {
    updateTwoFactorStatus(enabled);
    if (!user) return;
    const storedUsers = loadFromStorage<AdminUser[]>(STORAGE_KEYS.USERS, []);
    const updatedUsers = storedUsers.map((u) =>
      u.id === user.id || u.email.toLowerCase() === user.email.toLowerCase()
        ? { ...u, twoFactorEnabled: enabled }
        : u
    );
    saveToStorage(STORAGE_KEYS.USERS, updatedUsers);
    window.dispatchEvent(new Event('nkomazi_storage_update'));
  };

  const handleOpenTwoFactorModal = async () => {
    setAccountMenuOpen(false);
    setTwoFactorModalOpen(true);
    setTwoFactorError(null);
    setTwoFactorCode('');
    setTwoFactorQr(null);
    setTwoFactorSecret('');
    setTwoFactorFallbackMode(false);

    if (user?.twoFactorEnabled) return;

    const buildOtpUri = (secret: string) => {
      const account = encodeURIComponent(user?.email || 'admin@nkomazisez.co.za');
      const issuer = encodeURIComponent('Mpumalanga Nkomazi Special Economic Zone');
      return `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
    };

    setTwoFactorLoading(true);
    try {
      const data = await apiClient.setupTwoFactor();
      const secret = data.secret || '';
      const qr =
        data.qrCodeDataUrl ||
        (secret ? await QRCode.toDataURL(data.otpauthUrl || buildOtpUri(secret), { width: 220, margin: 1 }) : null);
      setTwoFactorQr(qr);
      setTwoFactorSecret(secret);
    } catch {
      // Client-side fallback when backend JWT is missing/expired or server is offline
      const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
      const bytes = new Uint8Array(16);
      window.crypto.getRandomValues(bytes);
      const fallbackSecret = Array.from(bytes, (b) => alphabet[b % 32]).join('');
      const fallbackQr = await QRCode.toDataURL(buildOtpUri(fallbackSecret), { width: 220, margin: 1 }).catch(() => null);
      setTwoFactorQr(fallbackQr);
      setTwoFactorSecret(fallbackSecret);
      setTwoFactorFallbackMode(true);
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleActivateTwoFactor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFactorCode.length !== 6) {
      setTwoFactorError('Enter a valid 6-digit authenticator code.');
      return;
    }
    setTwoFactorError(null);
    setTwoFactorLoading(true);
    try {
      await apiClient.enableTwoFactor(twoFactorSecret, twoFactorCode);
      syncUserTwoFactorInStore(true);
      setTwoFactorModalOpen(false);
    } catch (err: any) {
      setTwoFactorError(err?.message || 'Failed to activate 2FA on the backend.');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  const handleDisableTwoFactor = async () => {
    setTwoFactorLoading(true);
    setTwoFactorError(null);
    try {
      await apiClient.disableTwoFactor();
      syncUserTwoFactorInStore(false);
      setTwoFactorModalOpen(false);
    } catch (err: any) {
      setTwoFactorError(err?.message || 'Failed to disable 2FA on the backend.');
    } finally {
      setTwoFactorLoading(false);
    }
  };

  // Keyboard shortcut for Command Palette (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Load live pending approval count and unread inquiries count
  const [pendingCount, setPendingCount] = useState<number>(() => {
    const approvals = loadFromStorage<ApprovalRequest[]>('approvals', INITIAL_APPROVALS);
    return (Array.isArray(approvals) ? approvals : INITIAL_APPROVALS).filter(a => a?.status === 'PENDING').length;
  });

  const [unreadInquiriesCount, setUnreadInquiriesCount] = useState<number>(() => {
    const inquiries = loadFromStorage<InquiryItem[]>('inquiries', INITIAL_INQUIRIES);
    return (Array.isArray(inquiries) ? inquiries : INITIAL_INQUIRIES).filter(i => i?.status === 'NEW').length;
  });

  useEffect(() => {
    const syncCounts = () => {
      const appr = loadFromStorage<ApprovalRequest[]>('approvals', INITIAL_APPROVALS);
      setPendingCount((Array.isArray(appr) ? appr : INITIAL_APPROVALS).filter(a => a?.status === 'PENDING').length);

      const inq = loadFromStorage<InquiryItem[]>('inquiries', INITIAL_INQUIRIES);
      setUnreadInquiriesCount((Array.isArray(inq) ? inq : INITIAL_INQUIRIES).filter(i => i?.status === 'NEW').length);
    };

    window.addEventListener('storage', syncCounts);
    window.addEventListener('nkomazi_storage_update', syncCounts);
    window.addEventListener('focus', syncCounts);
    return () => {
      window.removeEventListener('storage', syncCounts);
      window.removeEventListener('nkomazi_storage_update', syncCounts);
      window.removeEventListener('focus', syncCounts);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navLinks = [
    {
      to: '/admin',
      end: true,
      label: 'Executive Overview',
      icon: LayoutDashboard
    },
    {
      to: '/admin/opportunities',
      label: 'Investment Opportunities',
      icon: TrendingUp
    },
    {
      to: '/admin/tenders',
      label: 'Tenders & Procurement',
      icon: FileText
    },
    {
      to: '/admin/news',
      label: 'News & Media Releases',
      icon: Newspaper
    },
    {
      to: '/admin/careers',
      label: 'Careers & Vacancies',
      icon: Briefcase
    },
    {
      to: '/admin/resources',
      label: 'Investor Resources (PDFs)',
      icon: FolderDown
    },
    {
      to: '/admin/approvals',
      label: 'Approval Centre',
      icon: CheckSquare,
      badge: pendingCount > 0 ? pendingCount : null
    },
    {
      to: '/admin/settings',
      label: 'Site Settings & Directory',
      icon: Settings
    },
    {
      to: '/admin/inquiries',
      label: 'Inquiries & Leads',
      icon: Inbox,
      badge: unreadInquiriesCount > 0 ? unreadInquiriesCount : null
    },
    {
      to: '/admin/reports',
      label: 'Reports & Exports',
      icon: FileBarChart2
    },
    ...(isSuperAdmin
      ? [
        {
          to: '/admin/audit-logs',
          label: 'Audit Trail & Compliance',
          icon: ShieldCheck
        },
        {
          to: '/admin/users',
          label: 'Admins & Permissions',
          icon: Users
        }
      ]
      : [])
  ];

  return (
 <div className="admin-portal min-h-screen lg:h-screen lg:overflow-hidden bg-[#F4F6F4] text-[#1A2621] flex flex-col lg:flex-row font-['Poppins',system-ui,sans-serif]">
      {/* ─── Mobile Header ─────────────────────────────────────────── */}
      <header className="lg:hidden bg-[#023A23] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <Link to="/admin" className="flex items-center gap-2.5 no-underline">
          <img
            src="/NSEZ-Horizontal-Logo-white.png"
            alt="Mpumalanga Nkomazi Special Economic Zone"
            className="h-[42px] w-auto object-contain"
          />
          <span className="text-[10px] bg-[#28B674]/20 text-[#28B674] font-semibold px-1.5 py-0.5 rounded">
            Admin
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            title="View Live Website"
            aria-label="View Live Website"
            className="flex items-center justify-center w-9 h-9 text-white/80 hover:text-white no-underline rounded-lg hover:bg-white/10 transition-colors"
          >
            <Globe size={18} aria-hidden="true" />
          </a>

          <div className="relative">
            <button
              type="button"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
              aria-haspopup="true"
              aria-expanded={accountMenuOpen}
              aria-label="Admin account options"
              className="flex items-center gap-1 p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-white/15 text-[#F2AE37] flex items-center justify-center">
                <User size={16} aria-hidden="true" />
              </span>
            </button>

            {accountMenuOpen && (
              <div className="absolute right-0 top-full pt-2 w-60 z-50">
                <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden text-[#1A2621]">
                  <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                    <div className="text-xs font-bold text-[#023A23] truncate">
                      {user?.name || 'Administrator'}
                    </div>
                  </div>
                  <div className="p-1.5 border-b border-gray-100">
                    <button
                      type="button"
                      onClick={handleOpenProfileModal}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#023A23] hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                      <Edit size={14} />
                      <span>Edit Profile</span>
                    </button>
                  </div>
                  <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <KeyRound size={14} className={user?.twoFactorEnabled ? 'text-[#28B674]' : 'text-[#E77227]'} />
                      <div>
                        <div className="text-xs font-semibold text-gray-800">2-Factor Auth</div>
                        <div className={`text-[10px] font-semibold ${user?.twoFactorEnabled ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {user?.twoFactorEnabled ? 'Activated' : 'Not Activated'}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenTwoFactorModal}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#023A23] text-white hover:bg-[#023A23]/90 transition-colors cursor-pointer"
                    >
                      {user?.twoFactorEnabled ? 'Manage' : 'Enable'}
                    </button>
                  </div>
                  <div className="p-1.5">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <LogOut size={14} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="p-2 text-white/80 hover:text-white rounded-md hover:bg-white/10 cursor-pointer"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ─── Sidebar Navigation ────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 shrink-0 bg-[#081B12] text-white flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:sticky lg:top-0 lg:h-screen lg:z-auto ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
      >
        {/* Brand identity */}
        <div className="p-6 border-b border-white/10">
          <Link to="/admin" className="block no-underline">
            <img
              src="/NSEZ-Horizontal-Logo-white.png"
              alt="Mpumalanga Nkomazi Special Economic Zone"
              className="h-[54px] w-auto object-contain mb-2.5"
            />
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#F2AE37] tracking-widest uppercase">
                Admin Console
              </span>
 <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/10 text-white/70 font-semibold">
                v2.0
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold tracking-widest uppercase text-white/40">
            Content Governance
          </div>
          {navLinks.map(link => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all duration-200 no-underline ${isActive
 ? 'bg-[#28B674] text-[#023A23] shadow-md shadow-[#28B674]/25 font-bold'
 : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <div className="flex items-center gap-3">
                      <Icon size={17} className={isActive ? 'text-[#023A23]' : 'text-[#F2AE37]'} />
                      <span>{link.label}</span>
                    </div>
                    {link.badge !== null && link.badge !== undefined && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isActive
 ? 'bg-[#023A23] text-[#F2AE37]'
 : 'bg-[#F2AE37] text-[#023A23]'
                          }`}
                      >
                        {link.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* ─── Main Content Canvas ───────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-screen lg:overflow-y-auto">
        {/* Top Header Bar */}
        <header className="hidden lg:flex bg-white px-8 py-3 items-center justify-end sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-2">
            {/* View Live Website icon */}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title="View Live Website"
              aria-label="View Live Website"
              className="flex items-center justify-center w-9 h-9 text-[#023A23] hover:text-[#28B674] no-underline rounded-lg hover:bg-black/5 transition-colors"
            >
              <Globe size={18} aria-hidden="true" />
            </a>

            {/* Admin Account Icon + Hover Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setAccountMenuOpen(true)}
              onMouseLeave={() => setAccountMenuOpen(false)}
              onFocus={() => setAccountMenuOpen(true)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setAccountMenuOpen(false);
              }}
            >
              <button
                type="button"
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                aria-haspopup="true"
                aria-expanded={accountMenuOpen}
                aria-label="Admin account options"
                className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1.5 rounded-full hover:bg-black/5 transition-colors cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full bg-[#023A23] text-[#F2AE37] flex items-center justify-center shadow-sm">
                  <User size={16} aria-hidden="true" />
                </span>
                <ChevronDown
                  size={14}
                  aria-hidden="true"
                  className={`text-gray-500 transition-transform duration-200 ${accountMenuOpen ? 'rotate-180 text-[#023A23]' : ''}`}
                />
              </button>

              {accountMenuOpen && (
                <div className="absolute right-0 top-full pt-2 w-64 z-50">
                  <div className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden">
                    {/* User Identity Header (Profile Name Only) */}
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                      <div className="text-xs font-bold text-[#023A23] truncate">
                        {user?.name || 'Administrator'}
                      </div>
                    </div>

                    {/* Edit Profile */}
                    <div className="p-1.5 border-b border-gray-100">
                      <button
                        type="button"
                        onClick={handleOpenProfileModal}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#023A23] hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <Edit size={14} />
                        <span>Edit Profile</span>
                      </button>
                    </div>

                    {/* Two-Factor Authentication Row */}
                    <div className="px-4 py-2.5 border-b border-gray-100 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <KeyRound size={14} className={user?.twoFactorEnabled ? 'text-[#28B674]' : 'text-[#E77227]'} />
                        <div>
                          <div className="text-xs font-semibold text-gray-800">2-Factor Auth</div>
                          <div className={`text-[10px] font-semibold ${user?.twoFactorEnabled ? 'text-emerald-700' : 'text-amber-700'}`}>
                            {user?.twoFactorEnabled ? 'Activated' : 'Not Activated'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleOpenTwoFactorModal}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#023A23] text-white hover:bg-[#023A23]/90 transition-colors cursor-pointer"
                      >
                        {user?.twoFactorEnabled ? 'Manage' : 'Enable'}
                      </button>
                    </div>

                    {/* Sign Out */}
                    <div className="p-1.5">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <LogOut size={14} />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Outlet */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>

      {/* ─── Global Command Palette Modal (Ctrl + K) ────────────────── */}
      {commandOpen && (
        <div
 className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setCommandOpen(false)}
        >
          <div
 className="bg-white rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
 <div className="flex items-center gap-3 px-4 py-3.5 bg-gray-50/75">
              <Search size={18} className="text-gray-400" />
              <input
                type="text"
                autoFocus
                placeholder="Search across tenders, opportunities, news, careers, leads..."
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
 className="w-full bg-transparent text-sm outline-none text-gray-800 placeholder-gray-400"
              />
              <button
                onClick={() => setCommandOpen(false)}
 className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-600 hover:bg-gray-300 font-medium"
              >
                Esc
              </button>
            </div>

            <div className="max-h-96 overflow-y-auto p-2 space-y-1">
              {(() => {
                const q = commandQuery.trim().toLowerCase();
                if (!q) {
                  return (
                    <div>
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Quick Navigation
                      </div>
                      {navLinks.map((nav) => {
                        const Icon = nav.icon;
                        return (
                          <button
                            key={nav.to}
                            onClick={() => {
                              navigate(nav.to);
                              setCommandOpen(false);
                            }}
 className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 text-left transition-colors cursor-pointer group"
                          >
                            <div className="flex items-center gap-2.5">
 <div className="p-1.5 rounded-md bg-gray-100 text-gray-600 group-hover:bg-[#023A23] group-hover:text-white transition-colors">
                                <Icon size={15} />
                              </div>
                              <span className="text-xs font-semibold text-gray-800 group-hover:text-[#023A23]">
                                {nav.label}
                              </span>
                            </div>
                            <ArrowRight size={13} className="text-gray-300 group-hover:text-[#023A23]" />
                          </button>
                        );
                      })}
                    </div>
                  );
                }

                const results: Array<{ label: string; sub: string; path: string; type: string; icon: any }> = [];

                // Tenders search
                const tenders = loadFromStorage<TenderItem[]>('tenders', INITIAL_TENDERS);
                tenders
                  .filter((t) => t.title.toLowerCase().includes(q) || t.refNo.toLowerCase().includes(q))
                  .slice(0, 2)
                  .forEach((t) =>
                    results.push({ label: t.title, sub: `Tender • ${t.refNo}`, path: '/admin/tenders', type: 'Tenders', icon: FileText })
                  );

                // Opportunities search
                const opps = loadFromStorage<OpportunityItem[]>('opportunities', INITIAL_OPPORTUNITIES);
                opps
                  .filter((o) => o.title.toLowerCase().includes(q) || o.sector.toLowerCase().includes(q))
                  .slice(0, 2)
                  .forEach((o) =>
                    results.push({ label: o.title, sub: `Opportunity • ${o.sector}`, path: '/admin/opportunities', type: 'Opportunities', icon: TrendingUp })
                  );

                // News search
                const news = loadFromStorage<NewsArticleItem[]>(STORAGE_KEYS.NEWS, INITIAL_NEWS);
                news
                  .filter((n) => n.title.toLowerCase().includes(q) || n.category.toLowerCase().includes(q))
                  .slice(0, 2)
                  .forEach((n) =>
                    results.push({ label: n.title, sub: `News • ${n.category}`, path: '/admin/news', type: 'News', icon: Newspaper })
                  );

                // Careers search
                const careers = loadFromStorage<CareerItem[]>(STORAGE_KEYS.CAREERS, INITIAL_CAREERS);
                careers
                  .filter((c) => c.title.toLowerCase().includes(q) || c.department.toLowerCase().includes(q))
                  .slice(0, 2)
                  .forEach((c) =>
                    results.push({ label: c.title, sub: `Careers • ${c.department}`, path: '/admin/careers', type: 'Careers', icon: Briefcase })
                  );

                // Inquiries search
                const inqs = loadFromStorage<InquiryItem[]>('inquiries', INITIAL_INQUIRIES);
                inqs
                  .filter((i) => i.name.toLowerCase().includes(q) || i.subject.toLowerCase().includes(q) || (i.company && i.company.toLowerCase().includes(q)))
                  .slice(0, 2)
                  .forEach((i) =>
                    results.push({ label: i.subject, sub: `Lead • ${i.name} (${i.company || i.email})`, path: '/admin/inquiries', type: 'Inquiries', icon: Inbox })
                  );

                if (results.length === 0) {
                  return (
                    <div className="p-8 text-center text-xs text-gray-500">
                      No matching records found for "{commandQuery}". Try another keyword.
                    </div>
                  );
                }

                return results.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        navigate(item.path);
                        setCommandOpen(false);
                      }}
 className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-gray-50 text-left transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
 <div className="p-1.5 rounded-md bg-gray-100 text-gray-600 group-hover:bg-[#023A23] group-hover:text-white transition-colors shrink-0">
                          <Icon size={15} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-gray-900 truncate group-hover:text-[#023A23]">
                            {item.label}
                          </div>
                          <div className="text-[11px] text-gray-400 truncate">
                            {item.sub}
                          </div>
                        </div>
                      </div>
 <span className="text-[10px] uppercase font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded shrink-0">
                        {item.type}
                      </span>
                    </button>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ─── Two-Factor Authentication Setup / Manage Modal ─────────── */}
      {twoFactorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 flex items-center justify-between bg-gray-50/70 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#023A23]" />
                <h3 className="font-bold text-[#023A23] text-base">
                  Two-Factor Authentication (2FA)
                </h3>
              </div>
              <button
                onClick={() => setTwoFactorModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              {user?.twoFactorEnabled ? (
                <>
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                    <strong>2FA is currently active</strong> on <strong>{user.email}</strong>. You will be asked for a 6-digit authenticator code on every sign-in.
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setTwoFactorModalOpen(false)}
                      className="px-4 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      disabled={twoFactorLoading}
                      onClick={handleDisableTwoFactor}
                      className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {twoFactorLoading ? 'Disabling...' : 'Disable 2FA'}
                    </button>
                  </div>
                </>
              ) : (
                <form onSubmit={handleActivateTwoFactor} className="space-y-4">
                  <p className="text-xs text-gray-600 m-0 leading-relaxed">
                    Scan this QR code with <strong>Google Authenticator</strong>, <strong>Microsoft Authenticator</strong>, or any TOTP app, then enter the 6-digit code below to activate 2FA.
                  </p>

                  {twoFactorLoading && !twoFactorQr ? (
                    <div className="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-500">
                      <div className="w-7 h-7 border-2 border-[#023A23] border-t-transparent rounded-full animate-spin mb-2" />
                      Generating QR code...
                    </div>
                  ) : twoFactorQr ? (
                    <div className="flex justify-center p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <img src={twoFactorQr} alt="2FA Authenticator QR Code" className="w-44 h-44" />
                    </div>
                  ) : null}

                  {twoFactorFallbackMode && (
                    <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-800 leading-relaxed">
                      Running in local sandbox mode (your backend session token is missing or expired). Sign out and sign back in to sync 2FA with the backend database.
                    </div>
                  )}

                  {twoFactorSecret && (
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-center">
                      <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mb-1">
                        Manual Setup Key
                      </div>
                      <code className="text-xs font-mono font-bold text-[#023A23] select-all">
                        {twoFactorSecret}
                      </code>
                    </div>
                  )}

                  {twoFactorError && (
                    <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                      {twoFactorError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                      6-Digit Verification Code *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={twoFactorCode}
                      onChange={(e) => setTwoFactorCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="000000"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-center font-mono text-base tracking-[0.35em] focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => setTwoFactorModalOpen(false)}
                      className="px-4 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={twoFactorLoading || twoFactorCode.length !== 6}
                      className="px-4 py-2 rounded-lg bg-[#023A23] hover:bg-[#023A23]/90 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {twoFactorLoading ? 'Verifying...' : 'Activate 2FA'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
      {/* ─── Edit Own Profile Modal ────────────────────────────────── */}
      {profileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 flex items-center justify-between bg-gray-50/70 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Edit className="w-5 h-5 text-[#023A23]" />
                <h3 className="font-bold text-[#023A23] text-base">
                  Edit Profile
                </h3>
              </div>
              <button
                onClick={() => setProfileModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-6 space-y-4 text-sm">
              {profileError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                  {profileError}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Department / Unit
                </label>
                <input
                  type="text"
                  value={profileDepartment}
                  onChange={(e) => setProfileDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  New Password (Optional)
                </label>
                <input
                  type="password"
                  value={profilePassword}
                  onChange={(e) => setProfilePassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-4 py-2 rounded-lg bg-[#023A23] hover:bg-[#023A23]/90 text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {profileSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
