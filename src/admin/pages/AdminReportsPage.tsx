import React, { useState, useEffect, useMemo, useCallback } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  FileSpreadsheet,
  FileDown,
  Search,
  Filter,
  Calendar,
  RefreshCw,
  Columns3,
  CheckSquare,
  RotateCcw,
  FileBarChart2,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { apiClient } from '../services/apiClient';
import { AdminTableCard } from '../components/AdminTable';
import { paginateItems } from '../components/AdminPagination';
import {
  STORAGE_KEYS,
  INITIAL_OPPORTUNITIES,
  INITIAL_TENDERS,
  INITIAL_NEWS,
  INITIAL_CAREERS,
  INITIAL_RESOURCES,
  INITIAL_APPROVALS,
  INITIAL_INQUIRIES,
  INITIAL_AUDIT_LOGS,
  INITIAL_USERS,
  loadFromStorage,
} from '../mockData';

type DatasetKey =
  | 'opportunities'
  | 'tenders'
  | 'news'
  | 'careers'
  | 'resources'
  | 'approvals'
  | 'inquiries'
  | 'audit'
  | 'users';

interface ReportColumn {
  key: string;
  label: string;
}

interface ReportDatasetConfig {
  key: DatasetKey;
  label: string;
  description: string;
  superAdminOnly?: boolean;
  columns: ReportColumn[];
  categoryLabel: string;
}

interface NormalizedRow {
  id: string;
  statusValue: string;
  categoryValue: string;
  dateKey: string;
  cells: Record<string, string>;
}

const DATASETS: ReportDatasetConfig[] = [
  {
    key: 'opportunities',
    label: 'Investment Opportunities',
    description: 'Pipeline projects, target sectors, investment values, and publication status.',
    categoryLabel: 'Sector',
    columns: [
      { key: 'title', label: 'Project Title' },
      { key: 'sector', label: 'Sector' },
      { key: 'value', label: 'Investment Value' },
      { key: 'location', label: 'Location' },
      { key: 'stage', label: 'Stage' },
      { key: 'status', label: 'Status' },
      { key: 'date', label: 'Date Added' },
    ],
  },
  {
    key: 'tenders',
    label: 'Tenders & Procurement',
    description: 'Active and closed RFPs, reference numbers, categories, and closing dates.',
    categoryLabel: 'Category',
    columns: [
      { key: 'refNo', label: 'Reference No' },
      { key: 'title', label: 'Tender Title' },
      { key: 'category', label: 'Category' },
      { key: 'closingDate', label: 'Closing Date' },
      { key: 'queriesEmail', label: 'Queries Email' },
      { key: 'status', label: 'Status' },
    ],
  },
  {
    key: 'news',
    label: 'News & Media Releases',
    description: 'Published articles, press releases, media statements, and dates.',
    categoryLabel: 'Category',
    columns: [
      { key: 'title', label: 'Headline' },
      { key: 'category', label: 'Category' },
      { key: 'date', label: 'Publish Date' },
      { key: 'readTime', label: 'Read Time' },
      { key: 'status', label: 'Status' },
    ],
  },
  {
    key: 'careers',
    label: 'Careers & Vacancies',
    description: 'Open vacancies, departments, contract types, and closing dates.',
    categoryLabel: 'Department',
    columns: [
      { key: 'title', label: 'Role Title' },
      { key: 'department', label: 'Department' },
      { key: 'type', label: 'Type' },
      { key: 'location', label: 'Location' },
      { key: 'closingDate', label: 'Closing Date' },
      { key: 'status', label: 'Status' },
    ],
  },
  {
    key: 'resources',
    label: 'Investor Resources (PDFs)',
    description: 'Downloadable investor guides, regulatory docs, file formats, and download counts.',
    categoryLabel: 'Category',
    columns: [
      { key: 'title', label: 'Document Title' },
      { key: 'category', label: 'Category' },
      { key: 'format', label: 'Format' },
      { key: 'size', label: 'File Size' },
      { key: 'downloads', label: 'Downloads' },
      { key: 'status', label: 'Status' },
      { key: 'date', label: 'Updated' },
    ],
  },
  {
    key: 'approvals',
    label: 'Approval Centre',
    description: 'Dual-control governance queue, requested actions, reviewers, and outcomes.',
    categoryLabel: 'Item Type',
    columns: [
      { key: 'itemTitle', label: 'Item Title' },
      { key: 'itemType', label: 'Module' },
      { key: 'action', label: 'Action' },
      { key: 'requestedBy', label: 'Requested By' },
      { key: 'requestedAt', label: 'Requested Date' },
      { key: 'status', label: 'Status' },
      { key: 'reviewedBy', label: 'Reviewed By' },
    ],
  },
  {
    key: 'inquiries',
    label: 'Inquiries & Submissions',
    description: 'Investor leads, tender queries, stakeholder messages, and response statuses.',
    categoryLabel: 'Inquiry Type',
    columns: [
      { key: 'name', label: 'Contact Name' },
      { key: 'email', label: 'Email' },
      { key: 'company', label: 'Organisation' },
      { key: 'type', label: 'Inquiry Type' },
      { key: 'status', label: 'Status' },
      { key: 'date', label: 'Submitted Date' },
    ],
  },
  {
    key: 'audit',
    label: 'Audit Trail & Compliance',
    description: 'Immutable POPIA governance trail of administrative actions and IP addresses.',
    superAdminOnly: true,
    categoryLabel: 'Role',
    columns: [
      { key: 'action', label: 'Action' },
      { key: 'target', label: 'Target' },
      { key: 'userName', label: 'Administrator' },
      { key: 'role', label: 'Role' },
      { key: 'ipAddress', label: 'IP Address' },
      { key: 'timestamp', label: 'Timestamp' },
    ],
  },
  {
    key: 'users',
    label: 'Admins & Permissions',
    description: 'Administrator roster, role assignments, account status, and 2FA activation.',
    superAdminOnly: true,
    categoryLabel: 'Role',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'email', label: 'Email' },
      { key: 'department', label: 'Department' },
      { key: 'role', label: 'Assigned Role' },
      { key: 'twoFactor', label: '2FA Status' },
      { key: 'status', label: 'Account Status' },
    ],
  },
];

