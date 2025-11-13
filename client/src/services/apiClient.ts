import axios from "axios";
import { tokenStorage } from "../utils/storage";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.data?.message) {
      return Promise.reject({
        status: error.response.status,
        message: error.response.data.message,
        errors: error.response.data.errors
      });
    }
    return Promise.reject({
      status: error.response?.status,
      message: error.message ?? "Unexpected error"
    });
  }
);

export default apiClient;
