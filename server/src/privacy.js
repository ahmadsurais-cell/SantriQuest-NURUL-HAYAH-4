/* Aturan privasi obrolan: kata kasar disamarkan; nomor HP, tautan, dan email disembunyikan
   supaya data pribadi santri tidak tersebar lewat obrolan. Mudir dan Asatidz boleh membagikan tautan pelajaran. */

const KASAR = ['anjing', 'anjir', 'babi', 'bangsat', 'bajingan', 'brengsek', 'keparat', 'kampret', 'goblok', 'goblog', 'tolol', 'bego', 'idiot',
  'asu', 'jancok', 'jancuk', 'cok', 'tai', 'taik', 'kontol', 'memek', 'ngentot', 'entot', 'pepek', 'pantek', 'lonte', 'pelacur', 'bacot', 'bangke'];
const KASAR_RE = new RegExp(`(^|[^\\p{L}])(${KASAR.join('|')})(?=$|[^\\p{L}])`, 'giu');

/* "anjing" dan "babi" juga kata pelajaran (najis, haram, hewan). Keduanya dibiarkan bila pesannya memang membahas itu,
   kecuali kata itu ditujukan ke orang (ada "kamu", "lu", "dasar", dan sejenisnya tepat di sebelahnya). */
const HEWAN = new Set(['anjing', 'babi']);
const PELAJARAN_RE = /(?:^|[^\p{L}])(?:najis|haram|halal|daging|liur|jilat\p{L}*|hukum\p{L}*|hewan|binatang|\p{L}*pelihara\p{L}*|samak|kulit|bulu|kandang|ternak|kucing|hutan|celeng|mugh\p{L}*|fiqih|fikih|fiqh|kahfi)(?=$|[^\p{L}])/iu;
const SAPAAN = new Set(['kamu', 'kau', 'lu', 'lo', 'loe', 'elu', 'elo', 'ente', 'kalian', 'dasar', 'woi', 'woy', 'hei', 'heh']);
const kataSebelum = s => (/(\p{L}+)[^\p{L}]*$/u.exec(s) || [])[1]?.toLowerCase();
const kataSesudah = s => (/^[^\p{L}]*(\p{L}+)/u.exec(s) || [])[1]?.toLowerCase();

const EMAIL_RE = /[\p{L}0-9._%+-]+@[\p{L}0-9.-]+\.[a-z]{2,}/giu;
/* Nama situs hanya dianggap tautan bila akhirannya berdiri sendiri: "situs.id" ya, "selesai.mereka" tidak. */
const LINK_RE = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|id|net|org|co|me|io|xyz|link|ly|gg)(?![\w-])(?:[/:?#]\S*)?/gi;
/* Nomor HP Indonesia (08…, 62…, +62…) dengan atau tanpa pemisah, dan deretan 11 angka atau lebih (misalnya NIK).
   Tanggal seperti 23-12-2026 atau 08-12-2026 10.30 dan nomor induk pendek tidak ikut. */
const PHONE_RE = /(?<!\d)(?!\d{1,2}[\s./-]\d{1,2}[\s./-](?:19|20)\d{2}(?![\s.-]?\d{3}))(?:\+?62|0)[\s.-]?8(?:[\s.-]?\d){7,11}(?!\d)|(?<!\d)\d{11,}(?!\d)/g;

/** Teks obrolan setelah disaring, dan apakah ada yang disamarkan. */
export function filterChat(text, rank) {
  let t = String(text), changed = false;
  const pelajaran = PELAJARAN_RE.test(t);
  t = t.replace(KASAR_RE, (all, pre, word, at, whole) => {
    if (pelajaran && HEWAN.has(word.toLowerCase())) {
      const start = at + pre.length;
      if (!SAPAAN.has(kataSebelum(whole.slice(0, start))) && !SAPAAN.has(kataSesudah(whole.slice(start + word.length)))) return all;
    }
    changed = true;
    return pre + '*'.repeat(word.length);
  });
  const sub = (re, to) => { t = t.replace(re, () => { changed = true; return to; }); };
  sub(EMAIL_RE, '[email disembunyikan]');
  if (rank < 4) sub(LINK_RE, '[tautan disembunyikan]');
  sub(PHONE_RE, '[nomor disembunyikan]');
  return { text: t, changed };
}
