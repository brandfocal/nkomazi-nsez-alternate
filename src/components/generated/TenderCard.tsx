import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight } from 'lucide-react';
import { TenderItem, InquiryItem } from '../../admin/types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../../admin/mockData';
import { apiClient } from '../../admin/services/apiClient';

const HEADING_FONT = "'Poppins', system-ui, sans-serif";
const BODY_FONT = "'Poppins', system-ui, sans-serif";

export type TenderCategoryFilter =
  | 'All'
  | 'Infrastructure & Civils'
  | 'Security & Facilities'
  | 'Professional Services'
  | 'ICT & Technology'
  | 'Agriculture';

export const TENDER_FILTER_CATEGORIES: TenderCategoryFilter[] = [
  'All',
  'Infrastructure & Civils',
  'Security & Facilities',
  'Professional Services',
  'ICT & Technology',
  'Agriculture',
];

export interface TenderCardData {
  id: string;
  refNo?: string;
  category: string;
  title: string;
  description: string;
  closingDate: string;
  status: 'Open' | 'Closing Soon' | 'Closed';
  pdfUrl?: string;
}

export const STATIC_TENDER_CARDS: TenderCardData[] = [
  {
    id: 'nsez-2026-03',
    refNo: 'NSEZ/2026/03',
    category: 'Professional Services',
    title: '[NSEZ/2026/03] Provision of Tax Practitioners/Specialists and Financial Advisory Services',
    description:
      'Appointment of qualified and experienced panel members for the provision of tax practitioners/specialists, and financial advisory services for a period of three (3) years.',
    closingDate: '11 August 2026',
    status: 'Open',
    pdfUrl: '/tenders/tenders/05-08-2026/BID MNSEZ202603 TAX.pdf',
  },
  {
    id: 'nsez-2026-04',
    refNo: 'NSEZ/2026/04',
    category: 'Professional Services',
    title: '[NSEZ/2026/04] Provision of Internal Audit and Risk Management Services',
    description:
      'Appointment of qualified and experienced panel members for the provision of internal audit and risk management services for a period of three (3) years.',
    closingDate: '12 August 2026',
    status: 'Open',
    pdfUrl: '/tenders/tenders/05-08-2026/BID MNSEZ202604 INTERNAL AUDIT.pdf',
  },
  {
    id: 'nsez-2026-05',
    refNo: 'NSEZ/2026/05',
    category: 'Infrastructure & Civils',
    title: '[NSEZ/2026/05] Construction of External Electrical Bulk Infrastructure for Phase 1',
    description:
      'Construction of external electrical bulk infrastructure for Phase 1 at Mpumalanga Nkomazi Special Economic Zone (MNSEZ) situated at Komatipoort, Mpumalanga Province.',
    closingDate: '13 August 2026',
    status: 'Open',
    pdfUrl: '/tenders/tenders/05-08-2026/Bid Documentation -Bulk Electrical Construction.pdf',
  },
];

export const mapAdminTenderToCard = (t: TenderItem): TenderCardData => ({
  id: t.id,
  refNo: t.refNo,
  category: t.category || 'Infrastructure & Civils',
  title: `${t.refNo ? `[${t.refNo}] ` : ''}${t.title}`,
  description: `Official procurement opportunity under category: ${t.category}. Issued by Mpumalanga Nkomazi Special Economic Zone. Documentation packs available: ${t.documentCount ?? 1}.`,
  closingDate: t.closingDate,
  status: t.status === 'EVALUATING' ? 'Closing Soon' : t.status === 'CLOSED' ? 'Closed' : 'Open',
  pdfUrl: '/tenders/tenders/05-08-2026/Bid Documentation -Bulk Electrical Construction.pdf',
});

export const mapApiTenders = (data: any[]): TenderItem[] =>
  data.map(d => ({
    id: d.id,
    refNo: d.refNo || '',
    title: d.title,
    category: d.category || 'Infrastructure & Civils',
    closingDate: d.closingDate || 'TBD',
    status: d.status || 'OPEN',
    documentCount: d.documentCount ?? 1,
    dateAdded: d.createdAt ? String(d.createdAt).split('T')[0] : new Date().toISOString().split('T')[0],
  }));

