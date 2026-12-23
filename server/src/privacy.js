/* Aturan privasi obrolan: kata kasar disamarkan; nomor HP, tautan, dan email disembunyikan
   supaya data pribadi santri tidak tersebar lewat obrolan. Mudir dan Asatidz boleh membagikan tautan pelajaran.
   Ini aturan sederhana, bukan pengganti moderator: saat ragu, aturan memilih menyembunyikan. */

const KASAR = ['anjing', 'anjir', 'babi', 'bangsat', 'bajingan', 'brengsek', 'keparat', 'kampret', 'goblok', 'goblog', 'tolol', 'bego', 'idiot',
  'asu', 'jancok', 'jancuk', 'cok', 'tai', 'taik', 'kontol', 'memek', 'ngentot', 'entot', 'pepek', 'pantek', 'lonte', 'pelacur', 'bacot', 'bangke'];
const KASAR_RE = new RegExp(`(^|[^\\p{L}])(${KASAR.join('|')})(?=$|[^\\p{L}])`, 'giu');

/* "anjing" dan "babi" juga kata pelajaran (najis, haram, hewan). Keduanya hanya dibiarkan bila pesannya memuat kata pelajaran
   DAN tidak ada kata sapaan atau panggilan di mana pun dalam pesan itu ("kamu", "lu", "dasar", "si", dan sejenisnya).
   Pesan yang menyapa seseorang tetap disamarkan, walaupun kadang itu kalimat pelajaran. */
const HEWAN = new Set(['anjing', 'babi']);
const kata = list => new RegExp(`(?:^|[^\\p{L}])(?:${list})(?=$|[^\\p{L}])`, 'iu');
const PELAJARAN_RE = kata('najis|haram|halal|daging|liur|jilat\\p{L}*|hukum\\p{L}*|hewan|binatang|\\p{L}*pelihara\\p{L}*|samak|kulit|bulu|kandang|ternak|kucing|hutan|celeng|mugh\\p{L}*|fiqih|fikih|fiqh|kahfi');
const SAPAAN_RE = kata('kamu|kau|engkau|lu|lo|loe|elu|elo|ente|kalian|dasar|si|woi|woy|hei|hey|heh');

const EMAIL_RE = /[\p{L}0-9._%+-]+@[\p{L}0-9.-]+\.[a-z]{2,}/giu;
/* Nama situs dianggap tautan bila akhirannya tidak bersambung huruf atau angka: "situs.id", "situs.id-nya", dan "situs.com_" ya,
   "selesai.mereka" dan "ayo.coba" tidak. */
const LINK_RE = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|id|net|org|co|me|io|xyz|link|ly|gg)(?![a-z0-9])(?:[/:?#]\S*)?/gi;

/* Nomor telepon, dengan atau tanpa pemisah (spasi, titik, strip, kurung):
   - diawali +kode negara;
   - 62 8xx…, 0xx… (HP 08… dan telepon rumah 021…, 0341…), atau 8xx… tanpa nol di depan; tiga angka pertamanya harus bersambung,
     supaya daftar angka pendek ("05 06 07 08") tidak ikut;
   - angka yang dieja satu per satu ("0 8 1 2 …"), sepuluh angka atau lebih;
   - deretan 11 angka atau lebih (misalnya NIK).
   Tanggal (23-12-2026, 08-12-2026 10.30), jam (08.00-10.00), jumlah uang (850.000.000), dan nomor induk pendek tidak ikut. */
const SEP = '[\\s().-]{1,2}', NEXT = `(?:${SEP})?\\d`;
const NOT_DATE = '(?!\\d{1,2}[\\s./-]\\d{1,2}[\\s./-](?:19|20)\\d{2}(?![\\s.-]?\\d{3}))';
const NOT_AMOUNT = '(?!\\d{1,3}(?:\\.\\d{3})+(?![\\d.-]))';
const PHONE_RE = new RegExp([
  `\\+\\d(?:${NEXT}){8,14}(?!\\d)`,
  `(?<!\\d)\\(?${NOT_DATE}${NOT_AMOUNT}(?:62(?:${SEP})?8\\d{2}(?:${NEXT}){6,9}|0[2-9]\\d(?:${NEXT}){6,10}|8\\d{2}(?:${NEXT}){6,9})(?!\\d)`,
  '(?<!\\d)\\d(?!\\d)(?:[\\s.-]\\d(?!\\d)){9,}',
  '(?<!\\d)\\d{11,}(?!\\d)'
].join('|'), 'g');

/** Teks obrolan setelah disaring, dan apakah ada yang disamarkan. */
export function filterChat(text, rank) {
  let t = String(text), changed = false;
  const pelajaran = PELAJARAN_RE.test(t) && !SAPAAN_RE.test(t);
  t = t.replace(KASAR_RE, (all, pre, word) => {
    if (pelajaran && HEWAN.has(word.toLowerCase())) return all;
    changed = true;
    return pre + '*'.repeat(word.length);
  });
  const sub = (re, to) => { t = t.replace(re, () => { changed = true; return to; }); };
  sub(EMAIL_RE, '[email disembunyikan]');
  if (rank < 4) sub(LINK_RE, '[tautan disembunyikan]');
  sub(PHONE_RE, '[nomor disembunyikan]');
  return { text: t, changed };
}
