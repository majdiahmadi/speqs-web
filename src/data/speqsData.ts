export type PackageId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type ScheduleDay = 'Sabtu' | 'Ahad';
export type FaqCategory = 'pendaftaran' | 'kelas' | 'sijil';
export type PaymentMode = 'penuh' | 'ansuran';

export interface AdminContact {
  id: string;
  name: string;
  role: string;
  phoneRaw: string;
  phoneDisplay: string;
  whatsappBaseUrl: string;
}

export interface Lecturer {
  id: string;
  name: string;
  expertise: string;
  qualifications?: string[];
  timetableName?: string;
  subjects: string[];
  portrait?: { x: number; y: number; width: number };
}

export interface SubjectItem {
  id: string;
  title: string;
  synopsis: string;
  topics: string[];
}

export interface SpeqsPackage {
  id: PackageId;
  label: string;
  day: ScheduleDay;
  dayLabel: string;
  summary: string;
  subjects: SubjectItem[];
}

export interface TestimonialSegment {
  text: string;
  arabic?: boolean;
}

export interface TestimonialItem {
  excerpt: string;
  finderExcerpt?: string;
  source: 'facebook' | 'whatsapp';
  postImage: string;
  context?: string;
  id: string;
  packageBadge: string;
  intakeLabel: string;
  sourceLabel: string;
  segments: TestimonialSegment[];
}

export interface FaqItem {
  id: number;
  category: FaqCategory;
  question: string;
  answer: string;
}

export const PROGRAM_INFO = {
  shortName: 'SPeQS',
  fullTitle: 'Pensijilan Pengajian Al-Quran & Sunnah (SPeQS)',
  inquiryIntake: 'April 2027',
  // Only the package/subject list was reviewed against the supplied syllabus.
  syllabusReviewed: '2026-12-31',
  // Publish "open" only after confirmation from the programme organiser.
  intakeStatus: 'enquiries' as 'enquiries' | 'open' | 'closed',
  organizer: 'Fakulti Pengajian Quran dan Sunnah (FPQS)',
  organizerArabic: 'كلية دراسات القرآن والسنة',
  organizerEnglish: 'Faculty of Quranic and Sunnah Studies',
  university: 'Universiti Sains Islam Malaysia (USIM)',
  address: '71800 Nilai, Negeri Sembilan',
  duration: '4 Bulan (16 Minggu)',
  mode: 'Dalam Talian (Online)',
  audience: 'Masyarakat awam, penjawat awam dan pesara kerajaan',
  regions: ['Malaysia', 'Brunei', 'Singapura', 'Indonesia'],
  pricing: {
    normalSingle: 490,
    includesRegistration: true,
    label: 'Harga normal',
    summary: 'RM490 bagi 1 pakej (termasuk yuran pendaftaran)',
  },
  installmentCount: 3,
  officialLinks: {
    syllabusDoc:
      'https://docs.google.com/document/d/1YWo2Rku6iiJSPQyvVgYy0u8WifsTb7eQKlHUFfrNUD0/edit',
    faqDoc:
      'https://docs.google.com/document/d/1KY1rWJutd7kvFcXmScsz6bqoTeWf1SAVqYpYdc6RT8M/edit',
    convocationFacebook:
      'https://www.facebook.com/permalink.php?story_fbid=pfbid0r59FiAFXHkBSXBioCTfWQw2niKHZjStdim41zFJJRNFdhDNg5rbArsETFmKMC8vGl&id=100086640675904',
    convocationYoutubeId: 'qaTU4lRf1Dg',
    convocationYoutubeUrl: 'https://www.youtube.com/watch?v=qaTU4lRf1Dg',
    convocationTitle:
      'Montaj Majlis Konvokesyen Pensijilan Pengajian Quran Sunnah (SPEQS) 2025',
  },
} as const;

export const ADMIN_CONTACTS: AdminContact[] = [
  {
    id: 'saadah-zaini',
    name: 'Muallim Saadah Zaini',
    role: 'Urus Setia SPeQS',
    phoneRaw: '60133422995',
    phoneDisplay: '+60 13-342 2995',
    whatsappBaseUrl: 'https://wa.me/60133422995',
  },
];

