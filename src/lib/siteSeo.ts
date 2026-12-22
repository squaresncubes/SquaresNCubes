import { services } from './services';

export const site = 'https://thesquaresncubes.in';
const brand = 'Squares N Cubes';
const provider = { '@id': site + '/#studio' };
const defaultImage = '/services/studio.webp';

type Page = {
  label: string;
  title: string;
  description: string;
  image?: string;
  category?: string;
};

const serviceTitles: Record<string, string> = {
  architecture: 'Residential & Commercial Architecture',
  interiors: 'Interior Design for Homes & Businesses',
  'spatial-strategy': 'Space Planning & Spatial Strategy',
  'floor-plans': 'Custom Floor Plan Design',
  visualisation: '3D Architectural Visualisation',
  lighting: 'Architectural Lighting Design',
  furniture: 'Custom Furniture & Joinery Design',
  'project-delivery': 'Construction & Fit-Out Project Management',
  websites: 'Website Design & Development',
  'web-apps': 'Custom Web Application Development',
  'mobile-apps': 'iOS & Android App Development',
  'ai-models': 'AI Model Development & Integration',
  'ui-ux': 'UI/UX Design & Prototyping',
  ecommerce: 'E-commerce Website Development',
};

export const pages: Record<string, Page> = {
  '/': {
    label: 'Home',
    title: 'Architecture & Interior Design Studio',
    description: 'Squares N Cubes is an architecture and interior design studio creating residential, commercial and hospitality spaces in India and for international clients.',
  },
  '/portfolio': {
    label: 'Portfolio',
    title: 'Architecture & Interior Design Projects',
    description: 'Explore residential architecture, villa, apartment, office, restaurant, café and commercial interior design projects by Squares N Cubes.',
    image: '/services/projects/tropical-villa-A.webp',
  },
  '/services': {
    label: 'Services',
    title: 'Architecture & Interior Design Services',
    description: 'Explore architecture, interiors, floor plans, 3D visualisation and VR walkthroughs, plus website design, app development and AI services from Squares N Cubes.',
    image: '/services/social/services.jpg',
  },
  '/contact': {
    label: 'Contact',
    title: 'Contact Squares N Cubes | Architecture & Interior Design Studio',
    description: 'Start your residential or commercial architecture and interior design project with Squares N Cubes. Contact our studio for a consultation in India or internationally.',
  },
  '/hyderabad-interior-design': {
    label: 'Interior Design in Hyderabad',
    title: 'Interior Design in Hyderabad',
    description: 'Squares N Cubes creates residential and commercial interiors in Hyderabad, from space planning and material selection to lighting and project management.',
    image: '/services/projects/2bhk-apartment-C.webp',
  },
};

export const vrPath = '/services/vr-experience';
export const servicePaths = [
  ...services.filter(s => s.category === 'Spatial').map(s => '/services/' + s.id),
  vrPath,
  ...services.filter(s => s.category === 'Digital').map(s => '/services/' + s.id),
];

for (const service of services) {
  pages['/services/' + service.id] = {
    label: service.title,
    title: serviceTitles[service.id] ?? service.title,
    description: service.summary,
    category: service.category === 'Spatial' ? 'Architecture and interiors' : 'Digital services',
    image: '/services/social/' + service.id + '.jpg',
  };
}

pages[vrPath] = {
  label: 'VR Experience',
  title: 'Architectural VR Walkthroughs in Hyderabad',
  description: 'Explore a sample interior in 3D and book an in-person virtual reality walkthrough of your own architectural design with Squares N Cubes in Hyderabad.',
  category: 'Architecture and interiors',
  image: '/services/social/vr-experience.jpg',
};

function serviceSchema(path: string) {
  const { title, description, category, image } = pages[path];
  return {
    '@type': 'Service', '@id': site + path + '#service', name: title,
    serviceType: title, category, description, url: site + path, image: site + image, provider,
    ...(path === vrPath && { areaServed: { '@type': 'City', name: 'Hyderabad' } }),
  };
}

function routeSchema(path: string) {
  if (path === '/' || !pages[path]) return;
  const page = pages[path];
  const trail = ['/', ...(page.category ? ['/services'] : []), path];
  const breadcrumbs = {
    '@type': 'BreadcrumbList', '@id': site + path + '#breadcrumbs',
    itemListElement: trail.map((url, i) => ({
      '@type': 'ListItem', position: i + 1, name: pages[url].label, item: site + url,
    })),
  };
  const mainEntity = path === '/services' ? {
    '@type': 'ItemList',
    name: 'Squares N Cubes services',
    numberOfItems: servicePaths.length,
    itemListElement: servicePaths.map((url, i) => ({
      '@type': 'ListItem', position: i + 1, item: serviceSchema(url),
    })),
  } : page.category ? serviceSchema(path) : undefined;
  return {
    '@context': 'https://schema.org',
    '@graph': [breadcrumbs, {
      '@type': path === '/services' ? 'CollectionPage' : 'WebPage',
      '@id': site + path + '#page', name: page.title, description: page.description,
      url: site + path, breadcrumb: { '@id': breadcrumbs['@id'] }, mainEntity,
    }],
  };
}

// Build-time HTML and client-side navigation share this exact set of route tags.
export function metadata(pathname: string) {
  const path = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const page = pages[path];
  const canonical = site + path;
  const title = !page ? 'Page Not Found | ' + brand :
    page.title.includes(brand) ? page.title : page.title + ' | ' + brand;
  const description = page?.description ?? 'The requested page could not be found.';
  const image = site + (page?.image ?? defaultImage);
  const alt = page ? page.label + ' | ' + brand : brand;
  return {
    title, canonical,
    names: {
      description,
      robots: page ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
      'twitter:card': 'summary_large_image', 'twitter:title': title,
      'twitter:description': description, 'twitter:image': image, 'twitter:image:alt': alt,
    },
    properties: {
      'og:title': title, 'og:description': description, 'og:url': canonical,
      'og:image': image, 'og:image:alt': alt,
      ...(page?.image?.includes('/social/') ? {
        'og:image:width': '1200', 'og:image:height': '630', 'og:image:type': 'image/jpeg',
      } : {}),
    },
    schema: routeSchema(path),
  };
}
