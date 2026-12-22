import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { metadata } from '../lib/siteSeo';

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
    const { title, canonical, names, properties, schema } = metadata(location.pathname);
    document.title = title;
    upsertLink('canonical', canonical);
    for (const [name, content] of Object.entries(names)) {
      upsertMeta(`meta[name="${name}"]`, { name, content });
    }
    for (const property of ['og:image:width', 'og:image:height', 'og:image:type']) {
      if (!(property in properties)) document.head.querySelector(`meta[property="${property}"]`)?.remove();
    }
    for (const [property, content] of Object.entries(properties)) {
      upsertMeta(`meta[property="${property}"]`, { property, content });
    }

    document.head.querySelector('script[data-route-schema]')?.remove();
    if (schema) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.routeSchema = 'true';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    }
  }, [location.pathname]);

  return null;
}
