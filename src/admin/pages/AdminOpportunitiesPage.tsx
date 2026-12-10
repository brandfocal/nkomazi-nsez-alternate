import React, { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient';
import {
  Briefcase,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Clock,
  X,
  Filter,
  ShieldAlert,
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  loadFromStorage,
  saveToStorage,
  INITIAL_OPPORTUNITIES,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS
} from '../mockData';
import { OpportunityItem, ApprovalRequest, AuditLog } from '../types';
import { paginateItems } from '../components/AdminPagination';
import { AdminTableCard } from '../components/AdminTable';

export const AdminOpportunitiesPage: React.FC = () => {
  const { user, isSuperAdmin } = useAdminAuth();

  const [opportunities, setOpportunities] = useState<OpportunityItem[]>(() =>
    loadFromStorage('opportunities', INITIAL_OPPORTUNITIES)
  );
  const [approvals, setApprovals] = useState<ApprovalRequest[]>(() =>
    loadFromStorage('approvals', INITIAL_APPROVALS)
  );
  const [search, setSearch] = useState('');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, sectorFilter]);

  // Modal states
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<OpportunityItem | null>(null);
  const [deletionTarget, setDeletionTarget] = useState<OpportunityItem | null>(null);
  const [deletionReason, setDeletionReason] = useState('');
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  // Form states for Create/Edit
  const [formTitle, setFormTitle] = useState('');
  const [formRef, setFormRef] = useState('');
  const [formSector, setFormSector] = useState<OpportunityItem['sector']>('Agro-processing');
  const [formValue, setFormValue] = useState('');
  const [formHectares, setFormHectares] = useState('');
  const [formLocation, setFormLocation] = useState('');
  const [formRentalRate, setFormRentalRate] = useState('');
  const [formLeaseTerms, setFormLeaseTerms] = useState('');
  const [formAvailability, setFormAvailability] = useState<NonNullable<OpportunityItem['availabilityStatus']>>('Available');
  const [formZoning, setFormZoning] = useState('');
  const [formInfrastructure, setFormInfrastructure] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formEnabled, setFormEnabled] = useState(true);
  const [formDescription, setFormDescription] = useState('');

  const parseInfrastructure = (raw: unknown): string[] => {
    if (Array.isArray(raw)) return raw.map(String).filter(Boolean);
    if (typeof raw === 'string' && raw.trim()) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
      } catch {
        // Fallback to comma-separated string
      }
      return raw.split(',').map(s => s.trim()).filter(Boolean);
    }
    return ['Bulk 3-Phase Power', 'Potable & Process Water', 'Heavy-Vehicle Access', '24/7 Estate Security'];
  };

  const showNotification = (msg: string) => {
    setFeedbackNotice(msg);
    setTimeout(() => setFeedbackNotice(null), 4000);
  };

  const syncOpportunities = (updated: OpportunityItem[]) => {
    setOpportunities(updated);
    saveToStorage('opportunities', updated);
    window.dispatchEvent(new Event('nkomazi_storage_update'));
  };

  const syncApprovals = (updated: ApprovalRequest[]) => {
    setApprovals(updated);
    saveToStorage('approvals', updated);
    window.dispatchEvent(new Event('nkomazi_storage_update'));
  };

  useEffect(() => {
    apiClient.getListings().then((data) => {
      if (Array.isArray(data) && data.length > 0) {
        const mapped: OpportunityItem[] = data.map((d: any) => ({
          id: d.id,
          referenceNumber: d.referenceNumber || `MNSEZ-${String(d.id).slice(0, 6).toUpperCase()}`,
          title: d.title,
          sector: d.sector || 'Agro-processing',
          investmentValue: d.value || d.rentalRate || d.investmentValue || 'POA',
          hectares: d.siteSize || d.hectares || 'Serviced Parcel',
          status: d.status === 'PUBLISHED' ? 'ACTIVE' : (d.status || 'ACTIVE'),
          location: d.location || 'Komatipoort Precinct',
          description: d.description || '',
          dateAdded: d.createdAt ? String(d.createdAt).split('T')[0] : new Date().toISOString().split('T')[0],
          infrastructure: parseInfrastructure(d.infrastructure),
          rentalRate: d.rentalRate || d.value || 'POA / Custom Lease Terms',
          leaseTerms: d.leaseTerms || '30–99 Year Ground Lease',
          zoning: d.zoning || `${d.sector || 'Industrial'} Hub`,
          availabilityStatus: d.availabilityStatus || d.stage || 'Available',
          imageUrl: d.imageUrl || undefined,
          enabled: d.enabled !== false,
        }));
        setOpportunities(mapped);
        saveToStorage('opportunities', mapped);
      }
    }).catch(() => {});
  }, []);

  const addAuditLog = (action: string, target: string) => {
    const logs = loadFromStorage<AuditLog[]>('audit_logs', INITIAL_AUDIT_LOGS);
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      userName: user?.name || 'Administrator',
      userRole: user?.role || 'STANDARD_ADMIN',
      action,
      target,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      ipAddress: '196.25.1.42'
    };
    saveToStorage('audit_logs', [newLog, ...logs]);
  };

  const resetForm = () => {
    setFormTitle('');
    setFormRef('');
    setFormSector('Agro-processing');
    setFormValue('');
    setFormHectares('');
    setFormLocation('');
    setFormRentalRate('');
    setFormLeaseTerms('30–99 Year Ground Lease');
    setFormAvailability('Available');
    setFormZoning('');
    setFormInfrastructure('Bulk 3-Phase Power, Potable Water, Fibre Connectivity, 24/7 Estate Security');
    setFormImageUrl('');
    setFormEnabled(true);
    setFormDescription('');
  };

  // Open Edit modal
  const handleStartEdit = (item: OpportunityItem) => {
    setEditingItem(item);
    setFormTitle(item.title);
    setFormRef(item.referenceNumber || '');
    setFormSector(item.sector);
    setFormValue(item.investmentValue || '');
    setFormHectares(item.hectares || '');
    setFormLocation(item.location || '');
    setFormRentalRate(item.rentalRate || item.investmentValue || '');
    setFormLeaseTerms(item.leaseTerms || '30–99 Year Ground Lease');
    setFormAvailability(item.availabilityStatus || 'Available');
    setFormZoning(item.zoning || '');
    setFormInfrastructure((item.infrastructure || []).join(', '));
    setFormImageUrl(item.imageUrl || '');
    setFormEnabled(item.enabled !== false);
    setFormDescription(item.description || '');
  };

  // Toggle listing visibility on public website
  const handleToggleEnabled = (item: OpportunityItem) => {
    const nextEnabled = item.enabled === false;
    const updated = opportunities.map(o =>
      o.id === item.id ? { ...o, enabled: nextEnabled } : o
    );
    syncOpportunities(updated);
    apiClient.updateListing(item.id, { enabled: nextEnabled }).catch(() => {});
    addAuditLog(nextEnabled ? 'ENABLED_LISTING' : 'DISABLED_LISTING', item.title);
    showNotification(`"${item.title}" ${nextEnabled ? 'switched ON (visible on Investor Hub)' : 'switched OFF (hidden from Investor Hub)'}.`);
  };

  // Save Create or Edit
  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;

    const infraArray = formInfrastructure
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const resolvedRental = formRentalRate.trim() || formValue.trim() || 'POA / Custom Lease Terms';
    const resolvedSize = formHectares.trim() || 'Serviced Industrial Parcel';
    const resolvedLocation = formLocation.trim() || 'Komatipoort Primary Precinct';
    const resolvedLeaseTerms = formLeaseTerms.trim() || '30–99 Year Ground Lease';

    if (editingItem) {
      // Update existing
      const updated = opportunities.map(o =>
        o.id === editingItem.id
          ? {
              ...o,
              referenceNumber: formRef.trim() || o.referenceNumber,
              title: formTitle,
              sector: formSector,
              investmentValue: formValue.trim() || resolvedRental,
              hectares: resolvedSize,
              location: resolvedLocation,
              rentalRate: resolvedRental,
              leaseTerms: resolvedLeaseTerms,
              availabilityStatus: formAvailability,
              zoning: formZoning.trim() || `${formSector} Industrial Hub`,
              infrastructure: infraArray,
              imageUrl: formImageUrl.trim() || undefined,
              enabled: formEnabled,
              description: formDescription
            }
          : o
      );
      syncOpportunities(updated);
      apiClient.updateListing(editingItem.id, {
        referenceNumber: formRef.trim() || editingItem.referenceNumber,
        title: formTitle,
        sector: formSector,
        value: formValue.trim() || resolvedRental,
        siteSize: resolvedSize,
        location: resolvedLocation,
        rentalRate: resolvedRental,
        leaseTerms: resolvedLeaseTerms,
        availabilityStatus: formAvailability,
        zoning: formZoning.trim() || `${formSector} Industrial Hub`,
        infrastructure: infraArray,
        imageUrl: formImageUrl.trim() || null,
        enabled: formEnabled,
        description: formDescription
      }).catch(() => {});
      addAuditLog('EDITED_OPPORTUNITY', `Property ${formTitle}`);
      showNotification(`"${formTitle}" successfully updated.`);
      setEditingItem(null);
    } else {
      // Create new
      const tempId = `prop-${Date.now()}`;
      const newItem: OpportunityItem = {
        id: tempId,
        referenceNumber: formRef.trim() || `MNSEZ-PROP-${String(opportunities.length + 1).padStart(2, '0')}`,
        title: formTitle,
        sector: formSector,
        investmentValue: formValue.trim() || resolvedRental,
        hectares: resolvedSize,
        location: resolvedLocation,
        rentalRate: resolvedRental,
        leaseTerms: resolvedLeaseTerms,
        availabilityStatus: formAvailability,
        zoning: formZoning.trim() || `${formSector} Industrial Hub`,
        infrastructure: infraArray,
        imageUrl: formImageUrl.trim() || undefined,
        enabled: formEnabled,
        description: formDescription,
        status: isSuperAdmin ? 'ACTIVE' : 'PENDING_APPROVAL',
        dateAdded: new Date().toISOString().split('T')[0]
      };

      if (!isSuperAdmin) {
        const newApproval: ApprovalRequest = {
          id: `appr-${Date.now()}`,
          itemType: 'OPPORTUNITY',
          action: 'PUBLISH',
          itemId: newItem.id,
          itemTitle: newItem.title,
          requestedBy: `${user?.name} (Standard Admin)`,
          requestedByEmail: user?.email || '',
          requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
          reason: 'New property listing submitted for public portal launch.',
          status: 'PENDING'
        };
        syncApprovals([newApproval, ...approvals]);
        showNotification(`Property listing created and submitted to Super Admin for publication approval.`);
      } else {
        showNotification(`New property "${formTitle}" published directly to the live website.`);
      }

      const nextList = [newItem, ...opportunities];
      syncOpportunities(nextList);
      apiClient.createListing({
        referenceNumber: newItem.referenceNumber,
        title: newItem.title,
        sector: newItem.sector,
        value: newItem.investmentValue,
        siteSize: newItem.hectares,
        location: newItem.location,
        rentalRate: newItem.rentalRate,
        leaseTerms: newItem.leaseTerms,
        availabilityStatus: newItem.availabilityStatus,
        zoning: newItem.zoning,
        infrastructure: newItem.infrastructure,
        imageUrl: newItem.imageUrl,
        enabled: newItem.enabled,
        description: newItem.description,
        status: newItem.status === 'ACTIVE' ? 'PUBLISHED' : 'PENDING_APPROVAL'
      }).then((created: any) => {
        if (created?.id) {
          const synced = nextList.map(o => (o.id === tempId ? { ...o, id: created.id } : o));
          syncOpportunities(synced);
        }
      }).catch(() => {});
      addAuditLog(isSuperAdmin ? 'CREATED_OPPORTUNITY' : 'SUBMITTED_OPPORTUNITY', `Property ${formTitle}`);
      setIsCreateOpen(false);
    }

    resetForm();
  };

  // Handle Delete trigger
  const handleDeleteClick = (item: OpportunityItem) => {
    setDeletionTarget(item);
    setDeletionReason('');
  };

  // Confirm Delete
  const handleConfirmDeletion = () => {
    if (!deletionTarget) return;

    if (isSuperAdmin) {
      // Super Admin: Direct permanent deletion
      const updated = opportunities.filter(o => o.id !== deletionTarget.id);
      syncOpportunities(updated);
      apiClient.deleteListing(deletionTarget.id, deletionReason).catch(() => {});
      addAuditLog('DELETED_OPPORTUNITY_PERMANENT', `Removed ${deletionTarget.title}`);
      showNotification(`Opportunity "${deletionTarget.title}" permanently removed from live website.`);
    } else {
      // Standard Admin: Mark as pending deletion and queue approval
      const updatedOpps = opportunities.map(o =>
        o.id === deletionTarget.id ? { ...o, status: 'PENDING_APPROVAL' as const, pendingAction: 'DELETE' as const } : o
      );
      syncOpportunities(updatedOpps);
      apiClient.deleteListing(deletionTarget.id, deletionReason).catch(() => {});

      const newApproval: ApprovalRequest = {
        id: `appr-${Date.now()}`,
        itemType: 'OPPORTUNITY',
        action: 'DELETE',
        itemId: deletionTarget.id,
        itemTitle: deletionTarget.title,
        requestedBy: `${user?.name} (Standard Admin)`,
        requestedByEmail: user?.email || '',
        requestedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
        reason: deletionReason || 'Requested removal from public portal.',
        status: 'PENDING'
      };
      syncApprovals([newApproval, ...approvals]);
      addAuditLog('REQUESTED_DELETION', `Deletion request for ${deletionTarget.title}`);
      showNotification(`Deletion request queued. Super Admin notification dispatched for sign-off.`);
    }

    setDeletionTarget(null);
  };

  // Filtered list
  const filtered = opportunities.filter(item => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());
    const matchesSector = sectorFilter === 'ALL' || item.sector === sectorFilter;
    return matchesSearch && matchesSector;
  });

  return (
    <div className="space-y-6">
      {/* Feedback banner */}
      {feedbackNotice && (
 <div className="p-3.5 rounded-xl bg-emerald-500 text-[#023A23] font-bold text-xs flex items-center gap-2 shadow-lg animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 size={16} />
          <span>{feedbackNotice}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#023A23]">
            Property Listings &amp; Opportunities
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Add, edit, toggle visibility, or remove serviced industrial property listings displayed on the Investor Hub.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingItem(null);
            resetForm();
            setIsCreateOpen(true);
          }}
 className="inline-flex items-center gap-2 bg-[#28B674] hover:bg-[#22a166] text-[#023A23] font-bold text-xs uppercase tracking-wider py-2.5 px-4 rounded-lg shadow-sm transition-colors cursor-pointer"
        >
          <Plus size={16} />
          <span>Add Property</span>
        </button>
      </div>

      {/* Search & Filters */}
 <div className="bg-white p-4 rounded-xl shadow-sm flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search size={16} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search by title, location, or keyword..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-[#28B674] focus:ring-1 focus:ring-[#28B674]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter size={15} className="text-gray-400" />
          <select
            value={sectorFilter}
            onChange={e => setSectorFilter(e.target.value)}
            className="w-full sm:w-auto text-xs border border-gray-200 rounded-lg py-2 px-3 bg-white text-gray-700"
          >
            <option value="ALL">All Sectors</option>
            <option value="Agro-processing">Agro-processing</option>
            <option value="Logistics & Warehousing">Logistics & Warehousing</option>
            <option value="Manufacturing">Manufacturing</option>
            <option value="Green Economy">Green Economy</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>
      </div>

      {/* Opportunities Data Table */}
      <AdminTableCard
        columns={[
          { label: 'Opportunity' },
          { label: 'Sector' },
          { label: 'Value / Size' },
          { label: 'Location' },
          { label: 'Status' },
          { label: 'Actions', align: 'right' }
        ]}
        totalItems={filtered.length}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        emptyMessage="No investment opportunities match your criteria."
      >
        {paginateItems(filtered, currentPage).map(opp => (
          <tr key={opp.id} className="hover:bg-gray-50/80 transition-colors">
            <td className="py-3.5 px-4 font-semibold text-[#023A23] max-w-xs">
              <div>{opp.title}</div>
              <div className="text-xs text-gray-500 line-clamp-1 mt-0.5 font-normal">
                {opp.description}
              </div>
            </td>
            <td className="py-3.5 px-4">
              <span className="text-xs font-semibold text-gray-700">
                {opp.sector}
              </span>
            </td>
            <td className="py-3.5 px-4">
              <div className="font-bold text-[#023A23]">{opp.rentalRate || opp.investmentValue}</div>
              <div className="text-xs text-gray-500">{opp.hectares}</div>
            </td>
            <td className="py-3.5 px-4 text-xs text-gray-600">{opp.location}</td>
            <td className="py-3.5 px-4">
              {opp.enabled === false ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                  <EyeOff size={11} /> Hidden
                </span>
              ) : opp.status === 'ACTIVE' ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  <CheckCircle2 size={11} /> {opp.availabilityStatus || 'Live Active'}
                </span>
              ) : null}
              {opp.status === 'PENDING_APPROVAL' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">
                  <Clock size={11} /> Awaiting Sign-off
                </span>
              )}
              {opp.status === 'DRAFT' && opp.enabled !== false && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700">
                  Draft
                </span>
              )}
            </td>
            <td className="py-3.5 px-4 text-right whitespace-nowrap">
              <div className="flex items-center justify-end gap-1.5">
                <button
                  onClick={() => handleToggleEnabled(opp)}
                  title={opp.enabled === false ? 'Switch On (Show on Investor Hub)' : 'Switch Off (Hide from Investor Hub)'}
                  className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                    opp.enabled === false
                      ? 'text-gray-400 hover:text-emerald-700 hover:bg-emerald-50'
                      : 'text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  {opp.enabled === false ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
                <button
                  onClick={() => handleStartEdit(opp)}
                  title="Edit Property"
                  className="p-1.5 rounded-md text-gray-500 hover:text-[#023A23] hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  onClick={() => handleDeleteClick(opp)}
                  title={isSuperAdmin ? 'Permanently Delete' : 'Request Deletion Approval'}
                  className="p-1.5 rounded-md text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </AdminTableCard>

      {/* ─── Create / Edit Modal ────────────────────────────────────────── */}
      {(isCreateOpen || editingItem) && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
 <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-[#023A23]">
                {editingItem ? 'Edit Property Listing' : 'New Property Listing'}
              </h3>
              <button
                onClick={() => {
                  setIsCreateOpen(false);
                  setEditingItem(null);
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveForm} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Property / Parcel Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Agro-Processing Serviced Industrial Parcels"
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Reference No.</label>
                  <input
                    type="text"
                    placeholder="e.g. MNSEZ-PROP-07"
                    value={formRef}
                    onChange={e => setFormRef(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Sector / Category *</label>
                  <select
                    value={formSector}
                    onChange={e => setFormSector(e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674] bg-white"
                  >
                    <option value="Agro-processing">Agro-processing</option>
                    <option value="Logistics & Warehousing">Logistics & Warehousing</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Green Economy">Green Economy</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Availability Status *</label>
                  <select
                    value={formAvailability}
                    onChange={e => setFormAvailability(e.target.value as any)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674] bg-white"
                  >
                    <option value="Available">Available</option>
                    <option value="Phase 1 Allocation">Phase 1 Allocation</option>
                    <option value="Pre-Leasing">Pre-Leasing</option>
                    <option value="EOI Open">EOI Open</option>
                    <option value="Coming Soon">Coming Soon</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Site Size *</label>
                  <input
                    type="text"
                    placeholder="e.g. 2.5 Ha – 12.0 Ha or 3,500 m² GLA"
                    value={formHectares}
                    onChange={e => setFormHectares(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Location / Precinct *</label>
                  <input
                    type="text"
                    placeholder="e.g. Zone 1A · Agro-Industrial Hub"
                    value={formLocation}
                    onChange={e => setFormLocation(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Rental Rate</label>
                  <input
                    type="text"
                    placeholder="e.g. From R45 / m² p.m. (indicative)"
                    value={formRentalRate}
                    onChange={e => setFormRentalRate(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Lease Terms</label>
                  <input
                    type="text"
                    placeholder="e.g. 30–99 Year Ground Lease"
                    value={formLeaseTerms}
                    onChange={e => setFormLeaseTerms(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Zoning &amp; Land Use</label>
                  <input
                    type="text"
                    placeholder="e.g. Special Industrial / Agro-Processing Hub"
                    value={formZoning}
                    onChange={e => setFormZoning(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-gray-700 mb-1">Property Image Path / URL</label>
                  <input
                    type="text"
                    placeholder="e.g. /agro-processing.jpg (optional)"
                    value={formImageUrl}
                    onChange={e => setFormImageUrl(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Serviced Infrastructure (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Bulk 3-Phase Power, Potable Water, Effluent Tie-in, Fibre"
                  value={formInfrastructure}
                  onChange={e => setFormInfrastructure(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Description &amp; Scope</label>
                <textarea
                  rows={3}
                  placeholder="Key technical attributes, utilities, incentives and investor requirements..."
                  value={formDescription}
                  onChange={e => setFormDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:border-[#28B674]"
                />
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formEnabled}
                  onChange={e => setFormEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#28B674] rounded"
                />
                <span className="font-semibold text-gray-700">
                  Switch listing ON (display on Investor Hub property section)
                </span>
              </label>

              {!isSuperAdmin && !editingItem && (
 <div className="p-2.5 rounded-lg bg-amber-50 text-amber-800 text-[11px] flex items-start gap-2">
                  <ShieldAlert size={14} className="mt-0.5 flex-shrink-0" />
                  <span>
                    As a <strong>Standard Admin</strong>, this new property will be saved with status <em>Awaiting Sign-off</em> and queued for Super Admin approval before going live.
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false);
                    setEditingItem(null);
                  }}
 className="px-4 py-2 rounded-lg text-gray-700 font-semibold text-xs hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
 className="px-5 py-2 rounded-lg bg-[#28B674] hover:bg-[#22a166] text-[#023A23] font-bold text-xs uppercase tracking-wider"
                >
                  {editingItem ? 'Save Changes' : isSuperAdmin ? 'Publish Property' : 'Submit for Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── Deletion Confirmation / Approval Request Modal ────────────── */}
      {deletionTarget && (
 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
 <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-red-600 mb-3">
 <div className="p-2.5 rounded-full bg-red-100">
                <AlertTriangle size={24} />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">
                  {isSuperAdmin ? 'Confirm Permanent Deletion' : 'Submit Deletion Request'}
                </h3>
                <div className="text-[11px] text-gray-500">
                  {isSuperAdmin ? 'Executive Sign-off Action' : 'Requires Super Admin Approval'}
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed mb-4">
              {isSuperAdmin
                ? `You have Super Admin authority. Deleting "${deletionTarget.title}" will permanently remove it from the live website and database immediately.`
                : `You are logged in as Standard Admin. To prevent accidental data loss or unauthorized removals, deletions must be submitted with a reason for Super Admin approval.`}
            </p>

            {!isSuperAdmin && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Reason for Deletion *
                </label>
                <textarea
                  rows={2}
                  required
                  placeholder="e.g. Investor has withdrawn application; superseded by new parcel..."
                  value={deletionReason}
                  onChange={e => setDeletionReason(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#023A23]/20 focus:border-[#023A23]"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setDeletionTarget(null)}
 className="px-4 py-2 rounded-lg text-gray-700 font-semibold text-xs hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeletion}
 className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider"
              >
                {isSuperAdmin ? 'Permanently Delete' : 'Submit Deletion Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
