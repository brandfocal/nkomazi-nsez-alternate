import {
  OpportunityItem,
  TenderItem,
  ResourceItem,
  NewsArticleItem,
  CareerItem,
  ApprovalRequest,
  AuditLog,
  AdminUser,
  AdminRole,
  SiteSettings,
  InquiryItem
} from './types';

export const STORAGE_KEYS = {
  USERS: 'users',
  OPPORTUNITIES: 'opportunities',
  TENDERS: 'tenders',
  RESOURCES: 'resources',
  NEWS: 'news_articles',
  CAREERS: 'careers_jobs',
  APPROVALS: 'approvals',
  AUDIT_LOGS: 'audit_logs',
  SETTINGS: 'site_settings',
  INQUIRIES: 'inquiries',
};

export const INITIAL_SETTINGS: SiteSettings = {
  contactPhone: '+27 (0) 13 759 8600',
  generalEmail: 'info@nkomazisez.co.za',
  investmentEmail: 'invest@nkomazisez.co.za',
  procurementEmail: 'tenders@nkomazisez.co.za',
  physicalAddress: 'Komatipoort Industrial Precinct, N4 Trade Corridor, Mpumalanga, 1340',
  postalAddress: 'PO Box 114, Komatipoort, 1340, South Africa',
  officeHours: 'Monday – Friday: 08:00 – 16:30 (CAT)',
  socialLinkedIn: 'https://www.linkedin.com/company/nkomazi-sez',
  socialFacebook: 'https://www.facebook.com/NkomaziSEZ',
  socialYouTube: 'https://www.youtube.com/@NkomaziSEZ',
  socialTwitter: 'https://x.com/NkomaziSEZ',
  bannerEnabled: true,
  bannerTitle: 'Tender Notice NSEZ/ENG/2026/014',
  bannerText: 'Compulsory site inspection briefing for 33kV dedicated substation is scheduled for 2 December 2026.',
  bannerLink: '/tenders',
  contactConfirmationTitle: 'Thank you for your enquiry',
  contactConfirmationMessage: 'Your enquiry has been received by our investment facilitation team. We will respond within 24–48 business hours.',
  msmeConfirmationTitle: 'Registration Submitted Successfully',
  msmeConfirmationMessage: 'Thank you for applying to the Mpumalanga Nkomazi Special Economic Zone MSME Hub. Your details have been delivered to our Enterprise Development Desk for accreditation and compliance verification.',
  careersConfirmationMessage: 'Your interest has been registered in our Talent Pool. Our Human Resources team will contact you when suitable opportunities arise.',
  tendersConfirmationMessage: 'Subscribed! You will receive tender and procurement updates directly in your inbox.',
  newsConfirmationMessage: 'Thank you for subscribing to Mpumalanga Nkomazi Special Economic Zone updates.',
  emailConfirmationSubject: 'We Received Your Submission — Mpumalanga Nkomazi Special Economic Zone',
  emailConfirmationBody: 'A representative from our team will review your details and follow up with you shortly.',
  lastUpdated: '2026-11-26',
  updatedBy: 'Sipho Ndlovu'
};

export const INITIAL_USERS: AdminUser[] = [
  {
    id: 'user-01',
    name: 'Sipho Ndlovu',
    email: 'sipho.ndlovu@nkomazisez.gov.za',
    role: 'SUPER_ADMIN',
    department: 'Executive / Board Oversight',
    lastLogin: 'Today at 09:14 AM',
    status: 'ACTIVE'
  },
  {
    id: 'user-02',
    name: 'Thandi Mokoena',
    email: 'thandi.m@nkomazisez.gov.za',
    role: 'STANDARD_ADMIN',
    department: 'Investment Facilitation & Marketing',
    lastLogin: 'Yesterday at 16:40 PM',
    status: 'ACTIVE'
  },
  {
    id: 'user-03',
    name: 'David Ferreira',
    email: 'david.f@nkomazisez.gov.za',
    role: 'STANDARD_ADMIN',
    department: 'Procurement & Tenders Unit',
    lastLogin: '24 Nov 2026, 11:05 AM',
    status: 'ACTIVE'
  }
];

