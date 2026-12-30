import { describe, expect, it } from 'vitest';
import { recordings, readRecording, formatTime } from './convocation';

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
});
