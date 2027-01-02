import axios from "axios";
const apiHost = typeof window === "undefined" ? "localhost" : window.location.hostname;
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || `http://${apiHost}:3001`;

export const axiosInstance = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});
