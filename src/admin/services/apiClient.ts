/**
 * Mpumalanga Nkomazi Special Economic Zone - Bespoke API Client
 * Seamlessly interfaces with our self-hosted Node.js + Express backend.
 * Automatically attaches JWT session tokens to requests.
 */

const API_BASE = import.meta.env.VITE_API_URL
  ? `${String(import.meta.env.VITE_API_URL).replace(/\/$/, '')}/api`
  : '/api';

export const getAuthToken = (): string | null => {
  return localStorage.getItem('nsez_auth_token');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('nsez_auth_token', token);
};

export const clearAuthToken = (): void => {
  localStorage.removeItem('nsez_auth_token');
};

const getHeaders = (isMultipart = false): HeadersInit => {
  const headers: Record<string, string> = {};
  if (!isMultipart) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getAuthToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const apiClient = {
  // Check backend server health
  async checkHealth(): Promise<{ online: boolean; message: string }> {
    try {
      const res = await fetch(`${API_BASE}/health`);
      if (res.ok) {
        const data = await res.json();
        return { online: true, message: data.entity || 'Connected' };
      }
      return { online: false, message: 'Backend returned non-200 status' };
    } catch {
      return { online: false, message: 'Backend server offline (running in frontend mock mode)' };
    }
  },

  // Auth
  async login(email: string, password: string, role?: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role })
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Login failed' }));
      const err: any = new Error(error.error || 'Authentication error');
      err.status = res.status;
      throw err;
    }
    const data = await res.json();
    if (data.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  async verifyTwoFactorLogin(tempToken: string, code: string) {
    const res = await fetch(`${API_BASE}/auth/login/verify-2fa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tempToken, code })
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: '2FA verification failed' }));
      throw new Error(error.error || 'Invalid 2FA code');
    }
    const data = await res.json();
    if (data.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  async setupTwoFactor() {
    const res = await fetch(`${API_BASE}/auth/2fa/setup`, {
      method: 'POST',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to start 2FA setup');
    return res.json();
  },

  async enableTwoFactor(secret: string, code: string) {
    const res = await fetch(`${API_BASE}/auth/2fa/enable`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ secret, code })
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Invalid code' }));
      throw new Error(error.error || 'Failed to enable 2FA');
    }
    return res.json();
  },

  async disableTwoFactor() {
    const res = await fetch(`${API_BASE}/auth/2fa/disable`, {
      method: 'POST',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to disable 2FA');
    return res.json();
  },

  async updateProfile(data: { name?: string; email?: string; department?: string; password?: string }) {
    const res = await fetch(`${API_BASE}/auth/me`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Failed to update profile' }));
      throw new Error(error.error || 'Failed to update profile');
    }
    const result = await res.json();
    if (result.token) {
      setAuthToken(result.token);
    }
    return result;
  },

  async forgotPassword(email: string) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, origin: window.location.origin })
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(error.error || 'Failed to dispatch reset link');
    }
    return res.json();
  },

  async resetPassword(token: string, newPassword: string) {
    const res = await fetch(`${API_BASE}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, newPassword })
    });
    if (!res.ok) {
      const error = await res.json().catch(() => ({ error: 'Reset failed' }));
      throw new Error(error.error || 'Failed to reset password');
    }
    return res.json();
  },

  // Tenders
  async getTenders(status?: string) {
    const url = status ? `${API_BASE}/tenders?status=${status}` : `${API_BASE}/tenders`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch tenders');
    return res.json();
  },

  async createTender(data: any) {
    const res = await fetch(`${API_BASE}/tenders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create tender');
    return res.json();
  },

  async updateTender(id: string, data: any) {
    const res = await fetch(`${API_BASE}/tenders/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update tender');
    return res.json();
  },

  async deleteTender(id: string, reason?: string) {
    const res = await fetch(`${API_BASE}/tenders/${id}/delete`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ reason })
    });
    if (!res.ok) throw new Error('Failed to process deletion');
    return res.json();
  },

  // Investment Listings
  async getListings(status?: string) {
    const url = status ? `${API_BASE}/listings?status=${status}` : `${API_BASE}/listings`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch listings');
    return res.json();
  },

  async createListing(data: any) {
    const res = await fetch(`${API_BASE}/listings`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create listing');
    return res.json();
  },

  async updateListing(id: string, data: any) {
    const res = await fetch(`${API_BASE}/listings/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update listing');
    return res.json();
  },

  async deleteListing(id: string, reason?: string) {
    const res = await fetch(`${API_BASE}/listings/${id}/delete`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ reason })
    });
    if (!res.ok) throw new Error('Failed to process listing deletion');
    return res.json();
  },

  // Approvals (Super Admin)
  async getApprovals(status?: string) {
    const url = status ? `${API_BASE}/approvals?status=${status}` : `${API_BASE}/approvals`;
    const res = await fetch(url, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch approvals');
    return res.json();
  },

  async approveRequest(id: string) {
    const res = await fetch(`${API_BASE}/approvals/${id}/approve`, {
      method: 'POST',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to approve request');
    return res.json();
  },

  async rejectRequest(id: string, reason?: string) {
    const res = await fetch(`${API_BASE}/approvals/${id}/reject`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ reason })
    });
    if (!res.ok) throw new Error('Failed to reject request');
    return res.json();
  },

  // Audit Logs
  async getAuditLogs(limit = 100) {
    const res = await fetch(`${API_BASE}/audit?limit=${limit}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  },

  // File Upload (Bespoke Disk Storage via multer)
  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      headers: getHeaders(true),
      body: formData
    });
    if (!res.ok) throw new Error('File upload failed');
    return res.json(); // { url: '/uploads/...', filename, size }
  },

  // Site Settings
  async getSettings() {
    const res = await fetch(`${API_BASE}/settings`);
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  async updateSettings(data: any) {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update settings');
    return res.json();
  },

  // Inquiries
  async submitInquiry(data: any) {
    const res = await fetch(`${API_BASE}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to submit inquiry');
    return res.json();
  },

  async getInquiries() {
    const res = await fetch(`${API_BASE}/inquiries`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch inquiries');
    return res.json();
  },

  async updateInquiryStatus(id: string, status: string) {
    const res = await fetch(`${API_BASE}/inquiries/${id}/status`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('Failed to update inquiry status');
    return res.json();
  },

  // Resources
  async getResources() {
    const res = await fetch(`${API_BASE}/resources`);
    if (!res.ok) throw new Error('Failed to fetch resources');
    return res.json();
  },

  async createResource(data: any) {
    const res = await fetch(`${API_BASE}/resources`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create resource');
    return res.json();
  },

  async deleteResource(id: string) {
    const res = await fetch(`${API_BASE}/resources/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete resource');
    return res.json();
  },

  // News & Media
  async getNews() {
    const res = await fetch(`${API_BASE}/news`);
    if (!res.ok) throw new Error('Failed to fetch news');
    return res.json();
  },

  async createNews(data: any) {
    const res = await fetch(`${API_BASE}/news`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to publish news');
    return res.json();
  },

  async updateNews(id: string, data: any) {
    const res = await fetch(`${API_BASE}/news/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update news');
    return res.json();
  },

  async deleteNews(id: string) {
    const res = await fetch(`${API_BASE}/news/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete news');
    return res.json();
  },

  // Careers
  async getCareers() {
    const res = await fetch(`${API_BASE}/careers`);
    if (!res.ok) throw new Error('Failed to fetch careers');
    return res.json();
  },

  async createCareer(data: any) {
    const res = await fetch(`${API_BASE}/careers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create career opening');
    return res.json();
  },

  async updateCareer(id: string, data: any) {
    const res = await fetch(`${API_BASE}/careers/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update career opening');
    return res.json();
  },

  async deleteCareer(id: string) {
    const res = await fetch(`${API_BASE}/careers/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete career opening');
    return res.json();
  },

  // Users (Super Admin)
  async getUsers() {
    const res = await fetch(`${API_BASE}/users`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch users');
    return res.json();
  },

  async createUser(data: any) {
    const res = await fetch(`${API_BASE}/users`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to provision user');
    return res.json();
  },

  async updateUser(
    id: string,
    data: { name?: string; email?: string; department?: string; role?: string; status?: string }
  ) {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to update user');
    return res.json();
  },

  async adminResetUserPassword(id: string, newPassword: string) {
    const res = await fetch(`${API_BASE}/users/${id}/reset-password`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ newPassword })
    });
    if (!res.ok) throw new Error('Failed to reset user password');
    return res.json();
  },

  async adminResetUserTwoFactor(id: string) {
    const res = await fetch(`${API_BASE}/users/${id}/2fa/reset`, {
      method: 'POST',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to reset user 2FA');
    return res.json();
  },

  async deleteUser(id: string) {
    const res = await fetch(`${API_BASE}/users/${id}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    if (!res.ok) throw new Error('Failed to delete user');
    return res.json();
  }
};
