export const SHOP_PAGE_SIZE = 12;

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest Arrivals" },
  { value: "oldest", label: "Oldest Arrivals" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "name_asc", label: "Name: A to Z" },
  { value: "name_desc", label: "Name: Z to A" },
];

export function parsePrice(value) {
  if (value == null || value.trim() === "") {
    return undefined;
  }

  const price = Number(value);

  return Number.isFinite(price) && price >= 0
    ? price
    : undefined;
}

export function parsePageNumber(value) {
  const page = Number(value);

  return Number.isInteger(page) &&
    page >= 1 &&
    page <= 1000000
    ? page
    : 1;
}

export function parseSort(value) {
  return SORT_OPTIONS.some((option) => option.value === value)
    ? value
    : "newest";
}

export function parseBoolean(value) {
  if (value === "true") return true;

  if (value === "false") return false;

  return undefined;
}