// Roster supplied by SPeQS. Names follow the FPQS staff directory. Subject
// links reflect areas of study, not assignments for the next intake.
// Keep the original five first and Mohd Zohdi sixth.
export const FACULTY_DIRECTORY = 'https://fpqs.usim.edu.my/kepakaran/';
export const LECTURERS: Lecturer[] = [
  {
    id: 'ahmad-sanusi',
    timetableName: 'Ahmad Sanusi',
    name: 'Prof. Madya Dr. Ahmad Sanusi Azmi',
    expertise: 'Sirah Nabawiyyah, hadis dan orientalisme',
    qualifications: [
      'PhD Teologi (Sirah), University of Birmingham',
      'Sarjana Hadis, UIAM',
      'Sarjana Muda Hadis, Universiti Al-Azhar',
    ],
    subjects: ['c-sirah', 'c-orientalis'],
    portrait: { x: 659, y: 237, width: 282 },
  },
  {
    id: 'muhammad-arif',
    timetableName: 'Muhammad Arif',
    name: 'Prof. Madya Dr. Muhammad Arif Musa',
    expertise: 'Al-Quran, hadis dan perbandingan agama',
    qualifications: [
      'PhD, USIM',
      'Sarjana, King Saud University',
      'Sarjana Muda dengan Kepujian, Madinah',
    ],
    subjects: ['a-ulum-quran', 'b-hadith-tematik'],
    portrait: { x: 383, y: 279, width: 244 },
  },
  {
    id: 'shamsul-hakim',
    timetableName: 'Mohd Shamsul Hakim',
    name: 'Dr. Mohd Shamsul Hakim Abd Samad',
    expertise: 'Tafsir, tajwid dan qiraat',
    qualifications: [
      'PhD Pengajian al-Quran, Universiti Malaya',
      'Sarjana Usuluddin (Tafsir), Universiti Malaya',
      'Sarjana Muda al-Quran dan Pengajian Islam, Universiti Islam Madinah',
    ],
    subjects: ['b-tafsir', 'b-tajwid-lanjutan'],
    portrait: { x: 963, y: 280, width: 260 },
  },
  {
    id: 'sobri-ellias',
    timetableName: 'Mohd Sobri',
    name: 'Dr. Mohd Sobri Ellias',
    expertise: 'Tafsir al-Quran dan psikospiritual',
    qualifications: [
      'PhD Usuluddin, Universiti Malaya',
      'Sarjana Pengajian Islam, UKM',
      'Sarjana Muda Usuluddin, Universiti Malaya',
    ],
    subjects: ['d-tazkiyah', 'e-tadabbur'],
    portrait: { x: 100, y: 307, width: 236 },
  },
  {
    id: 'anuar-hasin',
    timetableName: 'Anuar Hasin',
    name: 'Dr. Anuar Hasin',
    expertise: 'Tarannum, tajwid dan qiraat',
    qualifications: [
      'PhD Pengajian al-Quran dan Sunnah, Universiti Malaya',
      'Sarjana Muda Siasah Syariyyah, Universiti Malaya',
    ],
    subjects: ['a-tajwid', 'd-qiraat-intro'],
    portrait: { x: 1260, y: 303, width: 222 },
  },
  // Additional profiles use the 2026 teaching topics where available.
  {
    id: 'mohd-zohdi',
    name: 'Prof. Madya Dr. Mohd Zohdi bin Mohd Amin',
    timetableName: 'Mohd Zohdi',
    expertise: 'Hadis tematik, hadis fitan dan tazkiyah al-nafs',
    subjects: [
      'b-hadith-tematik',
      'd-fitan',
      'd-tazkiyah',
      'c-sumber-hukum',
      'f-amal-rutin',
    ],
  },
  {
    id: 'mohd-fauzi',
    name: 'Prof. Dr. Mohd Fauzi Mohd Amin',
    timetableName: 'Mohd Fauzi',
    expertise: 'Ulum al-Hadis',
    subjects: ['a-ulum-hadith'],
  },
  {
    id: 'mahyuddin-hashim',
    name: 'Prof. Madya Dr. Mahyuddin Hashim',
    timetableName: 'Mahyuddin',
    expertise: 'Tafsir, ulum al-Quran dan amalan harian',
    subjects: ['a-ulum-quran', 'b-tafsir', 'f-amal-rutin'],
  },
  {
    id: 'mohd-yusuf',
    name: 'Prof. Madya Dr. Mohd Yusuf Ismail',
    timetableName: 'Mohd Yusuf',
    expertise: 'Hadis fitan dan peristiwa akhir zaman',
    subjects: ['d-fitan'],
  },
  {
    id: 'muhammad-fawwaz',
    name: 'Prof. Madya Dr. Muhammad Fawwaz Muhammad Yusoff',
    timetableName: 'Muhamad Fawwaz',
    expertise: 'Kajian orientalis terhadap al-Quran dan Sunnah',
    subjects: ['c-orientalis'],
  },
  {
    id: 'muhammad-hafiz',
    name: 'Prof. Madya Dr. Muhammad Hafiz Saleh',
    timetableName: 'Muhammad Hafiz',
    expertise: 'Tajwid dan qiraat',
    subjects: ['a-tajwid', 'b-tajwid-lanjutan', 'e-qiraat-lanjutan'],
  },
  {
    id: 'noornajihan',
    name: 'Prof. Madya Dr. Noornajihan Ja’afar',
    timetableName: 'Noornajihan',
    expertise: 'Ulum al-Hadis, kekeluargaan dan isu semasa',
    subjects: ['a-ulum-hadith', 'f-keluarga', 'e-isu-semasa'],
  },
  {
    id: 'nurulwahidah',
    name: 'Prof. Madya Dr. Nurulwahidah Fauzi',
    timetableName: 'Nurulwahidah',
    expertise: 'Sirah Rasul dan fiqh sirah',
    subjects: ['c-sirah', 'f-fiqh-sirah'],
  },
  {
    id: 'robiatul-adawiyah',
    name: 'Prof. Madya Dr. Robiatul Adawiyah Mohd @ Amat',
    timetableName: 'Robiatul Adawiyah',
    expertise: 'Tafsir ayat hukum dan amalan harian',
    subjects: ['d-ahkam', 'f-amal-rutin'],
  },
  {
    id: 'a-irwan',
    name: 'Dr. A. Irwan Santeri Doll Kawaid',
    timetableName: 'A. Irwan Santeri',
    expertise: 'Takhrij dan ulum al-Hadis',
    subjects: ['b-takhrij', 'a-ulum-hadith'],
  },
  {
    id: 'abd-muhaimin',
    name: 'Dr. Abd. Muhaimin Ahmad',
    timetableName: 'Abd Muhaimin',
    expertise: 'Qiraat, tajwid dan penulisan mushaf',
    subjects: ['e-qiraat-lanjutan', 'b-tajwid-lanjutan', 'f-rasm'],
  },
  {
    id: 'abdulloh-salaeh',
    name: 'Dr. Abdulloh Salaeh',
    timetableName: 'Abdulloh Salaeh',
    expertise: 'Tafsir dan i’jaz al-Quran',
    subjects: ['b-tafsir', 'c-ijaz'],
  },
  {
    id: 'hayati-hussin',
    name: 'Dr. Hayati Hussin',
    timetableName: 'Hayati',
    expertise: 'Qiraat, tajwid dan penulisan mushaf',
    subjects: [
      'd-qiraat-intro',
      'e-qiraat-lanjutan',
      'b-tajwid-lanjutan',
      'f-rasm',
    ],
  },
  {
    id: 'helimy-aris',
    name: 'Dr. Helimy Aris',
    timetableName: 'Helimy',
    expertise: 'Sumber hukum syarak',
    subjects: ['c-sumber-hukum'],
  },
  {
    id: 'kauthar',
    name: 'Dr. Kauthar Abd Kadir',
    timetableName: 'Kauthar',
    expertise: 'Tafsir ayat hukum',
    subjects: ['d-ahkam'],
  },
  {
    id: 'maisarah',
    name: 'Dr. Maisarah Saidin',
    timetableName: 'Maisarah',
    expertise: 'Sirah, hadis kekeluargaan dan sains',
    subjects: ['c-sirah', 'f-fiqh-sirah', 'f-keluarga', 'e-sains'],
  },
  {
    id: 'mohd-nor-adzhar',
    name: 'Dr. Mohd Nor Adzhar Ibrahim',
    timetableName: 'Mohd Nor Adzhar',
    expertise: 'Tafsir ayat hukum, hadis tematik dan kekeluargaan',
    subjects: ['d-ahkam', 'b-hadith-tematik', 'f-keluarga', 'a-ulum-hadith'],
  },
  {
    id: 'mohd-zahir',
    name: 'Dr. Mohd Zahir Abdul Rahman',
    timetableName: 'Mohd Zahir',
    expertise: 'Hadis, penemuan sains dan isu semasa',
    subjects: ['e-sains', 'e-isu-semasa', 'f-amal-rutin'],
  },
  {
    id: 'muhammad-yusry',
    name: 'Dr. Muhammad Yusry Affandy Md Isa',
    timetableName: 'Muhammad Yusry Affandy',
    expertise: 'Tadabbur al-Quran dan tafsir ayat hukum',
    subjects: ['e-tadabbur', 'd-ahkam'],
  },
  {
    id: 'nidzamuddin',
    name: 'Dr. Nidzamuddin Zakaria',
    timetableName: 'Nidzamuddin',
    expertise: 'Sirah, fiqh sirah dan tazkiyah al-nafs',
    subjects: ['c-sirah', 'f-fiqh-sirah', 'd-tazkiyah'],
  },
  {
    id: 'norazman',
    name: 'Dr. Norazman Alias',
    timetableName: 'Norazman',
    expertise: 'Qiraat lanjutan',
    subjects: ['e-qiraat-lanjutan'],
  },
  {
    id: 'norzulaili',
    name: 'Dr. Norzulaili Mohd Ghazali',
    expertise: 'Pengajian hadis',
    subjects: ['a-ulum-hadith'],
  },
  {
    id: 'nur-afifi',
    name: 'Dr. Nur Afifi bin Alit',
    timetableName: 'Nur Afifi',
    expertise: 'Takhrij, hadis tematik dan sirah',
    subjects: [
      'b-takhrij',
      'b-hadith-tematik',
      'e-isu-semasa',
      'c-sirah',
      'f-fiqh-sirah',
    ],
  },
  {
    id: 'nur-atiqah',
    name: 'Dr. Nur Atiqah Abdul Aziz',
    timetableName: 'Nur Atiqah',
    expertise: 'Asas tajwid dan tajwid lanjutan',
    subjects: ['a-tajwid', 'b-tajwid-lanjutan'],
  },
  {
    id: 'shumsudin',
    name: 'Dr. Shumsudin Yabi',
    timetableName: 'Shumsudin',
    expertise: 'Ulum al-Hadis dan takhrij',
    subjects: ['a-ulum-hadith', 'b-takhrij'],
  },
  {
    id: 'siti-mardhiyah',
    name: 'Dr. Siti Mardhiyah Kamal Azhar',
    timetableName: 'Siti Mardhiyah',
    expertise: 'Tadabbur dan ulum al-Quran',
    subjects: ['e-tadabbur', 'a-ulum-quran'],
  },
  {
    id: 'syed-chaedar',
    name: 'Dr. Syed Mohammad Chaedar Syed Abdurrahman Al Yahya',
    timetableName: 'Syed Mohammad Chaedar',
    expertise: 'I’jaz, tadabbur dan ulum al-Quran',
    subjects: ['c-ijaz', 'e-tadabbur', 'a-ulum-quran'],
  },
  {
    id: 'zainora',
    name: 'Dr. Zainora Daud',
    timetableName: 'Zainora',
    expertise: 'Qiraat, tajwid dan tadabbur al-Quran',
    subjects: [
      'd-qiraat-intro',
      'e-qiraat-lanjutan',
      'a-tajwid',
      'b-tajwid-lanjutan',
      'e-tadabbur',
      'f-rasm',
    ],
  },
  {
    id: 'zulhilmi',
    name: 'Dr. Zulhilmi Mohamed Nor',
    timetableName: 'Zulhilmi',
    expertise: 'Sumber hukum syarak',
    subjects: ['c-sumber-hukum'],
  },
  {
    id: 'walid',
    name: 'Ustaz Walid Mohd Said',
    timetableName: 'Ustaz Walid',
    expertise: 'Tajwid dan penulisan mushaf',
    subjects: ['a-tajwid', 'f-rasm'],
  },
  {
    id: 'zamrie',
    name: 'Ustaz Zamrie Ibrahim @ Musa',
    timetableName: 'Ustaz Zamrie',
    expertise: 'Ulum al-Quran dan tafsir ayat hukum',
    subjects: ['a-ulum-quran', 'd-ahkam'],
  },
];

