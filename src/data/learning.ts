// Editorial study suggestions based on the supplied syllabus. The sequence
// describes a possible reading order, not admission criteria or a timetable.
export const learningGoals = {
  'a-tajwid':
    'Bezakan tempat keluar huruf dan kenal pasti hukum nun sakinah dalam bacaan.',
  'a-ulum-quran':
    'Terangkan bagaimana wahyu diturunkan dan ayat al-Quran dihimpunkan.',
  'a-ulum-hadith':
    'Bezakan peranan sanad, perawi dan matan dalam penilaian hadis.',
  'b-tajwid-lanjutan':
    'Kenal pasti tempat berhenti dan memulakan semula bacaan dengan kaedah waqaf dan ibtida’.',
  'b-tafsir':
    'Bezakan terjemahan dengan tafsiran melalui contoh daripada Surah al-Fatihah.',
  'b-takhrij':
    'Jejaki sumber asal hadis dan kenal pasti rujukan untuk menyemak statusnya.',
  'b-hadith-tematik':
    'Hubungkan hadis bertema sabar dan khusyuk dengan amalan harian.',
  'c-ijaz':
    'Kenal pasti contoh kemukjizatan al-Quran dari sudut bahasa dan pensyariatan.',
  'c-orientalis':
    'Kenal pasti bentuk kritikan terhadap al-Quran dan hadis serta asas jawapan ilmiah.',
  'c-sirah':
    'Susun peristiwa dakwah di Mekah dan hijrah mengikut urutan serta bincangkan pengajarannya.',
  'c-sumber-hukum':
    'Bezakan peranan al-Quran, Sunnah, ijmak dan qiyas sebagai sumber hukum.',
  'd-ahkam':
    'Huraikan panduan ayat hukum tentang makanan dan adab memasuki rumah.',
  'd-fitan':
    'Kenal pasti peristiwa akhir zaman yang dibincangkan dalam hadis fitan.',
  'd-tazkiyah':
    'Kenali tanda hati yang sakit dan amalan untuk menyucikan jiwa.',
  'd-qiraat-intro':
    'Kenali sejarah qiraat dan asas bacaan Imam Nafi’, Ibn Kathir dan Abu Amr.',
  'e-tadabbur':
    'Teliti pengajaran kisah para nabi dan kenali unsur israiliyyat dalam penceritaan.',
  'e-qiraat-lanjutan':
    'Bandingkan usul bacaan enam imam qiraat, termasuk Imam Hamzah dan Imam Kisaie.',
  'e-sains':
    'Bincangkan kaitan antara hadis, kesihatan dan pemerhatian terhadap alam.',
  'e-isu-semasa':
    'Gunakan tema hadis untuk meneliti isu semasa seperti hak wanita dan kebajikan warga emas.',
  'f-amal-rutin':
    'Susun amalan harian dari awal pagi hingga waktu tidur mengikut panduan yang dipelajari.',
  'f-keluarga':
    'Jelaskan hak dan tanggungjawab ibu bapa dan anak berdasarkan hadis.',
  'f-fiqh-sirah':
    'Hubungkan peristiwa hijrah dan Perjanjian Hudaibiyah dengan pengajaran sirah.',
  'f-rasm':
    'Kenal pasti perbezaan antara kaedah penulisan, tanda bacaan dan pemisah ayat dalam mushaf.',
} satisfies Record<string, string>;

export const routes = [
  {
    name: 'Tajwid dan bacaan',
    guide:
      'Baru bermula? Kenali sebutan huruf dahulu. Jika sudah biasa dengan hukum mad, teruskan dengan waqaf dan ibtida’.',
    ids: ['a-tajwid', 'b-tajwid-lanjutan'],
  },
  {
    name: 'Tafsir dan tadabbur',
    guide:
      'Mulakan dengan sejarah al-Quran. Jika sudah ada asas, pilih tafsir, kisah para nabi atau ayat hukum.',
    ids: ['a-ulum-quran', 'b-tafsir', 'e-tadabbur', 'd-ahkam'],
  },
  {
    name: 'Ilmu hadis',
    guide:
      'Kenali sanad dan matan sebelum meneliti sumber hadis atau mendalami tema pilihan.',
    ids: ['a-ulum-hadith', 'b-takhrij', 'b-hadith-tematik', 'd-fitan'],
  },
  {
    name: 'Sirah dan hukum',
    guide:
      'Ikuti perjalanan hidup Rasulullah SAW. Untuk mendalami hukum, terokai sumber perundangan Islam.',
    ids: ['c-sirah', 'f-fiqh-sirah', 'c-sumber-hukum'],
  },
  {
    name: 'Qiraat dan mushaf',
    guide:
      'Pelajari usul bacaan sebelum membandingkan qiraat. Pilih rasm jika anda berminat dengan penulisan mushaf.',
    ids: ['d-qiraat-intro', 'e-qiraat-lanjutan', 'f-rasm'],
  },
  {
    name: 'Amalan dan keluarga',
    guide:
      'Pilih amalan harian sebagai permulaan, kemudian terokai kekeluargaan atau penyucian jiwa.',
    ids: ['f-amal-rutin', 'f-keluarga', 'd-tazkiyah'],
  },
  {
    name: 'Sains dan isu semasa',
    guide:
      'Jika sudah mengenali asas hadis, terokai hubungannya dengan alam dan masyarakat.',
    ids: ['a-ulum-hadith', 'e-sains', 'e-isu-semasa'],
  },
  {
    name: 'Kemukjizatan dan kajian al-Quran',
    guide:
      'Mulakan dengan ilmu al-Quran sebelum meneliti aspek kemukjizatan dan kritikan orientalis.',
    ids: ['a-ulum-quran', 'c-ijaz', 'c-orientalis'],
  },
] as const;

export function learningGoal(id: string) {
  return learningGoals[id as keyof typeof learningGoals];
}
