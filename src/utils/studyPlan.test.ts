import { describe, it, expect } from 'vitest';
import { PACKAGES, PROGRAM_INFO, ADMIN_CONTACTS } from '../data/speqsData';
import { studyPlan } from './studyPlan';
import { planPdf } from './planPdf';
import { PDFDocument } from 'pdf-lib';

describe('personalised study plan', () => {
  it('uses the selected learning modes and includes all subjects exactly once per course', () => {
    const p = studyPlan({
      packageIds: ['C', 'A', 'C'],
      recordedIds: ['C'],
      paymentMode: 'ansuran',
    });
    expect(p.courses).toHaveLength(2);
    expect(p.courses[0].title).toContain('Langsung');
    expect(p.courses[1].title).toContain('Rakaman');
    expect(p.total).toContain('RM980');
    expect(p.total).toContain('Ansuran');
    expect(p.warning).toContain('Sabtu');
    expect(p.contact).toContain(ADMIN_CONTACTS[0].phoneDisplay);
    expect(p.subtitle).toContain(PROGRAM_INFO.inquiryIntake);
  });
  it('generates a single A4 page for all six packages', async () => {
    const p = studyPlan({
      packageIds: PACKAGES.map((p) => p.id),
      recordedIds: [],
      paymentMode: 'penuh',
    });
    expect(p.total).toContain('RM2,940');
    const pdf = await PDFDocument.load(await (await planPdf(p)).arrayBuffer());
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getTitle()).toContain(p.title);
  });
});
