import { useEffect } from 'react';
import { BUYER_FAQS } from './BuyerFaqBand';
import { BUSINESS_FACTS, PageRoute } from '../data/catalog';

interface RouteMetadataProps {
  currentPage: PageRoute;
}

const DEFAULT_PRODUCTION_ORIGIN = 'https://shreejis-wood.vercel.app';
const configuredOrigin = import.meta.env.VITE_SITE_URL?.trim();
const PRODUCTION_ORIGIN = (
  configuredOrigin && /^https?:\/\//i.test(configuredOrigin)
    ? configuredOrigin
    : DEFAULT_PRODUCTION_ORIGIN
).replace(/\/$/, '');
const SOCIAL_IMAGE_PATH = '/src/assets/images/hero_bhiwandi_living_1796300643796.jpg';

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
      'Compare Sheesham, Teak and BWR veneer, inspect finish options, understand workshop joinery and read the written warranty framework.',
    canonicalPath: '/#/materials',
  },
  tracker: {
    title: "Track Your Furniture Order | Shreeji's Wood",
    description:
      'Follow an active custom furniture build or send a trade enquiry to the Shreeji’s Wood workshop in Bhiwandi.',
    canonicalPath: '/#/tracker',
  },
  locations: {
    title: "Custom Furniture Across Thane & MMR | Shreeji's Wood",
    description:
      'Book custom furniture measurement in Bhiwandi, Thane, Kalyan, Mira Road, Powai, Navi Mumbai and surrounding MMR localities.',
    canonicalPath: '/#/locations',
  },
};

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([key, value]) => element?.setAttribute(key, value));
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

function upsertStructuredData(id: string, payload: unknown) {
  let script = document.head.querySelector<HTMLScriptElement>(`script[data-schema="${id}"]`);
  if (!script) {
    script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.schema = id;
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(payload);
}

export function RouteMetadata({ currentPage }: RouteMetadataProps) {
  useEffect(() => {
    const metadata = ROUTE_META[currentPage];
    const canonicalUrl = `${PRODUCTION_ORIGIN}${metadata.canonicalPath}`;
    const socialImageUrl = `${PRODUCTION_ORIGIN}${SOCIAL_IMAGE_PATH}`;

    document.title = metadata.title;
    upsertMeta('meta[name="description"]', { name: 'description', content: metadata.description });
    upsertMeta('meta[name="robots"]', {
      name: 'robots',
      content: currentPage === 'tracker' ? 'noindex, nofollow' : 'index, follow, max-image-preview:large',
    });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: metadata.title });
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: metadata.description,
    });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl });
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: socialImageUrl });
    upsertMeta('meta[property="og:image:alt"]', {
      property: 'og:image:alt',
      content: "Custom solid wood living room furniture by Shreeji's Wood",
    });
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary_large_image' });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: metadata.title });
    upsertMeta('meta[name="twitter:description"]', {
      name: 'twitter:description',
      content: metadata.description,
    });
    upsertMeta('meta[name="twitter:image"]', { name: 'twitter:image', content: socialImageUrl });
    upsertLink('canonical', canonicalUrl);

    upsertStructuredData('business', {
      '@context': 'https://schema.org',
      '@type': ['LocalBusiness', 'FurnitureStore'],
      name: BUSINESS_FACTS.name,
      url: PRODUCTION_ORIGIN,
      telephone: BUSINESS_FACTS.primaryPhone,
      image: socialImageUrl,
      address: {
        '@type': 'PostalAddress',
        streetAddress:
          'H. No. 580/7, First Floor, Al Nasir Apartment, Opp. Ex MLA Rasheed Tahir Building, Dargah Road',
        addressLocality: 'Bhiwandi',
        addressRegion: 'Maharashtra',
        postalCode: '421302',
        addressCountry: 'IN',
      },
      areaServed: [
        'Bhiwandi',
        'Thane',
        'Kalyan',
        'Mira Road',
        'Mumbai',
        'Navi Mumbai',
      ],
      priceRange: '₹₹–₹₹₹',
      openingHours: 'Mo-Su 10:00-20:00',
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: BUSINESS_FACTS.primaryPhone,
        contactType: 'customer service',
        availableLanguage: ['English', 'Hindi', 'Gujarati', 'Marathi'],
      },
    });

    const faqScript = document.head.querySelector<HTMLScriptElement>('script[data-schema="faq"]');
    if (currentPage === 'home') {
      upsertStructuredData('faq', {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: BUYER_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.a,
          },
        })),
      });
    } else {
      faqScript?.remove();
    }
  }, [currentPage]);

  return null;
}
