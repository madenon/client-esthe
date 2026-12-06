import axios from "axios";

// ============================================================
// CONFIGURATION AXIOS
// ============================================================

export const axiosInstance = axios.create({
  baseURL:
    import.meta.env.MODE === "development"
      ? "http://localhost:4000/api/v1"
      : "http://localhost:4000/api/v1",

  withCredentials: true,

  timeout: 120000,
});

// ============================================================
// CLERK TOKEN
// ============================================================

// On ne peut pas utiliser useAuth() directement ici.
// Le composant React va fournir getToken().
let clerkGetTokenFn = null;

export const setClerkTokenGetter = (getToken) => {
  clerkGetTokenFn = getToken;
};

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

axiosInstance.interceptors.request.use(
  async (config) => {
    try {
      // --------------------------------------------------------
      // Initialiser les headers
      // --------------------------------------------------------

      if (!config.headers) {
        config.headers = {};
      }

      // --------------------------------------------------------
      // Récupérer le token Clerk
      // --------------------------------------------------------

      if (clerkGetTokenFn) {
        const token = await clerkGetTokenFn();

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }

      return config;
    } catch (error) {
      console.error(
        "❌ Erreur lors de la récupération du token Clerk :",
        error
      );

      return Promise.reject(error);
    }
  },

  (error) => {
    return Promise.reject(error);
  }
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },

  async (error) => {
    // --------------------------------------------------------
    // Erreur d'authentification
    // --------------------------------------------------------

    if (error.response?.status === 401) {
      console.warn("🔒 Session Clerk invalide ou expirée.");
    }

    return Promise.reject(error);
  }
);