import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';

const dist = path.resolve('dist');

async function readRoute(route) {
  const file = route === '/'
    ? path.join(dist, 'index.html')
    : path.join(dist, route.slice(1), 'index.html');
  return readFile(file, 'utf8');
}

test('all indexable routes are prerendered with canonical metadata and useful content', async () => {
  const routes = [
    ['/', 'Ivana Racca | Alta Costura y Modista en Maipú, Mendoza', 'Alta Costura y Confección', 'https://ivanaracca.vercel.app/'],
    ['/eventos', 'Eventos y prensa | Ivana Racca — Maipú, Mendoza', 'Archivo de diseños para escena', 'https://ivanaracca.vercel.app/eventos'],
    ['/catalogo/trucadoras', 'Trucadoras a medida en Maipú, Mendoza | Ivana Racca', 'Cómo encargar', 'https://ivanaracca.vercel.app/catalogo/trucadoras'],
    ['/catalogo/suspensores', 'Suspensores artesanales en Maipú, Mendoza | Ivana Racca', 'Cómo encargar', 'https://ivanaracca.vercel.app/catalogo/suspensores'],
    ['/catalogo/ropa-interior', 'Ropa interior en talles especiales | Maipú, Mendoza — Ivana Racca', 'Cómo encargar', 'https://ivanaracca.vercel.app/catalogo/ropa-interior'],
  ];

  for (const [route, title, content, canonical] of routes) {
    const html = await readRoute(route);
    assert.ok(html.includes(`<title>${title}</title>`), `Missing title for ${route}`);
    assert.ok(html.includes(content), `Missing prerendered content for ${route}`);
    assert.ok(html.includes(`<link rel="canonical" href="${canonical}"`), `Incorrect canonical URL for ${route}`);
    assert.ok(html.includes('application/ld+json'), `Missing structured data for ${route}`);
    if (route === '/') {
      assert.ok(html.includes('id=\"servicios\"'), 'Home services section must match the navigation anchor');
      assert.ok(html.includes('¿Hace vestuario para escena o eventos?'), 'All FAQ entries must be present in prerendered home');
      assert.ok(html.includes('id=\"mobile-menu\"') || html.includes('Abrir menú de navegación'), 'Home must contain the actual React navigation markup');
      assert.ok(!html.includes('<div id=\"root\"><main>'), 'Home must not nest a static main shell inside the React root');
    }
  }
});

test('payment return routes stay noindex and are excluded from the sitemap', async () => {
  for (const [route, heading] of [
    ['/gracias', 'No se registró una compra'],
    ['/pendiente', 'No hay pagos pendientes'],
    ['/error', 'No se procesó ningún pago'],
  ]) {
    const html = await readRoute(route);
    assert.ok(html.includes(heading), `Missing fallback content for ${route}`);
    assert.ok(html.includes('no procesa compras ni pagos online'), `Missing payment limitation notice: ${route}`);
    assert.ok(!/MOCK-MP-PAYMENT|Mercado Pago|tracking de Correo|reserva.*24 horas/i.test(html), `Fake payment or fulfillment details found: ${route}`);
    assert.match(html, /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i, `Route must be noindex: ${route}`);
  }

  const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
  for (const route of ['/gracias', '/pendiente', '/error']) {
    assert.ok(!sitemap.includes(`https://ivanaracca.vercel.app${route}`), `Payment route leaked into sitemap: ${route}`);
  }
});

test('robots.txt points to the canonical sitemap and blocks payment return routes', async () => {
  const robots = await readFile(path.join(dist, 'robots.txt'), 'utf8');
  assert.ok(robots.includes('Sitemap: https://ivanaracca.vercel.app/sitemap.xml'));
  for (const route of ['/gracias', '/pendiente', '/error']) {
    assert.ok(robots.includes(`Disallow: ${route}`), `robots.txt must disallow ${route}`);
  }
});
