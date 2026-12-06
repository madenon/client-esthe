
import {
  createContext,
  useContext,
  useEffect,
  useState,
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

        console.log(
          "Response :",
          response.data
        );

        console.log(
          "User :",
          currentUser
        );

        console.log(
          "User ID :",
          currentUser?.id
        );

        console.log(
          "Role :",
          currentUser?.role
        );

        console.log(
          "Admin :",
          currentUser?.isAdmin
        );

        console.log(
          "=============================="
        );

        return currentUser;
      } catch (error) {
        // ----------------------------------------------------
        // PAS CONNECTÉ
        // ----------------------------------------------------

        if (
          error?.response?.status === 401
        ) {
          console.log(
            "ℹ️ Aucun utilisateur connecté."
          );

          return null;
        }

        console.error(
          "❌ Erreur /auth/me :",
          error?.response?.data ||
            error?.message ||
            error
        );

        return null;
      }
    },

    // --------------------------------------------------------
    // NE PAS EXÉCUTER APRÈS LOGOUT
    // --------------------------------------------------------

    enabled: !logoutStarted,

    retry: false,

    // Évite de refaire /auth/me inutilement
    refetchOnWindowFocus: false,

    // L'utilisateur reste frais pendant 1 minute
    staleTime: 60_000,
  });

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
  }, [
    refreshUser,
    logoutStarted,
  ]);

  // ==========================================================
  // METTRE USER DANS REACT QUERY
  // ==========================================================

  const setAuthenticatedUser = (newUser) => {
    if (!newUser) {
      return;
    }

    if (logoutStarted) {
      return;
    }

    queryClient.setQueryData(
      AUTH_QUERY_KEY,
      newUser
    );
  };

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
      const response =
        await axiosInstance.post(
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

      if (
        !response?.data?.success
      ) {
        throw new Error(
          response?.data?.message ||
            "Impossible de créer le compte."
        );
      }

      const newUser =
        extractUser(response);

      if (!newUser) {
        throw new Error(
          "Compte créé mais les informations utilisateur sont introuvables."
        );
      }

      // ------------------------------------------------------
      // METTRE USER DANS REACT QUERY
      // ------------------------------------------------------

      setAuthenticatedUser(
        newUser
      );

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
        "❌ Signup :",
        error?.response?.data ||
          error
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
      const response =
        await axiosInstance.post(
          "/auth/login",
          {
            email,
            password,
          }
        );

      if (
        !response?.data?.success
      ) {
        throw new Error(
          response?.data?.message ||
            "Impossible de se connecter."
        );
      }

      const loggedUser =
        extractUser(response);

      if (!loggedUser) {
        throw new Error(
          "Connexion réussie mais les informations utilisateur sont introuvables."
        );
      }

      // ------------------------------------------------------
      // METTRE USER DANS REACT QUERY
      // ------------------------------------------------------

      setAuthenticatedUser(
        loggedUser
      );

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
        "❌ Login :",
        error?.response?.data ||
          error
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

    try {
      console.log(
        "🚪 Déconnexion..."
      );

      // ------------------------------------------------------
      // BLOQUER IMMÉDIATEMENT LES REQUÊTES AUTH
      // ------------------------------------------------------

      setLogoutStarted(true);

      // ------------------------------------------------------
      // SUPPRIMER LE COOKIE CÔTÉ BACKEND
      // ------------------------------------------------------

      try {
        await axiosInstance.post(
          "/auth/logout"
        );

        console.log(
          "✅ Cookie JWT supprimé."
        );
      } catch (error) {
        console.warn(
          "⚠️ Impossible de contacter /auth/logout :",
          error?.response?.data ||
            error?.message
        );
      }

      // ------------------------------------------------------
      // SUPPRIMER USER DE REACT QUERY
      // ------------------------------------------------------

      queryClient.setQueryData(
        AUTH_QUERY_KEY,
        null
      );

      queryClient.removeQueries({
        queryKey: AUTH_QUERY_KEY,
      });

      // ------------------------------------------------------
      // REDIRECTION
      // ------------------------------------------------------

      window.location.replace(
        "/login"
      );
    } catch (error) {
      console.error(
        "❌ Erreur logout :",
        error
      );

      queryClient.setQueryData(
        AUTH_QUERY_KEY,
        null
      );

      queryClient.removeQueries({
        queryKey: AUTH_QUERY_KEY,
      });

      window.location.replace(
        "/login"
      );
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
    isOffline;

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

        isSignedIn:
          isAuthenticated,

        isAuthenticated,

        isAuthReady,

        // ====================================================
        // ROLE
        // ====================================================

        role:
          user?.role ?? null,

        isCandidate:
          user?.role ===
          "candidat",

        isRecruiter:
          user?.role ===
          "recruteur",

        isAdmin:
          user?.isAdmin === true,

        // ====================================================
        // NETWORK
        // ====================================================

        isOffline,

        // ====================================================
        // LOADING
        // ====================================================

        isLoading:
          isCheckingAuth,

        isCheckingAuth,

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
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth doit être utilisé à l'intérieur de AuthProvider."
    );
  }

  return context;
};

