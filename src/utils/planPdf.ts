import { PDFDocument, StandardFonts, rgb, PageSizes } from 'pdf-lib';
import type { PlanDocument } from './studyPlan';

// Use built-in PDF fonts and the validated programme data only. No network services.
export async function planPdf(plan: PlanDocument) {
  const doc = await PDFDocument.create();
  doc.setTitle('SPeQS | ' + plan.title);
  doc.setAuthor('SPeQS');
  const body = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const serif = await doc.embedFont(StandardFonts.TimesRomanBold);
  const ink = rgb(0.05, 0.19, 0.26),
    gold = rgb(0.52, 0.35, 0.13),
    muted = rgb(0.22, 0.31, 0.37);
  let page = doc.addPage(PageSizes.A4);
  const margin = 42,
    width = page.getWidth() - 2 * margin;
  let y = page.getHeight() - margin;
  function rule() {
    page.drawLine({
      start: { x: margin, y },
      end: { x: margin + width, y },
      thickness: 0.7,
      color: rgb(0.81, 0.84, 0.85),
    });
    y -= 19;
  }
  function line(text: string, size = 11, font = body, color = muted) {
    let row = '';
    const draw = () => {
      if (y < margin) {
        page = doc.addPage(PageSizes.A4);
        y = page.getHeight() - margin;
      }
      page.drawText(row, { x: margin, y, font, size, color });
      y -= size * 1.35;
    };
    for (const word of text.split(' ')) {
      const next = row ? row + ' ' + word : word;
      if (font.widthOfTextAtSize(next, size) > width) {
        draw();
        row = word;
      } else row = next;
    }
    if (row) draw();
  }
  line(plan.subtitle, 11, bold, gold);
  y -= 20;
  line(plan.title, 28, serif, ink);
  line(plan.total, 15, bold, ink);
  line(plan.fee);
  y -= 5;
  for (const course of plan.courses) {
    rule();
    line(course.title, 12, bold, ink);
    line(course.subjects);
    y -= 6;
  }
  rule();
  if (plan.warning) line(plan.warning, 11, bold, gold);
  line(plan.note);
  y -= 7;
  line(plan.contact, 11, bold, ink);
  return new Blob([Uint8Array.from(await doc.save())], {
    type: 'application/pdf',
  });
}
