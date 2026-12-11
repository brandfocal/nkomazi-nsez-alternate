import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Maximize2,
  Zap,
  Banknote,
  FileText,
  ArrowRight,
  CheckCircle2,
  X,
  Building2,
} from 'lucide-react';

const HEADING_FONT = "'Poppins', system-ui, sans-serif";
const BODY_FONT = "'Poppins', system-ui, sans-serif";

export type PropertyAvailabilityStatus =
  | 'Available'
  | 'Phase 1 Allocation'
  | 'Pre-Leasing'
  | 'EOI Open'
  | 'Coming Soon';

export type PropertyCategory =
  | 'Agro-Processing'
  | 'Logistics & Warehousing'
  | 'Manufacturing'
  | 'Commercial & Office';

export interface PropertyProfileData {
  id: string;
  referenceNumber: string;
  title: string;
  category: PropertyCategory;
  image?: string;
  siteSize: string;
  location: string;
  infrastructure: string[];
  rentalRate: string;
  leaseTerms: string;
  availabilityStatus: PropertyAvailabilityStatus;
  zoning?: string;
  description: string;
  /** Toggle to switch individual property listings on or off */
  enabled?: boolean;
}

export const getDefaultPropertyImage = (category: PropertyCategory | string): string => {
  switch (category) {
    case 'Agro-Processing':
      return '/agro-processing.jpg';
    case 'Logistics & Warehousing':
      return '/warehousing.jpg';
    case 'Manufacturing':
      return '/manufacturing.jpg';
    case 'Commercial & Office':
      return '/Mbombela-HQ.jpg';
    default:
      return '/komatipoort-site.jpg';
  }
};

export const getPropertyCategoryColor = (category: PropertyCategory | string): string => {
  switch (category) {
    case 'Agro-Processing':
      return '#28B674';
    case 'Logistics & Warehousing':
      return '#F2AE37';
    case 'Manufacturing':
      return '#023A23';
    case 'Commercial & Office':
      return '#1A2744';
    default:
      return '#28B674';
  }
};

export const getAvailabilityStyle = (
  status: PropertyAvailabilityStatus | string
): { bg: string; text: string; dot: string } => {
  switch (status) {
    case 'Available':
      return { bg: 'rgba(40, 182, 116, 0.12)', text: '#023A23', dot: '#28B674' };
    case 'Phase 1 Allocation':
      return { bg: 'rgba(242, 174, 55, 0.18)', text: '#8A5A00', dot: '#F2AE37' };
    case 'Pre-Leasing':
      return { bg: 'rgba(231, 114, 39, 0.12)', text: '#B84A0C', dot: '#E77227' };
    case 'EOI Open':
      return { bg: 'rgba(2, 58, 35, 0.1)', text: '#023A23', dot: '#023A23' };
    case 'Coming Soon':
    default:
      return { bg: 'rgba(17, 17, 17, 0.08)', text: '#4B5563', dot: '#6B7280' };
  }
};

const getEnquiryHref = (item: PropertyProfileData) =>
  `/contact?subject=${encodeURIComponent(`Property Enquiry (${item.referenceNumber}): ${item.title}`)}`;

interface PropertyProfileCardProps {
  item: PropertyProfileData;
  index?: number;
  onSelectProfile?: (item: PropertyProfileData) => void;
}

/**
 * Reusable Property Profile Card displaying site size, location, infrastructure,
 * rental rate, lease terms, availability status, and an enquiry CTA.
 */
