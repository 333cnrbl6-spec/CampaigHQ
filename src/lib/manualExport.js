import { jsPDF } from 'jspdf';

const PAGE = { w: 210, h: 297, m: 18 };
const CONTENT_W = PAGE.w - PAGE.m * 2;
const GREEN = [0, 97, 43];
const DARK = [26, 26, 26];
const MUTED = [115, 115, 115];

// Standard PDF fonts only cover WinAnsi — swap the rest for safe equivalents
const clean = (s) => String(s)
  .replace(/\*\*/g, '')
  .replace(/\u2192/g, '->')
  .replace(/[\u2018\u2019]/g, "'")
  .replace(/[\u201C\u201D]/g, '"')
  .replace(/\u2013/g, '-')
  .replace(/\u2014/g, ' - ')
  .replace(/\u2026/g, '...')
  .replace(/\u00a0/g, ' ');

const MM_PER_PT = 0.3528;

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ─── PDF ──────────────────────────────────────────────────────────────────────

export function exportManualToPdf(sections, { title = 'Campaign App User Manual' } = {}) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  let y = PAGE.m;
  let pageNum = 1;

  const drawFooter = () => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.setDrawColor(225, 225, 225);
    doc.line(PAGE.m, PAGE.h - 13, PAGE.w - PAGE.m, PAGE.h - 13);
    doc.text(clean(title), PAGE.m, PAGE.h - 8);
    doc.text(String(pageNum), PAGE.w - PAGE.m, PAGE.h - 8, { align: 'right' });
  };

  const addPage = () => {
    drawFooter();
    doc.addPage();
    pageNum += 1;
    y = PAGE.m;
  };

  const ensure = (h) => {
    if (y + h > PAGE.h - PAGE.m - 8) addPage();
  };

  const paragraph = (text, { size = 10.5, bold = false, color = DARK, indent = 0, gap = 3 } = {}) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lh = size * MM_PER_PT * 1.45;
    const lines = doc.splitTextToSize(clean(text), CONTENT_W - indent);
    lines.forEach((line) => {
      ensure(lh);
      doc.text(line, PAGE.m + indent, y);
      y += lh;
    });
    y += gap;
  };

  const subheading = (text) => {
    ensure(12);
    y += 2;
    paragraph(text, { size: 11.5, bold: true, gap: 2 });
  };

  const numbered = (items) => {
    const size = 10.5;
    const lh = size * MM_PER_PT * 1.45;
    const indent = 7;
    items.forEach((item, i) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(clean(item), CONTENT_W - indent);
      ensure(lines.length * lh + 2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(...GREEN);
      doc.text(`${i + 1}.`, PAGE.m, y + 4);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(...DARK);
      lines.forEach((line) => {
        doc.text(line, PAGE.m + indent, y + 4);
        y += lh;
      });
      y += 1.6;
    });
    y += 3;
  };

  const bullets = (items) => {
    const size = 10.5;
    const lh = size * MM_PER_PT * 1.45;
    const indent = 6;
    items.forEach((item) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(size);
      const lines = doc.splitTextToSize(clean(item), CONTENT_W - indent);
      ensure(lines.length * lh + 2);
      doc.setTextColor(...GREEN);
      doc.text('\u2022', PAGE.m + 1, y + 4);
      doc.setTextColor(...DARK);
      lines.forEach((line) => {
        doc.text(line, PAGE.m + indent, y + 4);
        y += lh;
      });
      y += 1.6;
    });
    y += 3;
  };

  const box = (text, { bg, bar }) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    const lh = 10 * MM_PER_PT * 1.45;
    const lines = doc.splitTextToSize(clean(text), CONTENT_W - 12);
    const h = lines.length * lh + 9;
    ensure(h + 4);
    doc.setFillColor(...bg);
    doc.rect(PAGE.m, y, CONTENT_W, h, 'F');
    doc.setFillColor(...bar);
    doc.rect(PAGE.m, y, 1.8, h, 'F');
    doc.setTextColor(...DARK);
    let ty = y + 6.5;
    lines.forEach((line) => {
      doc.text(line, PAGE.m + 6, ty);
      ty += lh;
    });
    y += h + 5;
  };

  // ── Cover ──
  doc.setFillColor(...GREEN);
  doc.rect(0, 0, PAGE.w, 80, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('PAUL BINNS  \u00b7  GREEN PARTY CAMPAIGN', PAGE.m, 30);
  doc.setFontSize(30);
  doc.text('User Manual', PAGE.m, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.text('Campaign App Guide for Volunteers & Organisers', PAGE.m, 60);
  doc.text(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), PAGE.m, 69);

  y = 96;
  paragraph('Contents', { size: 15, bold: true, color: GREEN, gap: 5 });
  sections.forEach((section, i) => {
    ensure(7);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10.5);
    doc.setTextColor(...DARK);
    doc.text(`${i + 1}.   ${clean(section.title)}`, PAGE.m + 2, y);
    y += 6.5;
  });

  // ── Sections ──
  sections.forEach((section, si) => {
    addPage();
    doc.setFillColor(...GREEN);
    doc.rect(PAGE.m, y, 2.6, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...GREEN);
    doc.text(`${si + 1}. ${clean(section.title)}`, PAGE.m + 7, y + 6.2);
    y += 15;

    section.content.forEach((block) => {
      switch (block.type) {
        case 'intro':
          paragraph(block.text);
          break;
        case 'steps':
          if (block.heading) subheading(block.heading);
          numbered(block.steps || []);
          break;
        case 'list':
          if (block.heading) subheading(block.heading);
          bullets(block.items || []);
          break;
        case 'tip':
          box(block.text, { bg: [241, 247, 242], bar: GREEN });
          break;
        case 'warning':
          box(block.text, { bg: [255, 248, 230], bar: [217, 155, 0] });
          break;
        case 'faq':
          (block.items || []).forEach(({ q, a }) => {
            paragraph(q, { size: 10.5, bold: true, gap: 1 });
            paragraph(a, { gap: 5 });
          });
          break;
        default:
          break;
      }
    });
  });

  drawFooter();
  doc.save('Campaign-App-User-Manual.pdf');
}

