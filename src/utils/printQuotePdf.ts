export interface QuoteLineItem {
  title: string;
  details: string;
  priceLabel: string;
}

export interface QuotePdfPayload {
  reference: string;
  date: string;
  clientName: string;
  projectName: string;
  projectType: string;
  items: QuoteLineItem[];
  totalLabel: string;
  depositLabel: string;
  balanceLabel: string;
}

export function openPrintableQuotePdf(payload: QuotePdfPayload) {
  const win = window.open('', '_blank', 'width=900,height=1100');
  if (!win) return;

  const rowsHtml = payload.items
    .map(
      (item, idx) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-weight:600;color:#111827;">
          <span style="color:#0e9f72;font-family:monospace;margin-left:6px;">${String(idx + 1).padStart(2, '0')}</span>
          ${item.title}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#4b5563;font-size:12px;">
          ${item.details}
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;font-family:monospace;font-weight:600;color:#111827;text-align:left;direction:ltr;">
          ${item.priceLabel}
        </td>
      </tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>NOVAWEB — ${payload.reference}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: 'Segoe UI', Tahoma, Arial, sans-serif;
      color: #111827;
      background: #fff;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .top-bar { height: 4px; background: linear-gradient(90deg, #0e9f72, #0b132b); margin-bottom: 18px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 18px; }
    .brand { font-size: 26px; font-weight: 800; letter-spacing: -0.03em; color: #0b132b; }
    .brand .nw { color: #0e9f72; }
    .brand-sub { font-size: 10px; letter-spacing: 0.14em; color: #6b7280; margin-top: 2px; }
    .title-en { font-size: 11px; letter-spacing: 0.14em; color: #0e9f72; font-weight: 700; }
    .title-ar { font-size: 22px; font-weight: 700; color: #0b132b; margin: 2px 0 6px; }
    .meta { font-size: 11px; color: #4b5563; }
    .box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 16px;
    }
    .box-head { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; color: #0e9f72; margin-bottom: 8px; }
    .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 14px; font-size: 12.5px; }
    thead th {
      background: #0b132b;
      color: #fff;
      padding: 9px 12px;
      text-align: right;
      font-size: 12px;
    }
    thead th:last-child { text-align: left; }
    .total-bar {
      background: #0b132b;
      color: #fff;
      border-radius: 10px;
      padding: 14px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }
    .total-amount { font-size: 22px; font-weight: 800; color: #34d399; font-family: monospace; direction: ltr; }
    .terms { font-size: 11px; color: #4b5563; line-height: 1.65; margin-bottom: 18px; }
    .sigs { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .sig-box { border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px 14px; min-height: 76px; font-size: 11px; color: #6b7280; }
    .footer { margin-top: 14px; display: flex; justify-content: space-between; font-size: 10px; color: #9ca3af; border-top: 1px solid #e5e7eb; padding-top: 8px; }
    .no-print-bar { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 12px; }
    .btn-dl { background: #0e9f72; color: #fff; border: 0; padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 13px; }
    @media print { .no-print-bar { display: none; } }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <button class="btn-dl" onclick="window.print()">تحميل / حفظ كـ PDF</button>
  </div>
  <div class="top-bar"></div>
  <div class="header">
    <div>
      <div class="title-en">OFFRE DE PRIX</div>
      <div class="title-ar">عرض سعر / OFFRE DE PRIX</div>
      <div class="meta">المرجع: <strong>${payload.reference}</strong> &nbsp;|&nbsp; التاريخ: <strong>${payload.date}</strong> &nbsp;|&nbsp; الصلاحية: 30 يوماً</div>
    </div>
    <div style="text-align:left;direction:ltr;">
      <div class="brand"><span class="nw">N</span>OVA<span class="nw">W</span>EB</div>
      <div class="brand-sub">WEB DEVELOPMENT &amp; DIGITAL SOLUTIONS</div>
    </div>
  </div>

  <div class="box">
    <div class="box-head"><span>معلومات العميل والمشروع</span><span>CLIENT &amp; PROJECT DETAILS</span></div>
    <div class="grid-2">
      <div><strong>اسم العميل:</strong> ${payload.clientName || '—'}</div>
      <div><strong>اسم المشروع:</strong> ${payload.projectName || '—'}</div>
      <div style="grid-column:span 2;"><strong>نوع المشروع:</strong> ${payload.projectType}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>الخدمة</th>
        <th>التفاصيل</th>
        <th>السعر</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="total-bar">
    <div>
      <div style="font-size:12px;color:#cbd5e1;">إجمالي المشروع</div>
      <div style="font-size:11px;color:#94a3b8;">TOTAL NET</div>
    </div>
    <div class="total-amount">${payload.totalLabel}</div>
  </div>

  <div class="box">
    <div class="box-head"><span>خطة الدفع</span><span>PAYMENT SCHEDULE</span></div>
    <div class="grid-2">
      <div><strong>الدفعة الأولى (50%):</strong> تدفع مسبقاً عند الاتفاق وبدء التنفيذ</div>
      <div style="text-align:left;direction:ltr;font-family:monospace;font-weight:700;color:#0e9f72;">${payload.depositLabel}</div>
      <div><strong>الدفعة الثانية (50%):</strong> تدفع بعد التسليم النهائي للمشروع</div>
      <div style="text-align:left;direction:ltr;font-family:monospace;font-weight:700;color:#0e9f72;">${payload.balanceLabel}</div>
    </div>
  </div>

  <div class="terms">
    <strong>الشروط والملاحظات:</strong><br/>
    01. يشمل العرض 5 تعديلات مجانية بعد التسليم ضمن نطاق التصميم والمحتوى المتفق عليه.<br/>
    02. تسليم ملفات المشروع المصدرية كاملة بعد تسوية المبلغ.<br/>
    03. الصيانة الدورية والتحديثات المستقبلية غير مشمولة ما لم يتم اختيارها ضمن الباقة.
  </div>

  <div class="sigs">
    <div class="sig-box">
      <strong style="color:#0e9f72;">الشركة المطورة — NOVAWEB</strong><br/><br/>
      التوقيع والختم: _____________________
    </div>
    <div class="sig-box">
      <strong style="color:#0b132b;">العميل — ${payload.clientName || '—'}</strong><br/><br/>
      توقيع العميل بالموافقة: _____________________
    </div>
  </div>

  <div class="footer">
    <span>عرض سعر رسمي — صفحة 1 من 1</span>
    <span>NOVAWEB | WEB DEVELOPMENT &amp; DIGITAL SOLUTIONS</span>
  </div>

</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
