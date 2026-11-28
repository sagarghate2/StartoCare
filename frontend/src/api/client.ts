import axios, { AxiosError, type AxiosInstance } from "axios";

const baseURL = (url: string | undefined, fallback: string) =>
  url?.replace(/\/$/, "") || fallback;

export const authEvents = new EventTarget();
export const USER_API_URL = baseURL(import.meta.env.VITE_USER_API_URL, "http://localhost:8082");

function createClient(url: string): AxiosInstance {
  const instance = axios.create({ baseURL: url, timeout: 15_000 });
  instance.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("startocare-token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ message?: string }>) => {
      if (error.response?.status === 401 && sessionStorage.getItem("startocare-token")) {
        authEvents.dispatchEvent(new Event("unauthorized"));
      }
      return Promise.reject(error);
    },
  );
  return instance;
}

export const userClient = createClient(USER_API_URL);
export const bookingClient = createClient(baseURL(import.meta.env.VITE_BOOKING_API_URL, "http://localhost:8083"));
export const paymentClient = createClient(baseURL(import.meta.env.VITE_PAYMENT_API_URL, "http://localhost:8084"));

export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string; details?: string[] }>(error)) {
    const data = error.response?.data;
    if (data?.message) return data.details?.length ? `${data.message}: ${data.details.join(", ")}` : data.message;
    if (error.code === "ECONNABORTED") return "The service took too long to respond. Please try again.";
    if (!error.response) return "Cannot connect to StartoCare services. Check the service URLs and CORS configuration.";
  }
  return error instanceof Error ? error.message : "Something went wrong. Please try again.";
}
