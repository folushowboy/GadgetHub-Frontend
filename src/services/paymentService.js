import api from "../api/axios";


// Initialize or resume payment
export async function initializePayment(orderId) {
    const response = await api.post(
        `/payments/initialize/${orderId}`
    );

    return response.data.data;
}


// Verify payment
export async function verifyPayment(orderId) {
    const response = await api.post(
        `/payments/verify/${orderId}`
    );

    return response.data.data;
}


// Retrieve payment details
export async function getPaymentDetails(
    orderId,
    signal
) {
    const response = await api.get(
        `/payments/${orderId}`,
        { signal }
    );

    return response.data.data;
}