const recordTenderAccess = (tenderTitle: string, docUrl?: string) => {
  try {
    const existingInquiries = loadFromStorage<InquiryItem[]>(STORAGE_KEYS.INQUIRIES, []);
    const newInquiry: InquiryItem = {
      id: `inq-tender-${Date.now()}`,
      name: 'Prospective Tenderer',
      email: 'procurement-download@nkomazisez.co.za',
      phone: 'N/A',
      company: 'Public Portal Viewer',
      type: 'TENDER_QUERY',
      subject: `Tender Document Access: ${tenderTitle}`,
      message: `User accessed official procurement documentation (${docUrl || 'tender-pack'}) from the public portal.`,
      submittedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'NEW',
      priority: 'MEDIUM',
    };
    saveToStorage(STORAGE_KEYS.INQUIRIES, [newInquiry, ...existingInquiries]);
    window.dispatchEvent(new Event('nkomazi_storage_update'));

    apiClient
      .submitInquiry({
        name: newInquiry.name,
        email: newInquiry.email,
        phone: newInquiry.phone,
        organization: newInquiry.company,
        type: newInquiry.type,
        subject: newInquiry.subject,
        message: newInquiry.message,
        priority: newInquiry.priority,
      })
      .catch(() => {});
  } catch {
    // Silent fallback if storage is unavailable
  }
};

interface TenderCardProps {
  item: TenderCardData;
  index?: number;
  /** Optional override for click action (e.g. navigate to /tenders from Home) */
  linkToTendersPage?: boolean;
}

/**
 * Shared Tender Card matching the clean Investor Hub PropertyProfileCard design (without images).
 * Used on both Homev2Page and TendersPage for 100% visual and data consistency.
 */
export const TenderCard: React.FC<TenderCardProps> = ({
  item,
  index = 0,
  linkToTendersPage = false,
}) => {
  const statusStyles = {
    Open: {
      bg: 'rgba(40, 182, 116, 0.12)',
      text: '#023A23',
      dot: '#28B674',
    },
    'Closing Soon': {
      bg: 'rgba(242, 174, 55, 0.18)',
      text: '#8A5A00',
      dot: '#F2AE37',
    },
    Closed: {
      bg: 'rgba(17, 17, 17, 0.08)',
      text: '#4B5563',
      dot: '#6B7280',
    },
  };

  const ss = statusStyles[item.status] || statusStyles.Open;

  const handleAction = () => {
    if (linkToTendersPage) {
      window.location.href = '/tenders';
      return;
    }
    recordTenderAccess(item.title, item.pdfUrl);
    if (item.pdfUrl) {
      window.open(item.pdfUrl, '_blank');
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3), ease: 'easeOut' }}
      onClick={handleAction}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[#28B674]/25 bg-white shadow-[0_4px_20px_rgba(40,182,116,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#28B674] hover:shadow-[0_16px_40px_rgba(40,182,116,0.14)]"
    >
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {/* Status & Category Pills */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] sm:px-3 sm:text-[10px]"
            style={{
              fontFamily: BODY_FONT,
              background: ss.bg,
              color: ss.text,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: ss.dot }}
            />
            {item.status}
          </span>

          <span
            className="rounded-full border border-[#28B674]/30 bg-[#28B674]/15 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#023A23] sm:px-3 sm:text-[10px]"
            style={{ fontFamily: HEADING_FONT }}
          >
            {item.category}
          </span>
        </div>

        {/* Title */}
        <h3
          className="m-0 mb-2.5 line-clamp-2 min-h-[3.1rem] text-[19px] font-bold leading-[1.3] tracking-[-0.015em] text-[#023A23] sm:text-[20px]"
          style={{ fontFamily: HEADING_FONT }}
        >
          {item.title}
        </h3>

        {/* Description */}
        <p
          className="m-0 mb-5 flex-1 line-clamp-3 text-[13.5px] leading-[1.7] text-[#111111]/65"
          style={{ fontFamily: BODY_FONT }}
        >
          {item.description}
        </p>

        {/* Card Footer */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#28B674]/20 pt-4">
          <div className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#111111]/65">
            <Calendar size={13} className="shrink-0 text-[#F2AE37]" />
            <span className="truncate" style={{ fontFamily: BODY_FONT }}>
              {item.closingDate}
            </span>
          </div>

          <a
            href={linkToTendersPage ? '/tenders' : item.pdfUrl || '#'}
            onClick={e => {
              e.preventDefault();
              e.stopPropagation();
              handleAction();
            }}
            className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#28B674] no-underline transition-colors group-hover:text-[#023A23]"
            style={{ fontFamily: BODY_FONT }}
          >
            <span>View Details</span>
            <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </motion.article>
  );
};
