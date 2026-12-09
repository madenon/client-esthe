
import axios from "axios";

// ============================================================
// CONFIGURATION AXIOS
// ============================================================

const API_BASE_URL =
    import.meta.env.MODE === "development"
        ? "http://localhost:4000/api/v1"
        : "https://backend-goorco-full.onrender.com/api/v1";

export const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: 120000,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

// ============================================================
// CLERK TOKEN
// ============================================================

let clerkGetTokenFn = null;

export const setClerkTokenGetter = (getToken) => {
    clerkGetTokenFn =
        typeof getToken === "function" ? getToken : null;
};

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

axiosInstance.interceptors.request.use(
    async (config) => {
        try {
            if (clerkGetTokenFn) {
                const token = await clerkGetTokenFn();

                if (token) {
                    config.headers.Authorization = `Bearer ${token}`;
                } else {
                    delete config.headers.Authorization;
                }
            }

            return config;
        } catch (error) {
            console.error(
                "Erreur lors de la récupération du token Clerk :",
                error.message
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
    (response) => response,

    (error) => {
        if (error.response) {
            const status = error.response.status;

            if (status === 401) {
                console.warn(
                    "Session invalide ou expirée. Vérification de l'authentification nécessaire."
                );
            } else if (status === 403) {
                console.warn(
                    "Accès refusé : permissions insuffisantes."
                );
            } else if (status >= 500) {
                console.error(
                    "Erreur serveur API :",
                    status,
                    error.response.data
                );
            }
        } else if (error.request) {
            console.error(
                "Aucune réponse du serveur API :",
                error.message
            );
        } else {
            console.error(
                "Erreur de configuration Axios :",
                error.message
            );
        }

        return Promise.reject(error);
    }
);

// ============================================================
// EXPORT
// ============================================================

export default axiosInstance;
