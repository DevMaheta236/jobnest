import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Turns "/uploads/resumes/x.pdf" into a full clickable URL
export const fileUrl = (path) => (path ? `${API_URL}${path}` : "");

const api = axios.create({ baseURL: `${API_URL}/api`, timeout: 30000 });

// Before every request: attach the token if the user is logged in
api.interceptors.request.use((config) => {
  try {
    const stored = JSON.parse(localStorage.getItem("jobnest_user"));
    if (stored?.token) {
      config.headers.Authorization = `Bearer ${stored.token}`;
    }
  } catch {
    /* ignore corrupted storage */
  }
  return config;
});

// After every response: if the token has expired, tell the app to log out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem("jobnest_user")) {
      window.dispatchEvent(new Event("auth:logout"));
    }
    return Promise.reject(error);
  }
);

export default api;