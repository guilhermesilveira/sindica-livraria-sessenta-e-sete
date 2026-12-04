export type SearchableProduct = {
  title: string;
  author: string;
  category: string;
  description: string;
};

function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function normalizeSearchQuery(value: string | string[] | undefined) {
  const rawValue = Array.isArray(value) ? value[0] : value;

  return normalizeSearchText(rawValue ?? "");
}

export function filterProductsBySearch<TProduct extends SearchableProduct>(
  products: TProduct[],
  query: string
) {
  const normalizedQuery = normalizeSearchText(query);

  if (!normalizedQuery) {
    return products;
  }

  return products.filter((product) => {
    const searchableText = normalizeSearchText(
      [
        product.title,
        product.author,
        product.category,
        product.description
      ].join(" ")
    );

    return searchableText.includes(normalizedQuery);
  });
}
