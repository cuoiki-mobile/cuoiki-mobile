/** Bỏ dấu, viết thường, gộp khoảng trắng: dùng cho cả `searchText` lẫn từ khóa. */
export const normalizeText = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Điều kiện lọc theo `searchText`, hoặc `{}` nếu không có từ khóa. */
export function searchFilter(q: string | undefined): { searchText?: RegExp } {
  const keyword = normalizeText(q ?? '');
  return keyword ? { searchText: new RegExp(escapeRegex(keyword)) } : {};
}