export const PropertyProfileCard: React.FC<PropertyProfileCardProps> = ({
  item,
  index = 0,
  onSelectProfile,
}) => {
  const statusStyle = getAvailabilityStyle(item.availabilityStatus);
  const imageSrc = item.image || getDefaultPropertyImage(item.category);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3), ease: 'easeOut' }}
      onClick={() => onSelectProfile?.(item)}
      className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[#28B674]/25 bg-white shadow-[0_4px_20px_rgba(40,182,116,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#28B674] hover:shadow-[0_16px_40px_rgba(40,182,116,0.14)]"
    >
      {/* Top Property Image */}
      <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#28B674]/15 sm:h-52">
        <img
          src={imageSrc}
          alt={item.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#023A23]/55 via-transparent to-black/10" />

        {/* Status & Category Pills */}
        <div className="absolute left-3 right-3 top-3 flex flex-wrap items-center justify-between gap-1.5 sm:left-4 sm:right-4 sm:top-4 sm:gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#023A23] shadow-sm backdrop-blur-sm sm:px-3 sm:text-[10px]"
            style={{ fontFamily: BODY_FONT }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: statusStyle.dot }}
            />
            {item.availabilityStatus}
          </span>

          <span
            className="rounded-full bg-[#28B674] px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#023A23] shadow-sm sm:px-3 sm:text-[10px]"
            style={{ fontFamily: HEADING_FONT }}
          >
            {item.category}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h3
          className="m-0 mb-2.5 line-clamp-2 min-h-[3.1rem] text-[19px] font-bold leading-[1.3] tracking-[-0.015em] text-[#023A23] sm:text-[20px]"
          style={{ fontFamily: HEADING_FONT }}
        >
          {item.title}
        </h3>

        <p
          className="m-0 mb-5 flex-1 line-clamp-3 text-[13.5px] leading-[1.7] text-[#111111]/65"
          style={{ fontFamily: BODY_FONT }}
        >
          {item.description}
        </p>

        {/* Footer: Location + View Profile */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#28B674]/20 pt-4">
          <div className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-[#111111]/65">
            <MapPin size={13} className="shrink-0 text-[#F2AE37]" />
            <span className="truncate" style={{ fontFamily: BODY_FONT }}>
              {item.location}
            </span>
          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#28B674] transition-colors group-hover:text-[#023A23]"
            style={{ fontFamily: BODY_FONT }}
          >
            <span>View Profile</span>
            <ArrowRight size={13} className="transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </motion.article>
  );
};

interface PropertyProfileModalProps {
  item: PropertyProfileData | null;
  onClose: () => void;
}

/**
 * Full reusable Property Profile Template Modal displaying all property specifications
 * in a structured investor sheet.
 */
export const PropertyProfileModal: React.FC<PropertyProfileModalProps> = ({
  item,
  onClose,
}) => {
  React.useEffect(() => {
    if (!item) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [item, onClose]);

  const modalContent = (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[20000] flex items-end justify-center bg-[#021C11]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            onClick={e => e.stopPropagation()}
            className="relative max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-t-[24px] border border-[#28B674]/25 bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-[24px]"
            style={{ fontFamily: BODY_FONT }}
          >
            {/* Header Banner with Property Image */}
            <div className="relative flex min-h-[185px] flex-col justify-between overflow-hidden bg-[#023A23] p-5 text-white sm:min-h-[235px] sm:p-8">
              <img
                src={item.image || getDefaultPropertyImage(item.category)}
                alt={item.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#023A23] via-[#023A23]/75 to-[#023A23]/45" />

              <div className="relative z-10 mb-4 flex items-start justify-between gap-3 sm:mb-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F2AE37] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#023A23] sm:px-3">
                    {item.availabilityStatus}
                  </span>
                  <span className="rounded-full bg-[#28B674] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#023A23] sm:px-3">
                    {item.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close property profile"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="relative z-10">
                <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#28B674] sm:text-[11px]">
                  Property Profile · {item.referenceNumber}
                </div>
                <h3
                  className="m-0 text-xl font-bold leading-tight text-white sm:text-3xl"
                  style={{ fontFamily: HEADING_FONT }}
                >
                  {item.title}
                </h3>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-8">
              <p className="m-0 mb-5 text-[14px] leading-[1.7] text-[#111111]/75 sm:mb-6 sm:text-[14.5px] sm:leading-[1.75]">
                {item.description}
              </p>

              {/* Key Property Profile Fields */}
              <div className="mb-5 grid grid-cols-1 gap-3.5 rounded-2xl border border-[#023A23]/10 bg-[#FAFAF8] p-4 sm:mb-6 sm:grid-cols-2 sm:gap-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#28B674]/12 text-[#023A23]">
                    <Maximize2 size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#023A23]/55">
                      Site Size
                    </div>
                    <div className="text-[14px] font-bold text-[#023A23]">
                      {item.siteSize}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2AE37]/18 text-[#023A23]">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#023A23]/55">
                      Location
                    </div>
                    <div className="text-[14px] font-bold text-[#023A23]">
                      {item.location}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2AE37]/18 text-[#023A23]">
                    <Banknote size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#023A23]/55">
                      Rental Rate
                    </div>
                    <div className="text-[14px] font-bold text-[#023A23]">
                      {item.rentalRate}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#28B674]/12 text-[#023A23]">
                    <FileText size={16} />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#023A23]/55">
                      Lease Terms
                    </div>
                    <div className="text-[14px] font-bold text-[#023A23]">
                      {item.leaseTerms}
                    </div>
                  </div>
                </div>

                {item.zoning && (
                  <div className="flex items-start gap-3 sm:col-span-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#023A23]/8 text-[#023A23]">
                      <Building2 size={16} />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#023A23]/55">
                        Zoning &amp; Land Use
                      </div>
                      <div className="text-[14px] font-semibold text-[#023A23]">
                        {item.zoning}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Infrastructure List */}
              <div className="mb-7">
                <div className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#023A23]">
                  <Zap size={14} className="text-[#28B674]" />
                  <span>Serviced Bulk Infrastructure &amp; Amenities</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {item.infrastructure.map(infra => (
                    <div
                      key={infra}
                      className="flex items-center gap-2 rounded-lg border border-[#023A23]/8 bg-white px-3 py-2 text-[13px] text-[#111111]/80"
                    >
                      <CheckCircle2 size={14} className="shrink-0 text-[#28B674]" />
                      <span>{infra}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Enquiry Footer */}
              <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-[#28B674]/20 pt-5 sm:flex-row sm:items-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="cursor-pointer rounded-lg border border-[#28B674]/30 bg-white px-5 py-3 text-[12px] font-bold uppercase tracking-[0.1em] text-[#023A23] transition-colors hover:bg-[#28B674]/10"
                >
                  Close
                </button>
                <a
                  href={getEnquiryHref(item)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#28B674] px-6 py-3 text-[12px] font-bold uppercase tracking-[0.1em] text-[#023A23] no-underline transition-colors hover:bg-[#023A23] hover:text-white"
                >
                  <span>Enquire About This Property</span>
                  <ArrowRight size={14} />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
};