export const INITIAL_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: 'lease-01',
    referenceNumber: 'MNSEZ-PROP-01',
    title: 'Agro-Processing Serviced Industrial Parcels',
    sector: 'Agro-processing',
    investmentValue: 'From R45 / m² p.m.',
    hectares: '2.5 Ha – 12.0 Ha',
    status: 'ACTIVE',
    location: 'Zone 1A · Agro-Industrial Hub',
    description: 'Fully serviced industrial plots engineered for citrus and subtropical fruit processing, cold-chain packing, macadamia processing, and juice packaging with high-capacity bulk utility tie-ins.',
    dateAdded: '2026-11-10',
    infrastructure: [
      'Bulk 3-Phase Power',
      'Potable & Process Water',
      'Effluent Treatment Tie-in',
      'High-Speed Fibre',
      'Paved Heavy-Vehicle Access',
    ],
    rentalRate: 'From R45 / m² p.m. (indicative) / Ground Lease POA',
    leaseTerms: '30–99 Year Ground Lease',
    zoning: 'Special Industrial / Agro-Processing Hub',
    availabilityStatus: 'Phase 1 Allocation',
    imageUrl: '/agro-processing.jpg',
    enabled: true,
  },
  {
    id: 'lease-02',
    referenceNumber: 'MNSEZ-PROP-02',
    title: 'Bonded Logistics & Cold Chain Warehousing',
    sector: 'Logistics & Warehousing',
    investmentValue: 'From R78 / m² GLA p.m.',
    hectares: '3,500 m² – 18,000 m² GLA',
    status: 'ACTIVE',
    location: 'Zone 2B · Freight & Dry Port',
    description: 'Modern, high-bay cross-dock logistics facilities featuring 12.5m eaves height, automated dock levelers, integrated cold storage chambers, and dedicated heavy-vehicle marshalling yards.',
    dateAdded: '2026-11-12',
    infrastructure: [
      '12.5m Eaves & Automated Dock Levelers',
      'Cold Storage Ready',
      '24/7 Perimeter Security & CCTV',
      'Heavy-Vehicle Marshalling Yard',
      'Customs-Controlled Gate',
    ],
    rentalRate: 'From R78 / m² GLA p.m. (indicative)',
    leaseTerms: '5–15 Year Commercial Lease',
    zoning: 'Bonded Logistics & Customs Controlled',
    availabilityStatus: 'Available',
    imageUrl: '/warehousing.jpg',
    enabled: true,
  },
  {
    id: 'lease-03',
    referenceNumber: 'MNSEZ-PROP-03',
    title: 'Plug-and-Play Light Manufacturing Shells',
    sector: 'Manufacturing',
    investmentValue: 'From R68 / m² p.m.',
    hectares: '800 m² – 3,200 m² Modular',
    status: 'ACTIVE',
    location: 'Zone 1C · Advanced Manufacturing',
    description: 'Turnkey industrial units built for fast-track operational setup. Ideal for agro-machinery assembly, solar component manufacture, light packaging, and high-tech fabrication.',
    dateAdded: '2026-11-14',
    infrastructure: [
      'Dedicated Substation Feed',
      'Roller Shutter & Dock Access',
      'Fire Suppression & Sprinkler Grid',
      'Fibre Connectivity',
      'Staff Amenities & Parking',
    ],
    rentalRate: 'From R68 / m² p.m. (indicative)',
    leaseTerms: '3–10 Year Renewable Lease',
    zoning: 'Light Industrial / Assembly',
    availabilityStatus: 'Pre-Leasing',
    imageUrl: '/manufacturing.jpg',
    enabled: true,
  },
  {
    id: 'lease-04',
    referenceNumber: 'MNSEZ-PROP-04',
    title: 'Commercial Trade Centre & OSS Suites',
    sector: 'Commercial',
    investmentValue: 'From R135 / m² p.m.',
    hectares: '120 m² – 950 m²',
    status: 'ACTIVE',
    location: 'Zone 0 · Administrative Complex',
    description: 'Grade-A professional corporate suites within the SEZ Administrative Complex, adjacent to the SARS Customs Gateway and One-Stop-Shop Investor Centre.',
    dateAdded: '2026-11-15',
    infrastructure: [
      'Backup Power & HVAC',
      'Enterprise Fibre Redundancy',
      'Boardroom & Conference Access',
      'Access-Controlled Security',
      'On-Site Investor Parking',
    ],
    rentalRate: 'From R135 / m² p.m. (indicative)',
    leaseTerms: '2–5 Year Flexible Lease',
    zoning: 'Commercial & Financial Hub',
    availabilityStatus: 'EOI Open',
    imageUrl: '/Mbombela-HQ.jpg',
    enabled: true,
  },
  {
    id: 'lease-05',
    referenceNumber: 'MNSEZ-PROP-05',
    title: 'Bulk Grain & Dry Commodity Silo Precinct',
    sector: 'Agro-processing',
    investmentValue: 'Ground Lease POA',
    hectares: '1.8 Ha – 4.5 Ha Rail-Linked',
    status: 'ACTIVE',
    location: 'Zone 1D · Rail Freight Terminal',
    description: 'Direct rail-siding adjacent land parcel engineered for grain silos, fertilizer blending, and regional commodity transfer connecting directly to the Maputo Rail Corridor.',
    dateAdded: '2026-11-18',
    infrastructure: [
      'Direct Rail-Siding Interface',
      'High-Voltage Bulk Power',
      'Heavy-Axle Road Network',
      'Stormwater & Weighbridge Access',
    ],
    rentalRate: 'Ground Lease POA (Site-Specific)',
    leaseTerms: '20–50 Year Development Lease',
    zoning: 'Heavy Industrial / Rail Handling',
    availabilityStatus: 'Available',
    imageUrl: '/komatipoort-site.jpg',
    enabled: true,
  },
  {
    id: 'lease-06',
    referenceNumber: 'MNSEZ-PROP-06',
    title: 'Heavy Vehicle Fleet Maintenance & Service Depots',
    sector: 'Logistics & Warehousing',
    investmentValue: 'From R52 / m² Hardstand',
    hectares: '5,000 m² – 12,000 m² Yard',
    status: 'ACTIVE',
    location: 'Zone 2A · Corridor Logistics Park',
    description: 'Specialised transport support facility featuring multi-bay truck inspection pits, diesel fuel bunkering depot, driver rest amenities, and secure overnight commercial fleet parking.',
    dateAdded: '2026-11-20',
    infrastructure: [
      'Reinforced Hardstand Yard',
      'Multi-Bay Inspection Pits',
      'Oil/Water Separator & Wash Bay',
      '24/7 Gated Security & Lighting',
    ],
    rentalRate: 'From R52 / m² Hardstand & Bay (indicative)',
    leaseTerms: '10–20 Year Commercial Lease',
    zoning: 'Transport & Fleet Support',
    availabilityStatus: 'Pre-Leasing',
    imageUrl: '/nsez-industrial.jpg',
    enabled: true,
  },
];

