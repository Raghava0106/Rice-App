import axios from "axios";

// withCredentials lets the httpOnly auth cookie travel with every request
const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

export default api;
