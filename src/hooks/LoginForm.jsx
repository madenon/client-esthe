
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  LogIn,
  Loader2,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { loginSchema } from "./register";

const LoginForm = () => {
  const navigate = useNavigate();

  const { login, isLoading } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data) => {
    try {
      await login(data);

      toast.success("Connexion réussie !");

      navigate("/");
    } catch (error) {
      console.error("Erreur connexion :", error);

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Impossible de vous connecter.";

      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Logo / titre */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3">
            <img
              src="/hero.png"
              alt="Goorco"
              className="h-14 w-14 object-contain"
            />

            <div className="text-left">
              <div className="text-3xl font-montserrat font-bold">
                <span className="text-blue-600">Goor</span>
                <span className="text-pink-500">co</span>
              </div>

              <p className="text-xs text-slate-500 font-poppins">
                Coiffure Esthétique Opportunité
              </p>
            </div>
          </Link>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 p-6 sm:p-8">
          {/* Header */}
          <div className="mb-7">
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
              <LogIn className="w-6 h-6 text-blue-600" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-montserrat font-bold text-slate-900">
              Bon retour !
            </h1>

            <p className="mt-2 text-sm text-slate-500 font-poppins">
              Connectez-vous à votre compte Goorco.
            </p>
          </div>

          {/* Formulaire */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-montserrat font-semibold text-slate-700 mb-2"
              >
                Adresse email
              </label>

              <div className="relative">
                <Mail
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={19}
                />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="exemple@email.com"
                  {...register("email")}
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 outline-none transition
                    ${
                      errors.email
                        ? "border-red-400 focus:ring-2 focus:ring-red-100"
                        : "border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    }`}
                />
              </div>

              {errors.email && (
                <p className="mt-1.5 text-xs text-red-500 font-poppins">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Mot de passe */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="password"
                  className="block text-sm font-montserrat font-semibold text-slate-700"
                >
                  Mot de passe
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-poppins font-medium text-blue-600 hover:text-blue-700 transition"
                >
                  Mot de passe oublié ?
                </Link>
              </div>

              <div className="relative">
                <Lock
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={19}
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Votre mot de passe"
                  {...register("password")}
                  className={`w-full pl-10 pr-12 py-3 rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 outline-none transition
                    ${
                      errors.password
                        ? "border-red-400 focus:ring-2 focus:ring-red-100"
                        : "border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1.5 text-xs text-red-500 font-poppins">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Bouton connexion */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-montserrat font-semibold transition shadow-lg shadow-blue-600/20"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Connexion...
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Se connecter
                </>
              )}
            </button>
          </form>

          {/* Séparation */}
          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px bg-slate-200" />

            <span className="text-xs text-slate-400 font-poppins">
              OU
            </span>

            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Inscription */}
          <div className="text-center">
            <p className="text-sm text-slate-500 font-poppins">
              Vous n'avez pas encore de compte ?
            </p>

            <Link
              to="/register"
              className="inline-block mt-2 text-sm font-montserrat font-semibold text-pink-500 hover:text-pink-600 transition"
            >
              Créer un compte
            </Link>
          </div>
        </div>

        {/* Retour accueil */}
        <div className="text-center mt-6">
          <Link
            to="/"
            className="text-sm text-slate-500 hover:text-slate-700 font-poppins transition"
          >
            ← Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;

