import { useSearchParams } from "react-router-dom";

import {
  parsePrice,
  parsePageNumber,
  parseSort,
  parseBoolean,
} from "../utils/shopFilters";

export function useShopFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    brand: searchParams.get("brand") || "",
    minPrice: parsePrice(searchParams.get("minPrice")),
    maxPrice: parsePrice(searchParams.get("maxPrice")),
    inStock: parseBoolean(searchParams.get("inStock")),
    featured: parseBoolean(searchParams.get("featured")),
    sort: parseSort(searchParams.get("sort")),
    page: parsePageNumber(searchParams.get("page")),
  };

  function updateFilters(updates) {
    setSearchParams((previous) => {
      const params = new URLSearchParams(previous);

      Object.entries(updates).forEach(([key, value]) => {
        if (
          value === undefined ||
          value === null ||
          value === ""
        ) {
          params.delete(key);
        } else {
          params.set(key, String(value));
        }
      });

      // Return to page one when filters change
      const isFilterChange = Object.keys(updates).some(
        (key) => key !== "page"
      );

      if (isFilterChange) {
        params.delete("page");
      }

      return params;
    });
  }

  function clearFilters() {
    setSearchParams({});
  }

  return {
    filters,
    updateFilters,
    clearFilters,
  };
}