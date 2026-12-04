// cerita-pendek-animasi-20261204 — main.ts
//
// Program untuk lomba make.fun "Cerita Pendek Terbaik untuk Animasi AI"
// (u-coral-stork-91-cerita-pendek-terbaik-untuk-animasi-6ad78ce6).
//
// Program ini menyimpan 16 cerita pendek orisinal berbahasa Indonesia,
// menilai setiap cerita dengan rubrik juri (lima kriteria, bobot 5/4/3/2/1),
// mencetak tabel skor lengkap, lalu menulis HANYA cerita pemenang ke
// /output/entry.txt.
//
// Aturan penulisan yang dipakai (praktik profesional penulisan animasi):
// tampilkan, jangan ceritakan (show, don't tell); uji film bisu — cerita
// harus tetap bekerja dengan suara dimatikan; satu aksi fisik yang jelas
// per adegan; benda yang penting dan berpindah tangan, pecah, atau berubah;
// tanam-dan-tuai (plant-and-payoff): detail kecil di awal kembali di akhir;
// kait -> masalah -> akhir dengan kejutan kecil; sedikit tempat, dipakai
// berulang; datang terlambat, pergi lebih awal — tanpa kata terbuang.
//
// Cara menjalankan:
//   node --experimental-strip-types main.ts
//
// Deterministik: tanpa jaringan, tanpa acak, tanpa rahasia. Pemenang yang
// sama pada setiap run. Semua kandidat diperiksa gerbang (gate) 1-1000
// karakter dan bukan hanya spasi sebelum bisa menang.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUTPUT_PATH = "/output/entry.txt";

// ---------------------------------------------------------------------------
// Rubrik juri (sesuai urutan kepentingan yang dipublikasikan lomba)
// ---------------------------------------------------------------------------
// 1. Kelengkapan  (bobot 5): cerita pendek UTUH <= 1000 karakter — tokoh,
//    peristiwa, dan belokan/akhir yang mengena; bukan sinopsis atau fragmen.
// 2. Orisinalitas (bobot 4): premis, citra, atau belokan yang terasa baru.
// 3. Dampak emosi (bobot 3): emosi yang diperoleh dari kejadian dan yang
//    ditampilkan, bukan dari mengumumkan perasaan.
// 4. Adegan visual (bobot 2): tempat spesifik, benda terlihat, aksi fisik
//    yang bisa digambar shot demi shot.
// 5. Tokoh hidup  (bobot 1): tokoh yang berbeda, menginginkan sesuatu,
//    terungkap lewat apa yang ia lakukan.
// Skor tiap kriteria 0-10; total maksimum 150. Tie-break: teks lebih pendek
// dulu, lalu judul (alfabetis) agar hasil selalu deterministik.

type Scores = {
  completeness: number; // kelengkapan x5
  originality: number; // orisinalitas x4
  emotion: number; // dampak emosi x3
  visual: number; // adegan visual x2
  characters: number; // tokoh hidup x1
};

type Candidate = {
  title: string;
  premise: string; // satu baris: premis/angle cerita
  plant: string; // detail yang ditanam di awal
  payoff: string; // bagaimana detail itu kembali di akhir
  text: string;
  scores: Scores;
  why: string; // satu kalimat pembenaran skor
};

const WEIGHTS: Scores = {
  completeness: 5,
  originality: 4,
  emotion: 3,
  visual: 2,
  characters: 1,
};

function total(s: Scores): number {
  return (
    s.completeness * WEIGHTS.completeness +
    s.originality * WEIGHTS.originality +
    s.emotion * WEIGHTS.emotion +
    s.visual * WEIGHTS.visual +
    s.characters * WEIGHTS.characters
  );
}

// ---------------------------------------------------------------------------
// 16 kandidat — masing-masing premis BERBEDA. Semua cerita orisinal, ditulis
// untuk lomba ini. Dihindari: perahu kertas, penjual hujan, penjahit bayangan,
// penjaga kunang-kunang, payung merah kenangan, kaset hujan, ikan oranye,
// balon suara hilang, dan framing generik "yang terakhir di bumi".
// ---------------------------------------------------------------------------

