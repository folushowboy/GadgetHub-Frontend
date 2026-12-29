import { useQuery } from "@tanstack/react-query";

import {
  getCategories,
  getBrands,
  getProducts,
  getProductBySlug,
  getCategoryBySlug,
  getBrandBySlug,
} from "../services/catalogueService";

export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: ({ signal }) => getCategories(signal),
    staleTime: 1000 * 60 * 10,
  });
}

export function useBrands() {
  return useQuery({
    queryKey: ["brands"],
    queryFn: ({ signal }) => getBrands(signal),
    staleTime: 1000 * 60 * 10,
  });
}

export function useProducts(filters = {}, enabled = true) {
  return useQuery({
    queryKey: ["products", filters],
    queryFn: ({ signal }) => getProducts(filters, signal),
    staleTime: 1000 * 60,
    enabled,
  });
}

export function useProductBySlug(slug) {
  return useQuery({
    queryKey: ["products", "detail", slug],
    queryFn: ({ signal }) => getProductBySlug(slug, signal),
    enabled: Boolean(slug),
    staleTime: 1000 * 60,
  });
}

export function useCategoryBySlug(slug) {
  return useQuery({
    queryKey: ["categories", "detail", slug],
    queryFn: ({ signal }) => getCategoryBySlug(slug, signal),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 10,
  });
}

export function useBrandBySlug(slug) {
  return useQuery({
    queryKey: ["brands", "detail", slug],
    queryFn: ({ signal }) => getBrandBySlug(slug, signal),
    enabled: Boolean(slug),
    staleTime: 1000 * 60 * 10,
  });
}