export const PACKAGES: SpeqsPackage[] = [
  {
    id: 'A',
    label: 'Pakej A',
    day: 'Sabtu',
    dayLabel: 'Setiap Hari Sabtu',
    summary: 'Asas tajwid, ilmu al-Quran dan ilmu hadis.',
    subjects: [
      {
        id: 'a-tajwid',
        title: 'Asas Tajwid',
        synopsis:
          'Membimbing asas sebutan dan bacaan al-Quran yang tertib bermula daripada adab isti’azah dan basmalah hingga makhraj serta sifat huruf. Peserta turut menguasai hukum nun sakinah, tanwin, mim sakinah dan jenis-jenis mad.',
        topics: [
          'Pengenalan Ilmu Tajwid',
          'Al-Isti’azah dan Basmalah',
          'Makhraj Huruf',
          'Sifat Huruf',
          'Nun Sakinah dan Tanwin',
          'Mim Sakinah',
          'Hukum Mad dan Jenis-Jenisnya',
        ],
      },
      {
        id: 'a-ulum-quran',
        title: 'Ulum al-Quran',
        synopsis:
          'Mengenal disiplin teras ilmu al-Quran merangkumi penurunan wahyu, sejarah pengumpulan mushaf dan susunan ayat. Perbahasan turut meliputi nasakh mansukh, asbab al-nuzul, pembahagian Makki dan Madani serta tujuh huruf bacaan.',
        topics: [
          'Pengenalan Ulum Quran',
          'Nuzul al-Quran',
          'Wahyu',
          'Pengumpulan Quran',
          'Ayat dan Susunan Quran',
          'Ayat Pertama dan Terakhir Diturunkan',
          'Nasakh Mansukh',
          'Asbab al-Nuzul',
          'al-Makki dan al-Madani',
          'Penurunan al-Quran dengan Tujuh Huruf',
        ],
      },
      {
        id: 'a-ulum-hadith',
        title: 'Ulum al-Hadith',
        synopsis:
          'Menelusuri sejarah perkembangan ilmu hadis, pertaliannya dengan al-Quran serta istilah asas dalam tradisi pengajian hadis. Peserta dibimbing membezakan hadis maqbul, daif pada sanad atau perawi, hadis mawdu’ dan ilmu berkaitan matan.',
        topics: [
          'Pengenalan Ulum Hadith',
          'Sejarah dan Perkembangan Ilmu Hadith',
          'Hubungan Hadith dengan al-Quran',
          'istilah-istilah Ilmu Hadith',
          'Hadith Maqbul (yang diterima)',
          'Hadith Daif (Sanad Tidak Bersambung)',
          'Hadith Daif (Kecacatan Perawi)',
          'Hadith Mawdu’',
          'Ilmu Berkaitan Matan',
        ],
      },
    ],
  },
  {
    id: 'B',
    label: 'Pakej B',
    day: 'Ahad',
    dayLabel: 'Setiap Hari Ahad',
    summary: 'Tajwid lanjutan, metodologi tafsir, takhrij dan hadis tematik.',
    subjects: [
      {
        id: 'b-tajwid-lanjutan',
        title: 'Tajwid Lanjutan',
        synopsis:
          'Memperhalus penguasaan bacaan al-Quran melalui perbahasan mad lazim, tafkhim, tarqiq dan hukum idgham. Tumpuan turut diberi kepada seni waqaf dan ibtida’ serta bacaan khusus riwayat Hafs daripada Asim toriq Syatibiyyah.',
        topics: [
          'Hukum Mad Lazim',
          'Al-Tafkhim dan Al-Tarqiq',
          'Hukum Idgham',
          'Hukum Waqaf dan Ibtida’',
          'Bacaan Khusus Riwayat Hafs daripada Asim Toriq Syatibiyyah',
        ],
      },
      {
        id: 'b-tafsir',
        title: 'Tafsir Al-Quran',
        synopsis:
          'Memperkenalkan ilmu tafsir dan ta’wil, perbezaan antara terjemahan dengan pentafsiran serta aliran tafsir klasik hingga moden. Aplikasi diperkukuh menerusi tafsir Basmalah, Surah al-Fatihah dan Ayat al-Kursi.',
        topics: [
          'Pengertian Ilmu Tafsir dan Ta’wil',
          'Penterjemahan dan Pentafsiran',
          'Sejarah Perkembangan Ilmu Tafsir',
          'Metodologi Tafsir',
          "Karya dan Tokoh Tafsir bi al-Ma'thur",
          "Karya dan Tokoh Tafsir bi al-Ra'y",
          'Karya dan Tokoh Tafsir Era Moden',
          'Tafsir Basmalah',
          'Tafsir Surah al-Fatihah',
          'Tafsir Ayat al-Kursi',
        ],
      },
      {
        id: 'b-takhrij',
        title: 'Asas Takhrij Hadith',
        synopsis:
          'Membawa peserta menjejaki sumber hadis dari era Rasulullah SAW, sahabat dan tabiin serta mengenali kategori kitab seperti musnad, jami’, sunan, muwatta’ dan musannaf. Kemahiran turut diperluaskan kepada takhrij era ICT dan semakan status hadis.',
        topics: [
          'Pengenalan Ilmu Takhrij Hadis',
          'Sejarah Takhrij Hadis (Zaman Rasulullah, Sahabat, Tabiin)',
          "Kategori-Kategori Kitab Hadis (al-musnad, al-jami', al-sunan, al-muwatta', al-musannaf)",
          'Takhrij Hadis: Zaman ICT',
          'Merujuk Hukum dan Status Hadith',
        ],
      },
      {
        id: 'b-hadith-tematik',
        title: 'Hadith Tematik',
        synopsis:
          'Mengupas pedoman hadis secara bertema agar mudah dihidupkan dalam rutin harian. Antara tajuk utama ialah sabar, khusyuk dalam solat, kesatuan umat, jihad, hak sesama Muslim dan persediaan menghadapi alam kubur.',
        topics: [
          'Kefahaman Hadith Melalui Pendekatan Tematik',
          'Hadith berkaitan Sabar',
          'Khusyuk dalam Solat',
          'Kesatuan Umat',
          'Empat Golongan yang Masuk Syurga',
          'Jihad dan Mujahadah',
          'Hak Sesama Muslim',
          'Alam Kubur',
        ],
      },
    ],
  },
  {
    id: 'C',
    label: 'Pakej C',
    day: 'Sabtu',
    dayLabel: 'Setiap Hari Sabtu',
    summary:
      'Kemukjizatan al-Quran, sanggahan orientalis, sirah dan sumber hukum.',
    subjects: [
      {
        id: 'c-ijaz',
        title: 'I’jaz al-Quran (Mukjizat Quran)',
        synopsis:
          'Menyingkap sisi kemukjizatan al-Quran serta sejarah perkembangan ilmu i’jaz dalam khazanah Islam. Kupasan merangkumi aspek bayani, tasyri’, perkara ghaibiyah dan isyarat ilmi yang terkandung di dalamnya.',
        topics: [
          'Pengenalan Tentang Konsep I’jaz',
          'Sejarah dan Perkembangan Ilmu I’jaz dan Perkembangannya',
          'I’jaz al-Quran Bayani',
          'I’jaz al-Quran Tasyri’',
          'I’jaz al-Quran Ghaibiyah',
          'I’jaz al-Quran Ilmi',
        ],
      },
      {
        id: 'c-orientalis',
        title: 'Menjawab Kritikan Orientalis Terhadap al-Quran dan Sunnah',
        synopsis:
          'Meneliti sejarah kemunculan orientalisme serta kritikan yang sering dihalakan terhadap keaslian, bahasa al-Quran, Nabi Muhammad SAW dan hadis. Peserta dipandu memahami jawapan ilmiah secara tersusun dan beradab.',
        topics: [
          'Pengenalan Kepada Orientalis',
          'Kemunculan Kritikan Terhadap Quran dan Sunnah',
          'Sikap Orientalis Terhadap Al-Quran',
          'Sikap Orientalis Terhadap Keaslian Al-Quran',
          'Sikap Orientalis Terhadap Bahasa Al-Quran',
          'Sikap Orientalis Terhadap Nabi Muhammad SAW',
          'Sikap Orientalis Terhadap Hadis',
        ],
      },
      {
        id: 'c-sirah',
        title: 'Tadabbur Sirah',
        synopsis:
          'Menghayati liku perjalanan hidup Rasulullah SAW daripada kelahiran, dakwah di Mekah, hijrah ke Habsyah dan Madinah hingga fasa selepas Perang Badar. Siri ini turut menghuraikan keindahan peribadi Baginda menerusi syama’il Muhammadiyyah.',
        topics: [
          'Pengenalan Sirah Rasul',
          'Maulid Rasul',
          'Dakwah di Mekah dan Hijrah',
          'Hijrah ke Habsyah',
          'Hijrah ke Madinah',
          'Era Selepas Peperangan Badar',
          'Syama’il Muhammadiyyah',
        ],
      },
      {
        id: 'c-sumber-hukum',
        title: 'Pengantar Sumber Hukum Syarak',
        synopsis:
          'Memahami binaan sumber perundangan Islam bermula daripada al-Quran, Sunnah, ijmak dan qiyas. Turut dihuraikan ialah dalil sokongan seperti maslahah mursalah, istihsan, istishab dan sadd zari’ah.',
        topics: [
          'Quran sebagai Sumber Hukum',
          'Sunnah sebagai Sumber Hukum',
          'Ijmak',
          'Qiyas',
          'Maslahah Mursalah',
          'Istihsan',
          'Istishab',
          'Sadd Zari’ah',
        ],
      },
    ],
  },
  {
    id: 'D',
    label: 'Pakej D',
    day: 'Ahad',
    dayLabel: 'Setiap Hari Ahad',
    summary:
      'Ayat hukum, hadis akhir zaman, tazkiyah jiwa dan pengenalan qiraat.',
    subjects: [
      {
        id: 'd-ahkam',
        title: 'Tafsir Ayat Ahkam (Tafsir Ayat-ayat Hukum)',
        synopsis:
          'Menghuraikan ayat-ayat hukum yang berkait rapat dengan kehidupan harian dan masyarakat. Kupasan merangkumi makanan halal dan haram, adab memasuki rumah, perselisihan suami isteri, iddah, etika interaksi lelaki perempuan serta hukuman jenayah tertentu.',
        topics: [
          'Pengenalan Tafsir Ayat-Ayat Hukum',
          'Makanan yang Halal dan Haram',
          'Adab Memasuki Rumah Orang',
          'Menangani Perselisihan antara Suami dan Isteri',
          'Iddah (cerai & mati)',
          'Etika Interaksi Sosial antara Lelaki dan Perempuan',
          'Hukuman Zina',
          'Hukuman Jenayah Mencuri',
        ],
      },
      {
        id: 'd-fitan',
        title: 'Hadith Fitan (Hadis tentang peristiwa Akhir zaman)',
        synopsis:
          'Mengupas hadis-hadis akhir zaman secara seimbang dan berdisiplin. Tajuknya merangkumi fitnah Dajjal, dukhan dan dabbah, matahari terbit dari barat, turunnya Nabi Isa, Yakjuj Makjuj serta tanda sosial dan kosmik.',
        topics: [
          'Pengenalan Hadis Fitan',
          'Fitnah Dajjal',
          'Dukhan dan Dabbah',
          'Matahari Terbit dari Arah Barat',
          'Turunnya Nabi Isa',
          'Yakjuj dan Makjuj',
          'Tanda Peralihan Menuju Akhir Zaman',
          'Tanda Sosial dan Kosmik Menjelang Akhir Zaman',
        ],
      },
      {
        id: 'd-tazkiyah',
        title:
          'Quran dan Hadis dalam Tazkiyah Nafs (Quran dan Hadis dalam penyucian jiwa)',
        synopsis:
          'Menjernihkan jiwa berpandukan al-Quran dan hadis dengan meletakkan hati sebagai pusat kawalan akhlak. Perbincangan menyentuh halangan tazkiyah, tanda jiwa yang sakit, membangunkan cinta kepada Allah dan Rasul serta amalan harian yang menyuburkan jiwa.',
        topics: [
          'Pengenalan Tazkiyah al-Nafs',
          'Hati: Pusat Kawalan Jiwa dan Akhlak',
          'Halangan Tazkiyah',
          'Tanda Jiwa yang Sakit dan Cara Mengenalinya',
          'Kaedah Tazkiyah Al-Nafs',
          'Membangunkan Cinta kepada Allah dan Rasul',
          'Amalan Harian yang Menyuburkan Jiwa',
          'Jejak Jiwa Para Pewaris Nur dalam Menyucikan Jiwa',
        ],
      },
      {
        id: 'd-qiraat-intro',
        title: 'Pengenalan Ilmu Qiraat',
        synopsis:
          'Membuka pintu kepada ilmu qiraat merangkumi sejarah perkembangan, jenis dan hukum bacaannya serta pengenalan riwayat Syatibiyyah, Durrah dan Toyyibah. Peserta turut mengenali usul bacaan Imam Nafi’, Imam Ibn Kathir dan Imam Abu Amr.',
        topics: [
          'Pengenalan Ilmu Qiraat',
          'Sejarah Perkembangan Ilmu Qiraat',
          'Jenis-Jenis Qiraat dan Hukum Membacanya',
          'Riwayat Syatibiyyah, Durrah dan Toyyibah',
          'Imam Nafi’ dan Usul Bacaannya',
          'Imam Ibn Kathir dan Usul Bacaannya',
          'Imam Abu Amr dan Usul Bacaannya',
        ],
      },
    ],
  },
  {
    id: 'E',
    label: 'Pakej E',
    day: 'Sabtu',
    dayLabel: 'Setiap Hari Sabtu',
    summary: 'Tadabbur kisah Al-Quran, qiraat lanjutan, sains dan isu semasa.',
    subjects: [
      {
        id: 'e-tadabbur',
        title: 'Asas Tadabbur al-Quran',
        synopsis:
          'Mengajak peserta menghayati seni menyentuh hati melalui kisah-kisah al-Quran serta disiplin memahaminya, termasuk membezakan unsur israiliyyat. Antara kisah pilihan ialah Nabi Musa AS di Madyan, Nabi Sulaiman dengan Ratu Saba’, Nabi Yusuf dan Nabi Ibrahim.',
        topics: [
          'Al Quran dan Seni Menyentuh Hati',
          'Kisah-Kisah Al Quran dan Hikmah di Sebalik Penurunannya dalam Al Quran',
          'Disiplin dalam Pengambilan Kisah Kisah dalam al Quran',
          'Israiliyyat dalam Kisah Kisah Al Quran',
          'Pengenalan Sebahagian Kisah Al Quran',
          'Kisah Nabi Musa AS dengan Dua Wanita Madyan',
          "Kisah Nabi Sulaiman dengan Ratu Saba'",
          'Kisah Nabi Yusuf',
          'Kisah Nabi Ibrahim',
        ],
      },
      {
        id: 'e-qiraat-lanjutan',
        title: 'Ilmu Qiraat Lanjutan',
        synopsis:
          'Mendalami lanjutan usul bacaan enam imam qiraat sebagai sambungan kepada pengenalan asas. Tumpuan merangkumi Imam Ibn ‘Amir, Imam Hamzah, Imam Kisaie, Imam Abu Jaafar, Imam Ya’qub dan Imam Kholaf.',
        topics: [
          'Imam Ibn ‘Amir dan Usul Bacaannya',
          'Imam Hamzah dan Usul Bacaannya',
          'Imam Kisaie dan Usul Bacaannya',
          'Imam Abu Jaafar dan Usul Bacaannya',
          'Imam Ya’qub dan Usul Bacaannya',
          'Imam Kholaf dan Usul Bacaannya',
        ],
      },
      {
        id: 'e-sains',
        title: 'Hadith dan Penemuan Sains',
        synopsis:
          'Menggali titik pertemuan antara teks hadis dengan pemerhatian sains secara cermat dan berhemah. Bahasannya merangkumi penciptaan alam semesta, kesihatan dan perubatan, kesejahteraan mental, sumber makanan, ekosistem serta fenomena alam.',
        topics: [
          'Pengenalan Kajian Hadis dan Sains',
          'Hadis Tentang Penciptaan Alam Semesta',
          'Hadis Tentang Kesihatan dan Perubatan',
          'Sihat Mental dengan Panduan Rasulullah',
          'Hadis Tentang Sumber Makanan dan Ekosistem',
          'Hadis tentang Fenomena Alam',
        ],
      },
      {
        id: 'e-isu-semasa',
        title: 'Hadith dan Isu Semasa',
        synopsis:
          'Menyorot kerelevanan hadis dalam mendepani era ICT, isu global dan prinsip kenegaraan. Kupasan turut membela golongan rentan, hak wanita dan warga emas serta menjelaskan salah faham kontemporari dan kritikan moden di Nusantara.',
        topics: [
          'Hadis Dan Relevansinya Di Era Ict',
          'Hadis Dan Keprihatinan Terhadap Isu Global',
          'Hadis Dan Peranan Dalam Mempertahankan Prinsip Kenegaraan',
          'Hadis Dan Keprihatinan Dalam Menyantuni Golongan Rentan',
          'Hadis Dan Pembelaan Terhadap Hak Wanita',
          'Hadis Dan Keprihatinan Terhadap Warga Emas',
          'Hadis Dan Penjelasan Terhadap Salah Faham Isu-Isu Kontemporari',
          'Hadis Dan Sanggahan Terhadap Kritikan Moden Di Nusantara',
        ],
      },
    ],
  },
  {
    id: 'F',
    label: 'Pakej F',
    day: 'Ahad',
    dayLabel: 'Setiap Hari Ahad',
    summary:
      'Amal rutin mukmin, hadis kekeluargaan, fiqh sirah dan rasm mushaf.',
    subjects: [
      {
        id: 'f-amal-rutin',
        title: 'Amal Rutin Mukmin',
        synopsis:
          'Menyusun semula rentak amalan harian mukmin mengikut kitaran waktu dari awal pagi, dhuha, zuhur dan asar hingga maghrib serta isyak. Tujuannya agar setiap waktu menjadi sumber keberkatan, produktiviti dan kerehatan jiwa.',
        topics: [
          'Awal Pagi Waktu Keberkatan',
          'Waktu Dhuha: Produktiviti dan Tanggungjawab Seharian',
          'Waktu Zuhur: Titik Keseimbangan dan Kejernihan Minda',
          'Manfaat Waktu Asar: Tenang dan Konsistensi Amalan',
          'Cahaya Maghrib: Mengisi Waktu Petang dengan Keberkatan',
          'Rehat Jiwa: Isyak dan Persediaan Tidur Berkualiti',
          'Sinkronisasi Hidup: Menjadikan Masa Sebagai Aset Kehidupan',
        ],
      },
      {
        id: 'f-keluarga',
        title: 'Hadith Kekeluargaan',
        synopsis:
          'Membina ketenangan rumah tangga berteraskan hadis daripada hikmah perkahwinan hingga tanggungjawab suami isteri. Turut dibincangkan ialah hak dan tanggungjawab anak, pendidikan agama dalam keluarga serta tawakkal dalam menjemput rezeki.',
        topics: [
          'Kepentingan Perkahwinan dalam Islam',
          'Tanggungjawab Suami dan Isteri',
          'Hak Anak',
          'Tanggungjawab Anak',
          'Hubungan Ibu Bapa dan Anak',
          'Pendidikan Anak dalam Islam',
          'Kepentingan Agama dalam Pendidikan Anak-Anak',
          'Menjemput Rezeki & Tawakkal Kepada Allah',
        ],
      },
      {
        id: 'f-fiqh-sirah',
        title: 'Fiqh Sirah',
        synopsis:
          'Menyusuri kronologi sirah Nabawiyyah secara teratur dari kelahiran Baginda, penurunan wahyu, hijrah ke Habsyah dan Madinah hingga pembentukan negara. Perjalanan ini bersambung ke peperangan utama, Perdamaian Hudaibiyah, tahun kabilah, Haji Perpisahan dan kewafatan Nabi.',
        topics: [
          'Pengenalan Fiqh Sirah',
          'Maulid Nabi SAW hingga Usia Nabi SAW 25 Tahun',
          'Rumah Tangga Nabi SAW hingga Penurunan Wahyu',
          'Peringkat Dakwah Secara Terangan hingga Hijrah ke Habsyah',
          'Hijrah ke Madinah dan Pembentukan Sebuah Negara',
          'Perang-Perang Utama dalam Sirah',
          'Perdamaian Hudaibiyah dan Perutusan Nabi kepada Raja-Raja',
          'Tahun Ketibaan Kabilah ke Madinah',
          'Haji Perpisahan dan Kewafatan Nabi',
        ],
      },
      {
        id: 'f-rasm',
        title: 'Rasm, Dabt, Fawasil',
        synopsis:
          'Menghuraikan sejarah penulisan al-Quran serta kaedah rasm Uthmani seperti hazaf, ziyadah, hamzah, ibdal, fasl dan wasl. Peserta turut menguasai ilmu dabt, nuqat al-i’jam, fawasil al-Quran dan penerapannya dalam cetakan mushaf semasa.',
        topics: [
          'Sejarah Penulisan al-Quran',
          'Rasm Uthmani, Hukum dan Ciri-cirinya (Hazaf dan Ziyadah)',
          'Penulisan Hamzah',
          'Al-Ibdal',
          'Al-Fasl & Al-Wasl',
          'Ma Fihi Qiraatan',
          'Pengenalan Dabt',
          'Nuqat Al-I’jam Dan Tanda-Tanda Dabt',
          'Fawasil al-Quran',
          'Rasm Dan Dabt Dalam Cetakan Mushaf Semasa',
        ],
      },
    ],
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'sijil-2026',
    source: 'facebook',
    postImage: 'images/perkongsian-peserta.webp',
    intakeLabel: 'Peserta SPeQS 2026',
    packageBadge: 'Pakej B',
    sourceLabel: 'Perkongsian peserta di Facebook',
    excerpt: 'Buka sampul, ada sijil yang dinanti-nantikan.',
    segments: [
      {
        text: 'Tadi dapat mesej dari POS Malaysia maklum ada surat baru dihantar ke rumah. Tengok di bahagian luar post ada nama USIM. Buka sampul, ada sijil yang dinanti-nantikan.',
      },
    ],
  },
  {
    id: 't1',
    source: 'whatsapp',
    postImage: 'images/speqs-2025-abcd.png',
    context:
      'Peserta ini turut berkongsi cara beliau mengulang kaji melalui rakaman dan berterima kasih kepada urus setia yang menyediakan bahan pembelajaran.',
    excerpt:
      'Walaupun kita tidak bersua muka sepanjang pengajian ini, diharap semoga kita bersama-sama di syurga Allah SWT nanti, insya-Allah.',
    packageBadge: 'Pakej A, B, C & D',
    intakeLabel: 'Peserta SPeQS Ambilan April 2025',
    sourceLabel: 'Kumpulan WhatsApp Pakej D SPeQS 2025',
    segments: [
      { text: 'أجمعين', arabic: true },
      {
        text: ' — Alhamdulillah, sangat bersyukur kepada Allah SWT yang telah melimpahkan kurniaan rahmat-Nya atas kejayaan menghabiskan pembelajaran SPeQS anjuran USIM. Kesyukuran yang tidak terhingga atas kesungguhan tunjuk ajar daripada para Dr dan asatizah dalam menyampaikan ilmu buat diri saya khususnya. Tidak lupa juga rakan sepengajian semua yang sangat aktif dalam mengemukakan soalan serta jawapan daripada pensyarah yang sangat memberi manfaat. Walaupun kita tidak bersua muka sepanjang pengajian ini, diharap semoga kita bersama-sama di syurga Allah SWT nanti, insya-Allah.',
      },
    ],
  },
  {
    id: 't2',
    finderExcerpt:
      'Alhamdulillah, pertamanya saya mengucapkan ribuan terima kasih kepada pensyarah-pensyarah yang berpengalaman dan mahir di bidang masing-masing.',
    source: 'whatsapp',
    postImage: 'images/speqs-2025-b-pensyarah.png',
    excerpt:
      'Sudah tentu saya dapat menikmati ilmu-ilmu Quran dan Sunnah. Semoga saya dapat mengikuti kursus ilmu di masa akan datang. Wassalam.',
    packageBadge: 'Pakej B',
    intakeLabel: 'Peserta SPeQS Ambilan April 2025',
    sourceLabel: 'Kumpulan WhatsApp Pakej B SPeQS 2025',
    segments: [
      {
        text: 'Alhamdulillah, pertamanya saya mengucapkan ribuan terima kasih kepada pensyarah-pensyarah yang berpengalaman dan mahir di bidang masing-masing. Sudah tentu saya dapat menikmati ilmu-ilmu Quran dan Sunnah. Semoga saya dapat mengikuti kursus ilmu di masa akan datang. Wassalam.',
      },
    ],
  },
  {
    id: 't3',
    source: 'whatsapp',
    postImage: 'images/speqs-2025-b-rakaman.png',
    context:
      'Peserta ini juga berharap agar lebih banyak masa diberikan untuk mendalami tajwid, walaupun subjek Tajwid Lanjutan sudah ditawarkan.',
    excerpt:
      'Walaupun saya kadang-kadang terlepas kelas kerana komitmen, tetapi alhamdulillah rakaman banyak membantu.',
    packageBadge: 'Pakej B',
    intakeLabel: 'Peserta SPeQS Ambilan April 2025',
    sourceLabel: 'Kumpulan WhatsApp Pakej B SPeQS 2025',
    segments: [
      {
        text: 'Masya-Allah alhamdulillah, terima kasih kepada pihak Fakulti Pengajian Quran dan Sunnah, USIM yang bertungkus lumus menjayakan majlis ilmu seperti ini. Sanggup meluangkan masa dan tenaga semata-mata nak beri kami ilmu dengan harga yang berpatutan — ',
      },
      { text: 'إن هذا لرزقنا ما له من نفاد', arabic: true },
      {
        text: '. Walaupun saya kadang-kadang terlepas kelas kerana komitmen, tetapi alhamdulillah rakaman banyak membantu. […] Akhir kalam, terima kasih kepada sahabat jauh saya […] yang menggesa saya untuk belajar di sini. Alhamdulillah dengan izin Allah dapat saya bersama-sama kalian mencari ilmu yang bermanfaat untuk disebarkan.',
      },
    ],
  },
  {
    id: 't4',
    finderExcerpt:
      'Ia memberi peluang kepada pencari ilmu untuk mengikuti program walaupun berada jauh dari USIM.',
    source: 'whatsapp',
    postImage: 'images/speqs-2025-d.png',
    excerpt:
      'Untuk sesi kali ini, rakaman dikongsi awal, kadang-kadang pada hari yang sama.',
    packageBadge: 'Pakej D',
    intakeLabel: 'Peserta SPeQS Ambilan April 2025',
    sourceLabel: 'Kumpulan WhatsApp Pakej D SPeQS 2025',
    segments: [
      {
        text: 'Saya ingin merakamkan ucapan terima kasih kepada FPQS kerana telah menganjurkan Program SPeQS secara dalam talian. Ia memberi peluang kepada pencari ilmu untuk mengikuti program walaupun berada jauh dari USIM. Topik-topik yang diajar juga amat bermanfaat kepada peserta. Untuk sesi kali ini, rakaman dikongsi awal, kadang-kadang pada hari yang sama. Ia berbeza dengan sesi lepas. Jika ada rakaman yang lewat dikongsi, kita perlu memahami bahawa pihak Admin juga mempunyai tugas hakiki yang lain. Apa-apa pun kekalkan momentum dan tingkatkan usaha untuk menyantuni semua peserta. Walau bagaimanapun, ia tidak dapat memuaskan hati semua. Berlapang dada dengan segala kekurangan. Bagi saya, ia ada peningkatan berbanding sesi lepas.',
      },
    ],
  },
];

