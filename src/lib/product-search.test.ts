import { describe, expect, it } from "vitest";
import { filterProductsBySearch, normalizeSearchQuery } from "./product-search";

const products = [
  {
    title: "Alfabetizacao de Dados",
    author: "Marcio Victorino",
    category: "Dados",
    description: "Fundamentos para comunicar dados com segurança."
  },
  {
    title: "Aprenda a programar com Python",
    author: "Leonardo Soares",
    category: "Python",
    description: "Primeiros passos em programação."
  },
  {
    title: "APIs REST",
    author: "Alexandre Saudate",
    category: "Web",
    description: "Desenho de APIs previsíveis."
  }
];

describe("normalizeSearchQuery", () => {
  it("keeps the first query value normalized", () => {
    expect(normalizeSearchQuery(["  DÁDOS  ", "python"])).toBe("dados");
  });
});

describe("filterProductsBySearch", () => {
  it("returns all products when the query is empty", () => {
    expect(filterProductsBySearch(products, "   ")).toEqual(products);
  });

  it("matches title, author, category, or description ignoring case and accents", () => {
    expect(filterProductsBySearch(products, "dados")).toEqual([products[0]]);
    expect(filterProductsBySearch(products, "LEONARDO")).toEqual([products[1]]);
    expect(filterProductsBySearch(products, "programacao")).toEqual([
      products[1]
    ]);
    expect(filterProductsBySearch(products, "previsiveis")).toEqual([
      products[2]
    ]);
  });
});
