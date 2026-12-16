
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { axiosInstance } from "./axios";

// ============================================================
// CONTEXT
// ============================================================

const AuthContext = createContext(null);

const AUTH_QUERY_KEY = ["authUser"];

// ============================================================
// HELPER
// ============================================================

const extractUser = (response) => {
  return (
    response?.data?.user ||
    response?.data?.data?.user ||
    null
  );
};

// ============================================================
// HELPER : DIAGNOSTIC ERREUR
// ============================================================

const getErrorDetails = (error) => {
  return {
    message: error?.message || "Erreur inconnue",
    code: error?.code || null,
    status: error?.response?.status || null,
    response: error?.response?.data || null,
    url: error?.config?.url || null,
    method: error?.config?.method || null,
    online:
      typeof navigator !== "undefined"
        ? navigator.onLine
        : null,
    hasResponse: !!error?.response,
  };
};

// ============================================================
// PROVIDER
// ============================================================

export const AuthProvider = ({ children }) => {
  const queryClient = useQueryClient();

  // ==========================================================
  // STATE
  // ==========================================================

  const [logoutStarted, setLogoutStarted] = useState(false);

  const [isOffline, setIsOffline] = useState(
    typeof navigator !== "undefined"
      ? !navigator.onLine
      : false
  );

  // ==========================================================
  // AUTHENTIFICATION
  // ==========================================================

  const {
    data: user = null,
    isLoading: isCheckingAuth,
    isError,
    error: authError,
    refetch: refreshUser,
  } = useQuery({
    queryKey: AUTH_QUERY_KEY,

    // --------------------------------------------------------
    // RÉCUPÉRER L'UTILISATEUR
    // --------------------------------------------------------

    queryFn: async () => {
      if (logoutStarted) {
        return null;
      }

      try {
        const response = await axiosInstance.get(
          "/auth/me"
        );

        const currentUser = extractUser(response);

        console.log(
          "========== AUTH /ME =========="
        );

        console.log("Response :", response.data);
        console.log("User :", currentUser);
        console.log("User ID :", currentUser?.id);
        console.log("Role :", currentUser?.role);
        console.log("Admin :", currentUser?.isAdmin);

        console.log(
          "=============================="
        );

        setIsOffline(false);

        return currentUser;

      } catch (error) {

        // ----------------------------------------------------
        // UTILISATEUR NON CONNECTÉ
        // ----------------------------------------------------

        if (error?.response?.status === 401) {
          console.log(
            "ℹ️ Aucun utilisateur connecté (401)."
          );

          return null;
        }

        // ----------------------------------------------------
        // ERREUR RÉSEAU / CORS / SERVEUR
        // ----------------------------------------------------

        const details = getErrorDetails(error);

        console.error(
          "❌ ERREUR AUTH /ME",
          details
        );

        if (
          typeof navigator !== "undefined" &&
          !navigator.onLine
        ) {
          setIsOffline(true);
        }

        // Important : React Query doit connaître l'erreur.
        throw error;
      }
    },

    // --------------------------------------------------------
    // CONFIGURATION
    // --------------------------------------------------------

    enabled: !logoutStarted,

    retry: false,

    refetchOnWindowFocus: false,

    staleTime: 60_000,
  });

  // ==========================================================
  // IDENTIFICATION ERREUR RÉSEAU
  // ==========================================================

  const isNetworkError =
    isError &&
    (
      !authError?.response ||
      authError?.code === "ERR_NETWORK" ||
      authError?.code === "ECONNABORTED"
    );

  // ==========================================================
  // ONLINE / OFFLINE
  // ==========================================================

  useEffect(() => {

    const handleOnline = () => {
      console.log("🌐 Internet disponible.");

      setIsOffline(false);

      if (!logoutStarted) {
        refreshUser();
      }
    };

    const handleOffline = () => {
      console.log("📴 Internet indisponible.");

      setIsOffline(true);
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };

  }, [refreshUser, logoutStarted]);

  // ==========================================================
  // METTRE USER DANS REACT QUERY
  // ==========================================================

  const setAuthenticatedUser = useCallback(
    (newUser) => {

      if (!newUser || logoutStarted) {
        return;
      }

      queryClient.setQueryData(
        AUTH_QUERY_KEY,
        newUser
      );

      setIsOffline(false);

    },
    [queryClient, logoutStarted]
  );

  // ==========================================================
  // SIGNUP
  // ==========================================================

  const signup = async ({
    name,
    username,
    email,
    password,
    telephone,
    role,
  }) => {

    if (logoutStarted) {
      return null;
    }

    try {

      const response = await axiosInstance.post(
        "/auth/signup",
        {
          name,
          username,
          email,
          password,
          telephone,
          role,
        }
      );

      if (!response?.data?.success) {
        throw new Error(
          response?.data?.message ||
          "Impossible de créer le compte."
        );
      }

      const newUser = extractUser(response);

      if (!newUser) {
        throw new Error(
          "Compte créé mais les informations utilisateur sont introuvables."
        );
      }

      setAuthenticatedUser(newUser);

      console.log(
        "✅ Inscription réussie :",
        newUser
      );

      return {
        ...response.data,
        user: newUser,
      };

    } catch (error) {

      console.error(
        "❌ ERREUR SIGNUP",
        getErrorDetails(error)
      );

      throw error;
    }
  };

  // ==========================================================
  // LOGIN
  // ==========================================================

  const login = async ({
    email,
    password,
  }) => {

    if (logoutStarted) {
      return null;
    }

    try {

      const response = await axiosInstance.post(
        "/auth/login",
        {
          email,
          password,
        }
      );

      if (!response?.data?.success) {
        throw new Error(
          response?.data?.message ||
          "Impossible de se connecter."
        );
      }

      const loggedUser = extractUser(response);

      if (!loggedUser) {
        throw new Error(
          "Connexion réussie mais les informations utilisateur sont introuvables."
        );
      }

      setAuthenticatedUser(loggedUser);

      console.log(
        "✅ Connexion réussie :",
        loggedUser
      );

      return {
        ...response.data,
        user: loggedUser,
      };

    } catch (error) {

      console.error(
        "❌ ERREUR LOGIN",
        getErrorDetails(error)
      );

      throw error;
    }
  };

  // ==========================================================
  // LOGOUT
  // ==========================================================

  const logout = async () => {

    if (logoutStarted) {
      return;
    }

    console.log("🚪 Déconnexion...");

    // Bloquer les nouvelles requêtes auth
    setLogoutStarted(true);

    try {

      await axiosInstance.post(
        "/auth/logout"
      );

      console.log(
        "✅ Cookie JWT supprimé côté serveur."
      );

    } catch (error) {

      console.warn(
        "⚠️ Erreur pendant /auth/logout",
        getErrorDetails(error)
      );

    } finally {

      // Supprimer les données utilisateur
      queryClient.setQueryData(
        AUTH_QUERY_KEY,
        null
      );

      queryClient.removeQueries({
        queryKey: AUTH_QUERY_KEY,
      });

      // Redirection
      window.location.replace("/login");
    }
  };

  // ==========================================================
  // AUTHENTIFICATION
  // ==========================================================

  const isAuthenticated =
    !logoutStarted &&
    !!user;

  // ==========================================================
  // AUTH READY
  // ==========================================================

  const isAuthReady =
    !isCheckingAuth ||
    !!user ||
    isOffline ||
    logoutStarted;

  // ==========================================================
  // PROVIDER
  // ==========================================================

  return (
    <AuthContext.Provider
      value={{

        // ====================================================
        // USER
        // ====================================================

        user,

        // ====================================================
        // AUTH
        // ====================================================

        isSignedIn: isAuthenticated,

        isAuthenticated,

        isAuthReady,

        // ====================================================
        // ROLE
        // ====================================================

        role: user?.role ?? null,

        isCandidate:
          user?.role === "candidat",

        isRecruiter:
          user?.role === "recruteur",

        isAdmin:
          user?.isAdmin === true,

        // ====================================================
        // NETWORK
        // ====================================================

        isOffline,

        isNetworkError,

        // ====================================================
        // LOADING
        // ====================================================

        isLoading: isCheckingAuth,

        isCheckingAuth,

        // ====================================================
        // ERROR
        // ====================================================

        isError,

        authError,

        // ====================================================
        // ACTIONS
        // ====================================================

        signup,

        login,

        logout,

        refreshUser,

        setAuthenticatedUser,

      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ============================================================
// HOOK
// ============================================================

export const useAuth = () => {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth doit être utilisé à l'intérieur de AuthProvider."
    );
  }

  return context;
};
