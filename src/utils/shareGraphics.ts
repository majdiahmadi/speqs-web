import qrcode from 'qrcode-generator';
import { publicSite } from './sitePath';
import type { StudyPlan } from './planner';
import { calculateFeeSummary } from './enrollment';
import { PROGRAM_INFO } from '../data/speqsData';

function surface(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas unavailable');
  return ctx;
}
function png(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error('PNG unavailable'))),
      'image/png',
    ),
  );
}
// Encode only the public guide. The four-module white margin is for scanning.
export function qrCanvas(scale: number) {
  const qr = qrcode(0, 'M');
  qr.addData(publicSite);
  qr.make();
  const modules = qr.getModuleCount();
  const size = (modules + 8) * scale;
  const ctx = surface(size, size);
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#0d3043';
  for (let row = 0; row < modules; row++)
    for (let col = 0; col < modules; col++)
      if (qr.isDark(row, col))
        ctx.fillRect((col + 4) * scale, (row + 4) * scale, scale, scale);
  return ctx.canvas;
}
export function qrPng() {
  return png(qrCanvas(32));
}

export async function planCard({ packageIds, recordedIds }: StudyPlan) {
  const summary = calculateFeeSummary(packageIds);
  const height = 780 + summary.count * 114;
  const ctx = surface(1080, height);
  await Promise.all([
    document.fonts.load('600 72px "Crimson Pro Variable"'),
    document.fonts.load('600 36px Figtree'),
  ]);
  const navy = '#0d3043',
    gold = '#f5cf87';
  function line(
    str: string,
    y: number,
    font: string,
    color = navy,
    x = 68,
    w = 944,
  ) {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(str, x, y, w);
  }
  ctx.fillStyle = '#faf7ef';
  ctx.fillRect(0, 0, 1080, height);
  ctx.fillStyle = navy;
  ctx.fillRect(0, 0, 1080, 286);
  line('SPeQS   /   FPQS USIM', 78, '700 34px Figtree', gold);
  line(
    'Pilihan pengajian saya',
    168,
    '600 80px "Crimson Pro Variable", Georgia, serif',
    'white',
  );
  line(
    'Ambilan ' + PROGRAM_INFO.inquiryIntake + '   ·   16 minggu dalam talian',
    235,
    '500 38px Figtree',
    'white',
  );
  let y = 286;
  for (const p of summary.selectedPackages) {
    line(p.label, y + 72, '700 43px Figtree');
    line(p.day, y + 72, '500 40px Figtree', navy, 410);
    line(
      recordedIds.includes(p.id) ? 'Rakaman' : 'Langsung',
      y + 72,
      '600 40px Figtree',
      '#805616',
      710,
    );
    y += 114;
    ctx.fillStyle = '#c7c7bb';
    ctx.fillRect(68, y, 944, 2);
  }
  line(
    'RM' + summary.estimatedTotal?.toLocaleString('en-MY'),
    y + 94,
    '700 62px Figtree',
  );
  line('Termasuk yuran pendaftaran', y + 150, '500 36px Figtree');
  if (summary.overlapDays.length)
    line(
      'Kelas pada hari yang sama mungkin bertembung.',
      y + 213,
      '600 34px Figtree',
      '#805616',
    );
  const qr = qrCanvas(5);
  ctx.fillStyle = navy;
  ctx.fillRect(0, height - 246, 1080, 246);
  ctx.drawImage(qr, 1012 - qr.width, height - 123 - Math.floor(qr.height / 2));
  line(
    'Imbas untuk melihat semua pakej',
    height - 166,
    '700 36px Figtree',
    gold,
    68,
    680,
  );
  line(
    'Sahkan jadual, yuran dan pendaftaran',
    height - 101,
    '500 33px Figtree',
    'white',
    68,
    680,
  );
  line('dengan urus setia SPeQS.', height - 57, '500 33px Figtree', 'white');
  return png(ctx.canvas);
}
