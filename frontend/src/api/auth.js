import axios from "axios";

// 🔹 BASE URL (set once)
const BASE_URL = "http://localhost:5000/api/auth";

const API = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

export const registerStudent = (data) => API.post("/register-student", data);
export const login = (data) => API.post("/login", data);
export const changePassword = (data) => API.put("/change-password", data);