export const INITIAL_TENDERS: TenderItem[] = [
  {
    id: 'ten-1',
    refNo: 'NSEZ/ENG/2026/014',
    title: 'Construction of 33kV Dedicated Substation Tie-In & Internal Reticulation (Phase 1)',
    category: 'Infrastructure & Civils',
    closingDate: '15 Dec 2026',
    status: 'OPEN',
    documentCount: 3,
    dateAdded: '2026-11-01'
  },
  {
    id: 'ten-2',
    refNo: 'NSEZ/SEC/2026/009',
    title: 'Provision of Integrated Biometric Access Control & 24/7 Perimeter CCTV Monitoring',
    category: 'Security & Facilities',
    closingDate: '08 Dec 2026',
    status: 'OPEN',
    documentCount: 2,
    dateAdded: '2026-11-08'
  },
  {
    id: 'ten-3',
    refNo: 'NSEZ/LEGAL/2026/003',
    title: 'Appointment of Panel of Transaction Advisors for 99-Year Head Lease Structuring',
    category: 'Professional Services',
    closingDate: '28 Nov 2026',
    status: 'EVALUATING',
    documentCount: 4,
    dateAdded: '2026-10-25'
  },
  {
    id: 'ten-4',
    refNo: 'NSEZ/ENG/2026/020',
    title: 'Construction of Phase 1 Regional Logistics Access Roads & Gatehouse Complex',
    category: 'Infrastructure & Civils',
    closingDate: '18 Jan 2027',
    status: 'OPEN',
    documentCount: 2,
    dateAdded: '2026-11-26'
  }
];

