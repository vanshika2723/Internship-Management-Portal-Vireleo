import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Certificate API
const certificateAPI = axios.create({
  baseURL: `${API_URL}/certificates`,
});

// Admin API
const adminAPI = axios.create({
  baseURL: `${API_URL}/admin`,
});

// Attach token automatically
const attachToken = (config) => {
  const token = localStorage.getItem("vimp_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
};

certificateAPI.interceptors.request.use(attachToken);
adminAPI.interceptors.request.use(attachToken);

// ================================
// ADMIN - INTERN LIST
// ================================
export const getActiveInterns = () => {
  return adminAPI.get("/interns");
};

// ================================
// ADMIN - COMPLETION APPROVAL
// ================================
export const approveInternshipCompletion = (id, data) => {
  return adminAPI.patch(`/approve-completion/${id}`, data);
};

// ================================
// ADMIN - CERTIFICATES
// ================================
export const getAllCertificates = () => {
  return certificateAPI.get("/all");
};

export const issueCertificate = (data) => {
  return certificateAPI.post("/issue", data);
};

export const revokeCertificate = (id, data) => {
  return certificateAPI.patch(`/revoke/${id}`, data);
};

export const downloadCertificate = (id) => {
  return certificateAPI.get(`/download/${id}`, {
    responseType: "blob",
  });
};

// ================================
// INTERN - MY CERTIFICATES
// ================================
export const getMyCertificates = () => {
  return certificateAPI.get("/my");
};

// ================================
// PUBLIC - VERIFY CERTIFICATE
// ================================
export const verifyCertificate = (certificateId) => {
  return axios.get(
    `${API_URL}/certificates/verify/${encodeURIComponent(certificateId)}`
  );
};

export default certificateAPI;