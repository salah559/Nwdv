import {
  formatAmount,
  pickText,
  DELIVERY_API_OPTIONS,
  PAYMENT_OPTIONS,
  ANIMATION_OPTIONS,
  FEATURE_OPTIONS
} from './catalog';
import type { CurrencyCode, LangCode, PricingState, QuoteCalculation } from './types';

function esc(str: string): string {
  return String(str || '').replace(/[&<>"']/g, (c) => {
    const map: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return map[c] || c;
  });
}

export interface PdfExportContext {
  state: PricingState;
  quote: QuoteCalculation;
  lang: LangCode;
  currency: CurrencyCode;
  dzdPerUsdt: number;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  companyName?: string;
}

export async function exportOnePagePdfQuote(ctx: PdfExportContext): Promise<void> {
  const win = window as unknown as {
    html2canvas?: (el: HTMLElement, opts: Record<string, unknown>) => Promise<HTMLCanvasElement>;
    jspdf?: { jsPDF: new (opts: Record<string, unknown>) => {
      internal: { pageSize: { getWidth: () => number; getHeight: () => number } };
      addImage: (data: string, fmt: string, x: number, y: number, w: number, h: number) => void;
      save: (name: string) => void;
    } };
  };

  if (!win.html2canvas || !win.jspdf || !win.jspdf.jsPDF) {
    throw new Error('PDF libraries unavailable');
  }

  const { state, quote, lang, currency, dzdPerUsdt } = ctx;
  const isAr = lang === 'ar';
  const isFr = lang === 'fr';
  const now = new Date();
  const ref = `NW-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const dateStr = now.toLocaleDateString(isAr ? 'ar-DZ' : isFr ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const alignSide = isAr ? 'left' : 'right';
  const textAlign = isAr ? 'right' : 'left';
  const fontStack = isAr
    ? "'Cairo', 'IBM Plex Sans Arabic', sans-serif"
    : "'DM Sans', system-ui, sans-serif";

  const title = isAr
    ? 'عرض سعر تقديري للمشروع'
    : isFr
    ? 'OFFRE DE PRIX ESTIMATIVE'
    : 'PROJECT QUOTATION';
  const subtitle = isAr ? 'عرض سعر رسمي مبدئي — السوق الجزائرية' : 'OFFRE DE PRIX · NOVAWEB ALGERIA';

  const fmt = (dzd: number | null) => formatAmount(dzd, 'DZD', lang, dzdPerUsdt);
  const fmtSecondaryUsdt = (dzd: number | null) =>
    currency === 'USDT' && dzd !== null ? ` (~${formatAmount(dzd, 'USDT', lang, dzdPerUsdt)})` : '';

  const oneTimeItems = quote.lineItems.filter((item) => item.kind === 'one_time');
  const recurringItems = quote.lineItems.filter((item) => item.kind !== 'one_time');

  const deliveryLabels = DELIVERY_API_OPTIONS.filter((d) => state.deliveryApis.includes(d.id)).map((d) =>
    pickText(d.label, lang)
  );
  const paymentLabels = PAYMENT_OPTIONS.filter(
    (p) => p.included || state.payments.includes(p.id)
  ).map((p) => pickText(p.label, lang));
  const animLabels = ANIMATION_OPTIONS.filter((a) => state.animations.includes(a.id)).map((a) =>
    pickText(a.label, lang)
  );
  const featureLabels = FEATURE_OPTIONS.filter((f) => state.features.includes(f.id)).map((f) =>
    pickText(f.label, lang)
  );

  const scopeNotes = [
    `${isAr ? 'الصفحات' : isFr ? 'Pages' : 'Pages'}: ${state.pagesCount}`,
    `${isAr ? 'اللغات' : isFr ? 'Langues' : 'Languages'}: ${state.languages.map((l) => l.toUpperCase()).join(', ')}${quote.autoRtl ? ' (Auto-RTL)' : ''}`,
    deliveryLabels.length ? `${isAr ? 'التوصيل' : isFr ? 'Livraison' : 'Delivery'}: ${deliveryLabels.join(', ')}` : null,
    `${isAr ? 'الدفع' : isFr ? 'Paiements' : 'Payments'}: ${paymentLabels.join(', ')}`,
    animLabels.length ? `${isAr ? 'الحركات' : isFr ? 'Animations' : 'Motion'}: ${animLabels.join(', ')}` : null,
    featureLabels.length ? `${isAr ? 'الميزات' : isFr ? 'Fonctionnalités' : 'Features'}: ${featureLabels.join(', ')}` : null
  ]
    .filter(Boolean)
    .join(' · ');

  const clientDisplay =
    (ctx.clientName && ctx.clientName.trim()) ||
    (isAr ? 'عميل محتمل' : isFr ? 'Client potentiel' : 'Prospective Client');

  const sheet = document.createElement('div');
  sheet.setAttribute('dir', isAr ? 'rtl' : 'ltr');
  sheet.style.cssText = `position:fixed;left:-99999px;top:0;width:794px;background:#FFFFFF;color:#1A2A3A;padding:36px 42px;font-family:${fontStack};box-sizing:border-box;line-height:1.45;`;

  sheet.innerHTML =
    `<div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #D9EAF5;padding-bottom:18px;margin-bottom:20px;">` +
      `<div>` +
        `<div style="display:inline-flex;align-items:center;gap:10px;margin-bottom:6px;">` +
          `<svg width="30" height="22" viewBox="146 244 708 512" xmlns="http://www.w3.org/2000/svg">` +
            `<polygon fill="#82CAFA" points="244,280 328,280 502,720 418,720"/>` +
            `<polygon fill="#82CAFA" points="498,280 582,280 756,720 672,720"/>` +
            `<polygon fill="#1A2A3A" points="244,280 328,280 248,720 164,720"/>` +
            `<polygon fill="#1A2A3A" points="498,280 582,280 502,720 418,720"/>` +
            `<polygon fill="#1A2A3A" points="752,280 836,280 756,720 672,720"/>` +
          `</svg>` +
          `<span style="font-size:22px;font-weight:800;letter-spacing:-0.02em;color:#1A2A3A;">NOVA<span style="color:#1D7AC9;">WEB</span></span>` +
        `</div>` +
        `<div style="font-size:11px;color:#5A6A7A;font-weight:600;letter-spacing:0.06em;">${esc(subtitle)}</div>` +
        `<div style="font-size:11px;color:#5A6A7A;margin-top:2px;">Oran, Algeria &middot; novawebdv@gmail.com &middot; +213 663 699 433</div>` +
      `</div>` +
      `<div style="text-align:${alignSide};">` +
        `<div style="font-size:19px;font-weight:800;color:#1A2A3A;margin-bottom:4px;">${esc(title)}</div>` +
        `<div style="font-size:11.5px;color:#5A6A7A;">${esc(isAr ? 'المرجع' : isFr ? 'Référence' : 'Ref')}: <strong>${esc(ref)}</strong></div>` +
        `<div style="font-size:11.5px;color:#5A6A7A;">${esc(isAr ? 'التاريخ' : isFr ? 'Date' : 'Date')}: ${esc(dateStr)}</div>` +
      `</div>` +
    `</div>` +

    `<div style="display:flex;justify-content:space-between;gap:16px;margin-bottom:18px;">` +
      `<div style="flex:1;background:#F5FAFE;border:1px solid #D9EAF5;padding:14px 16px;">` +
        `<div style="font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:#5A6A7A;font-weight:700;margin-bottom:4px;">${esc(isAr ? 'مُعدّ لـ' : isFr ? 'Préparé pour' : 'Prepared for')}</div>` +
        `<div style="font-size:15px;font-weight:700;color:#1A2A3A;">${esc(clientDisplay)}</div>` +
        (ctx.companyName ? `<div style="font-size:12px;color:#5A6A7A;">${esc(ctx.companyName)}</div>` : '') +
        (ctx.clientEmail ? `<div style="font-size:12px;color:#5A6A7A;">${esc(ctx.clientEmail)}</div>` : '') +
        (ctx.clientPhone ? `<div style="font-size:12px;color:#5A6A7A;">${esc(ctx.clientPhone)}</div>` : '') +
      `</div>` +
      `<div style="min-width:255px;background:#1A2A3A;color:#FFFFFF;padding:14px 18px;text-align:${alignSide};">` +
        `<div style="font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:#82CAFA;font-weight:700;margin-bottom:4px;">${esc(isAr ? 'إجمالي التطوير (مرة واحدة)' : isFr ? 'Total Développement (Unique)' : 'One-Time Project Total')}</div>` +
        `<div style="font-size:24px;font-weight:800;color:#FFFFFF;line-height:1.15;">${esc(fmt(quote.oneTimeTotalDzd))}</div>` +
        (currency === 'USDT' && quote.oneTimeTotalDzd !== null
          ? `<div style="font-size:11.5px;color:#82CAFA;margin-top:2px;">&asymp; ${esc(formatAmount(quote.oneTimeTotalDzd, 'USDT', lang, dzdPerUsdt))} (1 USDT = ${esc(String(dzdPerUsdt))} DA)</div>`
          : '') +
        `<div style="font-size:11.5px;color:#C5D5E4;margin-top:6px;">${esc(isAr ? 'مدة التسليم المقدرة' : isFr ? 'Délai estimé' : 'Estimated delivery')}: <strong style="color:#FFFFFF;">${quote.estimatedDaysMin}–${quote.estimatedDaysMax} ${esc(isAr ? 'أيام' : isFr ? 'jours' : 'days')}</strong></div>` +
      `</div>` +
    `</div>` +

    `<div style="font-size:11px;font-weight:700;color:#1A2A3A;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:8px;">${esc(isAr ? 'تفاصيل تكلفة الإنجاز (مرة واحدة)' : isFr ? 'Détail des Prestations (Paiement Unique)' : 'One-Time Build Breakdown')}</div>` +
    `<table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px;"><tbody>` +
      oneTimeItems
        .map(
          (item) =>
            `<tr style="border-bottom:1px solid #E5EFF7;"><td style="padding:7px 0;color:#2E3F50;text-align:${textAlign};">${esc(pickText(item.label, lang))}</td><td style="padding:7px 0;font-weight:700;color:#1A2A3A;text-align:${alignSide};">${esc(fmt(item.amountDzd))}${esc(fmtSecondaryUsdt(item.amountDzd))}</td></tr>`
        )
        .join('') +
      `<tr style="border-bottom:1px solid #E5EFF7;"><td style="padding:7px 0;color:#5A6A7A;text-align:${textAlign};">${esc(pickText(quote.complexityMultiplier.label, lang))} &middot; ${esc(pickText(quote.priorityMultiplier.label, lang))}</td><td style="padding:7px 0;font-weight:700;color:#1A2A3A;text-align:${alignSide};">&times;${(quote.complexityMultiplier.multiplier * quote.priorityMultiplier.multiplier).toFixed(2)}</td></tr>` +
    `</tbody></table>` +

    (recurringItems.length
      ? `<div style="font-size:11px;font-weight:700;color:#1A2A3A;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:6px;">${esc(isAr ? 'التكاليف المتكررة (مستقلة عن مبلغ الإنجاز)' : isFr ? 'Coûts Récurrents (Séparés du Développement)' : 'Recurring Costs (Shown Separately)')}</div>` +
        `<table style="width:100%;border-collapse:collapse;font-size:12px;margin-bottom:14px;"><tbody>` +
        recurringItems
          .map(
            (item) =>
              `<tr style="border-bottom:1px solid #E5EFF7;"><td style="padding:6px 0;color:#2E3F50;text-align:${textAlign};">${esc(pickText(item.label, lang))}</td><td style="padding:6px 0;font-weight:700;color:#1D7AC9;text-align:${alignSide};">${esc(fmt(item.amountDzd))} / ${esc(item.kind === 'annual' ? (isAr ? 'سنة' : isFr ? 'an' : 'yr') : (isAr ? 'شهر' : isFr ? 'mois' : 'mo'))}</td></tr>`
          )
          .join('') +
        `</tbody></table>`
      : '') +

    `<div style="background:#F5FAFE;border:1px solid #D9EAF5;padding:10px 14px;margin-bottom:14px;font-size:11.5px;color:#425669;line-height:1.55;">` +
      `<strong style="color:#1A2A3A;">${esc(isAr ? 'نطاق المواصفات:' : isFr ? 'Périmètre configuré :' : 'Configured scope:')}</strong> ${esc(scopeNotes)}` +
    `</div>` +

    `<div style="border-top:1px solid #D9EAF5;padding-top:10px;font-size:10.5px;color:#5A6A7A;line-height:1.5;">` +
      esc(
        isAr
          ? 'هذا المستند عرض سعر تقديري استرشادي بالدينار الجزائري (DA) صالح لمدة 15 يومًا. الأسعار المعروضة بعملة USDT استرشادية فقط وتعتمد على سعر الصرف المحدد.'
          : isFr
          ? 'Document indicatif en Dinar Algérien (DA), valable 15 jours. Les équivalents en USDT sont fournis à titre indicatif uniquement.'
          : 'Indicative quotation in Algerian Dinar (DA), valid for 15 days. Any USDT equivalent is indicative only.'
      ) +
    `</div>`;

  document.body.appendChild(sheet);

  try {
    const canvas = await win.html2canvas(sheet, { scale: 2, backgroundColor: '#FFFFFF', useCORS: true });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new win.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const ratio = Math.min((pageW - 8) / canvas.width, (pageH - 8) / canvas.height);
    const imgW = canvas.width * ratio;
    const imgH = canvas.height * ratio;
    pdf.addImage(imgData, 'PNG', (pageW - imgW) / 2, 4, imgW, imgH);
    pdf.save(`NovaWeb-Offre-${ref}.pdf`);
  } finally {
    if (sheet.parentNode) sheet.parentNode.removeChild(sheet);
  }
}