const CANDIDATES: Candidate[] = [
  {
    title: "Kursi Nomor Tujuh",
    premise: "Penjaga bioskop tua menjaga satu kursi kosong untuk istrinya — sampai seorang gadis duduk di sana membawa karcis lama.",
    plant: "Karcis lusuh Ratna yang selalu diletakkan di kursi tujuh.",
    payoff: "Karcis itu akhirnya disobek, bukan disimpan — kursi terisi lagi.",
    text:
      "Setiap malam, Usman, 72 tahun, menyapu Bioskop Rex yang tinggal satu layar. Ia selalu mengelap kursi nomor tujuh dua kali, lalu meletakkan karcis lama di atasnya: karcis Ratna, istrinya, yang dulu duduk di situ setiap Jumat. Suatu malam hujan, seorang gadis kecil menyelinap masuk dan duduk di kursi tujuh. Usman mendekat, senter bergetar di tangannya. Gadis itu mengangkat dua karcis: satu baru, satu lusuh dari tiga puluh tahun lalu. \u201cIbu saya dulu duduk di kursi delapan, di samping Ratna,\u201d bisiknya. \u201cKatanya, kursi ini selalu menunggu orang yang pulang.\u201d Usman duduk di kursi enam. Layar menyala. Untuk pertama kalinya, kursi tujuh terisi lagi \u2014 dan karcis lama itu akhirnya disobek, bukan disimpan.",
    scores: { completeness: 10, originality: 9, emotion: 10, visual: 10, characters: 9 },
    why: "Cerita utuh dengan belokan ganda (gadis itu membawa karcis Ratna); emosi datang dari karcis yang disobek, bukan dari kata sedih.",
  },
  {
    title: "Buku yang Pulang",
    premise: "Perpustakaan keliling menerima kembali sebuah buku yang terlambat dua puluh tahun — dengan gambar di dalamnya.",
    plant: "Buku dongeng yang dicap tanggal kembali 2006 dan tak pernah kembali.",
    payoff: "Di dalam buku ada gambar Sari muda, digambar anak yang kini mengembalikannya sebagai ayah.",
    text:
      "Sari mendorong gerobak perpustakaan kelilingnya menyusuri gang-gang Yogyakarta setiap Selasa, lonceng sepedanya berdenting. Suatu sore, seorang pria berjas hujan berhenti di depannya dan menyerahkan buku dongeng bersampul hijau. \u201cTerlambat dua puluh tahun,\u201d katanya. Sari membuka cap tanggalnya: 2006. Di halaman terakhir, terselip gambar crayon seorang perempuan muda mendorong gerobak buku, dengan tulisan miring: untuk ibu peri buku. Pria itu tersenyum. \u201cSaya yang menggambar. Sekarang giliran anak saya yang meminjam.\u201d Di belakangnya, seorang bocah menunjuk buku yang sama.",
    scores: { completeness: 10, originality: 9, emotion: 9, visual: 9, characters: 9 },
    why: "Lingkaran dua puluh tahun yang tertutup rapi; gambar crayon adalah bukti visual, bukan penjelasan.",
  },
  {
    title: "Surat untuk Pak Pos",
    premise: "Tukang pos pensiun mengantar surat yang alamatnya rumahnya sendiri — ditulis oleh tangannya, tiga puluh tahun lalu.",
    plant: "Amplop kuning dengan tulisan tangan muda Darma dan prangko yang tak pernah dicap.",
    payoff: "Surat itu berisi janji yang ia tulis untuk istrinya — dan ia akhirnya menepatinya.",
    text:
      "Darma, tukang pos pensiun, menemukan amplop kuning di dasar tas kulitnya yang sudah digantung sepuluh tahun. Alamatnya: rumahnya sendiri. Pengirimnya: Darma, 1996. Di dalam, selembar kertas dengan tulisan tangannya yang masih muda: janji mengajak istrinya, Lastri, melihat laut sekali saja sebelum tua. Lastri sudah tiada lima tahun. Darma memakai seragam posnya yang longgar, menaiki sepeda tuanya, dan mengayuh ke pantai Parangtritis. Di sana ia membuka amplop itu ke arah ombak, lalu menancapkan sepeda di pasir dan duduk sampai matahari tenggelam.",
    scores: { completeness: 10, originality: 9, emotion: 9, visual: 9, characters: 8 },
    why: "Belokan surat-untuk-diri-sendiri yang segar; janji ditepati secara visual di pantai, tanpa pidato.",
  },
  {
    title: "Layang-layang Terakhir",
    premise: "Tukang becak menemukan layang-layang tersangkut di rodanya dan mengantarkannya ke pemiliknya di rumah sakit.",
    plant: "Layang-layang merah berbentuk elang dengan ekor sobek.",
    payoff: "Ekor sobek itu diperbaiki dengan kain sarung si tukang becak — layang-layang itu terbang dari jendela rumah sakit.",
    text:
      "Becak Slamet tersangkut sesuatu di tikungan Pasar Beringharjo: layang-layang merah berbentuk elang, ekornya sobek. Di badannya tertulis nama: Bimo, bangsal 4. Slamet mengayuh ke rumah sakit, layang-layang itu ia jepit di belakang becak seperti bendera. Bimo, delapan tahun, menatap dari jendela bangsal, selang infus di tangannya. \u201cItu punyaku!\u201d Slamet merobek sedikit kain sarungnya, mengikat ekor yang sobek, lalu melempar layang-layang itu ke udara. Angin mengambilnya. Dari jendela, Bimo tertawa dan melambaikan tangan yang bebas selang.",
    scores: { completeness: 9, originality: 8, emotion: 9, visual: 10, characters: 8 },
    why: "Satu aksi fisik yang mengalir — becak, layang-layang, jendela — dan tawa anak itu adalah akhir yang mengena.",
  },
  {
    title: "Orang-orangan",
    premise: "Petani mendandani orang-orangan sawah dengan baju almarhum anaknya; cucunya yang menambahkan pita merah.",
    plant: "Kemeja kotak-kotak biru milik almarhum anak petani, dipakai orang-orangan.",
    payoff: "Pita merah cucu diikatkan di lengan orang-orangan — sawah itu dijaga dua generasi.",
    text:
      "Di tengah sawah Klaten, Pak Wiryo mendirikan orang-orangan dari bambu dan memakaikannya kemeja kotak-kotak biru — kemeja anaknya yang meninggal sepuluh tahun lalu. Burung-burung tetap datang. Suatu pagi, cucunya, Nara, berlari ke sawah membawa pita merah dan mengikatnya di lengan orang-orangan itu. \u201cBiar gagak tahu, ini bukan orang sembarangan,\u201d katanya. Angin sore menggerakkan lengan bambu itu. Pita merah berkibar seperti lambaian. Pak Wiryo menaruh capingnya, duduk di pematang, dan untuk pertama kalinya memandang orang-orangan itu sambil tersenyum.",
    scores: { completeness: 9, originality: 9, emotion: 9, visual: 9, characters: 8 },
    why: "Pita merah mengubah benda mati menjadi lambaian; emosi muncul dari senyum di pematang, bukan dari duka yang diceritakan.",
  },
  {
    title: "Suara dari Kaleng",
    premise: "Pengeras suara masjid rusak; seorang bocah memperbaikinya dengan kaleng biskuit — dan azan sampai ke sawah.",
    plant: "Kaleng biskuit kosong yang selalu dibawa bocah itu ke mana-mana.",
    payoff: "Suara azan keluar dari kaleng itu — dan tangan muazin tua berhenti gemetar.",
    text:
      "Pengeras suara Masjid Al-Hikmah mati tiga hari sebelum Ramadan. Tukang servis meminta harga yang tak sanggup dibayar takmir. Bocah bernama Fajar, sebelas tahun, memanjat menara dengan kaleng biskuit kosong dan kabel bekas radio ayahnya. Ia menyambung, mengikat, lalu mengetuk mikrofon dua kali. Saat azan Magrib berkumandang, suara itu keluar serak dari kaleng, tapi sampai ke sawah, ke pasar, ke rumah-rumah. Di bawah menara, Pak Haji Mahmud yang tangannya selalu gemetar memegang mikrofon, kini memegangnya mantap. Fajar turun, kalengnya masih berdengung pelan.",
    scores: { completeness: 9, originality: 8, emotion: 8, visual: 9, characters: 8 },
    why: "Perbaikan kaleng yang konkret dan bisa digambar; tangan yang berhenti gemetar menunjukkan segalanya tanpa kata.",
  },
  {
    title: "Botol dari Laut",
    premise: "Nelayan menemukan botol berisi gambar perahunya sendiri, digambar anak dari pulau seberang.",
    plant: "Gambar crayon perahu biru bernama Sinar Pagi di dalam botol kaca.",
    payoff: "Nelayan itu berlayar ke pulau seberang dan mengembalikan gambar itu kepada anak yang menggambarnya.",
    text:
      "Jaring nelayan tua bernama Basri tersangkut botol kaca di perairan Selat Madura. Di dalamnya, gulungan kertas: gambar crayon perahu biru bernama Sinar Pagi — perahunya sendiri — dengan tulisan: untuk yang menemukan, tolong antar ke Pulau Kangean. Basri menatap laut, menatap perahunya, lalu memutar haluan. Dua hari kemudian ia menepi di dermaga Kangean, botol itu di tangannya. Seorang anak perempuan berlari menghampiri, merebut gambarnya, lalu menempelkannya di dinding gubuknya di samping gambar perahu-perahu lain yang belum pernah pulang.",
    scores: { completeness: 9, originality: 9, emotion: 8, visual: 9, characters: 7 },
    why: "Botol yang mengantar pulang ke dinding penuh gambar; premis surat-dalam-botol dibalik menjadi pengantaran, bukan penemuan.",
  },
  {
    title: "Satu Foto Lagi",
    premise: "Tukang foto keliling punya satu bingkai film tersisa — dan sepasang suami istri tua memintanya untuk foto terakhir mereka.",
    plant: "Kamera kotak tua dengan penghitung bingkai menunjuk angka satu.",
    payoff: "Ia memotret tangan mereka yang saling menggenggam, bukan wajah — dan memberikan kameranya kepada mereka.",
    text:
      "Tukang foto keliling bernama Darwis berkeliling desa dengan kamera kotak kayu. Penghitung bingkainya menunjuk angka satu: satu foto tersisa. Di alun-alun, pasangan tua, Mbah Sastro dan istrinya, memintanya memotret mereka. \u201cTerakhir kalinya, sebelum mata saya tak bisa melihat lagi,\u201d kata Mbah Sastro sambil menggenggam tangan istrinya. Darwis mengangkat kamera, lalu menurunkannya. Ia memotret bukan wajah mereka, melainkan dua tangan yang saling menggenggam di atas bangku. Lalu ia menyerahkan kamera itu kepada mereka. \u201cBingkai terakhir untuk yang memegangnya paling lama.\u201d",
    scores: { completeness: 9, originality: 8, emotion: 9, visual: 9, characters: 8 },
    why: "Keputusan memotret tangan, bukan wajah, adalah belokan visual yang kuat; kamera yang diserahkan menutup lingkaran.",
  },
  {
    title: "Kembang Api Terakhir",
    premise: "Penjual kembang api tak pernah menyalakan miliknya sendiri — sampai seorang bocah mengembalikan satu kepadanya.",
    plant: "Satu kembang api merah yang selalu disimpan di laci, tak pernah dijual.",
    payoff: "Bocah itu membeli kembang api itu lalu memberikannya kembali: \u201cIni untuk Bapak.\u201d",
    text:
      "Setiap malam takbiran, penjual kembang api bernama Rahmat menyalakan dagangannya untuk pembeli, tapi tak pernah untuk dirinya. Di lacinya tersimpan satu kembang api merah, hadiah dari ayahnya yang sudah tiada, yang katanya hanya boleh dinyalakan untuk orang yang paling disayang. Tahun ini, seorang bocah membeli semua kembang apinya kecuali yang merah. \u201cKenapa tidak dijual?\u201d tanyanya. Rahmat tersenyum pahit. Bocah itu mengeluarkan uang jajannya, membeli yang merah, lalu meletakkannya kembali di tangan Rahmat. \u201cIni untuk Bapak.\u201d Malam itu, langit di atas gang itu menyala merah sekali saja.",
    scores: { completeness: 9, originality: 8, emotion: 9, visual: 8, characters: 8 },
    why: "Kembang api yang dibeli lalu dikembalikan adalah belokan yang sederhana dan mengena; langit merah sekali saja menutup cerita.",
  },
  {
    title: "Radio Nenek",
    premise: "Radio tua nenek hanya menangkap satu stasiun — lagu-lagu yang dulu dinyanyikannya; cucunya merekamnya bernyanyi.",
    plant: "Radio kayu yang tombolnya macet di satu gelombang dan kaset kosong di laci.",
    payoff: "Ketika radio itu akhirnya mati, kaset rekaman suara nenek yang diputar cucunya menghidupkannya kembali.",
    text:
      "Radio kayu Nenek Aminah sudah dua puluh tahun macet di satu gelombang: stasiun dangdut lama. Setiap sore ia bernyanyi mengikuti lagu, suaranya serak tapi hafal semua lirik. Cucunya, Dina, diam-diam merekam dengan kaset kosong dari laci. Suatu pagi radio itu hanya mendesis. Nenek mengetuk-ngetuk kayunya, lalu duduk diam. Dina memasukkan kaset rekaman ke radio yang sama, menekan tombol play. Suara nenek — muda, jernih, bernyanyi — memenuhi dapur. Nenek menutup mata dan ikut bernyanyi, kali ini berduet dengan dirinya sendiri.",
    scores: { completeness: 9, originality: 7, emotion: 9, visual: 8, characters: 8 },
    why: "Duet nenek dengan dirinya sendiri adalah citra akhir yang kuat; emosi dari suara, bukan dari penjelasan rindu.",
  },
  {
    title: "Dinding Paku",
    premise: "Penambal ban di persimpangan menyimpan setiap paku yang dicabutnya di dinding — sampai paku terakhir yang dikenalnya.",
    plant: "Dinding bengkel penuh paku berkarat, masing-masing dengan tanggal yang ditulis kapur.",
    payoff: "Paku terakhir berasal dari ban truk ayahnya sendiri — dan ia menancapkannya di tengah dinding, paling tinggi.",
    text:
      "Bengkel tambal ban Pak Jono di persimpangan jalan raya punya dinding aneh: ratusan paku berkarat tertancap rapi, masing-masing dengan tanggal ditulis kapur. \u201cSetiap paku adalah ban yang saya selamatkan,\u201d katanya pada siapa pun yang bertanya. Suatu sore, truk tua mogok di depannya. Dari bannya, Jono mencabut paku panjang berkarat — dan berhenti. Di kapur, ia menulis tanggal hari ini, lalu menancapkan paku itu di tengah dinding, paling tinggi. \u201cIni punya ayah saya,\u201d katanya pada anaknya yang menonton. \u201cTruk ini dulu yang mengantarnya pulang terakhir kali.\u201d",
    scores: { completeness: 9, originality: 9, emotion: 8, visual: 9, characters: 7 },
    why: "Dinding paku adalah arsip visual yang unik; paku ayah yang ditempatkan paling tinggi adalah penutup yang tenang.",
  },
  {
    title: "Warna Mercusuar",
    premise: "Anak penjaga mercusuar mengecat menara itu warna baru setiap tahun — tahun ini warna kebaya ibunya.",
    plant: "Kaleng cat warna-warni yang disimpan di bawah tangga mercusuar.",
    payoff: "Menara dicat warna kebaya ibu — dan kapal yang pulang mengenalinya dari jauh sebagai rumah.",
    text:
      "Mercusuar di ujung Tanjung Priok dicat putih sejak dulu. Tapi setiap tahun, Lestari, anak penjaga mercusuar, mengecat satu garis warna baru di dasar menara: kuning, biru, hijau. Tahun ini, setelah ibunya tiada, ia membuka kaleng cat terakhir: merah kebaya — warna kebaya yang dipakai ibunya saat menunggu ayahnya pulang dari laut. Ia mengecat garis itu lebih lebar dari semua garis sebelumnya. Malamnya, dari kapal yang mendekat, seorang pelaut menunjuk menara itu. \u201cLihat, garis merah itu. Itu tandanya kita hampir sampai rumah.\u201d",
    scores: { completeness: 9, originality: 8, emotion: 8, visual: 10, characters: 7 },
    why: "Garis cat yang menumpuk adalah motif visual yang tumbuh tiap tahun; garis merah terakhir mengubah menara menjadi penanda rumah.",
  },
  {
    title: "Lonceng Es Krim",
    premise: "Gadis tuli mengikuti gerobak es krim dari getaran loncengnya; penjualnya belajar mengetuk dengan irama yang bisa ia rasakan.",
    plant: "Lonceng kuningan di gerobak es krim yang dibunyikan dengan pola tertentu.",
    payoff: "Penjual mengetuk lonceng dengan irama lagu yang gadis itu kenal — dan gadis itu menari mengikuti getarannya.",
    text:
      "Setiap sore, gerobak es krim Pak Hendra berdenting menyusuri gang. Di ujung gang, gadis kecil bernama Kirana selalu menunggu — ia tuli sejak lahir, tapi merasakan getaran lonceng itu lewat lantai. Suatu hari Pak Hendra berhenti dan memperhatikannya: Kirana menempelkan telapak tangan ke tanah setiap kali lonceng berbunyi. Sejak itu, ia mengetuk loncengnya dengan irama: tiga ketuk, jeda, dua ketuk — irama lagu anak-anak yang dulu dinyanyikan ibunya. Sore itu, Kirana tersenyum dan menggerakkan kakinya mengikuti getaran. Es krimnya meleleh di tangannya, tak ia pedulikan.",
    scores: { completeness: 9, originality: 9, emotion: 9, visual: 9, characters: 8 },
    why: "Cerita yang lulus uji film bisu sepenuhnya — getaran, bukan suara; es krim yang meleleh menunjukkan gadis itu tak peduli pada apa pun selain irama.",
  },
  {
    title: "Jamu Pahit",
    premise: "Penjual jamu menyimpan botol paling pahit untuk suami yang tak pernah pulang dari laut — sampai seorang ojek meminumnya.",
    plant: "Botol jamu paling pahit yang tak pernah dijual, disimpan di rak paling atas.",
    payoff: "Ojek muda itu meminumnya, meringis, lalu membayar dua kali lipat — dan penjual itu akhirnya meminumnya sendiri sambil tertawa.",
    text:
      "Di Pasar Gede, Mbok Sarni menjual jamu gendong. Di rak paling atas tersimpan satu botol: jamu paling pahit, racikannya untuk suaminya, nelayan yang tak pernah pulang dari laut dua puluh tahun lalu. Botol itu tak pernah dijual. Suatu pagi, ojek muda bernama Andi kehausan dan menunjuk rak atas. Mbok Sarni menggeleng, lalu — entah kenapa — menuangkannya juga. Andi meneguk, meringis, lalu tertawa dan membayar dua kali lipat. \u201cPahit, Mbok. Tapi badan saya hangat.\u201d Mbok Sarni menatap botol yang tinggal setengah, menuang sisanya untuk dirinya sendiri, dan untuk pertama kalinya meminum jamu itu sambil tertawa.",
    scores: { completeness: 9, originality: 8, emotion: 8, visual: 8, characters: 8 },
    why: "Botol yang tak terjual selama dua puluh tahun akhirnya diminum — oleh pembeli, lalu oleh penjualnya sendiri; tawa menutup duka.",
  },
  {
    title: "Es untuk Sopir Bus",
    premise: "Penjual es di terminal selalu menyimpan balok es paling jernih untuk seorang sopir bus — sampai sopir itu pensiun.",
    plant: "Balok es paling jernih yang selalu disisihkan di bawah kain goni, bukan dijual.",
    payoff: "Penjual es itu mengantar balok es itu sendiri ke rumah sopir yang pensiun — untuk cucunya yang demam.",
    text:
      "Di Terminal Tirtonadi, penjual es bernama Marjo selalu menyisihkan balok es paling jernih di bawah kain goni. Bukan untuk dijual — untuk sopir bus bernama Amir, yang setiap pagi membeli es untuk mengompres dahi anaknya yang sakit. Dua puluh tahun begitu. Suatu pagi bus Amir tak datang: ia pensiun. Marjo menunggu sampai terminal sepi, lalu mengangkat balok es itu ke becak dan mengayuhnya ke rumah Amir. Di depan pintu, cucu Amir yang demam menatap es itu. Marjo membungkusnya dengan kain, meletakkannya di dahi anak itu, dan tersenyum. \u201cKakekmu dulu selalu membelikan ini untuk ibumu.\u201d",
    scores: { completeness: 9, originality: 8, emotion: 8, visual: 9, characters: 7 },
    why: "Ritual dua puluh tahun yang diantar sendiri ke rumah adalah penutup yang tenang; es yang berpindah tangan membawa sejarah keluarga.",
  },
  {
    title: "Kucing yang Hilang",
    premise: "KONTROL: anak kehilangan kucingnya, mencarinya, lalu menemukannya — template yang sudah sering dipakai.",
    plant: "Kucing oranye bernama Moli yang selalu tidur di keset.",
    payoff: "Moli ditemukan di bawah beranda dan diberi susu — akhir yang sudah bisa ditebak sejak awal.",
    text:
      "Budi, sembilan tahun, kehilangan kucingnya, Moli. Ia mencarinya ke seluruh kampung: ke warung, ke masjid, ke lapangan. Ia memanggil-manggil nama Moli sampai suaranya serak. Saat matahari tenggelam, ia pulang dengan langkah lemas. Di bawah beranda rumahnya, dua mata hijau mengintip. Moli keluar sambil mengeong. Budi memeluknya erat dan memberinya susu hangat. Sejak hari itu, Budi selalu memastikan Moli tidur di dalam rumah. Ia sangat sayang pada kucingnya.",
    scores: { completeness: 8, originality: 3, emotion: 6, visual: 6, characters: 6 },
    why: "KONTROL: cerita lengkap dan hangat, tapi premisnya template yang sudah sering dipakai — akhir bisa ditebak, tanpa citra baru.",
  },
];

