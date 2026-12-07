import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { apiClient } from '../services/apiClient';
import { AdminUser, AdminRole, AuditLog } from '../types';
import { paginateItems } from '../components/AdminPagination';
import { AdminTableCard } from '../components/AdminTable';
import {
  STORAGE_KEYS,
  INITIAL_USERS,
  loadFromStorage,
  saveToStorage,
  createAuditLog,
} from '../mockData';
import {
  Users,
  Shield,
  ShieldCheck,
  UserPlus,
  Mail,
  Building2,
  Lock,
  Search,
  X,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  Trash2,
  AlertTriangle,
  Edit,
  KeyRound,
  ShieldAlert,
  ShieldOff,
} from 'lucide-react';

export const AdminUsersPage: React.FC = () => {
  const { user, isSuperAdmin } = useAdminAuth();

  const [users, setUsers] = useState<AdminUser[]>(() =>
    loadFromStorage<AdminUser[]>(STORAGE_KEYS.USERS, INITIAL_USERS)
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteResult, setInviteResult] = useState<{
    name: string;
    email: string;
    tempPassword: string;
    role: AdminRole;
    emailSent: boolean;
    emailReason?: string;
  } | null>(null);
  const [copiedCredentials, setCopiedCredentials] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);

  // Edit Admin Modal State
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editDepartment, setEditDepartment] = useState('Investment Promotion');
  const [editRole, setEditRole] = useState<AdminRole>('STANDARD_ADMIN');

  // Reset Password Modal State
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null);
  const [resetPasswordValue, setResetPasswordValue] = useState('');
  const [resetSubmitting, setResetSubmitting] = useState(false);
  const [resetStatusMsg, setResetStatusMsg] = useState<string | null>(null);

  // Form State
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newDepartment, setNewDepartment] = useState('Investment Promotion');
  const [newRole, setNewRole] = useState<AdminRole>('STANDARD_ADMIN');

  const updateUsers = (newUsers: AdminUser[], actionDetail: string) => {
    setUsers(newUsers);
    saveToStorage(STORAGE_KEYS.USERS, newUsers);
    window.dispatchEvent(new Event('nkomazi_storage_update'));

    const logs = loadFromStorage<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, []);
    const newLog = createAuditLog(
      user?.name || 'Super Admin',
      user?.role || 'SUPER_ADMIN',
      'USER_MANAGEMENT',
      'User',
      actionDetail
    );
    saveToStorage(STORAGE_KEYS.AUDIT_LOGS, [newLog, ...logs]);
  };

  useEffect(() => {
    if (!isSuperAdmin) return;
    const fetchUsers = () => {
      apiClient.getUsers().then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: AdminUser[] = data.map((u: any) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            department: u.department || 'Operations',
            status: u.status === 'SUSPENDED' ? 'INACTIVE' : 'ACTIVE',
            lastLogin: u.lastLogin || 'Active',
            twoFactorEnabled: Boolean(u.twoFactorEnabled),
          }));
          setUsers(mapped);
          saveToStorage(STORAGE_KEYS.USERS, mapped);
        }
      }).catch(() => {});
    };

    fetchUsers();
    window.addEventListener('nkomazi_storage_update', fetchUsers);
    return () => window.removeEventListener('nkomazi_storage_update', fetchUsers);
  }, [isSuperAdmin]);

  const handleResetUserTwoFactor = async (targetUser: AdminUser) => {
    if (!isSuperAdmin) {
      alert('Only Super Administrators can reset 2FA.');
      return;
    }
    if (!window.confirm(`Reset Two-Factor Authentication for ${targetUser.name} (${targetUser.email})? They will need to set up 2FA again.`)) {
      return;
    }
    try {
      await apiClient.adminResetUserTwoFactor(targetUser.id);
      const updated = users.map((u) =>
        u.id === targetUser.id ? { ...u, twoFactorEnabled: false } : u
      );
      updateUsers(
        updated,
        `Reset Two-Factor Authentication for ${targetUser.name} (${targetUser.email})`
      );
    } catch (err: any) {
      alert(err?.message || 'Failed to reset 2FA for this administrator.');
    }
  };

  const handleToggleStatus = (targetUser: AdminUser) => {
    if (!isSuperAdmin) {
      alert('Only Super Administrators can modify account status.');
      return;
    }
    if (targetUser.id === user?.id) {
      alert('You cannot deactivate your own active session.');
      return;
    }

    const currentStatus = targetUser.status || 'ACTIVE';
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const updated = users.map((u) =>
      u.id === targetUser.id ? { ...u, status: newStatus as 'ACTIVE' | 'INACTIVE' } : u
    );

    updateUsers(
      updated,
      `${newStatus === 'ACTIVE' ? 'Activated' : 'Suspended'} user account for ${targetUser.name} (${targetUser.email})`
    );
    apiClient.updateUser(targetUser.id, { status: newStatus === 'ACTIVE' ? 'ACTIVE' : 'SUSPENDED' }).catch(() => {});
  };

  const handleToggleRole = (targetUser: AdminUser) => {
    if (!isSuperAdmin) {
      alert('Only Super Administrators can modify role privileges.');
      return;
    }
    if (targetUser.id === user?.id) {
      alert('You cannot modify your own administrative role.');
      return;
    }

    const newRole: AdminRole = targetUser.role === 'SUPER_ADMIN' ? 'STANDARD_ADMIN' : 'SUPER_ADMIN';
    const updated = users.map((u) =>
      u.id === targetUser.id ? { ...u, role: newRole } : u
    );

    updateUsers(
      updated,
      `Changed role for ${targetUser.name} to ${newRole}`
    );
    apiClient.updateUser(targetUser.id, { role: newRole }).catch(() => {});
  };

  const handleConfirmDeleteUser = () => {
    if (!isSuperAdmin || !deleteTarget) return;
    if (deleteTarget.id === user?.id) {
      alert('You cannot remove your own active account.');
      setDeleteTarget(null);
      return;
    }

    const updated = users.filter((u) => u.id !== deleteTarget.id);
    updateUsers(
      updated,
      `Permanently removed administrator account for ${deleteTarget.name} (${deleteTarget.email})`
    );
    apiClient.deleteUser(deleteTarget.id).catch(() => {});
    setDeleteTarget(null);
  };

  const handleOpenEditUser = (target: AdminUser) => {
    setEditingUser(target);
    setEditName(target.name);
    setEditEmail(target.email);
    setEditDepartment(target.department || 'Investment Promotion');
    setEditRole(target.role);
  };

  const handleSaveEditUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !editingUser) return;

    const isSelf = editingUser.id === user?.id;
    const updated = users.map((u) =>
      u.id === editingUser.id
        ? {
            ...u,
            name: editName.trim(),
            email: editEmail.trim(),
            department: editDepartment,
            role: isSelf ? u.role : editRole
          }
        : u
    );

    updateUsers(
      updated,
      `Updated administrator details for ${editName.trim()} (${editEmail.trim()})`
    );

    apiClient
      .updateUser(editingUser.id, {
        name: editName.trim(),
        email: editEmail.trim(),
        department: editDepartment,
        ...(isSelf ? {} : { role: editRole })
      })
      .catch(() => {});

    setEditingUser(null);
  };

  const handleOpenResetPassword = (target: AdminUser) => {
    setResetTarget(target);
    setResetPasswordValue(`Nsez@${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
    setResetStatusMsg(null);
  };

  const handleConfirmDirectPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin || !resetTarget || resetPasswordValue.length < 8) return;

    setResetSubmitting(true);
    setResetStatusMsg(null);
    let emailSent = false;
    let emailReason = 'Backend offline (Frontend Sandbox mode).';

    try {
      const res = await apiClient.adminResetUserPassword(resetTarget.id, resetPasswordValue);
      emailSent = Boolean(res?.emailSent);
      emailReason = res?.emailReason;
    } catch {
      // Sandbox fallback
    } finally {
      setResetSubmitting(false);
    }

    updateUsers(users, `Reset password for administrator ${resetTarget.name} (${resetTarget.email})`);
    setResetStatusMsg(
      emailSent
        ? `Password updated and emailed to ${resetTarget.email}.`
        : `Password updated (${emailReason || 'SMTP not configured'}). Share the temporary password below.`
    );
  };

  const handleSendPasswordResetLink = async () => {
    if (!isSuperAdmin || !resetTarget) return;
    setResetSubmitting(true);
    setResetStatusMsg(null);
    try {
      const res = await apiClient.forgotPassword(resetTarget.email);
      if (res?.emailSent) {
        setResetStatusMsg(`A 30-minute password reset link has been emailed to ${resetTarget.email}.`);
      } else if (res?.devResetUrl) {
        setResetStatusMsg(`SMTP not configured. Dev reset link: ${res.devResetUrl}`);
      } else {
        setResetStatusMsg(`Reset link generated (${res?.emailReason || 'SMTP not configured'}).`);
      }
    } catch {
      setResetStatusMsg('Backend server offline (Frontend Sandbox mode).');
    } finally {
      setResetSubmitting(false);
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSuperAdmin) return;

    const generatedPassword = `Nsez@${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const invitedName = newName;
    const invitedEmail = newEmail;
    const invitedRole = newRole;

    const newUser: AdminUser = {
      id: `usr-${Date.now()}`,
      name: invitedName,
      email: invitedEmail,
      department: newDepartment,
      role: invitedRole,
      status: 'ACTIVE',
      lastLogin: 'Never logged in',
    };

    let emailSent = false;
    let emailReason = 'Backend offline (running in Frontend Sandbox mode).';

    try {
      const response = await apiClient.createUser({
        name: invitedName,
        email: invitedEmail,
        department: newDepartment,
        role: invitedRole,
        password: generatedPassword
      });
      if (response?.user?.id) {
        newUser.id = response.user.id;
      }
      emailSent = Boolean(response?.emailSent);
      emailReason = response?.emailReason;
    } catch {
      // Offline / sandbox fallback continues
    }

    updateUsers([newUser, ...users], `Invited new administrator ${invitedName} (${invitedRole})`);
    setIsInviteModalOpen(false);
    setNewName('');
    setNewEmail('');
    setCopiedCredentials(false);
    setInviteResult({
      name: invitedName,
      email: invitedEmail,
      tempPassword: generatedPassword,
      role: invitedRole,
      emailSent,
      emailReason,
    });
  };

  const handleCopyCredentials = () => {
    if (!inviteResult) return;
    const loginUrl = `${window.location.origin}/admin/login`;
    const text = `Mpumalanga Nkomazi SEZ Admin Portal\nLogin URL: ${loginUrl}\nEmail: ${inviteResult.email}\nTemporary Password: ${inviteResult.tempPassword}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedCredentials(true);
      setTimeout(() => setCopiedCredentials(false), 3000);
    }).catch(() => {});
  };

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#023A23]">
            User Accounts & Role Permissions
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage administrative personnel, role allocations, and POPIA-compliant authentication access.
          </p>
        </div>

        {isSuperAdmin ? (
          <button
            onClick={() => setIsInviteModalOpen(true)}
 className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#023A23] text-white hover:bg-[#023A23]/90 font-medium text-sm transition-colors shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            Invite Administrator
          </button>
        ) : (
 <div className="px-3 py-1.5 bg-gray-100 rounded-lg text-xs text-gray-500 font-medium flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            User creation restricted to Super Admin
          </div>
        )}
      </div>

      {/* Search Bar */}
 <div className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, email, or department..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
          />
        </div>
        <div className="text-xs text-gray-500 hidden md:flex items-center gap-3">
          <span>
            <strong className="text-emerald-700">{users.filter((u) => u.twoFactorEnabled).length}</strong> 2FA Activated
          </span>
          <span className="text-gray-300">•</span>
          <span>
            <strong className="text-amber-700">{users.filter((u) => !u.twoFactorEnabled).length}</strong> Not Activated
          </span>
          <span className="text-gray-300">|</span>
          <span>
            Showing <strong>{filteredUsers.length}</strong> staff
          </span>
        </div>
      </div>

      {/* User Roster Table */}
      <AdminTableCard
        columns={[
          { label: 'User' },
          { label: 'Department' },
          { label: 'Assigned Role' },
          { label: '2FA Status' },
          { label: 'Status' },
          { label: 'Last Active' },
          { label: 'Actions', align: 'right' }
        ]}
        totalItems={filteredUsers.length}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        emptyMessage="No administrator accounts match your search."
      >
        {paginateItems(filteredUsers, currentPage).map((u) => {
          const userStatus = u.status || 'ACTIVE';
          return (
            <tr key={u.id} className="hover:bg-gray-50/80 transition-colors">
              <td className="py-3.5 px-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#023A23] text-[#F2AE37] font-bold text-xs flex items-center justify-center shrink-0">
                    {u.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .substring(0, 2)}
                  </div>
                  <div>
                    <div className="font-semibold text-[#023A23] flex items-center gap-1.5">
                      {u.name}
                      {u.id === user?.id && (
                        <span className="text-[10px] bg-[#023A23]/10 text-[#023A23] px-1.5 py-0.5 rounded font-normal">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <Mail className="w-3 h-3 text-gray-400" />
                      {u.email}
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-3.5 px-4 text-gray-700 text-xs">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-gray-400" />
                  {u.department}
                </div>
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                {u.twoFactorEnabled ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Activated
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                    Not Activated
                  </span>
                )}
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                {u.role === 'SUPER_ADMIN' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#023A23] text-[#F2AE37]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Super Admin
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
                    <Shield className="w-3.5 h-3.5 text-gray-400" />
                    Standard Admin
                  </span>
                )}
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                {u.twoFactorEnabled ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Activated
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                    Not Activated
                  </span>
                )}
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                {userStatus === 'ACTIVE' ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    Active
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                    Suspended
                  </span>
                )}
              </td>
              <td className="py-3.5 px-4 text-xs text-gray-500 whitespace-nowrap">
                {u.lastLogin || 'Never logged in'}
              </td>
              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                {isSuperAdmin ? (
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => handleOpenEditUser(u)}
                      className="p-1.5 text-gray-500 hover:text-[#023A23] hover:bg-gray-100 rounded-md transition-colors cursor-pointer"
                      title={`Edit ${u.name}`}
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenResetPassword(u)}
                      className="p-1.5 text-gray-500 hover:text-[#E77227] hover:bg-[#E77227]/10 rounded-md transition-colors cursor-pointer"
                      title={`Reset password for ${u.name}`}
                    >
                      <KeyRound className="w-4 h-4" />
                    </button>
                    {u.twoFactorEnabled && (
                      <button
                        onClick={() => handleResetUserTwoFactor(u)}
                        className="p-1.5 text-gray-500 hover:text-amber-700 hover:bg-amber-50 rounded-md transition-colors cursor-pointer"
                        title={`Reset 2FA for ${u.name}`}
                      >
                        <ShieldOff className="w-4 h-4" />
                      </button>
                    )}
                    {u.id !== user?.id && (
                      <>
                        <button
                          onClick={() => handleToggleRole(u)}
                          className="text-xs text-gray-600 hover:text-[#023A23] px-2 py-1 rounded hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          Switch to {u.role === 'SUPER_ADMIN' ? 'Standard' : 'Super'}
                        </button>
                        <button
                          onClick={() => handleToggleStatus(u)}
                          className={`text-xs px-2 py-1 rounded border transition-colors cursor-pointer ${
                            userStatus === 'ACTIVE'
                              ? 'text-amber-700 hover:bg-amber-50'
                              : 'text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {userStatus === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          onClick={() => setDeleteTarget(u)}
                          className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          title={`Remove ${u.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <span className="text-xs text-gray-400 italic">Protected</span>
                )}
              </td>
            </tr>
          );
        })}
      </AdminTableCard>

      {/* Invite Modal */}
      {isInviteModalOpen && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
 <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
 <div className="px-6 py-4 flex items-center justify-between bg-gray-50/50">
              <h3 className="font-bold text-[#023A23] text-lg">
                Invite Administrative User
              </h3>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bongani Mkhize"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Official Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. b.mkhize@nkomazisez.co.za"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Department *
                </label>
                <select
                  value={newDepartment}
                  onChange={(e) => setNewDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                >
                  <option value="Investment Promotion">Investment Promotion</option>
                  <option value="Supply Chain & Procurement">Supply Chain & Procurement</option>
                  <option value="Enterprise & OSS Desk">Enterprise & OSS Desk</option>
                  <option value="Executive Management">Executive Management</option>
                  <option value="Legal & Compliance">Legal & Compliance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Assigned Privilege Level *
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRole)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                >
                  <option value="STANDARD_ADMIN">Standard Admin (Requires dual-control for deletions)</option>
                  <option value="SUPER_ADMIN">Super Admin (Full CRUD + Sign-off authority)</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
 className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
 className="px-4 py-2 bg-[#023A23] hover:bg-[#023A23]/90 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Send Invite & Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Confirmation & Credentials Modal */}
      {inviteResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 flex items-center justify-between bg-gray-50/70 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#28B674]" />
                <h3 className="font-bold text-[#023A23] text-base">
                  Administrator Provisioned
                </h3>
              </div>
              <button
                onClick={() => setInviteResult(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              {inviteResult.emailSent ? (
                <div className="p-3 rounded-lg bg-emerald-50 text-emerald-800 text-xs flex items-start gap-2">
                  <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>
                    An invitation email with login instructions has been sent to <strong>{inviteResult.email}</strong>.
                  </span>
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-amber-50 text-amber-900 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-[#E77227]" />
                  <span>
                    Account created, but email delivery was skipped ({inviteResult.emailReason || 'SMTP not configured'}). Copy and share the credentials below directly.
                  </span>
                </div>
              )}

              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Name:</span>
                  <span className="font-semibold text-gray-900">{inviteResult.name}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Email:</span>
                  <span className="font-semibold text-gray-900">{inviteResult.email}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-500">Temporary Password:</span>
                  <code className="px-2 py-0.5 rounded bg-white border border-gray-200 font-mono font-semibold text-[#023A23]">
                    {inviteResult.tempPassword}
                  </code>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCopyCredentials}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  {copiedCredentials ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#28B674]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Credentials</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setInviteResult(null)}
                  className="px-4 py-2 rounded-lg bg-[#023A23] text-white text-xs font-semibold hover:bg-[#023A23]/90 transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Delete Admin Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="p-6">
              <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-4">
                <AlertTriangle className="w-6 h-6" />
              </div>

              <h3 className="text-lg font-bold text-[#023A23]">
                Remove Administrator Account?
              </h3>
              <p className="text-sm text-gray-600 mt-2">
                You are about to permanently remove <span className="font-semibold text-gray-900">{deleteTarget.name}</span> ({deleteTarget.email}). They will immediately lose all access to the Admin Portal.
              </p>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteUser}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Remove Account
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Administrator Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 flex items-center justify-between bg-gray-50/70 border-b border-gray-100">
              <h3 className="font-bold text-[#023A23] text-lg">
                Edit Administrator Account
              </h3>
              <button
                onClick={() => setEditingUser(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditUser} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Official Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Department *
                </label>
                <select
                  value={editDepartment}
                  onChange={(e) => setEditDepartment(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                >
                  <option value="Investment Promotion">Investment Promotion</option>
                  <option value="Supply Chain & Procurement">Supply Chain &amp; Procurement</option>
                  <option value="Enterprise & OSS Desk">Enterprise &amp; OSS Desk</option>
                  <option value="Executive Management">Executive Management</option>
                  <option value="Executive Governance & Investments">Executive Governance &amp; Investments</option>
                  <option value="Legal & Compliance">Legal &amp; Compliance</option>
                </select>
              </div>

              {editingUser.id !== user?.id && (
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                    Assigned Privilege Level *
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as AdminRole)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                  >
                    <option value="STANDARD_ADMIN">Standard Admin</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#023A23] hover:bg-[#023A23]/90 text-white rounded-lg text-sm font-semibold transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Administrator Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="px-6 py-4 flex items-center justify-between bg-gray-50/70 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-[#E77227]" />
                <h3 className="font-bold text-[#023A23] text-base">
                  Reset Password — {resetTarget.name}
                </h3>
              </div>
              <button
                onClick={() => setResetTarget(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDirectPasswordReset} className="p-6 space-y-4">
              <p className="text-xs text-gray-600 m-0">
                Set a new temporary password for <strong>{resetTarget.email}</strong> or dispatch a 30-minute self-service reset link.
              </p>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  New Temporary Password (min 8 chars) *
                </label>
                <input
                  type="text"
                  required
                  minLength={8}
                  value={resetPasswordValue}
                  onChange={(e) => setResetPasswordValue(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                />
              </div>

              {resetStatusMsg && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 break-words">
                  {resetStatusMsg}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  disabled={resetSubmitting}
                  onClick={handleSendPasswordResetLink}
                  className="px-3 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-50"
                >
                  Send Reset Link Email
                </button>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setResetTarget(null)}
                    className="px-3 py-2 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={resetSubmitting}
                    className="px-4 py-2 bg-[#E77227] hover:bg-[#d1631d] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {resetSubmitting ? 'Updating...' : 'Set New Password'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
