import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://thesquaresncubes.in';

const pages: Record<string, { title: string; description: string; robots?: string }> = {
  '/': {
    title: 'Squares N Cubes | Architecture & Interior Design in Hyderabad and Bangalore',
    description: 'Squares N Cubes is an architecture and interior design studio serving Hyderabad, Bangalore and clients across India. Explore bespoke residential, commercial and hospitality spaces.',
  },
  '/portfolio': {
    title: 'Architecture & Interior Design Projects | Squares N Cubes',
    description: 'Explore residential architecture, villa, apartment, office, restaurant, café and commercial interior design projects by Squares N Cubes in Hyderabad, Bangalore and across India.',
  },
  '/services': {
    title: 'Architecture & Interior Design Services | Squares N Cubes',
    description: 'End-to-end architectural design, interior design, planning, 3D visualisation and project management for Hyderabad, Bangalore and projects across India.',
  },
  '/contact': {
    title: 'Contact Squares N Cubes | Hyderabad & Bangalore Design Studio',
    description: 'Start your residential or commercial architecture and interior design project with Squares N Cubes. Contact our studio for a consultation in Hyderabad, Bangalore or across India.',
  },
  '/hyderabad-interior-design': {
    title: 'Interior Design in Hyderabad | Squares N Cubes',
    description: 'Squares N Cubes creates considered residential and commercial interiors in Hyderabad, from space planning and material selection to lighting and project management.',
  },
};

function upsertMeta(selector: string, attributes: Record<string, string>) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    document.head.appendChild(element);
  }
  Object.entries(attributes).forEach(([name, value]) => element!.setAttribute(name, value));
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

export function Seo() {
  const location = useLocation();

  useEffect(() => {
    const page = pages[location.pathname] ?? {
      title: 'Page Not Found | Squares N Cubes',
      description: 'The requested page could not be found.',
      robots: 'noindex, nofollow',
    };
    const canonical = `${SITE_URL}${location.pathname === '/' ? '/' : location.pathname}`;

    document.title = page.title;
    upsertLink('canonical', canonical);
    upsertMeta('meta[name="description"]', { name: 'description', content: page.description });
    upsertMeta('meta[name="robots"]', { name: 'robots', content: page.robots ?? 'index, follow, max-image-preview:large' });
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: page.title });
    upsertMeta('meta[property="og:description"]', { property: 'og:description', content: page.description });
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonical });
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: 'website' });
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title', content: page.title });
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description', content: page.description });

    const oldBreadcrumbs = document.head.querySelector('script[data-route-schema]');
    oldBreadcrumbs?.remove();
    if (location.pathname !== '/' && pages[location.pathname]) {
      const label = location.pathname.slice(1).replace(/^./, (character) => character.toUpperCase());
      const schema = document.createElement('script');
      schema.type = 'application/ld+json';
      schema.dataset.routeSchema = 'true';
      schema.text = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: label, item: canonical },
        ],
      });
      document.head.appendChild(schema);
    }
  }, [location.pathname]);

  return null;
}
