
import api from "../../api/axios";

// Preview an external product from Icecat
export async function previewExternalProduct(lookup) {
    const response = await api.get(
        "/product-imports/preview",
        {
            params: lookup,
        }
    );

    return response.data?.data ?? response.data;
}


// Import an external product into GadgetHub
export async function importExternalProduct(payload) {
    const response = await api.post(
        "/product-imports",
        payload
    );

    return response.data;
}
