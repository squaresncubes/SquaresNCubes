import type { Plugin } from 'vite';
import { metadata, pages, servicePaths, vrPath } from '../src/lib/siteSeo';
import { services } from '../src/lib/services';

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function tags(path: string) {
  const { title, canonical, names, properties, schema } = metadata(path);
  return [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + escape(canonical) + '">',
    ...Object.entries(names).map(([name, value]) => `<meta name="${name}" content="${escape(value)}">`),
    ...Object.entries(properties).map(([key, value]) => `<meta property="${key}" content="${escape(value)}">`),
    schema ? `<script type="application/ld+json" data-route-schema>${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>` : '',
  ].join('\n  ');
}

// The initial document remains useful without the animation bundle or WebGL.
function serviceContent(path: string) {
  if (path !== '/services' && !servicePaths.includes(path)) return '';
  const page = pages[path];
  const service = services.find(item => '/services/' + item.id === path);
  const details = service
    ? `<h2>What’s included</h2><ul>${service.scope.map(line => '<li>' + escape(line) + '</li>').join('')}</ul>
       <h2>Our process</h2><p>${service.stages.map(escape).join(' → ')}</p>
       <h2>Best suited to</h2><p>${escape(service.fit)}</p>
       <h2>What you receive</h2><p>${escape(service.output)}</p>
       <a href="/contact?service=${service.id}">Discuss this service</a>`
    : path === vrPath
      ? '<h2>Meet us in Hyderabad</h2><p>Send us your plan or 3D model to arrange a full-scale walkthrough.</p><a href="mailto:hello@thesquaresncubes.in">Email the studio</a>'
      : ['Architecture and interiors', 'Digital services'].map(category => {
          const links = servicePaths.filter(url => pages[url].category === category)
            .map(url => `<li><a href="${url}">${escape(pages[url].label)}</a></li>`);
          return `<h2>${category}</h2><ul>${links.join('')}</ul>`;
        }).join('');
  return `<main class="service-document"><nav><a href="/">Squares N Cubes</a> &nbsp; / &nbsp; <a href="/services">Services</a></nav>
    <h1>${escape(page.title)}</h1><p>${escape(page.description)}</p>${details}</main>`;
}

function documentFor(html: string, path: string) {
  return html.replace('<!--route-head-->', () => tags(path))
    .replace('<div id="root"></div>', () => '<div id="root">' + serviceContent(path) + '</div>');
}

export function routeDocuments(): Plugin {
  return {
    name: 'route-documents',
    enforce: 'post',
    transformIndexHtml(html, ctx) {
      if (ctx.server) return documentFor(html, new URL(ctx.originalUrl ?? ctx.path, 'http://localhost').pathname);
    },
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset' || typeof index.source !== 'string' || !index.source.includes('<!--route-head-->')) {
        this.error('Expected a Vite HTML template with the route head marker.');
      }
      const template = index.source;
      for (const path of Object.keys(pages)) {
        const source = documentFor(template, path);
        if (path === '/') index.source = source;
        else this.emitFile({ type: 'asset', fileName: path.slice(1) + '.html', source });
      }
    },
  };
}