export const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: 'res-1',
    title: 'Nkomazi SEZ Investor Master Prospectus (2026/27)',
    category: 'Investment Guides',
    format: 'PDF',
    fileSize: '14.2 MB',
    downloadsCount: 1240,
    status: 'PUBLISHED',
    updatedAt: '2026-11-15',
    description: 'Comprehensive guidelines outlining tax incentives, land parcels, zone benefits, and infrastructure availability.'
  },
  {
    id: 'res-2',
    title: 'SEZ Tax Incentives Brochure',
    category: 'Legal & Regulatory',
    format: 'PDF',
    fileSize: '4.8 MB',
    downloadsCount: 890,
    status: 'PUBLISHED',
    updatedAt: '2026-11-10',
    description: 'An overview of the four key tax incentives available to qualifying companies in the Mpumalanga Nkomazi Special Economic Zone.'
  },
  {
    id: 'res-3',
    title: 'Expression of Interest (EOI) Land Allocation Schedule',
    category: 'Application Forms',
    format: 'DOCX',
    fileSize: '1.2 MB',
    downloadsCount: 630,
    status: 'PUBLISHED',
    updatedAt: '2026-11-02',
    description: 'Application template and financial disclosures for qualifying tenant enterprises in the SEZ.'
  }
];

export const INITIAL_NEWS: NewsArticleItem[] = [
  {
    id: 'news-1',
    category: 'Featured Article',
    title: 'MPUMALANGA NKOMAZI SPECIAL ECONOMIC ZONE Occupies One of the Most Strategically Important Economic Positions in South Africa',
    excerpt: 'An in-depth look at how the Nkomazi Special Economic Zone is positioned along the Maputo Development Corridor to drive SADC trade and regional industrial growth.',
    date: '2026-11-18',
    authorOrSource: 'Mpumalanga 247',
    image: 'https://images.unsplash.com/photo-1465447142348-e9952c393450?w=800&q=80',
    link: 'https://mpumalanga247.co.za/nkomazi-sez-occupies-one-of-the-most-strategically-important-economic-positions-in-south-africa/#more',
    published: true
  },
  {
    id: 'news-2',
    category: 'Video Highlights',
    title: 'MPUMALANGA NKOMAZI SPECIAL ECONOMIC ZONE Special Broadcast & Milestone Presentation',
    excerpt: 'Watch our corporate video and progress update presentation showing development milestones and active construction sites.',
    date: '2026-11-10',
    authorOrSource: 'Corporate Communications',
    image: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80',
    link: 'https://drive.google.com/file/d/1r3hwIbZZWhrRRm8BerFep7uFmAKBXs4R/view?usp=sharing',
    published: true
  },
  {
    id: 'news-3',
    category: 'Media Statement',
    title: 'MPUMALANGA NKOMAZI SPECIAL ECONOMIC ZONE Executive Showcase on Regional Integration',
    excerpt: 'A media statement covering the Mozambique Investment Summit (MIS) highlights, bilateral trade agreements, and border corridor benefits.',
    date: '2026-11-04',
    authorOrSource: 'Office of the CEO',
    image: 'https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?w=800&q=80',
    link: 'https://www.facebook.com/share/v/18va3hETPo/',
    published: true
  }
];

