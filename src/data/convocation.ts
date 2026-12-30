import { sitePath } from '../utils/sitePath';
import { PROGRAM_INFO } from './speqsData';

interface Chapter {
  at: number;
  title: string;
  description: string;
  still: string;
}
export interface Recording {
  key: string;
  label: string;
  duration: string;
  poster: string;
  youtube?: string;
  chapters: Chapter[];
}
export const recordings: Recording[] = [
  {
    key: 'sorotan',
    label: 'Sorotan 2026',
    duration: '1:02',
    poster: 'pagi-1360',
    chapters: [],
  },
  {
    key: 'pagi',
    label: 'Sidang pagi',
    duration: '3:06:07',
    poster: 'pagi-845',
    youtube: 'cCPixcEZm-Q',
    chapters: [
      {
        at: 845,
        title: 'Perarakan peserta',
        description: 'Peserta berjubah biru memasuki Dewan Kuliah Utama.',
        still: 'pagi-845',
      },
      {
        at: 2540,
        title: 'Bacaan al-Quran',
        description: 'Tilawah surah al-Qiyamah berserta terjemahan.',
        still: 'pagi-2570',
      },
      {
        at: 3000,
        title: 'Ucapan majlis',
        description: 'Ucapan dari rostrum bagi sidang pagi.',
        still: 'pagi-3040',
      },
      {
        at: 4580,
        title: 'Sijil SPeQS · Sesi 1',
        description: 'Kumpulan pertama menerima sijil di pentas.',
        still: 'pagi-5160',
      },
      {
        at: 6240,
        title: 'Bicara santai',
        description: 'Kembali kepada Quran dan Sunnah, menemukan ketenangan.',
        still: 'pagi-6240',
      },
      {
        at: 8370,
        title: 'Sijil SPeQS · Sesi 2',
        description: 'Penyampaian sijil bersambung selepas sesi bicara.',
        still: 'pagi-9020',
      },
      {
        at: 10400,
        title: 'Ucapan di rostrum',
        description: 'Ucapan menjelang akhir sidang pagi.',
        still: 'pagi-10400',
      },
    ],
  },
  {
    key: 'petang',
    label: 'Sidang petang',
    duration: '2:26:18',
    poster: 'petang-4450',
    youtube: 'l-zkrcZRCKE',
    chapters: [
      {
        at: 267,
        title: 'Perarakan peserta',
        description: 'Peserta sidang petang mengambil tempat di dewan.',
        still: 'petang-267',
      },
      {
        at: 1080,
        title: 'Perarakan akademik',
        description: 'Barisan akademik memasuki dewan.',
        still: 'petang-1080',
      },
      {
        at: 1530,
        title: 'Bacaan al-Quran',
        description: 'Tilawah surah al-Qiyamah berserta terjemahan.',
        still: 'petang-1580',
      },
      {
        at: 1950,
        title: 'Ucapan majlis',
        description: 'Ucapan dari rostrum bagi sidang petang.',
        still: 'petang-1950',
      },
      {
        at: 3870,
        title: 'Sijil Talaqqi',
        description: 'Penyampaian sijil program Talaqqi Quran Bersanad.',
        still: 'petang-3870',
      },
      {
        at: 4360,
        title: 'Sijil SPeQS',
        description: 'Peserta SPeQS menerima sijil selepas kumpulan Talaqqi.',
        still: 'petang-4450',
      },
      {
        at: 8560,
        title: 'Bacaan doa',
        description: 'Doa bersama hadirin sebelum majlis berakhir.',
        still: 'petang-8560',
      },
    ],
  },
  {
    key: 'montaj',
    label: 'Montaj 2025',
    duration: '3:15',
    poster: 'montaj-50',
    youtube: PROGRAM_INFO.officialLinks.convocationYoutubeId,
    chapters: [],
  },
];
export const photos = [
  ['pagi-845', 'Peserta berarak masuk ke dewan'],
  ['petang-1080', 'Perarakan akademik sidang petang'],
  ['pagi-1360', 'Senyuman peserta sebelum majlis bermula'],
  ['pagi-2110', 'Barisan akademik bersama hadirin'],
  ['pagi-6520', 'Sesi bicara tentang al-Quran dan Sunnah'],
  ['petang-4450', 'Penyampaian sijil SPeQS pada sidang petang'],
] as const;

export const still = (name: string, small = false) =>
  sitePath('konvo/') + name + (small ? '-sm' : '') + '.webp';

export function formatTime(total: number) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  return (
    (hours ? hours + ':' : '') +
    pad(Math.floor(total / 60) % 60) +
    ':' +
    pad(total % 60)
  );
}
export function readRecording(hash: string) {
  const [key, seconds] = hash.slice(1).split('-');
  const recording = recordings.find((r) => r.key === key) ?? recordings[0];
  const chapter = recording.chapters.find((c) => String(c.at) === seconds);
  return { recording, chapter };
}
