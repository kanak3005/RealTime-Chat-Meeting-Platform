//Purpose: Poori app ka common HTTP client. Har error ko ek hi shape mein badalta hai (message, status, errors), taaki components ko Axios ke internals na dekhne padein.
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.request
        ? "Cannot reach the server. Check your connection."
        : "Something went wrong. Please try again.");
    const normalized = new Error(message);
    normalized.status = error.response?.status ?? 0;
    normalized.errors = error.response?.data?.errors ?? [];
    return Promise.reject(normalized);
  }
);

export const unwrap = (key) => (response) =>
  key ? response.data.data[key] : response.data.data;

export default api;
//Purpose: Ye poori frontend application ka common HTTP client hai.
// Suppose tumhare backend ka server http://localhost:5000 par run kar raha hai. Frontend ko backend se login, register, meetings etc. ka data lena hai.
// Har jagah axios.get() ya axios.post() ki complete configuration likhne ke bajaye hum ek common Axios instance banate hain.