export const INITIAL_CAREERS: CareerItem[] = [
  {
    id: 'job-1',
    title: 'Marketing and Communications Manager',
    category: 'Vacancy',
    department: 'Corporate Services',
    location: 'Mbombela & Komatipoort',
    closingDate: '15 Dec 2026',
    description: 'To develop, implement, and manage internal and external communication and marketing strategies that enhance the organisation\'s visibility, brand reputation, and stakeholder engagement.',
    type: 'Permanent',
    status: 'OPEN',
    pdfUrl: '/careers/vacancies/05-08-2026/marketing and communications manager/736045339_1353480426739712_5508305170083225341_n.jpg'
  },
  {
    id: 'job-2',
    title: 'Senior Civil & Infrastructure Project Engineer',
    category: 'Vacancy',
    department: 'Engineering & Zone Infrastructure',
    location: 'Komatipoort On-Site',
    closingDate: '22 Dec 2026',
    description: 'Provide technical oversight for Phase 1 civils, 33kV substation grid tie-in, bulk water reticulation, and stormwater management systems.',
    type: 'Permanent',
    status: 'OPEN'
  },
  {
    id: 'job-3',
    title: 'Supply Chain & Compliance Officer',
    category: 'Vacancy',
    department: 'Finance & Supply Chain',
    location: 'Mbombela Head Office',
    closingDate: '18 Dec 2026',
    description: 'Oversee PFMA-compliant procurement processes, tender evaluation committees, and supplier database verifications.',
    type: 'Permanent',
    status: 'OPEN'
  }
];

export const INITIAL_APPROVALS: ApprovalRequest[] = [
  {
    id: 'appr-1',
    itemType: 'OPPORTUNITY',
    action: 'DELETE',
    itemId: 'opp-4',
    itemTitle: 'Automotive Component Sub-Assembly Facility',
    requestedBy: 'Thandi Mokoena (Standard Admin)',
    requestedByEmail: 'thandi.m@nkomazisez.gov.za',
    requestedAt: '2026-11-25 10:30',
    reason: 'Investor has relocated application to Phase 2 pipeline. Needs removal from live active listings.',
    status: 'PENDING'
  },
  {
    id: 'appr-2',
    itemType: 'OPPORTUNITY',
    action: 'PUBLISH',
    itemId: 'opp-3',
    itemTitle: 'Biomass & Agri-Waste Pellet Fuel Manufacturing',
    requestedBy: 'Thandi Mokoena (Standard Admin)',
    requestedByEmail: 'thandi.m@nkomazisez.gov.za',
    requestedAt: '2026-11-24 15:12',
    reason: 'Environmental Impact Assessment (EIA) clearance certificate confirmed by DFFE.',
    status: 'PENDING'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    userName: 'Sipho Ndlovu',
    userRole: 'SUPER_ADMIN',
    action: 'APPROVED_PUBLICATION',
    target: 'Tender NSEZ/ENG/2026/014',
    timestamp: '2026-11-25 14:15:02',
    ipAddress: '196.25.1.42'
  },
  {
    id: 'log-2',
    userName: 'Thandi Mokoena',
    userRole: 'STANDARD_ADMIN',
    action: 'REQUESTED_DELETION',
    target: 'Opportunity opp-4 (Automotive Component)',
    timestamp: '2026-11-25 10:30:18',
    ipAddress: '196.25.1.88'
  },
  {
    id: 'log-3',
    userName: 'David Ferreira',
    userRole: 'STANDARD_ADMIN',
    action: 'EDITED_TENDER',
    target: 'Tender NSEZ/SEC/2026/009 closing date extended',
    timestamp: '2026-11-24 16:02:44',
    ipAddress: '196.25.1.75'
  }
];

