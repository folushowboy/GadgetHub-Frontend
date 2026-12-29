import api from "../../api/axios";

const variantUrl = (productId) =>
    `/products/${productId}/variants`;


// ==========================================
// GET ALL VARIANTS
// ==========================================

export const getAdminProductVariants = async (
    productId,
    signal
) => {
    const response = await api.get(
        variantUrl(productId),
        { signal }
    );

    return response.data.data;
};


// ==========================================
// GET VARIANT BY ID
// ==========================================

export const getAdminProductVariantById = async (
    productId,
    variantId,
    signal
) => {
    const response = await api.get(
        `${variantUrl(productId)}/${variantId}`,
        { signal }
    );

    return response.data.data;
};


// ==========================================
// CREATE VARIANT
// ==========================================

export const createProductVariant = async (
    productId,
    variant
) => {
    const response = await api.post(
        variantUrl(productId),
        variant
    );

    return response.data;
};


// ==========================================
// UPDATE VARIANT
// ==========================================

export const updateProductVariant = async (
    productId,
    variantId,
    variant
) => {
    const response = await api.put(
        `${variantUrl(productId)}/${variantId}`,
        variant
    );

    return response.data;
};


// ==========================================
// UPDATE STOCK
// ==========================================

export const updateProductVariantStock = async (
    productId,
    variantId,
    stock
) => {
    const response = await api.patch(
        `${variantUrl(productId)}/${variantId}/stock`,
        stock
    );

    return response.data;
};


// ==========================================
// ACTIVATE VARIANT
// ==========================================

export const activateProductVariant = async (
    productId,
    variantId
) => {
    const response = await api.patch(
        `${variantUrl(productId)}/${variantId}/activate`
    );

    return response.data;
};


// ==========================================
// DEACTIVATE VARIANT
// ==========================================

export const deactivateProductVariant = async (
    productId,
    variantId
) => {
    const response = await api.patch(
        `${variantUrl(productId)}/${variantId}/deactivate`
    );

    return response.data;
};