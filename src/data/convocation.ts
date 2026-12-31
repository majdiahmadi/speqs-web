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
    poster: 'fpqs-20',
    chapters: [],
  },
  {
    key: 'pagi',
    label: 'Sidang pagi',
    duration: '3:06:07',
    poster: 'fpqs-27',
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
    poster: 'fpqs-43',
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
export type PhotoTheme = 'generasi' | 'keluarga' | 'rohani' | 'pentas';

export interface ConvocationPhoto {
  readonly id: string;
  readonly caption: string;
  readonly theme: PhotoTheme;
  readonly originalJpeg?: boolean;
}

export const PHOTO_THEME_LABELS: Record<PhotoTheme, string> = {
  generasi: 'Pelbagai generasi',
  keluarga: 'Bersama tetamu',
  rohani: 'Syukur & ukhuwah',
  pentas: 'Pentas & majlis',
};

export const CONVOCATION_PHOTOS: readonly ConvocationPhoto[] = [
  {
    id: 'fpqs-14',
    caption: 'Peserta bertongkat tersenyum di atas pentas',
    theme: 'generasi',
  },
  {
    id: 'fpqs-48',
    caption: 'Dua peserta membentuk tanda hati dengan jari',
    theme: 'generasi',
  },
  {
    id: 'fpqs-07',
    caption:
      'Tetamu berswafoto bersama dua peserta berjubah dan seorang kanak-kanak',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-15',
    caption: 'Seorang peserta mengangkat tangan sambil mendongak di pentas',
    theme: 'generasi',
  },
  {
    id: 'fpqs-09',
    caption:
      'Dua peserta bergambar bersama tetamu di hadapan latar ungu konvokesyen',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-36',
    caption: 'Seorang peserta menadah tangan ketika berdoa',
    theme: 'rohani',
  },
  {
    id: 'fpqs-32',
    caption: 'Peserta menerima replika cek di pentas',
    theme: 'pentas',
  },
  {
    id: 'fpqs-11',
    caption: 'Peserta dan tetamu membuat isyarat hati semasa sesi bergambar',
    theme: 'rohani',
  },
  {
    id: 'fpqs-41',
    caption: 'Peserta pelbagai usia duduk sebaris di dalam dewan',
    theme: 'generasi',
  },
  {
    id: 'fpqs-30',
    caption: 'Folder sijil FPQS di pangkuan peserta',
    theme: 'pentas',
  },
  {
    id: 'fpqs-21',
    caption: 'Dua peserta memegang jambangan bunga selepas majlis',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-37',
    caption: 'Peserta menadah tangan semasa bacaan doa',
    theme: 'rohani',
  },
  {
    id: 'fpqs-33',
    caption: 'Peserta berjubah biru berucap di rostrum',
    theme: 'pentas',
  },
  {
    id: 'fpqs-38',
    caption:
      'Potret berkumpulan peserta, tetamu dan wakil fakulti di dalam dewan',
    theme: 'pentas',
  },
  {
    id: 'fpqs-24',
    caption: 'Dua peserta tersenyum sambil menunjukkan tanda damai',
    theme: 'generasi',
  },
  {
    id: 'fpqs-26',
    caption: 'Peserta wanita berjubah biru duduk bersebelahan',
    theme: 'generasi',
  },
  {
    id: 'fpqs-23',
    caption: 'Peserta merakam gambar dari tempat duduk mereka',
    theme: 'rohani',
  },
  {
    id: 'fpqs-34',
    caption: 'Barisan tetamu berjubah akademik di hadapan dewan',
    theme: 'pentas',
  },
  {
    id: 'fpqs-02',
    caption: 'Seorang tetamu membantu peserta mengemaskan jubah',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-04',
    caption: 'Seorang peserta dibantu melaraskan topi konvokesyen',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-05',
    caption: 'Dua peserta berjubah biru tersenyum ke arah kamera',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-01',
    caption:
      'Peserta berjubah biru bergambar bersama tetamu dan seorang kanak-kanak',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-03',
    caption:
      'Dua orang tetamu bergambar di luar dewan, seorang daripadanya berjubah konvokesyen',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-06',
    caption: 'Peserta dan tetamu bergambar di bawah sepanduk konvokesyen',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-08',
    caption: 'Seorang peserta berdiri di antara dua tetamu di luar dewan',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-19',
    caption:
      'Dua wanita berpelukan ketika bergambar di hadapan latar konvokesyen',
    theme: 'keluarga',
  },
  {
    id: 'fpqs-18',
    caption: 'Empat peserta berjubah biru bergambar bersama',
    theme: 'rohani',
  },
  {
    id: 'fpqs-29',
    caption: 'Peserta menerima folder sijil daripada wakil fakulti',
    theme: 'pentas',
  },
  {
    id: 'fpqs-40',
    caption: 'Peserta dan tetamu berdiri di dalam dewan',
    theme: 'generasi',
  },
  {
    id: 'fpqs-35',
    caption: 'Peserta bertudung ungu mengatupkan tangan ketika bacaan doa',
    theme: 'rohani',
    originalJpeg: true,
  },
  {
    id: 'fpqs-39',
    caption: 'Barisan peserta wanita tersenyum ke arah kamera',
    theme: 'generasi',
  },
  {
    id: 'fpqs-17',
    caption: 'Peserta berjubah biru berbaris di sisi dewan',
    theme: 'generasi',
    originalJpeg: true,
  },
  {
    id: 'fpqs-12',
    caption: 'Peserta duduk menghadap pentas dengan buku program di tangan',
    theme: 'generasi',
  },
  {
    id: 'fpqs-16',
    caption: 'Peserta berjubah biru berbaris memasuki dewan',
    theme: 'generasi',
  },
  {
    id: 'fpqs-46',
    caption: 'Peserta bertudung kuning memegang replika cek bersama wakil fakulti',
    theme: 'pentas',
    originalJpeg: true,
  },
  {
    id: 'fpqs-28',
    caption: 'Peserta lelaki berarak masuk dengan jubah dan topi konvokesyen',
    theme: 'generasi',
  },
  {
    id: 'fpqs-22',
    caption: 'Peserta mengangkat telefon untuk berswafoto di dewan',
    theme: 'rohani',
  },
  {
    id: 'fpqs-10',
    caption: 'Seorang peserta berkopiah hitam duduk di tengah dewan',
    theme: 'rohani',
  },
  {
    id: 'fpqs-25',
    caption: 'Pemandangan pentas dari bahagian belakang dewan',
    theme: 'rohani',
  },
  {
    id: 'fpqs-13',
    caption: 'Dua ahli panel berbicara di atas pentas',
    theme: 'pentas',
  },
  {
    id: 'fpqs-31',
    caption: 'Wakil fakulti di pentas semasa acara penyampaian',
    theme: 'pentas',
  },
  {
    id: 'fpqs-47',
    caption: 'Peserta berjubah biru dan bertali leher merah berucap di rostrum',
    theme: 'pentas',
    originalJpeg: true,
  },
  {
    id: 'fpqs-42',
    caption: 'Peserta berjubah biru dan merah memenuhi tempat duduk dewan',
    theme: 'pentas',
  },
  {
    id: 'fpqs-44',
    caption: 'Peserta berjubah merah menerima sijil di pentas',
    theme: 'pentas',
  },
  {
    id: 'fpqs-45',
    caption: 'Peserta menunjukkan folder sijil FPQS kepada kamera',
    theme: 'pentas',
  },
];

const photoById = new Map(CONVOCATION_PHOTOS.map((photo) => [photo.id, photo]));

export function getConvocationPhotos(
  ids: readonly string[],
): readonly ConvocationPhoto[] {
  return ids.map((id) => {
    const photo = photoById.get(id);
    if (!photo) throw new Error(`Foto konvokesyen tidak ditemui: ${id}`);
    return photo;
  });
}

// Disjoint homepage sets: 6 intro + 12 ceremony story + 11 testimonial = 29 unique photos.
export const INTRO_GALLERY_IDS = [
  'fpqs-41',
  'fpqs-07',
  'fpqs-30',
  'fpqs-26',
  'fpqs-23',
  'fpqs-34',
] as const;

export interface CeremonyStoryChapter {
  readonly id: PhotoTheme;
  readonly tabLabel: string;
  readonly heading: string;
  readonly summary: string;
  readonly photoIds: readonly [string, string, string];
}

export const CEREMONY_STORY_CHAPTERS: readonly CeremonyStoryChapter[] = [
  {
    id: 'generasi',
    tabLabel: 'Pelbagai generasi',
    heading: 'Belajar pada setiap usia',
    summary:
      'Selama 16 minggu, peserta SPeQS mengikuti kuliah dalam talian. Pada hari konvokesyen, peserta muda dan warga emas duduk sebaris di dewan USIM, masing-masing berjubah biru.',
    photoIds: ['fpqs-48', 'fpqs-14', 'fpqs-24'],
  },
  {
    id: 'keluarga',
    tabLabel: 'Bersama tetamu',
    heading: 'Di hadapan lensa',
    summary:
      'Ada yang membawa jambangan bunga. Ada yang berpelukan. Di hadapan latar ungu, peserta dan tetamu bergilir-gilir merakam kenangan bersama.',
    photoIds: ['fpqs-09', 'fpqs-21', 'fpqs-19'],
  },
  {
    id: 'rohani',
    tabLabel: 'Syukur & ukhuwah',
    heading: 'Doa dan persahabatan',
    summary:
      'Seorang tetamu membantu mengemaskan jubah peserta. Di dalam dewan, para hadirin menadah tangan ketika bacaan doa.',
    photoIds: ['fpqs-36', 'fpqs-37', 'fpqs-02'],
  },
  {
    id: 'pentas',
    tabLabel: 'Pentas & majlis',
    heading: 'Di pentas konvokesyen',
    summary:
      'Seorang peserta berucap di rostrum. Selepas acara di pentas, peserta dan tetamu memenuhi ruang dewan untuk bergambar bersama.',
    photoIds: ['fpqs-32', 'fpqs-33', 'fpqs-38'],
  },
];

export const TESTIMONIAL_MEMORY_IDS = [
  'fpqs-11',
  'fpqs-04',
  'fpqs-05',
  'fpqs-01',
  'fpqs-03',
  'fpqs-06',
  'fpqs-08',
  'fpqs-15',
  'fpqs-18',
  'fpqs-29',
  'fpqs-40',
] as const;

const homepageIds = new Set<string>([
  ...INTRO_GALLERY_IDS,
  ...CEREMONY_STORY_CHAPTERS.flatMap((chapter) => chapter.photoIds),
  ...TESTIMONIAL_MEMORY_IDS,
]);

export const ARCHIVE_ONLY_PHOTOS = CONVOCATION_PHOTOS.filter(
  (photo) => !homepageIds.has(photo.id),
);

export const photos = CONVOCATION_PHOTOS.map(
  (photo) => [photo.id, photo.caption] as const,
);

export const still = (name: string, small = false) =>
  sitePath('konvo/') +
  name +
  (photoById.get(name)?.originalJpeg ? '.jpg' : small ? '-sm.webp' : '.webp');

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
