import api from "../../api/axios";

const specificationUrl = (productId) =>
    `/products/${productId}/specifications`;


// ==========================================
// GET ALL SPECIFICATIONS
// ==========================================

export const getAdminProductSpecifications = async (
    productId,
    signal
) => {
    const response = await api.get(
        specificationUrl(productId),
        { signal }
    );

    return response.data.data;
};


// ==========================================
// GET SPECIFICATION BY ID
// ==========================================

export const getAdminProductSpecificationById = async (
    productId,
    specificationId,
    signal
) => {
    const response = await api.get(
        `${specificationUrl(productId)}/${specificationId}`,
        { signal }
    );

    return response.data.data;
};


// ==========================================
// CREATE SPECIFICATION
// ==========================================

export const createProductSpecification = async (
    productId,
    specification
) => {
    const response = await api.post(
        specificationUrl(productId),
        specification
    );

    return response.data;
};


// ==========================================
// BULK CREATE SPECIFICATIONS
// ==========================================

export const bulkCreateProductSpecifications = async (
    productId,
    specifications
) => {
    const response = await api.post(
        `${specificationUrl(productId)}/bulk`,
        { specifications }
    );

    return response.data;
};


// ==========================================
// UPDATE SPECIFICATION
// ==========================================

export const updateProductSpecification = async (
    productId,
    specificationId,
    specification
) => {
    const response = await api.put(
        `${specificationUrl(productId)}/${specificationId}`,
        specification
    );

    return response.data;
};


// ==========================================
// DELETE SPECIFICATION
// ==========================================

export const deleteProductSpecification = async (
    productId,
    specificationId
) => {
    const response = await api.delete(
        `${specificationUrl(productId)}/${specificationId}`
    );

    return response.data;
};