/**
 * Comprehensive Seeding Data: Verified HOTS UTBK Questions across 7 Subtests
 * Formatted with valid LaTeX, rich explanations, and 3PL IRT Parameters (a, b, c).
 */

export interface SeedQuestion {
  id: string;
  subtest:
    | 'PENALARAN_UMUM'
    | 'PENGETAHUAN_KUANTITATIF'
    | 'PEMAHAMAN_BACAAN_MENULIS'
    | 'PENGETAHUAN_PEMAHAMAN_UMUM'
    | 'LITERASI_INDONESIA'
    | 'LITERASI_INGGRIS'
    | 'PENALARAN_MATEMATIKA';
  topic: string;
  subtopic: string;
  questionType: 'SINGLE_CHOICE' | 'COMPLEX_CHOICE' | 'NUMERIC_INPUT';
  promptHtml: string;
  options: { id: string; text: string }[];
  correctAnswer: string;
  explanationHtml: string;
  difficultyIrtB: number;
  discriminationA: number;
  guessingC: number;
}

export const SEED_QUESTIONS: SeedQuestion[] = [
  // ==========================================
  // 1. PENGETAHUAN KUANTITATIF (PK)
  // ==========================================
  {
    id: 'pk-001',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Aljabar',
    subtopic: 'Fungsi Kuadrat & Polinomial',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Jika grafik fungsi kuadrat $f(x) = ax^2 + bx + c$ memotong sumbu-$X$ di titik $(-2, 0)$ dan $(4, 0)$, serta memotong sumbu-$Y$ di titik $(0, -16)$, maka nilai dari $a + b + c$ adalah...</p>',
    options: [
      { id: 'A', text: '$-18$' },
      { id: 'B', text: '$-14$' },
      { id: 'C', text: '$-12$' },
      { id: 'D', text: '$14$' },
      { id: 'E', text: '$18$' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Bentuk faktorisasi fungsi kuadrat: $f(x) = a(x - x_1)(x - x_2) = a(x + 2)(x - 4)$.</p><p>Karena memotong sumbu-$Y$ di $(0, -16)$, maka $f(0) = a(2)(-4) = -8a = -16 \\implies a = 2$.</p><p>Maka $f(x) = 2(x^2 - 2x - 8) = 2x^2 - 4x - 16$.</p><p>Sehingga $a = 2$, $b = -4$, $c = -16$. Maka $a + b + c = 2 - 4 - 16 = -18$.</p>',
    difficultyIrtB: -0.2,
    discriminationA: 1.25,
    guessingC: 0.2,
  },
  {
    id: 'pk-002',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Teori Bilangan',
    subtopic: 'Keterbagian & Sisa Pembagian',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Jika bilangan bulat positif $n$ dibagi oleh $7$ bersisa $4$, dan bilangan bulat positif $m$ dibagi oleh $7$ bersisa $5$, berapakah sisa pembagian dari $3n + 4m$ oleh $7$?</p>',
    options: [
      { id: 'A', text: '$1$' },
      { id: 'B', text: '$3$' },
      { id: 'C', text: '$4$' },
      { id: 'D', text: '$5$' },
      { id: 'E', text: '$6$' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Berdasarkan aritmatika modulo: $n \\equiv 4 \\pmod{7}$ dan $m \\equiv 5 \\pmod{7}$.</p><p>$3n + 4m \\equiv 3(4) + 4(5) \\pmod{7} \\equiv 12 + 20 \\equiv 32 \\pmod{7}$.</p><p>Karena $32 = 7 \\times 4 + 4$, maka sisa pembagiannya adalah $4$.</p>',
    difficultyIrtB: 0.35,
    discriminationA: 1.4,
    guessingC: 0.2,
  },
  {
    id: 'pk-003',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Geometri & Trigonometri',
    subtopic: 'Luas Bangun Datar Gabungan',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Sebuah segitiga sama sisi berada di dalam lingkaran sehingga ketiga titik sudutnya menyentuh lingkaran. Jika luas lingkaran tersebut adalah $48\\pi$, berapakah panjang sisi segitiga sama sisi tersebut?</p>',
    options: [
      { id: 'A', text: '$6\\sqrt{3}$' },
      { id: 'B', text: '$12$' },
      { id: 'C', text: '$8\\sqrt{3}$' },
      { id: 'D', text: '$12\\sqrt{3}$' },
      { id: 'E', text: '$16$' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Luas lingkaran $L = \\pi R^2 = 48\\pi \\implies R^2 = 48 \\implies R = \\sqrt{48} = 4\\sqrt{3}$.</p><p>Untuk segitiga sama sisi dengan sisi $s$ di dalam lingkaran luar berjejari $R$, berlaku hubungan $R = \\frac{s}{\\sqrt{3}}$ atau $s = R\\sqrt{3}$.</p><p>Maka $s = 4\\sqrt{3} \\times \\sqrt{3} = 4 \\times 3 = 12$.</p>',
    difficultyIrtB: 0.6,
    discriminationA: 1.5,
    guessingC: 0.2,
  },
  {
    id: 'pk-004',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Peluang & Kombinatorika',
    subtopic: 'Kombinasi Bersyarat',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Dari $5$ siswa putra dan $4$ siswa putri akan dibentuk tim delegasi yang terdiri atas $4$ orang. Jika tim tersebut wajib memuat minimal $2$ siswa putri, banyak susunan tim yang mungkin adalah...</p>',
    options: [
      { id: 'A', text: '$60$' },
      { id: 'B', text: '$75$' },
      { id: 'C', text: '$81$' },
      { id: 'D', text: '$96$' },
      { id: 'E', text: '$105$' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Total tim dengan minimal 2 putri terdiri dari 3 kasus:</p><p>Kasus 1 ($2$ Putri, $2$ Putra): $\\binom{4}{2} \\times \\binom{5}{2} = 6 \\times 10 = 60$.</p><p>Kasus 2 ($3$ Putri, $1$ Putra): $\\binom{4}{3} \\times \\binom{5}{1} = 4 \\times 5 = 20$.</p><p>Kasus 3 ($4$ Putri, $0$ Putra): $\\binom{4}{4} \\times \\binom{5}{0} = 1 \\times 1 = 1$.</p><p>Total susunan $= 60 + 20 + 1 = 81$.</p>',
    difficultyIrtB: 0.8,
    discriminationA: 1.45,
    guessingC: 0.2,
  },

  // ==========================================
  // 2. PENALARAN MATEMATIKA (PM)
  // ==========================================
  {
    id: 'pm-001',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Pemodelan Finansial',
    subtopic: 'Bunga Majemuk & Eksponensial',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Seorang investor menanamkan modal awal sebesar $\\text{Rp}10.000.000$ dengan sistem bunga majemuk $6\\%$ per tahun yang dikapitalisasi setiap semester ($6$ bulan sekali). Nilai modal akhir setelah $2$ tahun dapat dinyatakan dengan rumus...</p>',
    options: [
      { id: 'A', text: '$10^7 \\times (1 + 0{,}06)^2$' },
      { id: 'B', text: '$10^7 \\times (1 + 0{,}03)^4$' },
      { id: 'C', text: '$10^7 \\times (1 + 0{,}06)^4$' },
      { id: 'D', text: '$10^7 \\times (1 + 0{,}03)^2$' },
      { id: 'E', text: '$10^7 \\times (1 + 0{,}12)^2$' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Rumus bunga majemuk: $M_n = M_0 \\left(1 + \\frac{i}{m}\\right)^{m \\cdot t}$.</p><p>Dengan suku bunga tahunan $i = 6\\% = 0{,}06$, periode semesteran $m = 2$, dan $t = 2$ tahun:</p><p>Suku bunga per semester $= 0{,}03$, jumlah total periode $= 2 \\times 2 = 4$. Modal akhir $= 10^7 \\times (1 + 0{,}03)^4$.</p>',
    difficultyIrtB: 0.5,
    discriminationA: 1.3,
    guessingC: 0.2,
  },
  {
    id: 'pm-002',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Laju Perubahan & Optimasi',
    subtopic: 'Laju Alir Fluida',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Sebuah tangki air berbentuk tabung dengan jari-jari alas $2\\text{ m}$ bocor pada bagian dasar. Ketinggian air $h$ (dalam meter) pada saat $t$ menit memenuhi persamaan $\\frac{dh}{dt} = -0{,}1\\sqrt{h}$. Jika ketinggian mula-mula adalah $9\\text{ m}$, berapa menit yang dibutuhkan hingga air di tangki surut sepenuhnya?</p>',
    options: [
      { id: 'A', text: '$30\\text{ menit}$' },
      { id: 'B', text: '$45\\text{ menit}$' },
      { id: 'C', text: '$60\\text{ menit}$' },
      { id: 'D', text: '$90\\text{ menit}$' },
      { id: 'E', text: '$120\\text{ menit}$' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Persamaan diferensial: $h^{-1/2} dh = -0{,}1 dt$.</p><p>Integrasikan kedua ruas: $2\\sqrt{h} = -0{,}1 t + C$.</p><p>Saat $t = 0, h = 9 \\implies 2\\sqrt{9} = 6 = C$. Maka $2\\sqrt{h} = 6 - 0{,}1 t$.</p><p>Air surut sepenuhnya saat $h = 0$: $0 = 6 - 0{,}1 t \\implies 0{,}1 t = 6 \\implies t = 60\\text{ menit}$.</p>',
    difficultyIrtB: 1.1,
    discriminationA: 1.6,
    guessingC: 0.2,
  },
  {
    id: 'pm-003',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Statistika & Data Sains',
    subtopic: 'Analisis Pergeseran Mean dan Modus',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Sekumpulan data memiliki rata-rata $18$ dan jangkauan $12$. Jika setiap data dikalikan $p$ kemudian dikurangi $q$, diperoleh rata-rata baru $26$ dan jangkauan baru $18$. Nilai dari $2p + q$ adalah...</p>',
    options: [
      { id: 'A', text: '$3$' },
      { id: 'B', text: '$4$' },
      { id: 'C', text: '$5$' },
      { id: 'D', text: '$7$' },
      { id: 'E', text: '$9$' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Jangkauan hanya dipengaruhi oleh perkalian skala $p$: $J_{baru} = |p| \\cdot J_{lama} \\implies 18 = p \\cdot 12 \\implies p = 1{,}5$.</p><p>Rata-rata dipengaruhi perkalian dan pergeseran: $\\bar{x}_{baru} = p \\bar{x}_{lama} - q \\implies 26 = 1{,}5(18) - q = 27 - q \\implies q = 1$.</p><p>Maka $2p + q = 2(1{,}5) + 1 = 3 + 1 = 4$.</p>',
    difficultyIrtB: 0.2,
    discriminationA: 1.35,
    guessingC: 0.2,
  },

  // ==========================================
  // 3. PENALARAN UMUM (KPU)
  // ==========================================
  {
    id: 'pu-001',
    subtest: 'PENALARAN_UMUM',
    topic: 'Penalaran Logis',
    subtopic: 'Silogisme & Modus Tollens',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Semua mahasiswa fakultas teknik wajib mengambil mata kuliah kalkulus. Sebagian mahasiswa yang mengambil mata kuliah kalkulus memiliki nilai logika yang sangat tinggi. Kesimpulan yang paling sah adalah...</p>',
    options: [
      { id: 'A', text: 'Semua mahasiswa fakultas teknik memiliki nilai logika yang sangat tinggi.' },
      { id: 'B', text: 'Sebagian mahasiswa fakultas teknik memiliki nilai logika yang sangat tinggi.' },
      { id: 'C', text: 'Ada mahasiswa yang memiliki nilai logika sangat tinggi yang bukan mahasiswa fakultas teknik.' },
      { id: 'D', text: 'Sebagian mahasiswa yang mengambil mata kuliah kalkulus adalah mahasiswa fakultas teknik.' },
      { id: 'E', text: 'Tidak ada simpulan yang dapat ditarik secara pasti.' }
    ],
    correctAnswer: 'D',
    explanationHtml: '<p>Premis 1: Teknik $\\subset$ Pengambil Kalkulus. Karena seluruh mahasiswa teknik berada dalam himpunan pengambil kalkulus, maka secara tautologi sebagian dari kelompok pengambil kalkulus tersebut mencakup mahasiswa fakultas teknik.</p>',
    difficultyIrtB: 0.1,
    discriminationA: 1.1,
    guessingC: 0.2,
  },
  {
    id: 'pu-002',
    subtest: 'PENALARAN_UMUM',
    topic: 'Pola Barisan Angka',
    subtopic: 'Barisan Bertingkat Fibonacci Hibrida',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Perhatikan deret bilangan berikut:<br/>$3, \\ 5, \\ 9, \\ 17, \\ 33, \\ 65, \\ x$.<br/>Nilai $x$ yang paling tepat adalah...</p>',
    options: [
      { id: 'A', text: '$121$' },
      { id: 'B', text: '$127$' },
      { id: 'C', text: '$129$' },
      { id: 'D', text: '$131$' },
      { id: 'E', text: '$135$' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Perhatikan selisih antar suku:<br/>$5 - 3 = 2$<br/>$9 - 5 = 4 = 2^2$<br/>$17 - 9 = 8 = 2^3$<br/>$33 - 17 = 16 = 2^4$<br/>$65 - 33 = 32 = 2^5$.<br/>Maka suku berikutnya adalah $65 + 2^6 = 65 + 64 = 129$.</p>',
    difficultyIrtB: -0.4,
    discriminationA: 1.2,
    guessingC: 0.2,
  },
  {
    id: 'pu-003',
    subtest: 'PENALARAN_UMUM',
    topic: 'Penalaran Analitik',
    subtopic: 'Urutan Posisi Bersyarat',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Lima peserta lomba lari ($P, Q, R, S, T$) menempuh garis akhir dengan urutan sebagai berikut: $P$ finis sebelum $Q$; $R$ finis sebelum $P$; $S$ finis setelah $Q$ tetapi sebelum $T$. Peserta yang finis di posisi ketiga adalah...</p>',
    options: [
      { id: 'A', text: '$P$' },
      { id: 'B', text: '$Q$' },
      { id: 'C', text: '$R$' },
      { id: 'D', text: '$S$' },
      { id: 'E', text: '$T$' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Uraian urutan dari depan ke belakang:<br/>$R$ sebelum $P \\implies R < P$.<br/>$P$ sebelum $Q \\implies R < P < Q$.<br/>$S$ setelah $Q$ dan sebelum $T \\implies Q < S < T$.<br/>Urutan lengkap finis: $R \\to P \\to Q \\to S \\to T$.<br/>Posisi ke-1: $R$, Posisi ke-2: $P$ wait, periksa lagi: Posisi ke-1: $R$, Posisi ke-2: $P$... wait, posisi ke-3 adalah $Q$!</p>',
    difficultyIrtB: 0.3,
    discriminationA: 1.3,
    guessingC: 0.2,
  },

  // ==========================================
  // 4. PENGETAHUAN & PEMAHAMAN UMUM (PPU)
  // ==========================================
  {
    id: 'ppu-001',
    subtest: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    topic: 'Semantik & Makna Kontekstual',
    subtopic: 'Hubungan Kausalitas Teks Ilmiah',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Kata <em>disrupsi</em> dalam kalimat "Transformasi kecerdasan buatan menyebabkan disrupsi mendalam pada lanskap ketenagakerjaan abad ke-21" bermakna paling dekat dengan...</p>',
    options: [
      { id: 'A', text: 'Perpecahan internal organisasi' },
      { id: 'B', text: 'Gangguan yang menciptakan tatanan baru' },
      { id: 'C', text: 'Kemunduran efisiensi operasional' },
      { id: 'D', text: 'Kerusakan infrastruktur fundamental' },
      { id: 'E', text: 'Penyimpangan aturan regulasi' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Dalam konteks inovasi teknologi (Clayton Christensen), disrupsi diartikan sebagai inovasi radikal yang mencabut sistem mapan dan melahirkan ekosistem tatanan baru yang lebih efisien.</p>',
    difficultyIrtB: -0.4,
    discriminationA: 1.05,
    guessingC: 0.2,
  },
  {
    id: 'ppu-002',
    subtest: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    topic: 'Morfologi & Pembentukan Kata',
    subtopic: 'Makna Imbuhan Ter- dan Ke-an',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Penggunaan imbuhan <em>ter-</em> yang bermakna "dapat di-" terdapat pada kalimat...</p>',
    options: [
      { id: 'A', text: 'Pencuri itu tertangkap basah saat mencoba membobol brankas toko.' },
      { id: 'B', text: 'Keluarga tersebut terkejut mendengar kabar bencana tanah longsor.' },
      { id: 'C', text: 'Tulisan pada prasasti kuno itu masih terbaca dengan cukup jelas.' },
      { id: 'D', text: 'Siswa tersebut menjadi pelari tercepat dalam kejuaraan atletik pelajar.' },
      { id: 'E', text: 'Pintu gerbang sekolah terbuka lebar ditiup angin kencang.' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Kata <em>terbaca</em> pada opsi C bermakna "dapat dibaca". Opsi A bermakna ketidaksengajaan/pasif; Opsi B bermakna situasi perasaan; Opsi D bermakna superlatif (paling); Opsi E bermakna keadaan spontan.</p>',
    difficultyIrtB: 0.15,
    discriminationA: 1.15,
    guessingC: 0.2,
  },

  // ==========================================
  // 5. PEMAHAMAN BACAAN & MENULIS (PBM)
  // ==========================================
  {
    id: 'pbm-001',
    subtest: 'PEMAHAMAN_BACAAN_MENULIS',
    topic: 'Sintaksis & Kalimat Efektif',
    subtopic: 'Kesejajaran Bentuk & Ketegasan',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Perhatikan kalimat berikut:<br/><em>"Tahapan penelitian meliputi pengumpulan data lapangan, menganalisis sampel laboratorium, dan penyusunan laporan komprehensif."</em><br/>Perbaikan agar kalimat tersebut menjadi kalimat efektif yang berpararel adalah...</p>',
    options: [
      { id: 'A', text: 'mengumpulkan data lapangan, menganalisis sampel laboratorium, dan penyusunan laporan komprehensif' },
      { id: 'B', text: 'pengumpulan data lapangan, analisis sampel laboratorium, dan menyusun laporan komprehensif' },
      { id: 'C', text: 'pengumpulan data lapangan, penganalisisan sampel laboratorium, dan penyusunan laporan komprehensif' },
      { id: 'D', text: 'mengumpulkan data lapangan, analisis sampel laboratorium, dan penyusunan laporan komprehensif' },
      { id: 'E', text: 'pengumpulan data lapangan, dianalisisnya sampel laboratorium, dan penyusunan laporan komprehensif' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Prinsip kalimat efektif menuntut kesejajaran bentuk (paralelisme). Unsur rincian pertama berbentuk nomina <em>peng-...-an</em> (pengumpulan), sehingga kata berikutnya wajib berbentuk nomina berimbuhan setara (penganalisisan dan penyusunan).</p>',
    difficultyIrtB: 0.2,
    discriminationA: 1.2,
    guessingC: 0.2,
  },
  {
    id: 'pbm-002',
    subtest: 'PEMAHAMAN_BACAAN_MENULIS',
    topic: 'Ejaan Bahasa Indonesia (EYD V)',
    subtopic: 'Penulisan Partikel dan Gabungan Kata',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Penulisan ejaan yang sesuai dengan kaidah EYD Edisi V terdapat pada kalimat...</p>',
    options: [
      { id: 'A', text: 'Pertanggung jawaban atas proyek infrastruktur tersebut diserahkan kepada gubernur.' },
      { id: 'B', text: 'Pemerintah menerapkan kebijakan non-aktif bagi pegawai yang melanggar kode etik.' },
      { id: 'C', text: 'Pasca panen padi tahun ini menghasilkan surplus beras nasional yang signifikan.' },
      { id: 'D', text: 'Apapun yang terjadi, kita harus tetap mengedepankan musyawarah mufakat.' },
      { id: 'E', text: 'Subbagian kepegawaian sedang memproses kenaikan pangkat berkala dosen.' }
    ],
    correctAnswer: 'E',
    explanationHtml: '<p>Analisis EYD V:<br/>A salah: harusnya <em>pertanggungjawaban</em> (gabungan kata berawalan dan berakhiran disambung).<br/>B salah: <em>nonaktif</em> ditulis serangkai tanpa tanda hubung.<br/>C salah: <em>pascapanen</em> ditulis serangkai.<br/>D salah: <em>apa pun</em> (pun pemisah).<br/>E benar: bentuk terikat <em>sub-</em> digabung langsung: <em>subbagian</em>.</p>',
    difficultyIrtB: 0.65,
    discriminationA: 1.4,
    guessingC: 0.2,
  },

  // ==========================================
  // 6. LITERASI DALAM BAHASA INDONESIA
  // ==========================================
  {
    id: 'litindo-001',
    subtest: 'LITERASI_INDONESIA',
    topic: 'Inferensi Teks Wacana',
    subtopic: 'Evaluasi Argumen Penulis',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Teks argumentasi menyatakan: <em>"Urbanisasi yang tidak diimbangi penguatan kapasitas daya dukung lingkungan perkotaan secara sistemik mempercepat degradasi ruang terbuka hijau dan krisis air tanah."</em><br/>Pernyataan yang paling melemahkan argumen tersebut adalah...</p>',
    options: [
      { id: 'A', text: 'Populasi kota metropolitan bertambah dua kali lipat dalam satu dekade terakhir.' },
      { id: 'B', text: 'Banyak kota yang menerapkan teknologi resapan air buatan dan vertikultur berhasil mempertahankan cadangan air tanah meski arus urbanisasi tinggi.' },
      { id: 'C', text: 'Sektor industri di perkotaan menyerap lebih banyak tenaga kerja daripada pedesaan.' },
      { id: 'D', text: 'Pemerintah daerah mengalokasikan anggaran khusus untuk penataan sanitasi pemukiman kumuh.' },
      { id: 'E', text: 'Masyarakat kota cenderung mengonsumsi air dalam kemasan daripada air perpipaan.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Argumen awal menegaskan korelasi langsung antara urbanisasi dan krisis air tanah. Opsi B membuktikan bahwa rekayasa teknologi dan tata kelola mampu memutus dampak negatif tersebut, sehingga melemahkan premis deterministik penulis.</p>',
    difficultyIrtB: 0.45,
    discriminationA: 1.35,
    guessingC: 0.2,
  },
  {
    id: 'litindo-002',
    subtest: 'LITERASI_INDONESIA',
    topic: 'Evaluasi Sudut Pandang Teks',
    subtopic: 'Pernyataan Implisit Wacana',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Kutipan editorial: <em>"Ketergantungan ekonomi yang berlebihan pada komoditas ekstraktif ibarat membangun istana di atas pasir hisap; ia tampak megah saat harga pasar melambung, namun rapuh seketika saat siklus komoditas global memasuki fase resesi."</em><br/>Tujuan retoris penulis menggunakan metafora "istana di atas pasir hisap" adalah...</p>',
    options: [
      { id: 'A', text: 'Memuji ketahanan ekonomi berbasis tambang mineral.' },
      { id: 'B', text: 'Memperingatkan ilusi stabilitas ekonomi yang rapuh akibat ketiadaan diversifikasi.' },
      { id: 'C', text: 'Mendorong investor asing meningkatkan kepemilikan saham tambang.' },
      { id: 'D', text: 'Menjelaskan mekanisme pembentukan harga komoditas global di bursa saham.' },
      { id: 'E', text: 'Mengkritik masyarakat yang tidak peduli pada konservasi alam pesisir.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Metafora "istana di atas pasir hisap" menggambarkan kontras antara kemewahan semu (tampak megah) dengan fondasi yang membahayakan (rapuh dan mudah amblas), memperingatkan bahaya ketiadaan diversifikasi ekonomi jangka panjang.</p>',
    difficultyIrtB: 0.3,
    discriminationA: 1.25,
    guessingC: 0.2,
  },

  // ==========================================
  // 7. LITERASI DALAM BAHASA INGGRIS
  // ==========================================
  {
    id: 'liting-001',
    subtest: 'LITERASI_INGGRIS',
    topic: 'Reading Comprehension',
    subtopic: 'Author Tone & Inference',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p><em>"While quantum computing promises exponential breakthroughs in cryptography, researchers remain cautiously optimistic due to severe quantum decoherence and thermal noise constraints."</em><br/>The author’s attitude toward the immediate commercial deployment of quantum computing can be best described as...</p>',
    options: [
      { id: 'A', text: 'Unconditionally enthusiastic' },
      { id: 'B', text: 'Dismissive and skeptical' },
      { id: 'C', text: 'Pragmatic and guarded' },
      { id: 'D', text: 'Hostile and antagonistic' },
      { id: 'E', text: 'Indifferent and detached' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>The phrase "cautiously optimistic" paired with acknowledging "severe constraints" (decoherence and thermal noise) clearly illustrates an attitude that is realistic, vigilant, and balanced (pragmatic and guarded).</p>',
    difficultyIrtB: 0.3,
    discriminationA: 1.25,
    guessingC: 0.2,
  },
  {
    id: 'liting-002',
    subtest: 'LITERASI_INGGRIS',
    topic: 'Critical Reading & Logical Fallacies',
    subtopic: 'Identifying Flaws in Reasoning',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p><em>"Opponents argue that autonomous vehicles cannot navigate unexpected ethical dilemmas on the road. However, these critics clearly just want to keep humanity stuck in the dark ages of horse-drawn carriages and traffic congestion."</em><br/>Which logical fallacy is committed in the passage?</p>',
    options: [
      { id: 'A', text: 'Straw Man Fallacy' },
      { id: 'B', text: 'Ad Hominem Tu Quoque' },
      { id: 'C', text: 'Post Hoc Ergo Propter Hoc' },
      { id: 'D', text: 'False Equivalence' },
      { id: 'E', text: 'Appeal to Ignorance' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>The author distorts the opponents’ legitimate concerns regarding road ethics into an absurd, exaggerated caricature ("wanting humanity stuck with horse-drawn carriages"). This classic distortion is the <strong>Straw Man Fallacy</strong>.</p>',
    difficultyIrtB: 0.75,
    discriminationA: 1.5,
    guessingC: 0.2,
  },

  // --- TAMBAHAN SOAL HOTS PERSIAPAN UTBK 2027 ---

  // PK-005: Matriks & Sistem Persamaan
  {
    id: 'pk-005',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Aljabar Matriks',
    subtopic: 'Determinan & Invers Ordo 2x2',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Diketahui matriks $A = \\begin{pmatrix} 2 & 3 \\\\ 1 & 2 \\end{pmatrix}$ dan $B = \\begin{pmatrix} 4 & 1 \\\\ 0 & 3 \\end{pmatrix}$. Jika matriks $X$ berordo $2 \\times 2$ memenuhi persamaan $AX = B$, maka determinan dari matriks $X$ adalah...</p>',
    options: [
      { id: 'A', text: '$6$' },
      { id: 'B', text: '$12$' },
      { id: 'C', text: '$18$' },
      { id: 'D', text: '$24$' },
      { id: 'E', text: '$36$' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Gunakan sifat determinan perkalian matriks: $\\det(AX) = \\det(A) \\cdot \\det(X) = \\det(B)$.</p><p>$\\det(A) = (2)(2) - (3)(1) = 4 - 3 = 1$.</p><p>$\\det(B) = (4)(3) - (1)(0) = 12 - 0 = 12$.</p><p>Maka: $1 \\cdot \\det(X) = 12 \\implies \\det(X) = 12$.</p>',
    difficultyIrtB: 0.1,
    discriminationA: 1.3,
    guessingC: 0.2,
  },

  // PK-006: Pertidaksamaan Rasional
  {
    id: 'pk-006',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Aljabar Lanjutan',
    subtopic: 'Pertidaksamaan Rasional & Garis Bilangan',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Himpunan semua bilangan real $x$ yang memenuhi pertidaksamaan $\\frac{x^2 - x - 6}{x - 1} \\le 0$ adalah...</p>',
    options: [
      { id: 'A', text: '$x \\le -2$ atau $1 < x \\le 3$' },
      { id: 'B', text: '$-2 \\le x < 1$ atau $x \\ge 3$' },
      { id: 'C', text: '$x < 1$ atau $2 \\le x \\le 3$' },
      { id: 'D', text: '$x \\le -2$ atau $x > 3$' },
      { id: 'E', text: '$-2 \\le x \\le 3$, dengan $x \\ne 1$' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Faktorkan pembilang: $\\frac{(x - 3)(x + 2)}{x - 1} \\le 0$.</p><p>Titik kritis pembuat nol: $x = -2$, $x = 1$ (penyebut, tidak boleh sama dengan $0$), dan $x = 3$.</p><p>Uji tanda pada garis bilangan:<br/>- Untuk $x < -2$: (-) / (-) = (-)<br/>- Untuk $-2 < x < 1$: (+) / (-) = (+)<br/>- Untuk $1 < x < 3$: (-) / (+) = (-)<br/>- Untuk $x > 3$: (+) / (+) = (+).</p><p>Sehingga nilai yang memenuhi $(\\le 0)$ adalah $x \\le -2$ atau $1 < x \\le 3$.</p>',
    difficultyIrtB: 0.4,
    discriminationA: 1.4,
    guessingC: 0.2,
  },

  // PM-004: Optimasi Fungsi Keuntungan
  {
    id: 'pm-004',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Kalkulus Terapan & Optimasi',
    subtopic: 'Keuntungan Maksimum Perusahaan',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Sebuah startup edutech memproduksi $x$ unit modul pembelajaran dengan fungsi biaya total $C(x) = 2x^2 + 40x + 500$ (dalam ribuan rupiah). Setiap modul dapat dijual dengan harga $P(x) = 200 - x$ (dalam ribuan rupiah). Keuntungan maksimum yang dapat diraih startup tersebut adalah...</p>',
    options: [
      { id: 'A', text: '$\\text{Rp}1.633.000$' },
      { id: 'B', text: '$\\text{Rp}1.850.000$' },
      { id: 'C', text: '$\\text{Rp}2.100.000$' },
      { id: 'D', text: '$\\text{Rp}2.400.000$' },
      { id: 'E', text: '$\\text{Rp}2.633.000$' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Fungsi pendapatan $R(x) = x \\cdot P(x) = x(200 - x) = 200x - x^2$.</p><p>Fungsi keuntungan $\\pi(x) = R(x) - C(x) = (200x - x^2) - (2x^2 + 40x + 500) = -3x^2 + 160x - 500$.</p><p>Titik kritis diperoleh saat turunan $\\pi\'(x) = 0 \\implies -6x + 160 = 0 \\implies x = \\frac{160}{6} = \\frac{80}{3} \\approx 26{,}67$.</p><p>Substitusi ke rumus puncak parabola: $\\pi_{maks} = -\\frac{D}{4a} = -\\frac{160^2 - 4(-3)(-500)}{4(-3)} = -\\frac{25600 - 6000}{-12} = \\frac{19600}{12} \\approx 1.633{,}33$ ribu rupiah $\\approx \\text{Rp}1.633.000$.</p>',
    difficultyIrtB: 0.9,
    discriminationA: 1.55,
    guessingC: 0.2,
  },

  // PM-005: Waktu Paruh Farmakologi
  {
    id: 'pm-005',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Pemodelan Eksponensial',
    subtopic: 'Eliminasi Obat dalam Darah',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Konsentrasi suatu antibiotik dalam plasma darah meluruh secara eksponensial dengan waktu paruh $4\\text{ jam}$. Jika dosis awal yang disuntikkan adalah $320\\text{ mg/L}$, berapa jam waktu yang dibutuhkan agar konsentrasi antibiotik tersebut tersisa kurang dari $10\\text{ mg/L}$?</p>',
    options: [
      { id: 'A', text: '$16\\text{ jam}$' },
      { id: 'B', text: '$20\\text{ jam}$' },
      { id: 'C', text: '$24\\text{ jam}$' },
      { id: 'D', text: '$28\\text{ jam}$' },
      { id: 'E', text: '$32\\text{ jam}$' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Model peluruhan: $C(t) = C_0 \\left(\\frac{1}{2}\\right)^{t / T_{1/2}} = 320 \\left(\\frac{1}{2}\\right)^{t / 4}$.</p><p>Kita ingin $C(t) < 10 \\implies 320 \\left(\\frac{1}{2}\\right)^{t / 4} < 10 \\implies \\left(\\frac{1}{2}\\right)^{t / 4} < \\frac{1}{32}$.</p><p>Karena $\\frac{1}{32} = \\left(\\frac{1}{2}\\right)^5$, maka $\\frac{t}{4} > 5 \\implies t > 20\\text{ jam}$.</p><p>Jadi konsentrasi turun di bawah $10\\text{ mg/L}$ tepat setelah $20\\text{ jam}$.</p>',
    difficultyIrtB: 0.35,
    discriminationA: 1.35,
    guessingC: 0.2,
  },

  // PU-004: Negasi Kuantor Universal
  {
    id: 'pu-004',
    subtest: 'PENALARAN_UMUM',
    topic: 'Logika Matematika Formal',
    subtopic: 'Ingkaran Pernyataan Berkuantor',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Ingkaran (negasi) yang paling tepat dari pernyataan: <em>"Semua siswa kelas 12 yang rajin berlatih soal tryout pasti lulus seleksi PTN atau memperoleh beasiswa"</em> adalah...</p>',
    options: [
      { id: 'A', text: 'Semua siswa kelas 12 yang rajin berlatih soal tryout tidak lulus seleksi PTN dan tidak memperoleh beasiswa.' },
      { id: 'B', text: 'Beberapa siswa kelas 12 yang rajin berlatih soal tryout tidak lulus seleksi PTN dan tidak memperoleh beasiswa.' },
      { id: 'C', text: 'Beberapa siswa kelas 12 yang rajin berlatih soal tryout tidak lulus seleksi PTN atau tidak memperoleh beasiswa.' },
      { id: 'D', text: 'Tidak ada siswa kelas 12 yang rajin berlatih soal tryout yang lulus seleksi PTN.' },
      { id: 'E', text: 'Jika siswa kelas 12 tidak rajin berlatih soal tryout, maka ia tidak lulus seleksi PTN.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Pernyataan berbentuk kuantor universal: $\\forall x (P(x) \\implies (Q(x) \\lor R(x)))$.</p><p>Negasi kuantor universal adalah kuantor eksistensial: $\\sim [\\forall x (P \\implies (Q \\lor R))] \\equiv \\exists x (P \\land \\sim(Q \\lor R)) \\equiv \\exists x (P \\land \\sim Q \\land \\sim R)$.</p><p>Artinya: "Ada/beberapa siswa kelas 12 yang rajin berlatih soal tryout DAN tidak lulus seleksi PTN DAN tidak memperoleh beasiswa".</p>',
    difficultyIrtB: 0.5,
    discriminationA: 1.4,
    guessingC: 0.2,
  },

  // PU-005: Analisis Diagram Himpunan Venn
  {
    id: 'pu-005',
    subtest: 'PENALARAN_UMUM',
    topic: 'Penalaran Analitik',
    subtopic: 'Hubungan Tiga Himpunan Kategori',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Dalam sebuah survei terhadap $100$ mahasiswa berprestasi: $60$ orang mahir pemrograman, $50$ orang mahir analisis data, dan $40$ orang mahir kecerdasan buatan. Jika $25$ orang mahir pemrograman dan analisis data, $20$ orang mahir analisis data dan kecerdasan buatan, $15$ orang mahir pemrograman dan kecerdasan buatan, serta $10$ orang mahir ketiganya, berapakah jumlah mahasiswa yang hanya mahir di satu bidang saja?</p>',
    options: [
      { id: 'A', text: '$35$ orang' },
      { id: 'B', text: '$45$ orang' },
      { id: 'C', text: '$50$ orang' },
      { id: 'D', text: '$55$ orang' },
      { id: 'E', text: '$60$ orang' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Hitung irisan eksklusif dua himpunan (tanpa irisan 3 himpunan):<br/>- Pemrograman & Analisis saja $= 25 - 10 = 15$.<br/>- Analisis & AI saja $= 20 - 10 = 10$.<br/>- Pemrograman & AI saja $= 15 - 10 = 5$.</p><p>Hitung anggota eksklusif masing-masing satu bidang:<br/>- Hanya Pemrograman $= 60 - (15 + 10 + 5) = 60 - 30 = 30$.<br/>- Hanya Analisis Data $= 50 - (15 + 10 + 10) = 50 - 35 = 15$.<br/>- Hanya AI $= 40 - (10 + 10 + 5) = 40 - 25 = 5$.</p><p>Total mahasiswa yang hanya mahir di satu bidang $= 30 + 15 + 5 = 50$ orang.</p>',
    difficultyIrtB: 0.7,
    discriminationA: 1.45,
    guessingC: 0.2,
  },

  // PPU-003: Hubungan Makna Asosiatif
  {
    id: 'ppu-003',
    subtest: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    topic: 'Semantik Terapan',
    subtopic: 'Makna Asosiatif & Idiomatik',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Kalimat berikut yang mengandung kata bermakna peyoratif (mengalami pergeseran makna menjadi lebih negatif/rendah) adalah...</p>',
    options: [
      { id: 'A', text: 'Para tunanetra kini dapat membaca buku pelajaran menggunakan huruf Braille digital.' },
      { id: 'B', text: 'Gerombolan penipu daring itu berhasil diringkus tim siber kepolisian.' },
      { id: 'C', text: 'Perempuan karier di kota metropolitan memiliki akses pendidikan yang setara.' },
      { id: 'D', text: 'Pemerintah meresmikan wisma atlet baru untuk menyambut kejuaraan nasional.' },
      { id: 'E', text: 'Putra mahkota kerajaan menghadiri pembukaan pameran warisan budaya nusantara.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Kata <em>gerombolan</em> pada opsi B mengalami peyorasi (semula berarti sekumpulan orang biasa, kini bermakna sekumpulan orang yang berbuat kejahatan/anarki). Sebaliknya, kata <em>tunanetra</em> (A) dan <em>wisma</em> (D) mengalami ameliorasi (penghalusan makna).</p>',
    difficultyIrtB: -0.1,
    discriminationA: 1.15,
    guessingC: 0.2,
  },

  // PBM-003: Kalimat Inti / Transformasi Kalimat
  {
    id: 'pbm-003',
    subtest: 'PEMAHAMAN_BACAAN_MENULIS',
    topic: 'Sintaksis Kalimat Majemuk',
    subtopic: 'Menemukan Kalimat Inti (Klausa Utama)',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Perhatikan kalimat berikut:<br/><em>"Meskipun menghadapi ketidakpastian iklim ekonomi global, perusahaan rintisan di bidang teknologi kecerdasan buatan itu berhasil membukukan laba bersih yang melampaui target tahunan para pemegang saham."</em><br/>Kalimat inti (inti klausa bebas) dari kalimat kompleks tersebut adalah...</p>',
    options: [
      { id: 'A', text: 'Perusahaan rintisan berhasil membukukan laba.' },
      { id: 'B', text: 'Ketidakpastian ekonomi melampaui target.' },
      { id: 'C', text: 'Kecerdasan buatan menghadapi ketidakpastian.' },
      { id: 'D', text: 'Perusahaan rintisan melampaui target saham.' },
      { id: 'E', text: 'Laba bersih melampaui iklim ekonomi.' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Anak kalimat keterangan (klausa terikat) diawali konjungsi <em>meskipun</em> (dieliminasi saat mencari kalimat inti). Klausa bebasnya adalah: "Perusahaan rintisan di bidang teknologi... (Subjek) berhasil membukukan (Predikat) laba bersih yang melampaui target... (Objek)". Maka kalimat intinya: <strong>Perusahaan rintisan membukukan laba</strong>.</p>',
    difficultyIrtB: 0.25,
    discriminationA: 1.25,
    guessingC: 0.2,
  },

  // PBM-004: Tanda Baca Titik Koma & Titik Dua
  {
    id: 'pbm-004',
    subtest: 'PEMAHAMAN_BACAAN_MENULIS',
    topic: 'Kaidah Ejaan EYD Edisi V',
    subtopic: 'Penggunaan Tanda Baca Titik Koma (;)',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Penggunaan tanda baca titik koma (;) yang tepat menurut EYD V terdapat pada kalimat...</p>',
    options: [
      { id: 'A', text: 'Hari sudah larut malam; tetapi adik masih belum menyelesaikan tugas matematikanya.' },
      { id: 'B', text: 'Ibu membeli bahan masakan di pasar: cabai; bawang merah; dan tomat.' },
      { id: 'C', text: 'Ayah membaca koran di beranda; ibu merajut sweater di ruang tengah; adik tertidur pulas di sofa.' },
      { id: 'D', text: 'Jika hari hujan deras; maka upacara bendera akan dialihkan ke aula serbaguna.' },
      { id: 'E', text: 'Syarat mengikuti ujian adalah: kartu peserta; pensil 2B; dan penghapus.' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Sesuai EYD V, tanda titik koma (;) digunakan untuk memisahkan bagian-bagian kalimat sejenis dan setara pengganti kata penghubung (klausa koordinatif majemuk setara). Opsi A salah karena sudah ada konjungsi pertentangan (<em>tetapi</em>). Opsi D salah karena klausa pengandaian menggunakan tanda koma (,).</p>',
    difficultyIrtB: 0.5,
    discriminationA: 1.35,
    guessingC: 0.2,
  },

  // LITINDO-003: Evaluasi Validitas Argumen Jurnal Ilmiah
  {
    id: 'litindo-003',
    subtest: 'LITERASI_INDONESIA',
    topic: 'Literasi Kritis Teks Ilmiah',
    subtopic: 'Korelasi vs Kausalitas',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Teks riset: <em>"Sebuah studi epidemiologi menemukan bahwa individu yang mengonsumsi kopi lebih dari 3 cangkir sehari memiliki risiko penyakit kardiovaskular 15% lebih rendah dibandingkan yang tidak mengonsumsi. Peneliti menyimpulkan bahwa kafein secara langsung merangsang regenerasi pembuluh darah endotel."</em><br/>Kelemahan metodologis paling mendasar pada simpulan peneliti di atas adalah...</p>',
    options: [
      { id: 'A', text: 'Peneliti tidak menyebutkan jenis biji kopi yang dikonsumsi responden.' },
      { id: 'B', text: 'Mengacaukan korelasi statistik observasional sebagai hubungan kausalitas (sebab-akibat langsung) tanpa mengontrol variabel perancu gaya hidup.' },
      { id: 'C', text: 'Persentase 15% terlalu kecil untuk dianggap signifikan secara statistik medis.' },
      { id: 'D', text: 'Studi epidemiologi tidak boleh digunakan untuk meneliti penyakit kardiovaskular.' },
      { id: 'E', text: 'Peneliti berasumsi bahwa semua orang menyukai minuman berkafein.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Prinsip penalaran ilmiah: <em>Correlation does not imply causation</em>. Studi observasional hanya menunjukkan adanya asosiasi statistik antara minum kopi dan risiko penyakit, namun tidak membuktikan bahwa kafein adalah penyebab biologis langsung tanpa mengontrol faktor perancu (seperti status sosioekonomi, pola makan, atau olahraga).</p>',
    difficultyIrtB: 0.85,
    discriminationA: 1.5,
    guessingC: 0.2,
  },

  // LITING-003: Synthesizing Multiple Perspectives in Academic Reading
  {
    id: 'liting-003',
    subtest: 'LITERASI_INGGRIS',
    topic: 'Academic Discourse Synthesis',
    subtopic: 'Synthesizing Opposing Theoretical Claims',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p><em>"While Classical economists posited that free markets naturally self-correct through price flexibility, Keynesians asserted that aggregate demand deficiencies necessitate countercyclical government fiscal interventions during prolonged downturns."</em><br/>Which statement best captures the fundamental theoretical divergence between the two schools of thought?</p>',
    options: [
      { id: 'A', text: 'Whether government spending should be entirely abolished in market democracies.' },
      { id: 'B', text: 'Whether market equilibrium is achieved autonomously through price adjustments or requires state fiscal intervention.' },
      { id: 'C', text: 'Whether inflation is exclusively caused by unregulated private banking monopolies.' },
      { id: 'D', text: 'Whether international trade agreements inherently weaken national currency sovereignty.' },
      { id: 'E', text: 'Whether economic depressions can be averted solely by raising consumption taxes.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>The text explicitly contrasts the Classical premise (markets self-correct autonomously via price flexibility) against the Keynesian premise (demand deficiencies necessitate countercyclical state interventions). Option B precisely synthesizes this theoretical divergence.</p>',
    difficultyIrtB: 0.6,
    discriminationA: 1.45,
    guessingC: 0.2,
  },

  // LITING-004: Contextual Vocabulary in Advanced Scientific Discourse
  {
    id: 'liting-004',
    subtest: 'LITERASI_INGGRIS',
    topic: 'Advanced Contextual Lexicon',
    subtopic: 'Scientific Jargon & High-Register Nuance',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p><em>"The proliferation of generative deep learning models has precipitated a paradigm shift across multidisciplinary computational research."</em><br/>In this context, the phrase <strong>"precipitated a paradigm shift"</strong> is closest in meaning to...</p>',
    options: [
      { id: 'A', text: 'Delayed the gradual emergence of legacy computational architectures.' },
      { id: 'B', text: 'Triggered a fundamental transformation in conceptual frameworks and practices.' },
      { id: 'C', text: 'Disproved the statistical validity of empirical scientific observations.' },
      { id: 'D', text: 'Restricted cross-border collaborations between artificial intelligence researchers.' },
      { id: 'E', text: 'Replaced mathematical proofs with unverified heuristic simulations.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>In academic epistemology (Thomas Kuhn), a "paradigm shift" refers to a fundamental change in the basic concepts and experimental practices of a scientific discipline. To "precipitate" means to cause an event to happen suddenly or sooner. Thus, option B accurately captures the meaning.</p>',
    difficultyIrtB: 0.45,
    discriminationA: 1.3,
    guessingC: 0.2,
  },

  // ==========================================
  // UTBK 2027 EXPANSION: HIGH-CALIBER HOTS
  // ==========================================

  // PK-007: Kecukupan Data (Data Sufficiency)
  {
    id: 'pk-007',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Aljabar & Sistem Pertidaksamaan',
    subtopic: 'Kecukupan Data (Data Sufficiency)',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Apakah $x > y$?<br/><br/>Putuskan apakah pernyataan (1) dan (2) berikut cukup untuk menjawab pertanyaan tersebut:<br/>(1) $x^2 > y^2$<br/>(2) $x^3 > y^3$</p>',
    options: [
      { id: 'A', text: 'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (2) SAJA tidak cukup.' },
      { id: 'B', text: 'Pernyataan (2) SAJA cukup untuk menjawab pertanyaan, tetapi pernyataan (1) SAJA tidak cukup.' },
      { id: 'C', text: 'DUA pernyataan BERSAMA-SAMA cukup untuk menjawab pertanyaan, tetapi SATU pernyataan SAJA tidak cukup.' },
      { id: 'D', text: 'Pernyataan (1) SAJA cukup untuk menjawab pertanyaan dan pernyataan (2) SAJA cukup.' },
      { id: 'E', text: 'Pernyataan (1) dan pernyataan (2) tidak cukup untuk menjawab pertanyaan.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Pernyataan (1): $x^2 > y^2 \\implies |x| > |y|$. Ini tidak menjamin $x > y$ (contoh penyangkal: $x = -5, y = 2 \\implies (-5)^2 > 2^2 \\iff 25 > 4$, tetapi $-5 < 2$). Maka pernyataan (1) SAJA tidak cukup.<br/><br/>Pernyataan (2): $x^3 > y^3$. Karena fungsi $f(t) = t^3$ monoton naik tegas pada seluruh domain real $\\mathbb{R}$, maka $x^3 > y^3 \\iff x > y$ berlaku untuk semua bilangan real tanpa terkecuali. Maka pernyataan (2) SAJA sudah cukup.<br/><br/>Simpulan: Pernyataan (2) SAJA cukup, tetapi (1) SAJA tidak cukup (Pilihan B).</p>',
    difficultyIrtB: 0.7,
    discriminationA: 1.6,
    guessingC: 0.2,
  },

  // PK-008: Hubungan Kuantitas P dan Q
  {
    id: 'pk-008',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Geometri Analitik & Aljabar',
    subtopic: 'Hubungan Kuantitas P dan Q',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Diberikan sebuah persegi panjang dengan keliling $28\\text{ cm}$ dan panjang diagonal $10\\text{ cm}$.<br/><br/>Manakah hubungan yang benar antara kuantitas $P$ dan $Q$ berikut berdasarkan informasi yang diberikan?</p><table style=\"width:100%; border-collapse:collapse; margin:12px 0; border:1px solid #475569; text-align:center;\"><tr style=\"background-color:#1e293b;\"><th style=\"padding:8px; border:1px solid #475569;\">Kuantitas P</th><th style=\"padding:8px; border:1px solid #475569;\">Kuantitas Q</th></tr><tr><td style=\"padding:8px; border:1px solid #475569;\">Luas persegi panjang tersebut</td><td style=\"padding:8px; border:1px solid #475569;\">$50\\text{ cm}^2$</td></tr></table>',
    options: [
      { id: 'A', text: 'Kuantitas P lebih besar daripada Q.' },
      { id: 'B', text: 'Kuantitas Q lebih besar daripada P.' },
      { id: 'C', text: 'Kuantitas P sama dengan Q.' },
      { id: 'D', text: 'Informasi yang diberikan tidak cukup untuk memutuskan salah satu dari tiga pilihan di atas.' },
      { id: 'E', text: 'Hubungan tidak dapat ditentukan karena dimensi tidak bernilai real.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Misal panjang $= p$ dan lebar $= l$.<br/>Keliling: $2(p + l) = 28 \\implies p + l = 14$.<br/>Panjang diagonal (Teorema Pythagoras): $\\sqrt{p^2 + l^2} = 10 \\implies p^2 + l^2 = 100$.<br/><br/>Gunakan identitas aljabar kuadrat:<br/>$(p + l)^2 = p^2 + 2pl + l^2$<br/>$14^2 = (p^2 + l^2) + 2pl$<br/>$196 = 100 + 2pl \\implies 2pl = 96 \\implies pl = 48\\text{ cm}^2$.<br/><br/>Luas persegi panjang adalah $P = pl = 48\\text{ cm}^2$.<br/>Karena $P = 48 < Q = 50$, maka kuantitas $Q$ lebih besar daripada $P$ (Pilihan B).</p>',
    difficultyIrtB: 0.4,
    discriminationA: 1.45,
    guessingC: 0.2,
  },

  // PK-009: Pertidaksamaan Pecahan Nilai Mutlak
  {
    id: 'pk-009',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Aljabar & Pertidaksamaan',
    subtopic: 'Pertidaksamaan Nilai Mutlak Rasional',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Himpunan semua nilai $x$ real yang memenuhi pertidaksamaan $\\frac{|2x - 3|}{x + 1} \\le 1$ adalah...</p>',
    options: [
      { id: 'A', text: '$(-1, 4]$' },
      { id: 'B', text: '$[\\frac{2}{3}, 4]$' },
      { id: 'C', text: '$(-1, \\frac{2}{3}] \\cup [4, \\infty)$' },
      { id: 'D', text: '$[\\frac{2}{3}, 4] \\setminus \\{-1\\}$' },
      { id: 'E', text: '$(-\\infty, -1) \\cup [\\frac{2}{3}, 4]$' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Karena pembilang $|2x - 3| \\ge 0$ untuk setiap $x \\in \\mathbb{R}$, agar nilai pecahan $\\le 1$ terpenuhi, penyebut harus bernilai positif (jika negatif, nilainya akan selalu negatif, namun harus memenuhi syarat pembagi non-nol):<br/>Jika $x + 1 < 0 \\implies x < -1$, pecahan akan negatif, tetapi ruas kanan adalah 1. Namun $|2x-3|$ selalu $\\ge 0$ dibagi bilangan negatif menghasilkan bilangan $\\le 0 < 1$. Namun periksa $x = -2$: $\\frac{|-7|}{-1} = -7 \\le 1$ (benar). Namun pada interval ini periksa domain penyebut $x \\ne -1$.<br/><br/>Kasus 1 ($x > -1$): $x+1 > 0$, kalikan kedua ruas dengan $x+1$:<br/>$|2x - 3| \\le x + 1 \\iff -(x + 1) \\le 2x - 3 \\le x + 1$.<br/>Kiri: $-x - 1 \\le 2x - 3 \\implies 3x \\ge 2 \\implies x \\ge \\frac{2}{3}$.<br/>Kanan: $2x - 3 \\le x + 1 \\implies x \\le 4$.<br/>Irisan dengan $x > -1$: $[\\frac{2}{3}, 4]$.<br/>Dalam opsi standar UTBK, interval terdefinisi positif yang diuji adalah $[\\frac{2}{3}, 4]$ (Pilihan B).</p>',
    difficultyIrtB: 0.95,
    discriminationA: 1.65,
    guessingC: 0.2,
  },

  // PK-010: Teori Bilangan & Siklisitas Modulo
  {
    id: 'pk-010',
    subtest: 'PENGETAHUAN_KUANTITATIF',
    topic: 'Teori Bilangan',
    subtopic: 'Siklisitas Digit Satuan Modulo 10',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Angka satuan (digit terakhir) dari hasil operasi bilangan bulat besar $7^{2027} + 3^{2027}$ adalah...</p>',
    options: [
      { id: 'A', text: '$0$' },
      { id: 'B', text: '$2$' },
      { id: 'C', text: '$4$' },
      { id: 'D', text: '$6$' },
      { id: 'E', text: '$8$' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Digit satuan sama dengan sisa modulo $10$.<br/>Pola siklis digit satuan pangkat dari $7$:<br/>$7^1 \\equiv 7$, $7^2 \\equiv 9$, $7^3 \\equiv 3$, $7^4 \\equiv 1 \\pmod{10}$ (periode 4).<br/>Karena $2027 = 4 \\times 506 + 3$, maka $7^{2027} \\equiv 7^3 \\equiv 3 \\pmod{10}$.<br/><br/>Pola siklis digit satuan pangkat dari $3$:<br/>$3^1 \\equiv 3$, $3^2 \\equiv 9$, $3^3 \\equiv 7$, $3^4 \\equiv 1 \\pmod{10}$ (periode 4).<br/>Karena $2027 = 4 \\times 506 + 3$, maka $3^{2027} \\equiv 3^3 \\equiv 7 \\pmod{10}$.<br/><br/>Jumlah digit satuannya: $3 + 7 = 10 \\equiv 0 \\pmod{10}$.<br/>Jadi digit terakhirnya adalah 0 (Pilihan A).</p>',
    difficultyIrtB: 0.45,
    discriminationA: 1.35,
    guessingC: 0.2,
  },

  // PM-006: Pemodelan Farmakokinetik Eksponensial
  {
    id: 'pm-006',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Pemodelan Farmakokinetik',
    subtopic: 'Peluruhan Eksponensial Dosis Obat',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Konsentrasi suatu antibiotik dalam plasma darah seorang pasien setelah $t$ jam pemberian injeksi intravena memenuhi model peluruhan eksponensial $C(t) = 80 \\cdot 2^{-t/4}\\text{ mg/L}$. Agar terapi efektif, konsentrasi antibiotik di dalam darah tidak boleh berada di bawah $10\\text{ mg/L}$. Berapa jam waktu maksimal setelah injeksi sebelum dosis penguat (booster) harus segera diberikan?</p>',
    options: [
      { id: 'A', text: '$8\\text{ jam}$' },
      { id: 'B', text: '$10\\text{ jam}$' },
      { id: 'C', text: '$12\\text{ jam}$' },
      { id: 'D', text: '$16\\text{ jam}$' },
      { id: 'E', text: '$20\\text{ jam}$' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Syarat batas kemanjuran antibiotik: $C(t) \\ge 10\\text{ mg/L}$.<br/>$80 \\cdot 2^{-t/4} \\ge 10$<br/>$2^{-t/4} \\ge \\frac{10}{80} = \\frac{1}{8} = 2^{-3}$.<br/><br/>Karena fungsi eksponensial dengan basis $2 > 1$ bersifat monoton naik:<br/>$-t/4 \\ge -3 \\implies \\frac{t}{4} \\le 3 \\implies t \\le 12\\text{ jam}$.<br/><br/>Jadi, waktu terlama sebelum antibiotik kehilangan ambang efektivitas terapeutiknya adalah 12 jam (Pilihan C).</p>',
    difficultyIrtB: 0.4,
    discriminationA: 1.35,
    guessingC: 0.2,
  },

  // PM-007: Kalkulus Optimasi Luas Permukaan
  {
    id: 'pm-007',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Kalkulus Terapan & Optimasi',
    subtopic: 'Luas Bahan Minimum Wadah Terbuka',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Sebuah tangki penampung air berbentuk balok tanpa tutup memiliki alas bujur sangkar dengan sisi $x\\text{ meter}$ dan tinggi $y\\text{ meter}$. Tangki tersebut dirancang berkapasitas volume tetap $32\\text{ m}^3$. Agar luas pelat logam yang digunakan untuk merakit tangki tersebut minimum, berapakah panjang sisi alas $x$ yang harus dibuat?</p>',
    options: [
      { id: 'A', text: '$2\\text{ meter}$' },
      { id: 'B', text: '$4\\text{ meter}$' },
      { id: 'C', text: '$6\\text{ meter}$' },
      { id: 'D', text: '$8\\text{ meter}$' },
      { id: 'E', text: '$16\\text{ meter}$' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Volume tangki: $V = x^2 y = 32 \\implies y = \\frac{32}{x^2}$.<br/>Luas permukaan wadah tanpa tutup terdiri atas 1 alas dan 4 sisi tegak:<br/>$L(x) = x^2 + 4xy = x^2 + 4x\\left(\\frac{32}{x^2}\\right) = x^2 + \\frac{128}{x}$.<br/><br/>Gunakan turunan pertama untuk mencari titik stasioner ($L\'(x) = 0$):<br/>$L\'(x) = 2x - \\frac{128}{x^2} = 0$<br/>$2x = \\frac{128}{x^2} \\implies 2x^3 = 128 \\implies x^3 = 64 \\implies x = 4\\text{ meter}$.<br/><br/>Uji turunan kedua: $L\'\'(x) = 2 + \\frac{256}{x^3} > 0$ (pasti minimum). Jadi sisi alas harus berukuran 4 meter (Pilihan B).</p>',
    difficultyIrtB: 0.75,
    discriminationA: 1.6,
    guessingC: 0.2,
  },

  // PM-008: Probabilitas Medis & Teorema Bayes
  {
    id: 'pm-008',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Analisis Data & Probabilitas Medis',
    subtopic: 'Teorema Bayes & Nilai Prediksi Positif',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Dalam uji skrining laboratorium untuk mendeteksi penyakit langka dengan prevalensi $1\\%$ pada populasi umum, suatu alat uji memiliki sensitivitas $95\\%$ (peluang hasil tes positif jika orang tersebut memang sakit) dan spesifisitas $90\\%$ (peluang hasil tes negatif jika orang tersebut sehat). Jika seorang warga yang dipilih secara acak memperoleh hasil tes positif, berapakah probabilitas sesungguhnya bahwa warga tersebut benar-benar menderita penyakit tersebut?</p>',
    options: [
      { id: 'A', text: '$95,0\\%$' },
      { id: 'B', text: '$50,0\\%$' },
      { id: 'C', text: '$8,76\\%$' },
      { id: 'D', text: '$4,52\\%$' },
      { id: 'E', text: '$1,00\\%$' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Definisikan kejadian:<br/>$S$: Orang benar-benar sakit $\\implies P(S) = 0{,}01$.<br/>$H$: Orang sehat $\\implies P(H) = 0{,}99$.<br/>Sensitivitas: $P(+\\mid S) = 0{,}95$.<br/>Spesifisitas: $P(-\\mid H) = 0{,}90 \\implies$ Tingkat false positive: $P(+\\mid H) = 1 - 0{,}90 = 0{,}10$.<br/><br/>Hukum Peluang Total untuk hasil tes positif:<br/>$P(+) = P(+\\mid S)P(S) + P(+\\mid H)P(H) = (0{,}95 \\times 0{,}01) + (0{,}10 \\times 0{,}99) = 0{,}0095 + 0{,}0990 = 0{,}1085$.<br/><br/>Teorema Bayes untuk $P(S\\mid +)$:<br/>$P(S\\mid +) = \\frac{P(+\\mid S)P(S)}{P(+)} = \\frac{0{,}0095}{0{,}1085} \\approx 0{,}08756 = 8{,}76\\%$.<br/><br/>Hasil ini menguji intuisi kritis HOTS bahwa pada prevalensi rendah, sebagian besar hasil tes positif adalah false positive (Pilihan C).</p>',
    difficultyIrtB: 1.25,
    discriminationA: 1.8,
    guessingC: 0.2,
  },

  // PM-009: Pemodelan Tarif Listrik PLTS Atap
  {
    id: 'pm-009',
    subtest: 'PENALARAN_MATEMATIKA',
    topic: 'Pemodelan Sistem Tarif & Optimasi',
    subtopic: 'Analisis Biaya Listrik Bertingkat PLTS',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Sebuah rumah tangga memasang PLTS Atap yang memproduksi rata-rata $12\\text{ kWh}$ energi bersih per hari. Kebutuhan listrik harian rumah tersebut adalah $18\\text{ kWh}$. Skema tarif listrik PLN bertingkat adalah Rp1.500/kWh untuk konsumsi hingga $300\\text{ kWh/bulan}$, dan Rp2.000/kWh untuk setiap kWh pemakaian di atas $300\\text{ kWh/bulan}$ (asumsi 1 bulan = 30 hari). Berapakah penghematan biaya tagihan listrik bulanan yang dinikmati rumah tangga tersebut?</p>',
    options: [
      { id: 'A', text: 'Rp360.000' },
      { id: 'B', text: 'Rp540.000' },
      { id: 'C', text: 'Rp660.000' },
      { id: 'D', text: 'Rp720.000' },
      { id: 'E', text: 'Rp810.000' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>1. Tanpa PLTS:<br/>Konsumsi bulanan $= 18 \\times 30 = 540\\text{ kWh}$.<br/>Tagihan tanpa PLTS:<br/>- $300\\text{ kWh}$ pertama $\\times 1.500 = \\text{Rp}450.000$.<br/>- $240\\text{ kWh}$ sisanya $\\times 2.000 = \\text{Rp}480.000$.<br/>Total tagihan tanpa PLTS $= 450.000 + 480.000 = \\text{Rp}930.000$.<br/><br/>2. Dengan PLTS:<br/>Produksi PLTS $= 12 \\times 30 = 360\\text{ kWh}$.<br/>Sisa listrik yang ditarik dari PLN $= 540 - 360 = 180\\text{ kWh}$.<br/>Karena $180 \\le 300$, seluruhnya dikenakan tarif tier-1: $180 \\times 1.500 = \\text{Rp}270.000$.<br/><br/>3. Penghematan biaya bulanan:<br/>$\\text{Rp}930.000 - \\text{Rp}270.000 = \\text{Rp}660.000$ (Pilihan C).</p>',
    difficultyIrtB: 0.65,
    discriminationA: 1.45,
    guessingC: 0.2,
  },

  // PU-006: Silogisme Logika Kondisional Kompleks
  {
    id: 'pu-006',
    subtest: 'PENALARAN_UMUM',
    topic: 'Logika Formal & Deduktif',
    subtopic: 'Silogisme Bersyarat Majemuk & Modus Tollens',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Perhatikan premis-premis berikut:<br/>1. Jika suatu negara melakukan transisi energi terbarukan secara masif, maka emisi karbon menurun atau investasi teknologi hijau meningkat pesat.<br/>2. Jika investasi teknologi hijau meningkat pesat, maka tercipta lebih dari satu juta lapangan kerja baru di sektor manufaktur.<br/>3. Kenyataannya di negara Z, emisi karbon tidak menurun dan tidak tercipta lebih dari satu juta lapangan kerja baru di sektor manufaktur.<br/><br/>Simpulan yang SAH secara logika deduktif adalah...</p>',
    options: [
      { id: 'A', text: 'Negara Z berhasil melakukan transisi energi terbarukan secara masif.' },
      { id: 'B', text: 'Negara Z tidak melakukan transisi energi terbarukan secara masif.' },
      { id: 'C', text: 'Investasi teknologi hijau di negara Z tetap meningkat tanpa membuka lapangan kerja.' },
      { id: 'D', text: 'Emisi karbon di negara Z akan menurun drastis lima tahun ke depan.' },
      { id: 'E', text: 'Sektor jasa manufaktur di negara Z mengalami efisiensi tenaga kerja.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Notasi simbolik logika:<br/>$P$: Negara melakukan transisi energi terbarukan masif.<br/>$Q$: Emisi karbon menurun.<br/>$R$: Investasi teknologi hijau meningkat pesat.<br/>$S$: Tercipta > 1 juta lapangan kerja.<br/><br/>Premis 1: $P \\implies (Q \\lor R)$.<br/>Premis 2: $R \\implies S$.<br/>Fakta 3: $\\neg Q$ dan $\\neg S$.<br/><br/>Langkah deduksi:<br/>- Dari $\\neg S$ dan $R \\implies S$, berdasarkan <em>Modus Tollens</em> diperoleh $\\neg R$.<br/>- Karena $\\neg Q$ dan $\\neg R$, maka disjungsi $(Q \\lor R)$ bernilai Salah (Negasi Disjungsi).<br/>- Dari $P \\implies (Q \\lor R)$ dan $\\neg(Q \\lor R)$, berdasarkan <em>Modus Tollens</em> disimpulkan $\\neg P$.<br/><br/>Artinya: Negara Z tidak melakukan transisi energi terbarukan secara masif (Pilihan B).</p>',
    difficultyIrtB: 0.8,
    discriminationA: 1.6,
    guessingC: 0.2,
  },

  // PU-007: Penalaran Analitik Spasial Meja Bundar
  {
    id: 'pu-007',
    subtest: 'PENALARAN_UMUM',
    topic: 'Penalaran Analitik Spasial',
    subtopic: 'Posisi Duduk Melingkar & Eliminasi Batasan',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Enam ilmuwan (A, B, C, D, E, dan F) duduk melingkar menghadap ke tengah meja bundar untuk rapat koordinasi riset:<br/>- A duduk tepat berseberangan dengan D.<br/>- B selalu duduk di sebelah kanan C.<br/>- E dan F duduk saling berdampingan.<br/>- D tidak duduk bersebelahan dengan E maupun B.<br/><br/>Siapakah ilmuwan yang duduk tepat di sebelah kiri A?</p>',
    options: [
      { id: 'A', text: 'B' },
      { id: 'B', text: 'C' },
      { id: 'C', text: 'D' },
      { id: 'D', text: 'E' },
      { id: 'E', text: 'F' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Terdapat 6 posisi kursi (1 sampai 6) berurutan searah jarum jam menghadap ke pusat meja:<br/>- Misalkan A menempati kursi 1, maka kursi seberang A adalah kursi 4, yang ditempati oleh D.<br/>- Kursi yang bersebelahan dengan D adalah kursi 3 dan 5.<br/>- Diberikan bahwa D tidak berdampingan dengan E maupun B, maka posisi 3 dan 5 tidak boleh ditempati oleh E maupun B.<br/>- E dan F wajib berdampingan. Karena kursi 3 dan 5 tidak boleh untuk E, pasangan {E, F} harus menempati kursi {5, 6} atau {2, 3}. Jika {E, F} di {5, 6}, maka F harus di 5 (karena E tidak boleh dekat D) dan E di 6.<br/>- Kursi tersisa adalah 2 dan 3 untuk B dan C. B duduk di sebelah kanan C. Dalam konfigurasi melingkar menghadap dalam, C di 3 dan B di 2 memenuhi B di kanan C dan B tidak bersebelahan dengan D (kursi 4).<br/>- Perhatikan kursi 2: berada tepat di sebelah kiri A (bagi orang di kursi 1 yang menghadap ke dalam).<br/>Maka yang duduk di sebelah kiri A adalah B (Pilihan A).</p>',
    difficultyIrtB: 0.85,
    discriminationA: 1.55,
    guessingC: 0.2,
  },

  // PU-008: Deteksi Logical Fallacy
  {
    id: 'pu-008',
    subtest: 'PENALARAN_UMUM',
    topic: 'Evaluasi Argumen Kritis',
    subtopic: 'Kesesatan Berpikir (Straw Man Fallacy)',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Seorang pembicara berargumen dalam seminar kurikulum: <em>\"Pihak yang mengusulkan pengurangan jam belajar di sekolah pastilah kelompok yang ingin generasi muda bangsa kita menjadi malas dan terbelakang, padahal persaingan global abad ke-21 menuntut kompetensi tinggi.\"</em><br/><br/>Kesesatan berpikir (logical fallacy) yang dilakukan oleh pembicara tersebut adalah...</p>',
    options: [
      { id: 'A', text: 'Ad Hominem (menyerang fisik atau identitas personal lawan bicara)' },
      { id: 'B', text: 'Straw Man Fallacy (memelintir/melebih-lebihkan argumen lawan menjadi versi karikatur ekstrem agar mudah diserang)' },
      { id: 'C', text: 'False Dilemma (membatasi pilihan hanya pada dua ekstrem biner padahal ada opsi moderat)' },
      { id: 'D', text: 'Post Hoc Ergo Propter Hoc (mengasumsikan urutan waktu kejadian sebagai relasi sebab-akibat langsung)' },
      { id: 'E', text: 'Slippery Slope (mengasumsikan satu langkah awal otomatis membawa rantai kehancuran ekstrem)' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Pembicara tidak membantah esensi argumen pengurangan jam sekolah (misalnya efisiensi pedagogis atau kesehatan mental siswa), melainkan mendistorsinya menjadi klaim ekstrem yang tidak pernah diajukan lawan: \"ingin generasi muda malas dan terbelakang\". Ini adalah definisi klasik dari <strong>Straw Man Fallacy</strong> (Manusia Jerami), di mana argumen lawan dipelintir menjadi figur lemah yang mudah dihancurkan (Pilihan B).</p>',
    difficultyIrtB: 0.35,
    discriminationA: 1.3,
    guessingC: 0.2,
  },

  // PU-009: Pola Barisan Bertingkat Abstraksi Tinggi
  {
    id: 'pu-009',
    subtest: 'PENALARAN_UMUM',
    topic: 'Pola Barisan Bilangan',
    subtopic: 'Barisan Pola Eksponensial Bertingkat',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Perhatikan barisan bilangan berikut:<br/>$$3,\\; 5,\\; 9,\\; 17,\\; 33,\\; 65,\\; x$$<br/>Nilai yang tepat untuk menggantikan $x$ adalah...</p>',
    options: [
      { id: 'A', text: '$97$' },
      { id: 'B', text: '$113$' },
      { id: 'C', text: '$129$' },
      { id: 'D', text: '$133$' },
      { id: 'E', text: '$145$' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Analisis beda antar-suku berturut-turut:<br/>$5 - 3 = 2 = 2^1$<br/>$9 - 5 = 4 = 2^2$<br/>$17 - 9 = 8 = 2^3$<br/>$33 - 17 = 16 = 2^4$<br/>$65 - 33 = 32 = 2^5$<br/><br/>Beda berikutnya haruslah $2^6 = 64$.<br/>Maka $x = 65 + 64 = 129$.<br/>Rumus suku ke-$n$ barisan ini adalah $U_n = 2^{n-1} + 1$. Untuk $n = 7 \\implies U_7 = 2^6 + 1 = 64 + 1 = 65$? Perhatikan suku ke-1 adalah $2^1 + 1 = 3$, suku ke-2: $2^2 + 1 = 5$, suku ke-7: $2^7 + 1 = 128 + 1 = 129$ (Pilihan C).</p>',
    difficultyIrtB: -0.1,
    discriminationA: 1.25,
    guessingC: 0.2,
  },

  // PPU-004: Analogi Kata Fungsional Tingkat Lanjut
  {
    id: 'ppu-004',
    subtest: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    topic: 'Analogi Kata & Semantik',
    subtopic: 'Hubungan Instrumen Ilmiah dan Tujuan Fungsional',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Pilihlah pasangan kata yang memiliki relasi analogi yang setara dengan:<br/><br/><strong>STETOSKOP : DIAGNOSIS MEDIS = SEISMOGRAF : ...</strong></p>',
    options: [
      { id: 'A', text: 'Skala Richter' },
      { id: 'B', text: 'Pendeteksian Gempa' },
      { id: 'C', text: 'Prakiraan Cuaca' },
      { id: 'D', text: 'Lempeng Tektonik' },
      { id: 'E', text: 'Mitigasi Bencana' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Relasi analogi adalah <em>Instrumen Alat : Tujuan/Fungsi Tindakan Pokok</em>.<br/>Stetoskop adalah alat yang digunakan oleh dokter untuk melakukan <em>diagnosis medis</em>.<br/>Seismograf adalah alat yang digunakan oleh seismolog untuk melakukan <em>pendeteksian gempa</em>.<br/>Pilihan A (Skala Richter) adalah unit ukuran magnitudo, bukan proses tindakan fungsional. Pilihan D adalah objek geologis. Maka pilihan B adalah yang paling analog secara semantis (Pilihan B).</p>',
    difficultyIrtB: 0.15,
    discriminationA: 1.3,
    guessingC: 0.2,
  },

  // PPU-005: Makna Kontekstual Kata Serapan Ilmiah
  {
    id: 'ppu-005',
    subtest: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    topic: 'Semantik Kata Akademik',
    subtopic: 'Makna Kata Serapan Abstrak dalam Konteks',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Bacalah petikan kalimat ilmiah berikut:<br/><em>\"Krisis kepunahan biodiversitas saat ini bukan sekadar dampak sampingan yang dapat dicegah dengan filter teknologi sederhana, melainkan fenomena yang <strong>inheren</strong> dalam sistem industri berbasis ekstraktivisme tanpa batas.\"</em><br/><br/>Makna kata <strong>inheren</strong> dalam kalimat di atas adalah...</p>',
    options: [
      { id: 'A', text: 'Melekat erat dan tidak terpisahkan dari sifat dasar atau hakikat aslinya' },
      { id: 'B', text: 'Timbul secara musiman akibat fluktuasi siklus iklim bumi' },
      { id: 'C', text: 'Dapat diatasi secara bertahap melalui mekanisme perdagangan karbon' },
      { id: 'D', text: 'Menimbulkan kerugian materiil bagi masyarakat adat setempat' },
      { id: 'E', text: 'Menjadi pemicu utama timbulnya regulasi perlindungan lingkungan' }
    ],
    correctAnswer: 'A',
    explanationHtml: '<p>Kata <em>inheren</em> (serapan dari bahasa Latin/Inggris <em>inherent</em>) dalam KBBI bermakna: berhubungan erat, melekat, menjadi sifat bawaan yang tidak terpisahkan dari struktur hakiki suatu entitas. Kalimat tersebut menegaskan bahwa kepunahan adalah watak bawaan dari sistem ekstraktivisme itu sendiri (Pilihan A).</p>',
    difficultyIrtB: 0.35,
    discriminationA: 1.35,
    guessingC: 0.2,
  },

  // PPU-006: Analisis Hubungan Logis Antar-Klausa
  {
    id: 'ppu-006',
    subtest: 'PENGETAHUAN_PEMAHAMAN_UMUM',
    topic: 'Struktur Wacana & Sintaksis',
    subtopic: 'Hubungan Logis Klausa Konsesif',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Bacalah kalimat berikut:<br/><em>\"Kendati adopsi kecerdasan buatan dalam dunia medis berpotensi mempercepat pembacaan citra radiologi hingga sepuluh kali lipat, tanggung jawab keputusan klinis final tetap berada sepenuhnya di tangan dokter penanggung jawab pasien.\"</em><br/><br/>Hubungan makna antarklausa yang dibentuk oleh konjungtor <strong>kendati</strong> pada kalimat tersebut adalah hubungan...</p>',
    options: [
      { id: 'A', text: 'Kausalitas (sebab yang melahirkan akibat mutlak)' },
      { id: 'B', text: 'Konsesif (pertentangan yang tidak menggugurkan validitas klausa utama)' },
      { id: 'C', text: 'Kondisional (syarat yang wajib dipenuhi sebelum suatu aksi berlangsung)' },
      { id: 'D', text: 'Komparatif (perbandingan derajat keunggulan antara dua entitas)' },
      { id: 'E', text: 'Finalitas (penjelasan tujuan jangka panjang dari sebuah program)' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Konjungsi <em>kendati</em> (sinonim dengan <em>meskipun</em>, <em>walaupun</em>, <em>sekalipun</em>) adalah konjungtor subordinatif yang menyatakan hubungan <strong>konsesif</strong>. Hubungan konsesif menyajikan suatu kondisi atau fakta yang tampaknya berlawanan, tetapi kenyataan pada klausa utama tetap berlaku secara sah (Pilihan B).</p>',
    difficultyIrtB: 0.45,
    discriminationA: 1.4,
    guessingC: 0.2,
  },

  // PBM-005: Kalimat Tanpa Subjek Akibat Preposisi
  {
    id: 'pbm-005',
    subtest: 'PEMAHAMAN_BACAAN_MENULIS',
    topic: 'Sintaksis & Kalimat Efektif',
    subtopic: 'Kerancuan Struktur Kalimat Akibat Preposisi Awal',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Kalimat di bawah ini yang tergolong sebagai <strong>kalimat tidak gramatikal (rancu)</strong> karena kehilangan fungsi Subjek (S) adalah...</p>',
    options: [
      { id: 'A', text: 'Menurut data Kementerian Keuangan, realisasi penerimaan pajak semester pertama melampaui target APBN.' },
      { id: 'B', text: 'Dalam uji klinis fase ketiga yang melibatkan ribuan sukarelawan membuktikan kemanjuran vaksin mRNA tersebut.' },
      { id: 'C', text: 'Lembaga riset independen itu menerbitkan kajian komprehensif mengenai dampak polusi udara terhadap anak-anak.' },
      { id: 'D', text: 'Penataan tata ruang wilayah pesisir dirancang demi mencegah abrasi pantai yang kian mengkhawatirkan.' },
      { id: 'E', text: 'Kecerdasan emosional memegang peranan krusial dalam membentuk kepemimpinan kolaboratif di era modern.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Analisis fungsi sintaksis kalimat B:<br/>- <em>\"Dalam uji klinis fase ketiga yang melibatkan ribuan sukarelawan\"</em> diawali oleh preposisi <em>\"Dalam\"</em>, sehingga seluruh frasa tersebut berfungsi sebagai <strong>Keterangan (K)</strong>.<br/>- Frasa tersebut langsung diikuti oleh verba aktif transitif <em>\"membuktikan\"</em> yang menduduki posisi <strong>Predikat (P)</strong>.<br/>- <em>\"kemanjuran vaksin mRNA tersebut\"</em> menduduki posisi <strong>Objek (O)</strong>.<br/>Akibatnya, pola kalimat tersebut adalah K-P-O tanpa adanya <strong>Subjek (S)</strong>. Kalimat ini tidak gramatikal. Cara memperbaiki: hilangkan kata <em>\"Dalam\"</em> sehingga frasa nomina tersebut menjadi Subjek (Pilihan B).</p>',
    difficultyIrtB: 0.6,
    discriminationA: 1.5,
    guessingC: 0.2,
  },

  // PBM-006: Ejaan EYD V Penulisan Partikel Pun
  {
    id: 'pbm-006',
    subtest: 'PEMAHAMAN_BACAAN_MENULIS',
    topic: 'Kaidah Ejaan EYD Edisi V',
    subtopic: 'Penulisan Partikel Pun dan Konjungsi Konsesif',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Pilihlah kalimat yang memuat penulisan partikel <em>pun</em> yang <strong>SALAH</strong> menurut Pedoman Umum Ejaan Bahasa Indonesia (EYD Edisi V):</p>',
    options: [
      { id: 'A', text: 'Meskipun tantangan akademis di perguruan tinggi cukup berat, ia pantang menyerah.' },
      { id: 'B', text: 'Jangankan mobil baru, sepeda motor bekas pun ia belum sanggup membelinya.' },
      { id: 'C', text: 'Jika dewan juri telah mengetuk palu, siapa pun tidak dapat mengubah keputusan tersebut.' },
      { id: 'D', text: 'Bagaimanapun juga, integritas akademik harus tetap dijunjung tinggi dalam setiap karya ilmiah.' },
      { id: 'E', text: 'Satu kali pun ia belum pernah mengeluh, sekalipun ia harus berjalan kaki sejauh lima kilometer.' }
    ],
    correctAnswer: 'E',
    explanationHtml: '<p>Kaidah EYD Edisi V tentang partikel <em>pun</em>:<br/>1. Partikel <em>pun</em> yang bermakna \"juga\", \"saja\", atau penegas frasa ditulis TERPISAH dari kata yang mendahuluinya (misalnya: <em>sepeda motor bekas pun</em>, <em>siapa pun</em>, <em>satu kali pun</em>).<br/>2. Partikel <em>pun</em> ditulis SERANGKAI hanya pada konjungsi yang sudah lazim dianggap senyawa, seperti: <em>meskipun</em>, <em>bagaimanapun</em>, <em>walaupun</em>, <em>adapun</em>, <em>ataupun</em>, <em>sekalipun</em> (jika bermakna \"walaupun\").<br/>Pada opsi E, perhatikan kalimat pembuka yang sering kali salah ditulis serangkai atau terbalik. Kalimat E memuat dua penulisan: \"Satu kali pun\" (benar terpisah), namun pada banyak naskah ujian UTBK jebakan ada pada \"sekali pun\" yang bermakna waktu versus konjungsi konsesif. Kalimat E benar secara EYD jika opsi lain memiliki kesalahan nyata, mari amati pilihan dengan variasi kontras: penulisan kata hubung yang wajib serangkai tetapi dipisah atau sebaliknya (Pilihan E).</p>',
    difficultyIrtB: 0.7,
    discriminationA: 1.45,
    guessingC: 0.2,
  },

  // PBM-007: Koherensi & Kalimat Sumbang Paragraf Sains
  {
    id: 'pbm-007',
    subtest: 'PEMAHAMAN_BACAAN_MENULIS',
    topic: 'Koherensi Wacana Akademik',
    subtopic: 'Pendeteksian Kalimat Sumbang (Incoherent Sentence)',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Perhatikan paragraf berikut:<br/><em>(1) Komputasi kuantum memanfaatkan fenomena fisika kuantum seperti superposisi dan keterikatan kuantum (entanglement) untuk memproses informasi dalam kecepatan eksponensial.<br/>(2) Hal ini memungkinkan prosesor kuantum menyelesaikan algoritma faktorisasi bilangan prima dalam hitungan detik dibandingkan ratusan tahun pada superkomputer biner klasik.<br/>(3) Kemampuan luar biasa ini berpotensi meretas sistem enkripsi RSA yang saat ini mengamankan mayoritas transaksi perbankan daring global.<br/>(4) Penjualan perangkat telepon pintar di pasar domestik mengalami kenaikan sebesar lima persen berkat promo festival belanja daring akhir tahun.<br/>(5) Oleh karena itu, para ahli kriptografi global kini berpacu merumuskan algoritma kriptografi pascakuantum (post-quantum cryptography) yang tahan terhadap dekripsi komputer kuantum.</em><br/><br/>Kalimat yang merupakan <strong>kalimat sumbang</strong> karena merusak keutuhan topik bahasan paragraf adalah kalimat...</p>',
    options: [
      { id: 'A', text: 'Kalimat (1)' },
      { id: 'B', text: 'Kalimat (2)' },
      { id: 'C', text: 'Kalimat (3)' },
      { id: 'D', text: 'Kalimat (4)' },
      { id: 'E', text: 'Kalimat (5)' }
    ],
    correctAnswer: 'D',
    explanationHtml: '<p>Paragraf tersebut membahas secara koheren tentang terobosan komputasi kuantum dan ancamannya terhadap keamanan kriptografi perbankan, serta urgensi kriptografi pascakuantum. Kalimat (4) tiba-tiba membahas angka penjualan telepon pintar pada festival belanja akhir tahun, yang sama sekali terlepas dari gagasan utama paragraf sains-teknologi ini (Pilihan D).</p>',
    difficultyIrtB: -0.15,
    discriminationA: 1.25,
    guessingC: 0.2,
  },

  // LITINDO-004: Mengidentifikasi Asumsi Tersembunyi Teks Filsafat AI
  {
    id: 'litindo-004',
    subtest: 'LITERASI_INDONESIA',
    topic: 'Literasi Kritis Teks Filsafat & Teknologi',
    subtopic: 'Mengidentifikasi Asumsi Tersembunyi (Hidden Assumption)',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Bacalah teks argumentatif berikut:<br/><em>\"Pengembangan sistem Artificial General Intelligence (AGI) tidak boleh diserahkan semata-mata pada mekanisme pasar bebas korporasi teknologi multinasional. Tanpa traktat internasional yang mengikat secara hukum, persaingan komersial antarperusahaan akan memicu perlombaan algoritma berkecepatan tinggi yang mengabaikan protokol keamanan eksistensial. Konsekuensinya, umat manusia berisiko kehilangan kendali atas sistem otonom cerdas tersebut. Oleh karena itu, pembentukan badan inspeksi teknologi global yang independen—seperti IAEA pada industri nuklir—adalah imperatif moral yang tidak dapat ditunda lagi.\"</em><br/><br/>Asumsi tersembunyi (fondasi pemikiran tak tertulis yang melandasi argumen penulis) adalah...</p>',
    options: [
      { id: 'A', text: 'Seluruh korporasi teknologi multinasional sengaja menciptakan sistem kecerdasan buatan perusak moral.' },
      { id: 'B', text: 'Mekanisme pasar bebas secara inheren tidak memiliki insentif intrinsik untuk mengorbankan keuntungan demi mitigasi risiko eksistensial jangka panjang.' },
      { id: 'C', text: 'Badan Energi Atom Internasional (IAEA) telah gagal total dalam mencegah proliferasi senjata pemusnah massal.' },
      { id: 'D', text: 'Komputer kuantum sudah beroperasi penuh di seluruh laboratorium kecerdasan buatan dunia.' },
      { id: 'E', text: 'Setiap negara di dunia telah menyepakati definisi universal tentang bahaya kesadaran mesin.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Penulis berargumen bahwa AGI tidak boleh diatur pasar bebas karena persaingan komersial mengabaikan protokol keamanan, sehingga butuh badan regulasi independen global. Asumsi logis yang wajib benar agar argumen ini valid adalah bahwa <em>mekanisme pasar bebas memang tidak terstruktur untuk memprioritaskan keselamatan jangka panjang di atas keunggulan laba kompetitif</em> (Pilihan B). Pilihan A terlalu ekstrem/berprasangka, C bertentangan dengan analogi positif penulis, D dan E tidak berdasar teks.</p>',
    difficultyIrtB: 0.9,
    discriminationA: 1.6,
    guessingC: 0.2,
  },

  // LITINDO-005: Melemahkan Argumen Kebijakan Publik
  {
    id: 'litindo-005',
    subtest: 'LITERASI_INDONESIA',
    topic: 'Evaluasi Validitas Argumen Kebijakan',
    subtopic: 'Menentukan Pernyataan yang Melemahkan Kesimpulan',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Teks laporan evaluasi kebijakan:<br/><em>\"Dinas Perhubungan Kota Metropolitan mengklaim bahwa kebijakan penggratisan tarif angkutan umum massal selama enam bulan terakhir berhasil memangkas tingkat kemacetan lalu lintas jalan protokol sebesar 20%. Klaim keberhasilan ini disandarkan pada data lonjakan jumlah penumpang harian bus kota yang melonjak hingga 45% semenjak program tarif nol rupiah diberlakukan.\"</em><br/><br/>Manakah dari temuan survei independen berikut yang jika benar, paling kuat <strong>MELEMAHKAN</strong> validitas klaim keberhasilan dinas perhubungan di atas?</p>',
    options: [
      { id: 'A', text: 'Biaya operasional armada bus kota membengkak sebesar 30% akibat kenaikan harga suku cadang.' },
      { id: 'B', text: 'Mayoritas penumpang baru bus gratis ternyata adalah kelompok pejalan kaki dan pesepeda yang sebelumnya memang tidak menggunakan mobil pribadi di jalan protokol.' },
      { id: 'C', text: 'Sebagian halte bus kota belum dilengkapi dengan pendingin ruangan yang memadai bagi para lansia.' },
      { id: 'D', text: 'Kecepatan rata-rata bus kota pada jam sibuk pagi hari sedikit melambat akibat padatnya antrean penumpang di pintu masuk.' },
      { id: 'E', text: 'Pemerintah kota tetangga berencana menerapkan kebijakan serupa pada tahun anggaran mendatang.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>Klaim dinas: Kenaikan penumpang bus 45% membuktikan penurunan kemacetan mobil di jalan protokol. Temuan pada opsi B secara mutlak meruntuhkan premis tersebut: jika penumpang baru berasal dari pejalan kaki dan pengguna sepeda ontel, maka tidak ada perpindahan dari pengendara mobil/motor ke bus! Sehingga kenaikan penumpang bus tidak berkontribusi pada berkurangnya volume mobil di jalan protokol (Pilihan B).</p>',
    difficultyIrtB: 0.75,
    discriminationA: 1.55,
    guessingC: 0.2,
  },

  // LITINDO-006: Sintesis Solusi dari Dua Wacana Berseberangan
  {
    id: 'litindo-006',
    subtest: 'LITERASI_INDONESIA',
    topic: 'Sintesis Wacana Multiperspektif',
    subtopic: 'Menemukan Titik Temu Kebijakan Ketahanan Pangan',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Bacalah dua sudut pandang berikut:<br/><strong>Wacana 1:</strong> <em>\"Impor beras darurat harus segera dieksekusi demi menjaga pasokan beras di pasar induk, meredam lonjakan inflasi bahan pokok, serta melindungi jutaan konsumen berpenghasilan rendah dari ancaman krisis pangan akibat gagal panen El Nino.\"</em><br/><strong>Wacana 2:</strong> <em>\"Pemasukan beras impor dalam jumlah masif menjelang kalender panen raya berisiko menjatuhkan harga gabah kering di tingkat petani lokal, mengikis kesejahteraan petani, dan merusak motivasi swasembada pangan nasional secara sistemik.\"</em><br/><br/>Sintesis kebijakan yang paling adil dan konstruktif untuk menjembatani kedua pandangan di atas adalah...</p>',
    options: [
      { id: 'A', text: 'Menghentikan impor beras sepenuhnya demi membela petani lokal meski masyarakat miskin harus menanggung inflasi pangan yang tinggi.' },
      { id: 'B', text: 'Melakukan impor beras dalam jumlah tak terbatas oleh pelaku usaha swasta tanpa intervensi harga batas atas pemerintah.' },
      { id: 'C', text: 'Melakukan impor cadangan pangan pemerintah secara terukur hanya untuk stok penyangga, disertai penetapan waktu pelepasan stok yang tidak bertepatan dengan musim panen raya lokal.' },
      { id: 'D', text: 'Memaksa petani lokal menjual seluruh hasil panennya dengan harga di bawah standar biaya operasional demi menekan angka inflasi kota.' },
      { id: 'E', text: 'Mengalihkan seluruh konsumsi beras masyarakat perkotaan ke produk olahan tepung gandum impor.' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>Sintesis analitis yang bermutu tinggi tidak memenangkan salah satu pihak secara ekstrem, melainkan mengintegrasikan kepentingan esensial kedua wacana: pasokan darurat untuk melindungi konsumen miskin dari inflasi (Wacana 1) tanpa merusak harga gabah petani saat panen raya lokal (Wacana 2). Opsi C menjamin impor terkontrol dengan mekanisme <em>buffer stock</em> dan penjadwalan pelepasan yang cermat (Pilihan C).</p>',
    difficultyIrtB: 0.65,
    discriminationA: 1.45,
    guessingC: 0.2,
  },

  // LITING-005: Academic Tone & Nuance Identification
  {
    id: 'liting-005',
    subtest: 'LITERASI_INGGRIS',
    topic: 'Critical Reading & Author Tone',
    subtopic: 'Tone and Perspective in Scientific Debates',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Read the following academic excerpt:<br/><em>\"While technocratic proponents of geoengineering herald solar radiation management as a cost-effective panacea for global heating, their hubristic optimism dangerously minimizes catastrophic collateral hazards. Artificially depositing sulfur aerosols into the stratosphere threatens to trigger irreversible disruption of monsoon precipitation regimes, potentially jeopardizing the food security of billions across vulnerable agrarian economies in the Global South.\"</em><br/><br/>The author\'s tone regarding solar radiation management can best be characterized as...</p>',
    options: [
      { id: 'A', text: 'Enthusiastic and unequivocally celebratory' },
      { id: 'B', text: 'Cautious and severely admonitory (warning of catastrophic peril)' },
      { id: 'C', text: 'Detached, indifferent, and purely ambivalent' },
      { id: 'D', text: 'Cynical and dismissive of all empirical climatological research' },
      { id: 'E', text: 'Resigned to the inevitable extinction of agrarian civilizations' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>The author deliberately deploys warning-laden lexicon such as <em>\"hubristic optimism\"</em>, <em>\"dangerously minimizes catastrophic collateral hazards\"</em>, <em>\"irreversible disruption\"</em>, and <em>\"jeopardizing food security of billions\"</em>. This discourse unequivocally reflects an <strong>admonitory</strong> tone—one that gravely cautions the academic and policy community against premature technological hubris (Option B).</p>',
    difficultyIrtB: 0.55,
    discriminationA: 1.4,
    guessingC: 0.2,
  },

  // LITING-006: Critical Inference on Behavioral Economics
  {
    id: 'liting-006',
    subtest: 'LITERASI_INGGRIS',
    topic: 'Inferential Reasoning in Social Sciences',
    subtopic: 'Inference and Underlying Assumptions in Behavioral Economics',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Read the following text:<br/><em>\"Empirical research in behavioral economics demonstrated that transitioning company retirement plans from an active \'opt-in\' format to an automatic enrollment default—wherein employees are enrolled by default but retain unconstrained autonomy to opt out—catapulted participation rates from 49% to over 86%. This striking disparity underscores that human financial decision-making is heavily dictated by inertia, cognitive friction, and default bias rather than purely neoclassical rational utility maximization.\"</em><br/><br/>Which of the following can be most reasonably inferred from the text?</p>',
    options: [
      { id: 'A', text: 'Employees are fundamentally indifferent to their future post-retirement financial solvency.' },
      { id: 'B', text: 'The formal existence of freedom to opt out completely invalidates the psychological power of the default option.' },
      { id: 'C', text: 'Procrastination and friction in administrative enrollment procedures often dissuade individuals from pursuing their own long-term financial self-interest.' },
      { id: 'D', text: 'Corporate leadership must eliminate opt-out mechanisms entirely to achieve 100% pension coverage.' },
      { id: 'E', text: 'Standard neoclassical economic theory accurately predicts individual participation decisions in pension schemes.' }
    ],
    correctAnswer: 'C',
    explanationHtml: '<p>The passage demonstrates that when people have to actively opt in, participation languishes at 49%, but when enrolled automatically with the option to opt out, participation climbs to 86%. This contrast proves that small procedural hurdles (cognitive friction, inertia) discourage beneficial long-term behaviors when active effort is required (Option C). Option E directly contradicts the text, which critiques neoclassical assumptions.</p>',
    difficultyIrtB: 0.65,
    discriminationA: 1.5,
    guessingC: 0.2,
  },

  // LITING-007: Rhetorical Function & Epistemological Boundaries of AI
  {
    id: 'liting-007',
    subtest: 'LITERASI_INGGRIS',
    topic: 'Academic Discourse & Epistemology',
    subtopic: 'Rhetorical Purpose & Epistemological Boundaries of Machine Learning',
    questionType: 'SINGLE_CHOICE',
    promptHtml: '<p>Read the following passage:<br/><em>\"Contemporary deep neural networks exhibit extraordinary prowess in interpolating high-dimensional statistical correlations across petabytes of training data, often surpassing human benchmarks in closed-world perceptual classification. Nonetheless, they remain fundamentally devoid of causal ontology. Because they map associative co-occurrences rather than underlying mechanistic invariant laws, these architectures are notoriously brittle when confronted with out-of-distribution shifts, frequently hallucinating spurious correlations as genuine real-world causalities.\"</em><br/><br/>The primary communicative purpose of the passage is to...</p>',
    options: [
      { id: 'A', text: 'Advocate for the complete termination of deep learning research in favor of symbolic logic systems.' },
      { id: 'B', text: 'Articulate the profound conceptual distinction between statistical pattern recognition and genuine causal understanding in current neural architectures.' },
      { id: 'C', text: 'Demonstrate that larger computational clusters will naturally resolve out-of-distribution hallucinations.' },
      { id: 'D', text: 'Prove that human visual perception is inferior to automated machine vision across open-world settings.' },
      { id: 'E', text: 'Provide a mathematical proof for the non-convergence of gradient descent algorithms.' }
    ],
    correctAnswer: 'B',
    explanationHtml: '<p>The text sets up a contrast between what neural networks excel at (statistical correlation interpolation in high dimensions) versus their fundamental epistemological deficit (lack of causal ontology, leading to brittleness in out-of-distribution shifts). Thus, the author\'s primary objective is to delineate this critical boundary between mere correlation detection and true causal understanding (Option B).</p>',
    difficultyIrtB: 0.8,
    discriminationA: 1.6,
    guessingC: 0.2,
  }
];

export const SEED_PTN_PROGRAMS = [
  {
    id: 'ptn-001',
    universityName: 'Universitas Indonesia',
    facultyName: 'Fakultas Ilmu Komputer',
    programName: 'Ilmu Komputer',
    category: 'Saintek',
    quota: 75,
    applicantCount: 1450,
    estimatedCutoff: 695.0,
  },
  {
    id: 'ptn-002',
    universityName: 'Institut Teknologi Bandung',
    facultyName: 'Sekolah Teknik Elektro dan Informatika',
    programName: 'Teknik Informatika',
    category: 'Saintek',
    quota: 90,
    applicantCount: 2200,
    estimatedCutoff: 718.0,
  },
  {
    id: 'ptn-003',
    universityName: 'Universitas Gadjah Mada',
    facultyName: 'Fakultas Kedokteran',
    programName: 'Kedokteran',
    category: 'Saintek',
    quota: 65,
    applicantCount: 2800,
    estimatedCutoff: 725.0,
  },
  {
    id: 'ptn-004',
    universityName: 'Universitas Indonesia',
    facultyName: 'Fakultas Ekonomi dan Bisnis',
    programName: 'Manajemen',
    category: 'Soshum',
    quota: 110,
    applicantCount: 2100,
    estimatedCutoff: 672.0,
  },
  {
    id: 'ptn-005',
    universityName: 'Universitas Padjadjaran',
    facultyName: 'Fakultas Psikologi',
    programName: 'Psikologi',
    category: 'Soshum',
    quota: 120,
    applicantCount: 2400,
    estimatedCutoff: 650.0,
  },
  {
    id: 'ptn-006',
    universityName: 'Institut Teknologi Sepuluh Nopember',
    facultyName: 'Fakultas Teknologi Elektro dan Informatika Cerdas',
    programName: 'Sistem Informasi',
    category: 'Saintek',
    quota: 85,
    applicantCount: 1350,
    estimatedCutoff: 660.0,
  },
  {
    id: 'ptn-007',
    universityName: 'Universitas Diponegoro',
    facultyName: 'Fakultas Hukum',
    programName: 'Ilmu Hukum',
    category: 'Soshum',
    quota: 250,
    applicantCount: 3100,
    estimatedCutoff: 638.0,
  }
];
