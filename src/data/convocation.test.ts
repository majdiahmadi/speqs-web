import { describe, expect, it } from 'vitest';
import {
  ARCHIVE_ONLY_PHOTOS,
  CEREMONY_STORY_CHAPTERS,
  CONVOCATION_PHOTOS,
  INTRO_GALLERY_IDS,
  PHOTO_THEME_LABELS,
  TESTIMONIAL_MEMORY_IDS,
  formatTime,
  getConvocationPhotos,
  readRecording,
  recordings,
} from './convocation';

describe('convocation archive', () => {
  it('shows an unplayed highlight when the fragment is unrelated', () => {
    expect(readRecording('#galeri')).toEqual({
      recording: recordings[0],
      chapter: undefined,
    });
  });
  it('only accepts times from the chosen ceremony', () => {
    expect(readRecording('#petang-6240').chapter).toBeUndefined();
    expect(readRecording('#pagi-6240').chapter?.title).toBe('Bicara santai');
  });
  it('keeps each chapter unique, ordered and within the recording', () => {
    for (const recording of recordings) {
      const duration = recording.duration
        .split(':')
        .reduce((n, d) => n * 60 + Number(d), 0);
      let last = 0;
      for (const chapter of recording.chapters) {
        expect(chapter.at).toBeGreaterThan(last);
        expect(chapter.at).toBeLessThan(duration);
        expect(
          readRecording('#' + recording.key + '-' + chapter.at).chapter,
        ).toBe(chapter);
        last = chapter.at;
      }
    }
  });
  it('formats times across hour boundaries', () => {
    expect([0, 845, 3600, 8370].map(formatTime)).toEqual([
      '00:00',
      '14:05',
      '1:00:00',
      '2:19:30',
    ]);
  });
  it('stores 45 unique convocation photos with valid IDs, themes, and captions', () => {
    expect(CONVOCATION_PHOTOS).toHaveLength(45);
    const ids = CONVOCATION_PHOTOS.map((photo) => photo.id);
    expect(new Set(ids).size).toBe(45);
    for (const photo of CONVOCATION_PHOTOS) {
      expect(photo.id).toMatch(/^fpqs-(0[1-9]|[1-4]\d)$/);
      expect(photo.caption.trim().length).toBeGreaterThan(10);
      expect(PHOTO_THEME_LABELS[photo.theme]).toBeTruthy();
    }
  });
  it('keeps intro, ceremony story, and testimonial homepage photo sets strictly disjoint', () => {
    const storyIds = CEREMONY_STORY_CHAPTERS.flatMap(
      (chapter) => chapter.photoIds,
    );
    const allHomepageIds = [
      ...INTRO_GALLERY_IDS,
      ...storyIds,
      ...TESTIMONIAL_MEMORY_IDS,
    ];
    expect(INTRO_GALLERY_IDS).toHaveLength(6);
    expect(storyIds).toHaveLength(12);
    expect(TESTIMONIAL_MEMORY_IDS).toHaveLength(11);
    expect(new Set(allHomepageIds).size).toBe(29);
    expect(ARCHIVE_ONLY_PHOTOS).toHaveLength(16);
    expect(
      ARCHIVE_ONLY_PHOTOS.every((p) => !allHomepageIds.includes(p.id)),
    ).toBe(true);
    expect(() => getConvocationPhotos(allHomepageIds)).not.toThrow();
    expect(() => getConvocationPhotos(['fpqs-99'])).toThrow();
  });
  it('uses distinct DSLR video posters disjoint from gallery photos and clean DBP Malay copy', () => {
    const galleryIds = new Set(CONVOCATION_PHOTOS.map((p) => p.id));
    const posterIds = recordings
      .filter((r) => r.poster.startsWith('fpqs-'))
      .map((r) => r.poster);
    expect(posterIds).toEqual(['fpqs-20', 'fpqs-27', 'fpqs-43']);
    expect(new Set(posterIds).size).toBe(3);
    for (const id of posterIds) expect(galleryIds.has(id)).toBe(false);

    for (let i = 1; i <= 48; i++) {
      const id = 'fpqs-' + String(i).padStart(2, '0');
      expect(galleryIds.has(id) || posterIds.includes(id)).toBe(true);
    }

    const copy = [
      ...CONVOCATION_PHOTOS.map((p) => p.caption),
      ...CEREMONY_STORY_CHAPTERS.flatMap((c) => [c.heading, c.summary]),
    ].join(' ');
    expect(copy).not.toMatch(/bergraduasi|Dekan|Sidang [12]/i);
  });
});