export const INITIAL_INQUIRIES: InquiryItem[] = [
  {
    id: 'inq-1',
    type: 'INVESTOR_LEAD',
    name: 'Johan van der Merwe',
    email: 'johan@maputocoldchain.co.za',
    phone: '+27 82 455 1290',
    company: 'Maputo Cold Chain Logistics (Pty) Ltd',
    sector: 'Logistics & Warehousing',
    subject: 'Expression of Interest: 15-Hectare Cold Storage Facility in Precinct A',
    message: 'We are seeking to expand our regional citrus and avocado export staging operations along the Maputo Development Corridor. We require high-voltage grid connection (minimum 4MVA) and rail siding access. Kindly connect us with your Investment Facilitation Directorate.',
    submittedAt: '2026-11-26 09:14',
    status: 'NEW',
    priority: 'HIGH',
    assignedTo: 'Investment Desk'
  },
  {
    id: 'inq-2',
    type: 'TENDER_QUERY',
    name: 'Sipho Ndlovu',
    email: 'sipho.ndlovu@ingwe-infrastructure.co.za',
    phone: '+27 83 291 0041',
    company: 'Ingwe Infrastructure JV',
    sector: 'Construction & Engineering',
    subject: 'Clarification regarding Tender NSEZ/ENG/2026/014 Substation Specs',
    message: 'Could the procurement committee clarify whether the 33kV switchgear must be SF6-insulated or if vacuum-break with clean air insulation is acceptable as per our eco-green spec submission?',
    submittedAt: '2026-11-25 15:40',
    status: 'IN_REVIEW',
    priority: 'HIGH',
    assignedTo: 'David Ferreira'
  },
  {
    id: 'inq-3',
    type: 'MSME_REGISTRATION',
    name: 'Nomusa Khoza',
    email: 'nomusa@nkomazi-agrofresh.co.za',
    phone: '+27 71 882 3419',
    company: 'Nkomazi AgroFresh Cooperatives',
    sector: 'Agro-processing',
    subject: 'MSME Incubator Hub Application for Smallholder Mango Processing',
    message: 'Our women-led cooperative represents 38 smallholder mango and sub-tropical fruit farmers around Malelane and Komatipoort. We wish to apply for incubation tenancy in Phase 1.',
    submittedAt: '2026-11-24 11:22',
    status: 'NEW',
    priority: 'MEDIUM'
  },
  {
    id: 'inq-4',
    type: 'GENERAL_CONTACT',
    name: 'Dr. Michael Stevens',
    email: 'mstevens@sadc-tradeforum.org',
    phone: '+27 11 789 2000',
    company: 'SADC Trade Integration Forum',
    subject: 'Delegation visit request to Nkomazi SEZ Corridor Logistics Site',
    message: 'We are hosting a delegation of 14 trade ministers and cross-border customs commissioners and would like to request an official guided tour of the dry port site and customs bonded zone.',
    submittedAt: '2026-11-22 14:05',
    status: 'RESPONDED',
    priority: 'LOW',
    assignedTo: 'Corporate Communications',
    internalNotes: 'Tour scheduled and itinerary confirmed for 18 January 2027 with DTI and Provincial Treasury.'
  }
];

// Helper functions that safely synchronize state with localStorage
export function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const saved = localStorage.getItem(`nkomazi_admin_${key}`);
    if (!saved) return defaultValue;
    const parsed = JSON.parse(saved);
    if (parsed === null || parsed === undefined) return defaultValue;
    if (Array.isArray(defaultValue) && !Array.isArray(parsed)) return defaultValue;
    return parsed as T;
  } catch {
    return defaultValue;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`nkomazi_admin_${key}`, JSON.stringify(value));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new CustomEvent('nkomazi_storage_update', { detail: { key, value } }));
    }
  } catch {
    // localStorage might fail in restricted sandboxes
  }
}

export function createAuditLog(
  userName: string,
  userRole: AdminRole,
  action: string,
  target: string,
  detail?: string
): AuditLog {
  return {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    userName,
    userRole,
    action,
    target: detail ? `${target}: ${detail}` : target,
    timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    ipAddress: '196.25.1.' + Math.floor(Math.random() * 200 + 10)
  };
}
