
import api from "../../api/axios";

export const getAdminPayments = async (filters = {}, signal) => {
    const response = await api.get("/admin/payments", {
        params: filters,
        signal,
    });

    return response.data.data;
};

export const getAdminPaymentDetails = async (reference, signal) => {
    const response = await api.get(
        `/admin/payments/${encodeURIComponent(reference)}`,
        { signal }
    );

    return response.data.data;
};

export const verifyAdminPayment = async (reference) => {
    const response = await api.post(
        `/admin/payments/${encodeURIComponent(reference)}/verify`
    );

    return response.data;
};
