# Ivana Racca — Sitio oficial

Sitio institucional y de captación de consultas para **Ivana Racca**, diseñadora y modista en Maipú, Mendoza.

**Producción:** [https://ivanaracca.vercel.app/](https://ivanaracca.vercel.app/)

## Alcance actual

- Portfolio editorial: Atelier, Colección, Oficio, Catálogo, Eventos y Contacto.
- Conversión de consultas por WhatsApp, con mensajes precompletados y medición GA4.
- SEO local para Maipú / Mendoza, metadatos por ruta, prerender y datos estructurados.
- La web publicada es un frontend Vite/React. No ofrece checkout ni confirma pagos.

**Mercado Pago no está habilitado.** El servidor actual no implementa endpoints de pagos ni de órdenes: cualquier ruta `/api/*` responde 404. No agregar checkout hasta implementar precios validados en servidor, persistencia durable, autenticación administrativa, verificación de firma de webhooks, límites de solicitudes y pruebas de integración.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19, TypeScript, Vite 6, Tailwind CSS 4, Motion |
| Servidor local / preview | Express (`server.ts`), sin endpoints de negocio |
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
server.ts                 # Servidor local/preview; /api/* responde 404
public/images/            # Imágenes optimizadas
index.html                # SEO, GEO, JSON-LD y preload LCP
public/sitemap.xml        # Rutas indexables
vercel.json               # Headers y caché estática
```

## Variables de entorno

El frontend no requiere credenciales de Mercado Pago. El servidor local acepta `PORT` (por defecto `3000`).

## Captación y privacidad

Los CTA principales abren WhatsApp (`5492617530617`). GA4 registra eventos de interacción y generación de leads. No se debe enviar información personal de clientes a logs ni a herramientas de analítica.

## Auditoría Lighthouse

La auditoría automatizada se ejecuta semanalmente (lunes), manualmente desde GitHub Actions y al modificar su configuración en `main`. Usa Lighthouse CI en modo desktop contra `https://ivanaracca.vercel.app/` por defecto; la ejecución manual permite indicar otra URL pública. Genera tres mediciones, aplica umbrales de accesibilidad y SEO como error, y registra rendimiento y buenas prácticas como advertencia. Los informes se conservan como artefacto de GitHub Actions durante 14 días.

Para ejecutarla: **Actions → Lighthouse audit → Run workflow**. La URL debe ser públicamente accesible; despliegues protegidos por SSO no se pueden auditar sin acceso válido.

## Roadmap de calidad

- [x] Lockfile npm para instalaciones reproducibles.
- [x] Prerender de cinco rutas indexables y tres rutas de retorno no indexables.
- [x] Validación TypeScript y build en integración continua.
- [ ] Suite de pruebas funcionales y end-to-end.
- [ ] QA visual y verificación HTTP en producción.
- [ ] Rediseño seguro de pagos antes de cualquier activación real.

© Ivana Racca · Maipú, Mendoza
