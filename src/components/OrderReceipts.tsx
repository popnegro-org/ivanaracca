/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AlertCircle, ArrowRight, MessageCircle } from 'lucide-react';
import { getWhatsAppUrl } from '../utils/whatsapp';
import { trackWhatsAppClick } from '../utils/analytics';

interface ReturnPageProps {
  onGoHome: () => void;
}

interface ReturnNoticeProps extends ReturnPageProps {
  eyebrow: string;
  title: string;
  description: string;
  message: string;
}

function ReturnNotice({ eyebrow, title, description, message, onGoHome }: ReturnNoticeProps) {
  const whatsappUrl = getWhatsAppUrl(message);

  return (
    <main className="min-h-screen bg-brand-ivory py-24 md:py-32 flex items-center justify-center px-6">
      <section className="max-w-xl w-full bg-brand-white border border-brand-brown/20 p-8 md:p-12 shadow-md space-y-8 relative" aria-labelledby="return-notice-title">
        <div className="absolute top-4 left-4 right-4 bottom-4 border border-brand-brown/5 pointer-events-none" />

        <div className="text-center space-y-3 relative">
          <div className="w-12 h-12 bg-brand-brown/10 text-brand-brown rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 stroke-[1.5]" aria-hidden="true" />
          </div>
          <span className="font-mono text-xs tracking-widest text-brand-brown uppercase block">
            {eyebrow}
          </span>
          <h1 id="return-notice-title" className="font-serif text-3xl md:text-4xl font-medium tracking-tight text-brand-black">
            {title}
          </h1>
          <p className="font-serif text-sm italic text-brand-black/75">
            {description}
          </p>
        </div>

        <div className="bg-brand-ivory p-6 border border-brand-brown/10 text-sm leading-relaxed text-brand-black/80 relative">
          Este sitio no procesa compras ni pagos online. No se registró ningún cobro, pedido ni reserva automática desde esta página. Para consultar una prenda o coordinar un encargo, contactá directamente al atelier.
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2 relative">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsAppClick('order_status_help', message)}
            className="flex-1 py-3 px-5 text-center bg-brand-black text-brand-white hover:bg-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-brown focus-visible:ring-offset-2 font-mono text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Consultar por WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onGoHome}
            className="flex-1 py-3 px-5 border border-brand-brown/30 text-brand-black hover:border-brand-brown hover:text-brand-brown focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-brown focus-visible:ring-offset-2 font-mono text-xs uppercase tracking-widest transition-colors flex items-center justify-center gap-2"
          >
            <span>Volver al atelier</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-center text-xs text-brand-black/75 font-mono relative">
          Ivana Racca — Hecho a mano, despacio.
        </p>
      </section>
    </main>
  );
}

export function GraciasView({ onGoHome }: ReturnPageProps) {
  return (
    <ReturnNotice
      eyebrow="Información sobre pedidos"
      title="No se registró una compra"
      description="Las compras y los pagos online no están habilitados en este sitio."
      message="Hola Ivana, quiero consultar por una prenda o encargo."
      onGoHome={onGoHome}
    />
  );
}

export function PendienteView({ onGoHome }: ReturnPageProps) {
  return (
    <ReturnNotice
      eyebrow="Información sobre pagos"
      title="No hay pagos pendientes"
      description="Este sitio no procesa pagos ni genera reservas automáticas."
      message="Hola Ivana, quiero consultar el estado de un encargo."
      onGoHome={onGoHome}
    />
  );
}

export function ErrorView({ onGoHome }: ReturnPageProps) {
  return (
    <ReturnNotice
      eyebrow="Información sobre pagos"
      title="No se procesó ningún pago"
      description="Los pagos online no están disponibles desde este sitio."
      message="Hola Ivana, necesito ayuda para coordinar un pedido o consulta."
      onGoHome={onGoHome}
    />
  );
}
