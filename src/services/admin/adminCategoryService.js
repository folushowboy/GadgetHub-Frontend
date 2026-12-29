import api from "../../api/axios";

// Retrieve all active and inactive categories
export async function getAdminCategories(signal) {
    const response = await api.get(
        "/categories/admin",
        { signal }
    );

    return response.data;
}

// Retrieve an individual category
export async function getAdminCategoryById(
    categoryId,
    signal
) {
    const response = await api.get(
        `/categories/${categoryId}`,
        { signal }
    );

    return response.data.data;
}

// Create a category
export async function createCategory(category) {
    const response = await api.post(
        "/categories",
        category
    );

    return response.data;
}

// Update a category
export async function updateCategory(
    categoryId,
    category
) {
    const response = await api.put(
        `/categories/${categoryId}`,
        category
    );

    return response.data;
}

// Deactivate a category
export async function deactivateCategory(categoryId) {
    const response = await api.patch(
        `/categories/${categoryId}/deactivate`
    );

    return response.data;
}