function extractDateKey(raw?: string): string {
  if (!raw) return '';
  const isoMatch = String(raw).match(/\d{4}-\d{2}-\d{2}/);
  if (isoMatch) return isoMatch[0];
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return '';
}

export const AdminReportsPage: React.FC = () => {
  const { user, isSuperAdmin } = useAdminAuth();

  const availableDatasets = useMemo(
    () => DATASETS.filter((d) => !d.superAdminOnly || isSuperAdmin),
    [isSuperAdmin]
  );

  const [selectedDataset, setSelectedDataset] = useState<DatasetKey>('opportunities');
  const [rows, setRows] = useState<NormalizedRow[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters & Customisation
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedColumns, setSelectedColumns] = useState<string[]>(() =>
    DATASETS[0].columns.map((c) => c.key)
  );
  const [reportTitle, setReportTitle] = useState(
    'Mpumalanga Nkomazi Special Economic Zone — Investment Opportunities Report'
  );
  const [reportNotes, setReportNotes] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const activeConfig = useMemo(
    () => availableDatasets.find((d) => d.key === selectedDataset) || availableDatasets[0],
    [availableDatasets, selectedDataset]
  );

  // Reset filters & columns when dataset changes
  useEffect(() => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setCurrentPage(1);
    setSelectedColumns(activeConfig.columns.map((c) => c.key));
    setReportTitle(`Mpumalanga Nkomazi Special Economic Zone — ${activeConfig.label} Report`);
  }, [activeConfig]);

  const loadDataset = useCallback(async () => {
    setLoading(true);
    try {
      let normalized: NormalizedRow[] = [];

      if (selectedDataset === 'opportunities') {
        const apiData = await apiClient.getListings().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.OPPORTUNITIES, INITIAL_OPPORTUNITIES);
        normalized = list.map((item: any) => {
          const status = item.status || 'PUBLISHED';
          const date = extractDateKey(item.createdAt || item.dateAdded);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: item.sector || 'General',
            dateKey: date,
            cells: {
              title: item.title || '—',
              sector: item.sector || '—',
              value: item.value || item.investmentValue || '—',
              location: item.location || '—',
              stage: item.stage || 'Active',
              status,
              date: date || '—',
            },
          };
        });
      } else if (selectedDataset === 'tenders') {
        const apiData = await apiClient.getTenders().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.TENDERS, INITIAL_TENDERS);
        normalized = list.map((item: any) => {
          const status = item.status || 'OPEN';
          const date = extractDateKey(item.closingDate || item.createdAt || item.dateAdded);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: item.category || 'General',
            dateKey: date,
            cells: {
              refNo: item.refNo || '—',
              title: item.title || '—',
              category: item.category || '—',
              closingDate: item.closingDate || '—',
              queriesEmail: item.queriesEmail || 'tenders@nkomazisez.co.za',
              status,
            },
          };
        });
      } else if (selectedDataset === 'news') {
        const apiData = await apiClient.getNews().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.NEWS, INITIAL_NEWS);
        normalized = list.map((item: any) => {
          const status = item.status || (item.published ? 'PUBLISHED' : 'DRAFT');
          const date = extractDateKey(item.date || item.createdAt);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: item.category || 'News',
            dateKey: date,
            cells: {
              title: item.title || '—',
              category: item.category || '—',
              date: item.date || date || '—',
              readTime: item.readTime || '3 min read',
              status,
            },
          };
        });
      } else if (selectedDataset === 'careers') {
        const apiData = await apiClient.getCareers().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.CAREERS, INITIAL_CAREERS);
        normalized = list.map((item: any) => {
          const status = item.status || 'OPEN';
          const date = extractDateKey(item.closingDate || item.createdAt);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: item.department || item.category || 'General',
            dateKey: date,
            cells: {
              title: item.title || '—',
              department: item.department || '—',
              type: item.type || 'Permanent',
              location: item.location || 'Komatipoort',
              closingDate: item.closingDate || '—',
              status,
            },
          };
        });
      } else if (selectedDataset === 'resources') {
        const apiData = await apiClient.getResources().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.RESOURCES, INITIAL_RESOURCES);
        normalized = list.map((item: any) => {
          const status = item.status || 'PUBLISHED';
          const date = extractDateKey(item.updatedAt || item.createdAt);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: item.category || 'Resources',
            dateKey: date,
            cells: {
              title: item.title || '—',
              category: item.category || '—',
              format: item.format || 'PDF',
              size: item.size || item.fileSize || '—',
              downloads: String(item.downloads ?? item.downloadsCount ?? 0),
              status,
              date: date || '—',
            },
          };
        });
      } else if (selectedDataset === 'approvals') {
        const apiData = await apiClient.getApprovals().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.APPROVALS, INITIAL_APPROVALS);
        normalized = list.map((item: any) => {
          const status = item.status || 'PENDING';
          const date = extractDateKey(item.requestedAt || item.createdAt);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: item.itemType || 'OTHER',
            dateKey: date,
            cells: {
              itemTitle: item.itemTitle || '—',
              itemType: item.itemType || '—',
              action: item.action || '—',
              requestedBy: item.requestedBy || '—',
              requestedAt: date || item.requestedAt || '—',
              status,
              reviewedBy: item.reviewedBy || 'Pending Review',
            },
          };
        });
      } else if (selectedDataset === 'inquiries') {
        const apiData = await apiClient.getInquiries().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.INQUIRIES, INITIAL_INQUIRIES);
        normalized = list.map((item: any) => {
          const status = item.status || 'NEW';
          const date = extractDateKey(item.createdAt || item.submittedAt);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: item.type || 'GENERAL',
            dateKey: date,
            cells: {
              name: item.name || '—',
              email: item.email || '—',
              company: item.company || '—',
              type: item.type || '—',
              status,
              date: date || '—',
            },
          };
        });
      } else if (selectedDataset === 'audit') {
        const apiData = await apiClient.getAuditLogs(500).catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS);
        normalized = list.map((item: any) => {
          const role = item.role || item.userRole || 'ADMIN';
          const date = extractDateKey(item.timestamp || item.createdAt);
          return {
            id: String(item.id),
            statusValue: item.action || 'EVENT',
            categoryValue: role,
            dateKey: date,
            cells: {
              action: item.action || '—',
              target: item.target || '—',
              userName: item.userName || '—',
              role,
              ipAddress: item.ipAddress || '127.0.0.1',
              timestamp: item.timestamp ? new Date(item.timestamp).toLocaleString() : '—',
            },
          };
        });
      } else if (selectedDataset === 'users') {
        const apiData = await apiClient.getUsers().catch(() => null);
        const list = Array.isArray(apiData) && apiData.length > 0
          ? apiData
          : loadFromStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
        normalized = list.map((item: any) => {
          const status = item.status === 'SUSPENDED' || item.status === 'INACTIVE' ? 'SUSPENDED' : 'ACTIVE';
          const role = item.role || 'STANDARD_ADMIN';
          const date = extractDateKey(item.createdAt);
          return {
            id: String(item.id),
            statusValue: status,
            categoryValue: role,
            dateKey: date,
            cells: {
              name: item.name || '—',
              email: item.email || '—',
              department: item.department || 'Operations',
              role,
              twoFactor: item.twoFactorEnabled ? 'Activated' : 'Not Activated',
              status,
            },
          };
        });
      }

      setRows(normalized);
    } finally {
      setLoading(false);
    }
  }, [selectedDataset]);

  useEffect(() => {
    loadDataset();
  }, [loadDataset]);

  const statusOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.statusValue).filter(Boolean))).sort(),
    [rows]
  );

  const categoryOptions = useMemo(
    () => Array.from(new Set(rows.map((r) => r.categoryValue).filter(Boolean))).sort(),
    [rows]
  );

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (statusFilter !== 'ALL' && r.statusValue !== statusFilter) return false;
      if (categoryFilter !== 'ALL' && r.categoryValue !== categoryFilter) return false;
      if (dateFrom && (!r.dateKey || r.dateKey < dateFrom)) return false;
      if (dateTo && (!r.dateKey || r.dateKey > dateTo)) return false;
      if (q) {
        const matchesAny = Object.values(r.cells).some((val) =>
          val.toLowerCase().includes(q)
        );
        if (!matchesAny) return false;
      }
      return true;
    });
  }, [rows, searchQuery, statusFilter, categoryFilter, dateFrom, dateTo]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, categoryFilter, dateFrom, dateTo, selectedDataset]);

  const visibleColumns = useMemo(
    () => activeConfig.columns.filter((c) => selectedColumns.includes(c.key)),
    [activeConfig, selectedColumns]
  );

  const toggleColumn = (key: string) => {
    setSelectedColumns((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setDateFrom('');
    setDateTo('');
    setSelectedColumns(activeConfig.columns.map((c) => c.key));
  };

  const getAppliedFiltersSummary = () => {
    const parts: string[] = [];
    if (statusFilter !== 'ALL') parts.push(`Status: ${statusFilter}`);
    if (categoryFilter !== 'ALL') parts.push(`${activeConfig.categoryLabel}: ${categoryFilter}`);
    if (dateFrom || dateTo) parts.push(`Date: ${dateFrom || 'Start'} to ${dateTo || 'Present'}`);
    if (searchQuery.trim()) parts.push(`Search: "${searchQuery.trim()}"`);
    return parts.length > 0 ? parts.join(' | ') : 'None (All Records)';
  };

  const handleExportExcel = () => {
    if (filteredRows.length === 0 || visibleColumns.length === 0) return;

    const generatedAt = new Date().toLocaleString();
    const metaRows: (string | number)[][] = [
      [reportTitle || `${activeConfig.label} Report`],
      [`Prepared By: ${user?.name || 'Administrator'} (${user?.email || ''})`],
      [`Generated On: ${generatedAt}`],
      [`Filters Applied: ${getAppliedFiltersSummary()}`],
      [`Total Records: ${filteredRows.length}`],
    ];
    if (reportNotes.trim()) {
      metaRows.push([`Notes: ${reportNotes.trim()}`]);
    }
    metaRows.push([]);

    const headers = visibleColumns.map((c) => c.label);
    const dataRows = filteredRows.map((row) =>
      visibleColumns.map((col) => row.cells[col.key] || '')
    );

    const worksheet = XLSX.utils.aoa_to_sheet([...metaRows, headers, ...dataRows]);
    worksheet['!cols'] = visibleColumns.map((col) => ({
      wch: Math.max(col.label.length + 4, 18),
    }));

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, activeConfig.label.slice(0, 31));
    const dateSlug = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `nkomazi-${selectedDataset}-report-${dateSlug}.xlsx`);
  };

  const handleExportPdf = () => {
    if (filteredRows.length === 0 || visibleColumns.length === 0) return;

    const orientation = visibleColumns.length > 5 ? 'landscape' : 'portrait';
    const doc = new jsPDF({ orientation, unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();

    // Branded Top Banner (#023A23)
    doc.setFillColor(2, 58, 35);
    doc.rect(0, 0, pageWidth, 68, 'F');
    doc.setFillColor(242, 174, 55);
    doc.rect(0, 68, pageWidth, 3, 'F');

    doc.setTextColor(242, 174, 55);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('MPUMALANGA NKOMAZI SPECIAL ECONOMIC ZONE', 36, 24);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(15);
    doc.text(reportTitle || `${activeConfig.label} Report`, 36, 48);

    // Metadata Summary
    doc.setTextColor(55, 65, 81);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    let cursorY = 92;
    doc.text(`Section: ${activeConfig.label}   |   Total Records: ${filteredRows.length}`, 36, cursorY);
    cursorY += 14;
    doc.text(
      `Prepared By: ${user?.name || 'Administrator'}   |   Generated: ${new Date().toLocaleString()}`,
      36,
      cursorY
    );
    cursorY += 14;
    doc.text(`Filters: ${getAppliedFiltersSummary()}`, 36, cursorY);
    if (reportNotes.trim()) {
      cursorY += 14;
      const wrappedNotes = doc.splitTextToSize(`Notes: ${reportNotes.trim()}`, pageWidth - 72);
      doc.text(wrappedNotes, 36, cursorY);
      cursorY += wrappedNotes.length * 11;
    }

    autoTable(doc, {
      startY: cursorY + 10,
      head: [visibleColumns.map((c) => c.label)],
      body: filteredRows.map((row) => visibleColumns.map((col) => row.cells[col.key] || '')),
      theme: 'grid',
      styles: {
        fontSize: 8,
        cellPadding: 5,
        textColor: [31, 41, 55],
      },
      headStyles: {
        fillColor: [2, 58, 35],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [244, 246, 244],
      },
      margin: { left: 36, right: 36, bottom: 36 },
      didDrawPage: (data) => {
        const pageHeight = doc.internal.pageSize.getHeight();
        doc.setFontSize(8);
        doc.setTextColor(156, 163, 175);
        doc.text(
          `Mpumalanga Nkomazi Special Economic Zone Governance Portal • Page ${data.pageNumber}`,
          36,
          pageHeight - 16
        );
      },
    });

    const dateSlug = new Date().toISOString().slice(0, 10);
    doc.save(`nkomazi-${selectedDataset}-report-${dateSlug}.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#023A23] flex items-center gap-2.5">
            <FileBarChart2 className="w-6 h-6 text-[#28B674]" />
            Reports & Exports
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Compile, filter, customise columns, and export Excel or PDF reports for any portal section.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDataset}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Data
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            disabled={filteredRows.length === 0 || visibleColumns.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#28B674] hover:bg-[#22a166] text-[#023A23] font-bold text-xs transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel (.xlsx)
          </button>

          <button
            type="button"
            onClick={handleExportPdf}
            disabled={filteredRows.length === 0 || visibleColumns.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#023A23] hover:bg-[#023A23]/90 text-white font-semibold text-xs transition-colors shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FileDown className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Report Builder Configuration Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 space-y-5">
        {/* Row 1: Area Selector + Report Title */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              1. Portal Area / Dataset
            </label>
            <select
              value={selectedDataset}
              onChange={(e) => setSelectedDataset(e.target.value as DatasetKey)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white text-gray-800 font-medium"
            >
              {availableDatasets.map((ds) => (
                <option key={ds.key} value={ds.key}>
                  {ds.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-gray-500 mt-1 mb-0">{activeConfig.description}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-1.5">
              2. Custom Report Title
            </label>
            <input
              type="text"
              value={reportTitle}
              onChange={(e) => setReportTitle(e.target.value)}
              placeholder="Enter custom report heading..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-800"
            />
            <p className="text-[11px] text-gray-500 mt-1 mb-0">
              Appears at the top of both Excel and PDF exports.
            </p>
          </div>
        </div>

        {/* Row 2: Search, Status, Category, Date Range */}
        <div className="pt-4 border-t border-gray-100">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-[#28B674]" />
              3. Filter Records
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-[#023A23] cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Filters & Columns
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative lg:col-span-2">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across all columns..."
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white"
            >
              <option value="ALL">All Statuses</option>
              {statusOptions.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white"
            >
              <option value="ALL">All {activeConfig.categoryLabel}s</option>
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-3">
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                From Date
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                To Date
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-700"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Custom Columns + Notes */}
        <div className="pt-4 border-t border-gray-100 grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                <Columns3 className="w-3.5 h-3.5 text-[#28B674]" />
                4. Customise Columns ({visibleColumns.length}/{activeConfig.columns.length})
              </span>
              <button
                type="button"
                onClick={() => setSelectedColumns(activeConfig.columns.map((c) => c.key))}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#023A23] hover:underline cursor-pointer"
              >
                <CheckSquare className="w-3 h-3" />
                Select All
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {activeConfig.columns.map((col) => {
                const checked = selectedColumns.includes(col.key);
                return (
                  <label
                    key={col.key}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#023A23]/5 border-[#023A23]/30 text-[#023A23]'
                        : 'bg-gray-50 border-gray-200 text-gray-500'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleColumn(col.key)}
                      className="accent-[#023A23] rounded"
                    />
                    {col.label}
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-600 mb-2">
              5. Executive Summary / Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={reportNotes}
              onChange={(e) => setReportNotes(e.target.value)}
              placeholder="Add optional context or sign-off notes to include in the exported report..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-xs text-gray-800"
            />
          </div>
        </div>
      </div>

      {/* Preview Count Bar */}
      <div className="flex items-center justify-between text-xs text-gray-600 px-1">
        <span>
          Previewing <strong>{filteredRows.length}</strong> matching record{filteredRows.length === 1 ? '' : 's'} from <strong>{activeConfig.label}</strong>
        </span>
        {visibleColumns.length === 0 && (
          <span className="text-amber-700 font-semibold">
            Select at least one column above to preview and export.
          </span>
        )}
      </div>

      {/* Live Preview Table */}
      <AdminTableCard
        columns={
          visibleColumns.length > 0
            ? visibleColumns.map((c) => ({ label: c.label }))
            : [{ label: 'No Columns Selected' }]
        }
        totalItems={filteredRows.length}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        emptyMessage="No records match the selected filters."
      >
        {visibleColumns.length > 0 &&
          paginateItems(filteredRows, currentPage).map((row) => (
            <tr key={row.id} className="hover:bg-gray-50/80 transition-colors">
              {visibleColumns.map((col, idx) => (
                <td
                  key={col.key}
                  className={`py-3.5 px-4 text-xs ${
                    idx === 0 ? 'font-semibold text-[#023A23]' : 'text-gray-700'
                  }`}
                >
                  {row.cells[col.key] || '—'}
                </td>
              ))}
            </tr>
          ))}
      </AdminTableCard>
    </div>
  );
};
