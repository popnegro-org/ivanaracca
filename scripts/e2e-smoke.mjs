import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

const port = 42000 + Math.floor(Math.random() * 1000);
const baseUrl = `http://127.0.0.1:${port}`;
const server = spawn(process.execPath, ['dist/server.cjs'], {
  env: { ...process.env, NODE_ENV: 'production', PORT: String(port) },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOutput = '';
server.stdout.setEncoding('utf8').on('data', (chunk) => { serverOutput += chunk; });
server.stderr.setEncoding('utf8').on('data', (chunk) => { serverOutput += chunk; });

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Server exited before readiness.\n${serverOutput}`);
    try {
      const response = await fetch(baseUrl);
      if (response.ok) { ready = true; break; }
    } catch { /* Wait for server startup. */ }
    await delay(100);
  }
  assert.equal(ready, true, `Production server did not become ready.\n${serverOutput}`);

  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
  browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : {}),
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const routes = [
    ['/', 'Ivana Racca | Alta Costura y Modista en Maipú, Mendoza', 'Alta Costura y Confección', 'index, follow'],
    ['/eventos/', 'Eventos y prensa | Ivana Racca — Maipú, Mendoza', 'Diseños para Ana Laura Nicoletti', 'index, follow'],
    ['/catalogo/trucadoras/', 'Trucadoras a medida en Maipú, Mendoza | Ivana Racca', 'Trucadoras a medida en Maipú, Mendoza', 'index, follow'],
    ['/catalogo/suspensores/', 'Suspensores artesanales en Maipú, Mendoza | Ivana Racca', 'Suspensores artesanales en Maipú, Mendoza', 'index, follow'],
    ['/catalogo/ropa-interior/', 'Ropa interior en talles especiales | Maipú, Mendoza — Ivana Racca', 'Ropa interior en talles especiales — Maipú, Mendoza', 'index, follow'],
    ['/gracias/', 'Compras online no disponibles | Ivana Racca', 'No se registró una compra', 'noindex, follow'],
    ['/pendiente/', 'Información sobre pagos | Ivana Racca', 'No hay pagos pendientes', 'noindex, follow'],
    ['/error/', 'Pagos online no disponibles | Ivana Racca', 'No se procesó ningún pago', 'noindex, follow'],
  ];

  for (const viewport of [
    { name: 'desktop', width: 1365, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error' && /hydration|did not match|server rendered html/i.test(message.text())) {
        pageErrors.push(message.text());
      }
    });
    await page.route('**/_vercel/speed-insights/script.js', (route) => route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: '/* Vercel Speed Insights is provided by the hosting runtime. */',
    }));

    for (const [route, expectedTitle, expectedHeading, expectedRobots] of routes) {
      const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      assert.equal(response?.status(), 200, `${viewport.name}: ${route} should return HTTP 200`);
      const actual = await page.evaluate(() => ({
        title: document.title,
        heading: document.querySelector('h1')?.textContent?.trim(),
        robots: document.querySelector('meta[name="robots"]')?.content || '',
        width: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
        whatsapp: [...document.querySelectorAll('a[href*="wa.me"]')].map((link) => link.href),
        bodyText: document.body.innerText,
      }));
      assert.equal(actual.title, expectedTitle, `${viewport.name}: wrong title for ${route}`);
      assert.equal(actual.heading, expectedHeading, `${viewport.name}: wrong H1 for ${route}`);
      assert.ok(actual.robots.startsWith(expectedRobots), `${viewport.name}: wrong robots directive for ${route}`);
      assert.ok(actual.width <= actual.viewport, `${viewport.name}: horizontal overflow on ${route} (${actual.width}px > ${actual.viewport}px)`);
      assert.ok(actual.whatsapp.length > 0, `${viewport.name}: missing WhatsApp CTA on ${route}`);
      assert.ok(actual.whatsapp.every((href) => new URL(href).hostname === 'wa.me'), `${viewport.name}: invalid WhatsApp URL on ${route}`);
      if (route.startsWith('/gracias') || route.startsWith('/pendiente') || route.startsWith('/error')) {
        assert.match(actual.bodyText, /no procesa compras ni pagos online/i, `${route}: missing payment limitation notice`);
        assert.doesNotMatch(actual.bodyText, /MOCK-MP-PAYMENT|Mercado Pago|tracking de Correo|reserva.*24 horas/i, `${route}: misleading payment or delivery details`);
      }
    }

    const approvedQuery = await page.goto(`${baseUrl}/?status=approved`, { waitUntil: 'networkidle' });
    assert.equal(approvedQuery?.status(), 200);
    assert.equal(await page.title(), 'Compras online no disponibles | Ivana Racca');
    assert.equal(await page.locator('h1').innerText(), 'No se registró una compra');
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'noindex, follow');

    await page.goto(baseUrl, { waitUntil: 'networkidle' });
    assert.equal(await page.locator('#servicios').count(), 1, `${viewport.name}: services anchor must exist after hydration`);
    assert.equal(await page.getByRole('heading', { name: 'El trabajo de una modista' }).count(), 1, `${viewport.name}: hydrated services section missing`);
    assert.equal(await page.getByRole('heading', { name: '¿Hace vestuario para escena o eventos?' }).count(), 1, `${viewport.name}: last FAQ entry missing after hydration`);
    await page.locator('img').evaluateAll((images) => images.forEach((image) => { image.loading = 'eager'; }));
    await page.waitForFunction(() => [...document.images].every((image) => image.complete), { timeout: 20000 });
    const brokenImages = await page.locator('img').evaluateAll((images) => images
      .filter((image) => image.naturalWidth === 0)
      .map((image) => image.currentSrc || image.src));
    assert.deepEqual(brokenImages, [], `${viewport.name}: broken images: ${brokenImages.join(', ')}`);

    const selectedSlideBefore = await page.locator('[role="tab"][aria-selected="true"]').first().getAttribute('aria-label');
    await page.getByRole('button', { name: 'Siguiente foto del carousel' }).click();
    const selectedSlideAfter = await page.locator('[role="tab"][aria-selected="true"]').first().getAttribute('aria-label');
    assert.notEqual(selectedSlideAfter, selectedSlideBefore, `${viewport.name}: hero carousel did not advance`);

    const firstFaq = page.getByRole('button', { name: /¿Dónde está el atelier de Ivana Racca/ });
    const faqBefore = await firstFaq.getAttribute('aria-expanded');
    await firstFaq.click();
    assert.notEqual(await firstFaq.getAttribute('aria-expanded'), faqBefore, `${viewport.name}: FAQ did not toggle closed/open`);
    await firstFaq.click();
    assert.equal(await firstFaq.getAttribute('aria-expanded'), faqBefore, `${viewport.name}: FAQ did not toggle back`);

    if (viewport.name === 'mobile') {
      const menuButton = page.getByRole('button', { name: 'Abrir menú de navegación' });
      await menuButton.click();
      assert.equal(await menuButton.getAttribute('aria-expanded'), 'true');
      assert.equal(await page.locator('#mobile-menu').isVisible(), true);
      await page.locator('#mobile-menu a[href="/eventos"]').click();
      await page.waitForURL('**/eventos/');
      assert.equal(await page.title(), 'Eventos y prensa | Ivana Racca — Maipú, Mendoza');
      assert.equal(await page.locator('#mobile-menu').isVisible().catch(() => false), false);
    }

    assert.deepEqual(pageErrors, [], `${viewport.name}: unexpected browser runtime errors: ${pageErrors.join('; ')}`);
    console.log(`PASS ${viewport.name}: ${routes.length} routes + approved query; no horizontal overflow or runtime errors.`);
    await page.close();
  }
} finally {
  if (browser) await browser.close();
  if (!server.killed) server.kill('SIGTERM');
}