// ─── Word ─────────────────────────────────────────────────────────────────────

export function exportManualToWord(sections, { title = 'Campaign App User Manual' } = {}) {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const body = [];

  body.push(`<h1>${esc(title)}</h1>`);
  body.push(
    `<p style="color:#555;font-size:10pt;">Paul Binns &middot; Green Party Campaign &mdash; ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>`
  );

  sections.forEach((section, si) => {
    body.push(`<h2>${si + 1}. ${esc(section.title)}</h2>`);
    section.content.forEach((block) => {
      switch (block.type) {
        case 'intro':
          body.push(`<p>${esc(block.text)}</p>`);
          break;
        case 'steps':
          if (block.heading) body.push(`<h3>${esc(block.heading)}</h3>`);
          body.push(`<ol>${(block.steps || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`);
          break;
        case 'list':
          if (block.heading) body.push(`<h3>${esc(block.heading)}</h3>`);
          body.push(`<ul>${(block.items || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`);
          break;
        case 'tip':
          body.push(`<div class="tip"><strong>Tip:</strong> ${esc(block.text)}</div>`);
          break;
        case 'warning':
          body.push(`<div class="warn"><strong>Important:</strong> ${esc(block.text)}</div>`);
          break;
        case 'faq':
          (block.items || []).forEach(({ q, a }) => {
            body.push(`<p class="faq-q">${esc(q)}</p><p>${esc(a)}</p>`);
          });
          break;
        default:
          break;
      }
    });
  });

  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(title)}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>
@page { size: A4; margin: 2cm; }
body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #1a1a1a; line-height: 1.5; }
h1 { font-size: 26pt; color: #00612B; margin: 0 0 6pt; }
h2 { font-size: 16pt; color: #00612B; border-bottom: 1px solid #d9d9d9; padding-bottom: 4pt; margin: 22pt 0 10pt; }
h3 { font-size: 11.5pt; margin: 12pt 0 4pt; }
p { margin: 0 0 8pt; }
ol, ul { margin: 0 0 10pt 18pt; }
li { margin-bottom: 4pt; }
.tip { background: #f1f7f2; border-left: 3px solid #00612B; padding: 8pt 10pt; margin: 8pt 0; }
.warn { background: #fff8e6; border-left: 3px solid #d99b00; padding: 8pt 10pt; margin: 8pt 0; }
.faq-q { font-weight: bold; margin: 10pt 0 2pt; }
</style></head><body>${body.join('')}</body></html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  downloadBlob(blob, 'Campaign-App-User-Manual.doc');
}