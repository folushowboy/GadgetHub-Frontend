import api from "../../api/axios";

// Retrieve all active and inactive brands
export async function getAdminBrands(signal) {
    const response = await api.get("/brands/admin", {
        signal,
    });

    return response.data;
}

// Retrieve a brand by ID
export async function getAdminBrandById(brandId, signal) {
    const response = await api.get(`/brands/${brandId}`, {
        signal,
    });

    return response.data.data;
}

// Create a brand
export async function createBrand(brand) {
    const response = await api.post("/brands", brand);

    return response.data;
}

// Update a brand
export async function updateBrand(brandId, brand) {
    const response = await api.put(`/brands/${brandId}`, brand);

    return response.data;
}

// Deactivate a brand
export async function deactivateBrand(brandId) {
    const response = await api.patch(
        `/brands/${brandId}/deactivate`
    );

    return response.data;
}