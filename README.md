# Ivana Racca — Sitio oficial

Sitio institucional y de captación de consultas para **Ivana Racca**, diseñadora y modista en Maipú, Mendoza.

**Producción:** [https://ivanaracca.vercel.app/](https://ivanaracca.vercel.app/)

## Alcance actual

- Portfolio editorial: Atelier, Colección, Oficio, Catálogo, Eventos y Contacto.
- Conversión de consultas por WhatsApp, con mensajes precompletados y medición GA4.
- SEO local para Maipú / Mendoza, metadatos por ruta, prerender y datos estructurados.
- La web publicada es un frontend Vite/React. No ofrece checkout ni confirma pagos.

**Mercado Pago no está habilitado para producción.** El código experimental de Express en `server.ts` no forma parte de las funciones de Vercel configuradas en este repositorio. No configurar credenciales reales ni publicar ese servidor como backend accesible hasta completar una implementación segura con precios validados en servidor, persistencia durable, autenticación para administración, verificación de firma de webhooks, límites de solicitudes y pruebas de integración. El modo de emulación no representa un pago real.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion |
| Servidor experimental | Express (`server.ts`), no habilitado como API de producción |
| Deploy | Vercel |
| Analytics | GA4 (`G-48NQ6Q1TT0`) |

## Desarrollo

Requiere Node.js compatible con Vite 6 y npm.

```bash
npm ci
npm run dev
```

Validaciones locales:

```bash
npm run lint
npm run build
```

`lint` ejecuta TypeScript (`tsc --noEmit`). El proyecto todavía no tiene una suite automatizada de pruebas unitarias o end-to-end.

## Estructura relevante

```
src/
  App.tsx                 # SPA y rutas de contenido
  data.ts                 # Colección, servicios, catálogo y FAQ
  components/             # Componentes de interfaz
  utils/analytics.ts      # Eventos GA4
  utils/whatsapp.ts       # Enlaces y mensajes de WhatsApp
scripts/prerender-seo.ts  # HTML semántico por ruta
server.ts                 # Servidor Express experimental; no producción
public/images/            # Imágenes optimizadas
index.html                # SEO, GEO, JSON-LD y preload LCP
public/sitemap.xml        # Rutas indexables
vercel.json               # Headers y caché estática
```

## Variables de entorno

El frontend publicado no requiere credenciales de Mercado Pago. Para pruebas locales del servidor experimental:

```env
APP_URL=http://localhost:3000
MERCADO_PAGO_ACCESS_TOKEN=
```

No usar credenciales reales ni exponer el servidor experimental en producción.

## Captación y privacidad

Los CTA principales abren WhatsApp (`5492617530617`). GA4 registra eventos de interacción y generación de leads. No se debe enviar información personal de clientes a logs ni a herramientas de analítica.

## Roadmap de calidad

- [x] Lockfile npm para instalaciones reproducibles.
- [x] Prerender de cinco rutas indexables y tres rutas de retorno no indexables.
- [x] Validación TypeScript y build en integración continua.
- [ ] Suite de pruebas funcionales y end-to-end.
- [ ] QA visual y verificación HTTP en producción.
- [ ] Rediseño seguro de pagos antes de cualquier activación real.

© Ivana Racca · Maipú, Mendoza
