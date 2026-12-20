/* Aturan privasi obrolan: kata kasar disamarkan; nomor HP, tautan, dan email disembunyikan
   supaya data pribadi santri tidak tersebar lewat obrolan. Mudir dan Asatidz boleh membagikan tautan pelajaran. */

const KASAR = ['anjing', 'anjir', 'babi', 'bangsat', 'bajingan', 'brengsek', 'keparat', 'kampret', 'goblok', 'goblog', 'tolol', 'bego', 'idiot',
  'asu', 'jancok', 'jancuk', 'cok', 'tai', 'taik', 'kontol', 'memek', 'ngentot', 'entot', 'pepek', 'pantek', 'lonte', 'pelacur', 'bacot', 'bangke'];
const KASAR_RE = new RegExp(`(^|[^\\p{L}])(${KASAR.join('|')})(?=$|[^\\p{L}])`, 'giu');
const EMAIL_RE = /[\p{L}0-9._%+-]+@[\p{L}0-9.-]+\.[a-z]{2,}/giu;
const LINK_RE = /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+\.(?:com|id|net|org|co|me|io|xyz|link|ly|gg)(?:\/\S*)?/gi;
const PHONE_RE = /\+?\d(?:[\s.-]?\d){7,}/g;

/** Teks obrolan setelah disaring, dan apakah ada yang disamarkan. */
export function filterChat(text, rank) {
  let t = text, changed = false;
  const sub = (re, f) => { t = t.replace(re, (...m) => { changed = true; return typeof f === 'function' ? f(...m) : f; }); };
  sub(KASAR_RE, (all, pre, word) => pre + '*'.repeat(word.length));
  sub(EMAIL_RE, '[email disembunyikan]');
  if (rank < 4) sub(LINK_RE, '[tautan disembunyikan]');
  sub(PHONE_RE, '[nomor disembunyikan]');
  return { text: t, changed };
}
