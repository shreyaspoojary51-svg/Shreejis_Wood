import { useEffect } from 'react';
import { BUYER_FAQS } from './BuyerFaqBand';
import { BUSINESS_FACTS, PageRoute } from '../data/catalog';

interface RouteMetadataProps {
  currentPage: PageRoute;
}

const PRODUCTION_ORIGIN = (import.meta.env.VITE_SITE_URL || 'https://shreejis-wood.vercel.app').replace(
  /\/$/,
  ''
);
const SOCIAL_IMAGE_PATH = '/src/assets/images/hero-living-room.png';

const ROUTE_META: Record<PageRoute, { title: string; description: string; canonicalPath: string }> = {
  home: {
    title: "Custom Solid Wood Furniture in Bhiwandi | Shreeji's Wood",
    description:
      'Custom Sheesham and Teak furniture, furniture polishing and fitted interiors from Bhiwandi. Get an indicative price and book a free measurement across Thane and MMR.',
    canonicalPath: '/',
  },
  portfolio: {
    title: "Custom Furniture Portfolio in Thane | Shreeji's Wood",
    description:
      'Browse custom sofas, beds, dining tables, wardrobes, wall units and restoration projects with disclosed timber, indicative budgets and workshop timelines.',
    canonicalPath: '/#/portfolio',
  },
  estimator: {
    title: "Custom Furniture Cost Estimator | Shreeji's Wood",
    description:
      'Estimate an indicative budget for a custom sofa, bed, dining table, wardrobe or fitted furniture project in Sheesham, Teak or BWR veneer.',
    canonicalPath: '/#/estimator',
  },
  materials: {
    title: "Solid Wood, Joinery & Warranty Guide | Shreeji's Wood",
    description:
      'Compare Sheesham, Teak and BWR veneer, inspect finish options, understand workshop joinery and read the written warranty standards before ordering.',
    canonicalPath: '/#/materials',
  },
  tracker: {
    title: "Furniture Order Tracker & Trade Desk | Shreeji's Wood",
    description:
      "Track an active Shreeji's Wood project or submit a furniture trade enquiry for architects, interior designers, hospitality and commercial spaces.",
    canonicalPath: '/#/tracker',
  },
  locations: {
    title: "Custom Furniture Across Bhiwandi & Thane | Shreeji's Wood",
    description:
      'Free furniture measurement and workshop-direct delivery across Bhiwandi, Kasheli, Thane, Kalyan, Mira Road and selected Mumbai Metropolitan Region locations.',
    canonicalPath: '/#/locations',
  },
};

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element!.setAttribute(key, value));
}

function upsertLink(rel: string, href: string) {
  let element = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!element) {
    element = document.createElement('link');
    element.rel = rel;
    document.head.appendChild(element);
  }
  element.href = href;
}

function upsertJsonLd(id: string, payload: unknown) {
  let element = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
  if (!element) {
    element = document.createElement('script');
    element.type = 'application/ld+json';
    element.id = id;
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(payload).replace(/</g, '\\u003c');
}

export function RouteMetadata({ currentPage }: RouteMetadataProps) {
  useEffect(() => {
    const meta = ROUTE_META[currentPage];
    const canonical = `${PRODUCTION_ORIGIN}${meta.canonicalPath}`;
    const socialImage = `${PRODUCTION_ORIGIN}${SOCIAL_IMAGE_PATH}`;

    document.title = meta.title;
    upsertMeta('meta[name="description"]', { name: 'description', content: meta.description });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: meta.title });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: meta.description,
    });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: socialImage });
    upsertMeta('meta[property="og:image:alt"]', {
      property: 'og:image:alt',
      content: "Custom solid-wood living room furniture by Shreeji's Wood",
    });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: meta.title });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: meta.description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: socialImage });
    upsertLink('canonical', canonical);

    upsertJsonLd('shreejis-local-business-schema', {
      '@context': 'https://schema.org',
      '@type': ['FurnitureStore', 'LocalBusiness'],
      '@id': `${PRODUCTION_ORIGIN}/#business`,
      name: BUSINESS_FACTS.name,
      description: ROUTE_META.home.description,
      url: PRODUCTION_ORIGIN,
      image: socialImage,
      telephone: BUSINESS_FACTS.primaryPhone,
      foundingDate: String(BUSINESS_FACTS.justdialEstYear),
      priceRange: '₹₹–₹₹₹',
      address: {
        '@type': 'PostalAddress',
        streetAddress:
          'H. No. 580/7, First Floor, Al Nasir Apartment, Opp. Ex MLA Rasheed Tahir Building, Dargah Road',
        addressLocality: 'Bhiwandi',
        addressRegion: 'Maharashtra',
        postalCode: '421302',
        addressCountry: 'IN',
      },
      areaServed: ['Bhiwandi', 'Thane', 'Kalyan', 'Mira Road', 'Mumbai Metropolitan Region'],
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: [
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
            'Sunday',
          ],
          opens: '10:00',
          closes: '20:00',
        },
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: BUSINESS_FACTS.primaryPhone,
        contactType: 'customer service',
        availableLanguage: ['English', 'Hindi', 'Marathi', 'Gujarati'],
      },
    });

    upsertJsonLd('shreejis-website-schema', {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${PRODUCTION_ORIGIN}/#website`,
      url: PRODUCTION_ORIGIN,
      name: BUSINESS_FACTS.name,
      inLanguage: 'en-IN',
      publisher: { '@id': `${PRODUCTION_ORIGIN}/#business` },
    });

    if (currentPage === 'home') {
      upsertJsonLd('shreejis-faq-schema', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: BUYER_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      });
    } else {
      document.head.querySelector('script#shreejis-faq-schema')?.remove();
    }
  }, [currentPage]);

  return null;
}
