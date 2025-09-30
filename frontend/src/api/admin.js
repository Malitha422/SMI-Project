import axios from "axios";

// 🔹 BASE URL (set once)
const BASE_URL = "http://localhost:5000/api/admin";

const API = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

export const fetchUsers = () => API.get("/users");
export const approveStudent = (id) => API.put(`/approve-student/${id}`);
export const createLecturer = (data) => API.post("/create-lecturer", data);
export const createFinanceManager = (data) => API.post("/create-finance", data);
