import axios from "axios";

const API_BASE_URL = "http://localhost:5000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor: adiciona o token JWT automaticamente
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: se token expirar/for inválido, limpa e manda pro login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401 || status === 422) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

// =====================
// AUTH API
// =====================
export const authApi = {
  // ✅ Backend espera: { email, senha }
  login: (email: string, senha: string) =>
    api.post("/api/auth/login", { email, senha }),

  me: () => api.get("/api/auth/me"),
};

// =====================
// PRODUCTS API
// =====================
export const productsApi = {
  list: () => api.get("/api/products"),

  getById: (id: number) => api.get(`/api/products/${id}`),

  create: (data: {
    nome: string;
    preco: number;
    quantidade: number;
    status: string;
    imagem?: string;
  }) => api.post("/api/products", data),

  update: (
    id: number,
    data: {
      nome?: string;
      preco?: number;
      quantidade?: number;
      status?: string;
      imagem?: string;
    }
  ) => api.put(`/api/products/${id}`, data),

  delete: (id: number) => api.delete(`/api/products/${id}`),
};

// =====================
// SALES API
// =====================
export const salesApi = {
  list: () => api.get("/api/sales"),

  // backend espera { items: [{ product_id, quantity }] }
  create: (items: { product_id: number; quantity: number }[]) =>
    api.post("/api/sales", { items }),
};
