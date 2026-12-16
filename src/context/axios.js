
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
    (error) => Promise.reject(error)
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

axiosInstance.interceptors.response.use(
    (response) => response,

    (error) => {
        // Le serveur a répondu avec une erreur
        if (error.response) {
            const status = error.response.status;

            if (status === 401) {
                error.userMessage =
                    "Votre session a expiré. Veuillez vous reconnecter.";

                console.warn("Session invalide ou expirée.");
            } else if (status === 403) {
                error.userMessage =
                    "Vous n'avez pas les autorisations nécessaires.";

                console.warn("Accès refusé.");
            } else if (status >= 500) {
                error.userMessage =
                    "Le serveur Goorco rencontre un problème. Veuillez réessayer dans quelques instants.";

                console.error(
                    "Erreur serveur API :",
                    status,
                    error.response.data
                );
            } else {
                error.userMessage =
                    error.response.data?.message ||
                    "Une erreur est survenue. Veuillez réessayer.";
            }
        }

        // Aucune réponse du serveur
        else if (error.request) {
            if (
                typeof navigator !== "undefined" &&
                !navigator.onLine
            ) {
                error.userMessage =
                    "Vous n'êtes pas connecté à Internet. Vérifiez votre connexion.";
            } else if (
                error.code === "ECONNABORTED" ||
                error.code === "ETIMEDOUT"
            ) {
                error.userMessage =
                    "Le serveur Goorco met trop de temps à répondre. Veuillez patienter et réessayer.";
            } else {
                error.userMessage =
                    "Impossible de contacter le serveur Goorco. Le serveur est peut-être en cours de démarrage. Réessayez dans quelques instants.";
            }

            console.error(
                "Erreur réseau API :",
                error.message,
                error.code
            );
        }

        // Erreur de configuration
        else {
            error.userMessage =
                "Une erreur inattendue est survenue. Veuillez réessayer.";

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
