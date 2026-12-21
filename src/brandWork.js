// What a brand sees on the pages it lands on from ads: only finished brand ads. Weddings and other
// non-brand films (industry OTHER), films still titled like a file ("1000114067", "IMG_2041.mp4"),
// films named only after their maker, and other companies' ads from the inspiration board are left
// out: a brand reads them as "not for me" and leaves.
const FILE_LIKE = /^(\d+|(img|vid|video|pxl|mvimg)[_-]?\d+.*|.+\.(mp4|mov|webm|jpg|png))$/i;

export function isBrandWork(item) {
  if (!item || item.tag === "Inspiration") return false;
  if (String(item.industry || "").toUpperCase() === "OTHER") return false;
  const title = String(item.title || "").trim();
  if (!title || FILE_LIKE.test(title) || /^A film by /.test(title)) return false;
  return true;
}

export function brandWork(items = []) {
  return items.filter(isBrandWork);
}
