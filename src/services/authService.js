import api from "../api/axios";

export const registerCustomer = async (credentials) => {
  const response = await api.post(
    "/Auth/customer/register",
    credentials,
    { skipAuth: true }
  );

  return response.data;
};

export const loginCustomer = async (credentials) => {
  const response = await api.post(
    "/Auth/customer/login",
    credentials,
    { skipAuth: true }
  );

  return response.data.data;
};

export const loginAdmin = async (credentials) => {
  const response = await api.post(
    "/Auth/admin/login",
    credentials,
    { skipAuth: true }
  );

  return response.data.data;
};

export const registerAdmin = async (credentials) => {
  const response = await api.post(
    "/Auth/admin/register",
    credentials
  );

  return response.data;
};