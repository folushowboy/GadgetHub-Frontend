import api from "../../api/axios";

export const getAdminAdministrators = async (filters = {}, signal) => {
    const response = await api.get("/admin/administrators", {
        params: filters,
        signal,
    });

    return response.data.data;
};

export const getAdminAdministratorDetails = async (id, signal) => {
    const response = await api.get(
        `/admin/administrators/${encodeURIComponent(id)}`,
        { signal }
    );

    return response.data.data;
};

export const createAdminAdministrator = async (adminData) => {
    const response = await api.post(
        "/admin/administrators",
        adminData
    );

    return response.data;
};

export const deleteAdminAdministrator = async (id) => {
    const response = await api.delete(
        `/admin/administrators/${encodeURIComponent(id)}`
    );

    return response.data;
};