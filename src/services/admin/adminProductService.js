import api from "../../api/axios";


// Retrieve all products for administrators
export async function getAdminProducts(filters = {}, signal) {
    const response = await api.get("/products/admin", {
        params: filters,
        signal,
    });

    return response.data;
}


// Retrieve a specific product
export async function getAdminProductById(productId, signal) {
    const response = await api.get(
        `/products/${productId}`,
        { signal }
    );

    return response.data.data;
}


// Create a product as a draft
export async function createProduct(product) {
    const response = await api.post(
        "/products",
        product
    );

    return response.data;
}


// Update an existing product
export async function updateProduct(productId, product) {
    const response = await api.put(
        `/products/${productId}`,
        product
    );

    return response.data;
}


// Publish a product
export async function publishProduct(productId) {
    const response = await api.patch(
        `/products/${productId}/publish`
    );

    return response.data;
}


// Deactivate a product
export async function deactivateProduct(productId) {
    const response = await api.patch(
        `/products/${productId}/deactivate`
    );

    return response.data;
}