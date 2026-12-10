import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface RouteSEOConfig {
  title: string;
  description: string;
  keywords: string;
  ogType?: 'website' | 'article';
  image?: string;
  faqs?: Array<{ question: string; answer: string }>;
}

const DEFAULT_IMAGE = '/NSEZ-logo.jpg';

const ROUTE_SEO: Record<string, RouteSEOConfig> = {
  '/': {
    title: 'Mpumalanga Nkomazi Special Economic Zone | Treasure of Opportunities',
    description:
      'Mpumalanga Nkomazi Special Economic Zone (MNSEZ) is a strategic industrial, agro-processing, manufacturing, green economy, and logistics gateway along the Maputo Development Corridor in South Africa.',
    keywords:
      'Nkomazi SEZ, Mpumalanga Special Economic Zone, Maputo Development Corridor, South Africa industrial investment, Komatipoort SEZ',
    faqs: [
      {
        question: 'Where is the Mpumalanga Nkomazi Special Economic Zone located?',
        answer:
          'Mpumalanga Nkomazi Special Economic Zone is located in Komatipoort along the N4 Maputo Development Corridor near the Lebombo Border Post, providing direct multimodal road and rail access to the Port of Maputo (~90 km) and SADC markets.'
      },
      {
        question: 'What are the priority investment sectors at Nkomazi SEZ?',
        answer:
          'The four priority sectors are Agro-Processing & Agriculture, Manufacturing, Green Economy, and Logistics & Warehousing (including Customs Controlled Areas and cold-chain facilities).'
      },
      {
        question: 'What tax and customs incentives are available to investors in Nkomazi SEZ?',
        answer:
          'Qualifying SEZ enterprises may access South Africa’s preferential 15% corporate income tax rate, Customs Controlled Area (CCA) VAT and duty relief on qualifying production inputs, accelerated building depreciation allowances, and One-Stop Shop permitting.'
      }
    ]
  },
  '/about-us': {
    title: 'About Us | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Learn about the mandate, leadership, governance, and regional economic impact of the Mpumalanga Nkomazi Special Economic Zone.',
    keywords: 'About Nkomazi SEZ, MNSEZ mandate, Mpumalanga economic development, SEZ leadership'
  },
  '/investor-hub': {
    title: 'Investor Hub & Industrial Leasing | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Explore serviced industrial land leases, SEZ tax incentives, One-Stop Shop facilitation, and downloadable investor guides for Mpumalanga Nkomazi Special Economic Zone.',
    keywords:
      'Nkomazi SEZ Investor Hub, industrial land lease Mpumalanga, South Africa SEZ incentives, 15% corporate tax SEZ',
    faqs: [
      {
        question: 'How do businesses apply to invest or lease land in Nkomazi SEZ?',
        answer:
          'Prospective investors can explore active industrial parcels and facility leases in the Investor Hub and submit an investment inquiry through the One-Stop Shop (OSS) desk at invest@nkomazisez.gov.za.'
      },
      {
        question: 'What sizes of serviced industrial land are available at Nkomazi SEZ?',
        answer:
          'Serviced agro-processing and industrial parcels range from modular light-manufacturing units (800 m²–3,200 m²) up to large-scale industrial land parcels (2.5 Ha–12+ Ha) with long-term 30–99 year ground leases.'
      }
    ]
  },
  '/sectors': {
    title: 'Priority Sectors | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Discover high-growth investment opportunities across Agro-Processing, Manufacturing, Green Economy, and Logistics & Warehousing at Nkomazi SEZ.',
    keywords:
      'Nkomazi SEZ sectors, agro-processing Mpumalanga, cold chain warehousing, green economy South Africa, light manufacturing SEZ'
  },
  '/enterprise-hub': {
    title: 'MSME & Enterprise Hub | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Supplier development, SMME onboarding, and local enterprise integration programmes within the Mpumalanga Nkomazi Special Economic Zone.',
    keywords: 'Nkomazi SEZ MSME Hub, SMME supplier registration Mpumalanga, local enterprise development'
  },
  '/tenders': {
    title: 'Tenders & Procurement | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'View open tenders, RFQs, expressions of interest, and downloadable bid documentation from Mpumalanga Nkomazi Special Economic Zone.',
    keywords:
      'Nkomazi SEZ tenders, Mpumalanga government procurement, MNSEZ RFQ, South Africa infrastructure tenders',
    faqs: [
      {
        question: 'Where can suppliers download official Nkomazi SEZ tender documents?',
        answer:
          'Active tenders, RFQs, and downloadable PDF bid packages are published on the Tenders & Procurement page (/tenders) with closing dates and procurement contact details.'
      }
    ]
  },
  '/news-media': {
    title: 'News & Media Releases | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Read the latest press releases, media statements, project milestones, and event updates from Mpumalanga Nkomazi Special Economic Zone.',
    keywords: 'Nkomazi SEZ news, MNSEZ press releases, Mpumalanga SEZ updates',
    ogType: 'article'
  },
  '/careers': {
    title: 'Careers & Vacancies | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Explore open vacancies, internships, learnerships, and graduate programmes at Mpumalanga Nkomazi Special Economic Zone.',
    keywords: 'Nkomazi SEZ careers, MNSEZ jobs Mpumalanga, Komatipoort vacancies, SEZ internships'
  },
  '/stakeholder-engagement': {
    title: 'Stakeholder Relations | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Community partnerships, government collaboration, and regional stakeholder engagement across Ehlanzeni District and Nkomazi.',
    keywords: 'Nkomazi SEZ stakeholders, Ehlanzeni District partnerships, Mpumalanga community development'
  },
  '/compliance-portal': {
    title: 'Compliance & Governance Portal | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Access regulatory compliance frameworks, POPIA governance standards, and public accountability resources for Nkomazi SEZ.',
    keywords: 'Nkomazi SEZ compliance, POPIA governance, South Africa SEZ regulations'
  },
  '/air-cargo': {
    title: 'Air Cargo & Multimodal Corridors | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Multimodal freight connectivity linking Nkomazi SEZ to KMIA air cargo, rail corridors, and the Port of Maputo.',
    keywords: 'Nkomazi SEZ air cargo, Maputo Corridor logistics, Mpumalanga freight hub'
  },
  '/contact': {
    title: 'Contact Us | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Get in touch with the Mpumalanga Nkomazi Special Economic Zone investment facilitation, procurement, and corporate communications teams.',
    keywords: 'Contact Nkomazi SEZ, Komatipoort SEZ office, invest@nkomazisez.gov.za'
  },
  '/privacy-policy': {
    title: 'Privacy Policy (POPIA) | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'POPIA-compliant privacy notice detailing how Mpumalanga Nkomazi Special Economic Zone collects, stores, and protects personal information.',
    keywords: 'Nkomazi SEZ privacy policy, POPIA compliance South Africa'
  },
  '/cookie-policy': {
    title: 'Cookie Policy | Mpumalanga Nkomazi Special Economic Zone',
    description:
      'Cookie usage and consent preferences for the Mpumalanga Nkomazi Special Economic Zone portal.',
    keywords: 'Nkomazi SEZ cookie policy'
  }
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function SEOHead() {
  const { pathname } = useLocation();

  useEffect(() => {
    const isAdmin = pathname.startsWith('/admin');
    const normalizedPath = pathname === '/homev2' || pathname === '/home2' ? '/' : pathname;
    const origin = window.location.origin;

    if (isAdmin) {
      document.title = 'Admin Portal | Mpumalanga Nkomazi Special Economic Zone';
      upsertMeta('name', 'robots', 'noindex, nofollow');
      upsertMeta('name', 'description', 'Internal governance and administration portal for Mpumalanga Nkomazi Special Economic Zone.');
      return;
    }

    const config = ROUTE_SEO[normalizedPath] || ROUTE_SEO['/'];
    const canonicalUrl = `${origin}${normalizedPath}`;
    const imageUrl = `${origin}${config.image || DEFAULT_IMAGE}`;

    document.title = config.title;
    upsertMeta(
      'name',
      'robots',
      'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    upsertMeta('name', 'description', config.description);
    upsertMeta('name', 'keywords', config.keywords);

    upsertCanonical(canonicalUrl);

    // Open Graph
    upsertMeta('property', 'og:type', config.ogType || 'website');
    upsertMeta('property', 'og:title', config.title);
    upsertMeta('property', 'og:description', config.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', imageUrl);

    // Twitter
    upsertMeta('name', 'twitter:title', config.title);
    upsertMeta('name', 'twitter:description', config.description);
    upsertMeta('name', 'twitter:image', imageUrl);

    // Dynamic route-level JSON-LD (BreadcrumbList + WebPage + FAQPage for AIEO)
    const graph: Record<string, unknown>[] = [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: config.title,
        description: config.description,
        inLanguage: 'en-ZA',
        isPartOf: { '@id': `${origin}/#website` }
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: `${origin}/`
          },
          ...(normalizedPath !== '/'
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: config.title.split('|')[0].trim(),
                  item: canonicalUrl
                }
              ]
            : [])
        ]
      }
    ];

    if (config.faqs && config.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: config.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      });
    }

    const scriptId = 'nsez-dynamic-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph
    });
  }, [pathname]);

  return null;
}
