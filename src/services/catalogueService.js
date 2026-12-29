import api from "../api/axios";

export const getCategories = async (signal) => {
  const response = await api.get("/categories", {
    signal,
  });

  return response.data;
};

export const getBrands = async (signal) => {
  const response = await api.get("/brands", {
    signal,
  });

  return response.data;
};

export const getProducts = async (filters = {}, signal) => {
  const response = await api.get("/products", {
    params: filters,
    signal,
  });

  return response.data;
};

export const getProductBySlug = async (slug, signal) => {
  const response = await api.get(
    `/products/slug/${encodeURIComponent(slug)}`,
    { signal }
  );

  return response.data.data;
};

export const getCategoryBySlug = async (slug, signal) => {
  const response = await api.get(
    `/categories/slug/${encodeURIComponent(slug)}`,
    { signal }
  );

  return response.data.data;
};

export const getBrandBySlug = async (slug, signal) => {
  const response = await api.get(
    `/brands/slug/${encodeURIComponent(slug)}`,
    { signal }
  );

  return response.data.data;
};