import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';

test('production server serves prerendered pages and keeps API disabled', async (t) => {
  const port = 41000 + Math.floor(Math.random() * 1000);
  const baseUrl = `http://127.0.0.1:${port}`;
  const child = spawn(process.execPath, ['dist/server.cjs'], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(port),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let output = '';
  child.stdout.setEncoding('utf8').on('data', (chunk) => { output += chunk; });
  child.stderr.setEncoding('utf8').on('data', (chunk) => { output += chunk; });
  t.after(() => {
    if (!child.killed) child.kill('SIGTERM');
  });

  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (child.exitCode !== null) {
      throw new Error(`Production server exited before readiness.\n${output}`);
    }
    try {
      const response = await fetch(baseUrl);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      // The server is still starting.
    }
    await delay(100);
  }
  assert.equal(ready, true, `Production server did not become ready.\n${output}`);

  for (const [route, expectedText] of [
    ['/', 'Ivana Racca'],
    ['/eventos/', 'Eventos y prensa'],
    ['/catalogo/trucadoras/', 'Trucadoras'],
  ]) {
    const response = await fetch(`${baseUrl}${route}`);
    assert.equal(response.status, 200, `Unexpected status for ${route}`);
    assert.match(response.headers.get('content-type') ?? '', /text\/html/);
    assert.ok((await response.text()).includes(expectedText), `Missing prerendered content for ${route}`);
  }

  for (const [route, method] of [
    ['/api/orders', 'GET'],
    ['/api/create-preference', 'POST'],
    ['/api/webhook', 'POST'],
  ]) {
    const response = await fetch(`${baseUrl}${route}`, { method });
    assert.equal(response.status, 404, `Legacy API route must remain disabled: ${route}`);
    assert.match(response.headers.get('content-type') ?? '', /application\/json/);
  }
});
