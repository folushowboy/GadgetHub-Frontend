import api from "../../api/axios";

const imageUrl = (productId) =>
    `/products/${productId}/images`;


// ==========================================
// GET ALL IMAGES
// ==========================================

export const getAdminProductImages = async (
    productId,
    signal
) => {
    const response = await api.get(
        imageUrl(productId),
        { signal }
    );

    return response.data.data;
};


// ==========================================
// GET IMAGE BY ID
// ==========================================

export const getAdminProductImageById = async (
    productId,
    imageId,
    signal
) => {
    const response = await api.get(
        `${imageUrl(productId)}/${imageId}`,
        { signal }
    );

    return response.data.data;
};


// ==========================================
// UPLOAD IMAGE
// ==========================================

export const uploadProductImage = async (
    productId,
    image,
    onUploadProgress
) => {
    const formData = new FormData();

    formData.append("Image", image.file);

    if (image.altText) {
        formData.append("AltText", image.altText);
    }

    formData.append(
        "IsPrimary",
        String(image.isPrimary)
    );

    formData.append(
        "DisplayOrder",
        String(image.displayOrder)
    );

    const response = await api.post(
        imageUrl(productId),
        formData,
        {
            onUploadProgress,
            timeout: 120000
        }
    );

    return response.data;
};


// ==========================================
// UPDATE IMAGE INFORMATION
// ==========================================

export const updateProductImage = async (
    productId,
    imageId,
    image
) => {
    const response = await api.put(
        `${imageUrl(productId)}/${imageId}`,
        image
    );

    return response.data;
};


// ==========================================
// REPLACE IMAGE
// ==========================================

export const replaceProductImage = async (
    productId,
    imageId,
    file,
    onUploadProgress
) => {
    const formData = new FormData();

    formData.append("Image", file);

    const response = await api.put(
        `${imageUrl(productId)}/${imageId}/replace`,
        formData,
        {
            onUploadProgress,
            timeout: 120000
        }
    );

    return response.data;
};


// ==========================================
// SET PRIMARY IMAGE
// ==========================================

export const setPrimaryProductImage = async (
    productId,
    imageId
) => {
    const response = await api.patch(
        `${imageUrl(productId)}/${imageId}/primary`
    );

    return response.data;
};


// ==========================================
// DELETE IMAGE
// ==========================================

export const deleteProductImage = async (
    productId,
    imageId
) => {
    const response = await api.delete(
        `${imageUrl(productId)}/${imageId}`
    );

    return response.data;
};