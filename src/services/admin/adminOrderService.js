
import api from "../../api/axios";

export const getAdminOrders = async (filters = {}, signal) => {
    const response = await api.get("/admin/orders", {
        params: filters,
        signal,
    });

    return response.data.data;
};

export const getAdminOrderById = async (orderId, signal) => {
    const response = await api.get(`/admin/orders/${orderId}`, {
        signal,
    });

    return response.data.data;
};

export const updateAdminOrderStatus = async (orderId, payload) => {
    const response = await api.patch(
        `/admin/orders/${orderId}/status`,
        payload
    );

    return response.data;
};

export const cancelAdminOrder = async (orderId) => {
    const response = await api.patch(
        `/admin/orders/${orderId}/cancel`
    );

    return response.data;
};