export const FAQS: FaqItem[] = [
  {
    id: 13,
    category: 'pendaftaran',
    question: 'Berapakah yuran bagi satu pakej?',
    answer:
      'Harga normal ialah RM' +
      PROGRAM_INFO.pricing.normalSingle +
      ' bagi setiap pakej, termasuk yuran pendaftaran. Hubungi urus setia untuk mengesahkan jumlah bayaran.',
  },
  {
    id: 1,
    category: 'pendaftaran',
    question:
      'Saya sudah membuat pendaftaran. Adakah terdapat pengesahan yang saya sudah daftar?',
    answer:
      'Para peserta boleh rujuk emel masing-masing untuk melihat pengesahan pendaftaran. Peserta juga perlu melihat pengesahan di bahagian lain selain mesej emel utama seperti ‘spam’ dan ‘junk’.',
  },
  {
    id: 2,
    category: 'kelas',
    question:
      'Saya mahu beli lebih dari satu pakej. Tapi ada pakej-pakej yang bertembung waktu kelasnya. Bagaimana saya nak ikuti kelas-kelas yang bertembung itu?',
    answer:
      'Anda akan mengikuti salah satu kelas secara langsung manakala satu lagi secara rakaman.',
  },
  {
    id: 3,
    category: 'pendaftaran',
    question: 'Berapa kali bayaran secara ansuran?',
    answer: '3 kali bayaran ansuran termasuk bayaran pertama.',
  },
  {
    id: 4,
    category: 'pendaftaran',
    question:
      'Saya pilih untuk buat bayaran secara ansuran. Bilakah saya perlu buat bayaran seterusnya dan adakah saya perlu bayar melalui link yang sama?',
    answer:
      'Peserta perlu membuat pembayaran seterusnya melalui link yang lain. Admin akan berikan link lain bagi pembayaran seterusnya di group pakej selepas sahaja minggu pertama kelas bermula.',
  },
  {
    id: 5,
    category: 'kelas',
    question: 'Adakah disediakan nota kelas?',
    answer:
      'Nota akan disediakan dalam bentuk PDF dan buku bagi setiap subjek akan dijual. Makluman akan dimaklumkan dalam group nanti.',
  },
  {
    id: 6,
    category: 'kelas',
    question: 'Adakah terdapat peperiksaan/penilaian khas dalam program ini?',
    answer:
      'Tiada. Hanya ada latihan pengukuhan saja sebagai aktiviti tambahan.',
  },
  {
    id: 7,
    category: 'kelas',
    question: 'Adakah disediakan rakaman kelas?',
    answer: 'Ya, rakaman disediakan.',
  },
  {
    id: 8,
    category: 'kelas',
    question: 'Adakah terdapat minimum kehadiran ke kelas diperlukan?',
    answer:
      'Tiada. Peserta boleh hadir tanpa terikat dengan apa-apa syarat. Diharapkan peserta dapat memberikan komitmen sepanjang kelas.',
  },
  {
    id: 9,
    category: 'kelas',
    question:
      'Bolehkah saya sertai pakej lain terus tanpa sertai Pakej A (peringkat asas)?',
    answer:
      'Boleh. Yang penting peserta sudah ada asas yang baik tentang subjek dalam pakej lain.',
  },
  {
    id: 10,
    category: 'sijil',
    question:
      'Adakah sijil program boleh melayakkan saya untuk sambung ke peringkat pendidikan lebih tinggi seperti diploma, ijazah sarjana muda dan lain-lain?',
    answer:
      'Program ini bukan program menyambung pendidikan ke peringkat tinggi seperti diploma dan lain-lain yang memerlukan pengiktirafan Malaysian Qualification Agency (MQA) tetapi program ini hanya program sepanjang hayat untuk menambahkan ilmu pengetahuan. Namun sijil program ini boleh dijadikan dokumen sokongan bagi mana-mana permohonan yang dibuat seperti permohonan tauliah mengajar agama.',
  },
  {
    id: 11,
    category: 'pendaftaran',
    question:
      'Apakah syarat kelayakan seperti taraf pendidikan, had umur untuk sertai program ini?',
    answer:
      'Tiada apa-apa syarat kelayakan yang ditetapkan. Program terbuka kepada semua golongan.',
  },
  {
    id: 12,
    category: 'sijil',
    question:
      'Ada majlis konvokesyen ke? Kalau ada, kena buat bayaran tambahan ke?',
    answer:
      'Majlis konvokesyen khas akan diadakan selepas selesai program SPEQS ini. Tiada bayaran tambahan dikenakan kerana bayaran majlis konvokesyen sudah termasuk dalam yuran program. Urusetia akan maklumkan secara terperinci mengenai majlis konvokesyen dalam group whatsapp nanti.',
  },
];

export const TOTAL_SUBJECT_COUNT = PACKAGES.reduce(
  (acc, pkg) => acc + pkg.subjects.length,
  0,
);
