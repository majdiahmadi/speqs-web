import { PDFDocument, PageSizes, StandardFonts, rgb } from 'pdf-lib';
import {
  ADMIN_CONTACTS,
  PACKAGES,
  PROGRAM_INFO as info,
  TOTAL_SUBJECT_COUNT,
} from '../data/speqsData';
import { publicSite } from './sitePath';
import { qrCanvas } from './shareGraphics';

export async function brochure() {
  const doc = await PDFDocument.create();
  doc.setTitle(info.fullTitle);
  const page = doc.addPage(PageSizes.A4);
  const { width, height } = page.getSize();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const serif = await doc.embedFont(StandardFonts.TimesRomanBold);
  const navy = rgb(0.05, 0.19, 0.26),
    gold = rgb(0.99, 0.85, 0.58),
    white = rgb(1, 1, 1);
  const left = 38;
  function text(
    str: string,
    y: number,
    size: number,
    font = regular,
    color = navy,
    x = left,
  ) {
    page.drawText(str, { x, y: height - y, size, font, color });
  }
  page.drawRectangle({
    x: 0,
    y: height - 150,
    width,
    height: 150,
    color: navy,
  });
  text('SPeQS    /    FPQS USIM', 37, 12, bold, gold);
  text('Pensijilan Pengajian Al-Quran & Sunnah', 82, 28, serif, white);
  text(
    '16 minggu dalam talian    /    ' +
      PACKAGES.length +
      ' pakej    /    ' +
      TOTAL_SUBJECT_COUNT +
      ' subjek    /    Sabtu atau Ahad',
    119,
    12,
    regular,
    white,
  );
  text('RM' + info.pricing.normalSingle + ' setiap pakej', 190, 21, serif);
  text(
    'Termasuk pendaftaran. Pilihan bayaran penuh atau ' +
      info.installmentCount +
      ' kali ansuran.',
    214,
    12,
  );
  text(
    'Kelas langsung, rakaman, nota PDF, sijil penyertaan dan majlis konvokesyen.',
    234,
    12,
  );
  let y = 260;
  for (const p of PACKAGES) {
    page.drawLine({
      start: { x: left, y: height - y },
      end: { x: width - left, y: height - y },
      color: rgb(0.8, 0.83, 0.83),
      thickness: 0.8,
    });
    text(p.label, y + 24, 15, bold);
    text(p.day, y + 43, 11, regular, rgb(0.48, 0.32, 0.08));
    let row = '',
      line = y + 22;
    const draw = () => {
      text(row, line, 11.5, regular, navy, 145);
      line += 15;
    };
    for (const word of p.subjects
      .map((s) => s.title)
      .join('   /   ')
      .split(' ')) {
      const next = row ? row + ' ' + word : word;
      if (regular.widthOfTextAtSize(next, 11.5) > width - left - 145) {
        draw();
        row = word;
      } else row = next;
    }
    draw();
    y = Math.max(y + 68, line + 7);
  }
  if (y > 713) throw Error('Programme list exceeds page');
  const admin = ADMIN_CONTACTS[0];
  text('Pertanyaan SPeQS', 742, 19, serif);
  text(admin.name + '    /    WhatsApp ' + admin.phoneDisplay, 766, 11, bold);
  text(
    'Sahkan jadual, yuran dan pautan pendaftaran dengan urus setia.',
    786,
    11,
  );
  text(publicSite, 808, 10);
  const qr = await doc.embedPng(qrCanvas(12).toDataURL());
  page.drawImage(qr, { x: width - left - 96, y: 27, width: 96, height: 96 });
  return new Blob([Uint8Array.from(await doc.save())], {
    type: 'application/pdf',
  });
}