// ---------------------------------------------------------------------------
// Gerbang (gate): teks harus UTF-8, 1-1000 karakter, bukan hanya spasi.
// Panjang dihitung dalam karakter Unicode (code points), sesuai hitungan
// karakter pada umumnya.
// ---------------------------------------------------------------------------

function gateCheck(text: string): { ok: boolean; reason: string } {
  const len = [...text].length;
  if (len < 1) return { ok: false, reason: "kosong" };
  if (len > 1000) return { ok: false, reason: `terlalu panjang (${len} karakter)` };
  if (text.trim().length === 0) return { ok: false, reason: "hanya spasi" };
  return { ok: true, reason: `lolos (${len} karakter)` };
}

function main(): void {
  console.log("Cerita Pendek Terbaik untuk Animasi AI — seleksi 16 kandidat");
  console.log("Kriteria juri (bobot): kelengkapan x5, orisinalitas x4, emosi x3, visual x2, tokoh x1");
  console.log("");

  const rows = CANDIDATES.map((c) => {
    const len = [...c.text].length;
    const gate = gateCheck(c.text);
    return { ...c, len, gate, score: total(c.scores) };
  });

  // Kandidat yang gagal gerbang tidak bisa menang.
  const eligible = rows.filter((r) => r.gate.ok);
  const disqualified = rows.filter((r) => !r.gate.ok);
  if (disqualified.length > 0) {
    for (const d of disqualified) {
      console.log(`DISKUALIFIKASI: ${d.title} — ${d.gate.reason}`);
    }
  }

  // Urutan: skor total tertinggi; tie-break teks lebih pendek, lalu judul.
  const ranked = [...eligible].sort(
    (a, b) => b.score - a.score || a.len - b.len || a.title.localeCompare(b.title),
  );

  console.log("Tabel skor (maksimum 150):");
  console.log("--------------------------------------------------------------------------------");
  console.log("No  Judul                    Lngk Oris Emos Visu Tokh | Total  Panjang");
  console.log("--------------------------------------------------------------------------------");
  ranked.forEach((r, i) => {
    const s = r.scores;
    console.log(
      `${String(i + 1).padStart(2)}  ${r.title.padEnd(24)} ${String(s.completeness).padStart(4)} ${String(s.originality).padStart(4)} ${String(s.emotion).padStart(4)} ${String(s.visual).padStart(4)} ${String(s.characters).padStart(4)} | ${String(r.score).padStart(5)}  ${r.len} karakter`,
    );
  });
  console.log("--------------------------------------------------------------------------------");
  console.log("");
  for (const r of ranked) {
    console.log(`- ${r.title}: ${r.why}`);
  }
  console.log("");

  const winner = ranked[0];
  if (!winner) {
    throw new Error("Tidak ada kandidat yang lolos gerbang.");
  }
  console.log(`Pemenang: "${winner.title}" — skor ${winner.score}/150, ${winner.len} karakter.`);
  console.log(`Premis: ${winner.premise}`);
  console.log(`Tanam: ${winner.plant}`);
  console.log(`Tuai: ${winner.payoff}`);
  console.log("");

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  writeFileSync(OUTPUT_PATH, winner.text, "utf8");
  // Verifikasi balik: isi file harus sama persis dengan teks pemenang.
  const written = readFileSync(OUTPUT_PATH, "utf8");
  if (written !== winner.text) {
    throw new Error("Isi /output/entry.txt tidak sama dengan teks pemenang.");
  }
  const writtenLen = [...written].length;
  if (writtenLen < 1 || writtenLen > 1000) {
    throw new Error(`Panjang file di luar gerbang: ${writtenLen} karakter.`);
  }
  console.log(`Ditulis ke ${OUTPUT_PATH} (${winner.len} karakter, terverifikasi).`);
}

main();
