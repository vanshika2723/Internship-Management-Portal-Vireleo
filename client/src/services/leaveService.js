import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Axios instance
const leaveAPI = axios.create({
  baseURL: `${API_URL}/leaves`,
});

// Attach token automatically
leaveAPI.interceptors.request.use((config) => {
  const token = localStorage.getItem("vimp_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Intern APIs
export const applyLeave = (data) => {
  return leaveAPI.post("/apply", data);
};

export const getMyLeaves = () => {
  return leaveAPI.get("/my");
};

// Admin APIs
export const getAllLeaves = () => {
  return leaveAPI.get("/all");
};

export const reviewLeave = (id, data) => {
  return leaveAPI.put(`/review/${id}`, data);
};

export default leaveAPI;