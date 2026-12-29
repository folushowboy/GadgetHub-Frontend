import axios from "axios";

import {
  getAccessToken,
  clearAuthSession,
} from "../utils/authStorage";


const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,

  headers: {
    Accept: "application/json",
  },
});


// Request interceptor
api.interceptors.request.use(
  (config) => {
    if (config.skipAuth) {
      return config;
    }

    const token = getAccessToken();

    // Only attach credentials to the configured API origin
    const requestUrl = new URL(
      config.url,
      config.baseURL
    );

    const apiOrigin = new URL(
      api.defaults.baseURL
    ).origin;

    if (token && requestUrl.origin === apiOrigin) {
      config.headers.Authorization = `Bearer ${token}`;

      config.authSessionToken = token;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);


// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },

  (error) => {
    const status = error.response?.status;

    const requestToken =
      error.config?.authSessionToken;

    const currentToken = getAccessToken();

    if (
      status === 401 &&
      !error.config?.skipAuth &&
      requestToken &&
      requestToken === currentToken
    ) {
      clearAuthSession();
    }

    return Promise.reject(error);
  }
);


export default api;