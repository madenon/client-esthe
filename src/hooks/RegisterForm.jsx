
// src/components/auth/RegisterForm.jsx

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  useForm,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  BriefcaseBusiness,
  UserRound,
  Loader2,
  Check,
} from "lucide-react";

import toast from "react-hot-toast";

import { useAuth } from "../context/AuthContext";
import { registerSchema } from "./register";


// ============================================================
// REGISTER FORM
// ============================================================

const RegisterForm = () => {
  const navigate = useNavigate();

  const {
    signup,
    isAuthenticated,
  } = useAuth();

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  // ==========================================================
  // REACT HOOK FORM
  // ==========================================================

  const {
    register,
    handleSubmit,
    watch,
    formState: {
      errors,
    },
  } = useForm({
    resolver: zodResolver(registerSchema),

    defaultValues: {
      name: "",
      username: "",
      email: "",
      telephone: "",
      password: "",
      confirmPassword: "",
      acceptTerms: false,
      role: "candidat",
    },

    mode: "onTouched",
  });

  const selectedRole = watch("role");

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const onSubmit = async (formData) => {
    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      // ======================================================
      // IMPORTANT
      // ======================================================
      //
      // Ces deux champs restent uniquement côté frontend :
      //
      // confirmPassword
      // acceptTerms
      //
      // Ils ne sont PAS envoyés au backend.
      //
      // ======================================================

      const {
        confirmPassword,
        acceptTerms,
        ...signupData
      } = formData;

      console.log(
        "📤 Données envoyées au backend :",
        signupData
      );

      // ======================================================
      // INSCRIPTION
      // ======================================================

      await signup(signupData);

      toast.success(
        "Votre compte a été créé avec succès !"
      );

      // ======================================================
      // REDIRECTION
      // ======================================================

      navigate("/", {
        replace: true,
      });

    } catch (error) {
      console.error(
        "❌ Erreur inscription :",
        error
      );

      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Une erreur est survenue lors de l'inscription.";

      toast.error(message);

    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================================
  // INPUT ERROR
  // ==========================================================

  const inputClass = (field) =>
    `
      w-full
      rounded-xl
      border
      bg-white
      px-4
      py-3
      pl-11
      text-sm
      text-slate-900
      outline-none
      transition-all
      placeholder:text-slate-400
      ${
        errors[field]
          ? "border-red-500 focus:ring-2 focus:ring-red-500/20"
          : "border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
      }
    `;

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-50 font-montserrat">

      {/* ======================================================
          CONTAINER
      ====================================================== */}

      <div className="min-h-screen flex items-center justify-center px-4 py-10">

        <div className="w-full max-w-2xl">

          {/* ==================================================
              CARD
          ================================================== */}

          <div className="overflow-hidden rounded-3xl bg-white shadow-2xl border border-slate-100">

            {/* =================================================
                HEADER
            ================================================= */}

            <div className="bg-black px-6 py-8 text-center sm:px-10">

              <Link
                to="/"
                className="inline-flex items-center justify-center mb-5"
              >
                <img
                  src="/hero.png"
                  alt="Goorco"
                  className="h-16 w-16 object-contain"
                />
              </Link>

              <h1 className="font-poppins text-2xl font-bold text-white sm:text-3xl">
                Créer votre compte
              </h1>

              <p className="mt-2 text-sm text-slate-300">
                Rejoignez Goorco et développez vos opportunités.
              </p>

            </div>

            {/* =================================================
                FORM
            ================================================= */}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-6 p-6 sm:p-10"
            >

              {/* ==============================================
                  ROLE
              ============================================== */}

              <div>

                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Je suis
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  {/* CANDIDAT */}

                  <label
                    className={`
                      cursor-pointer rounded-2xl border-2 p-4 transition-all
                      ${
                        selectedRole === "candidat"
                          ? "border-blue-500 bg-blue-50"
                          : "border-slate-200 hover:border-blue-300"
                      }
                    `}
                  >

                    <input
                      type="radio"
                      value="candidat"
                      {...register("role")}
                      className="sr-only"
                    />

                    <div className="flex items-center gap-3">

                      <div
                        className={`
                          flex h-11 w-11 items-center justify-center rounded-xl
                          ${
                            selectedRole === "candidat"
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-500"
                          }
                        `}
                      >
                        <UserRound size={21} />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-900">
                          Candidat
                        </p>

                        <p className="text-xs text-slate-500">
                          Je recherche un emploi
                        </p>
                      </div>

                    </div>

                  </label>

                  {/* RECRUTEUR */}

                  <label
                    className={`
                      cursor-pointer rounded-2xl border-2 p-4 transition-all
                      ${
                        selectedRole === "recruteur"
                          ? "border-pink-500 bg-pink-50"
                          : "border-slate-200 hover:border-pink-300"
                      }
                    `}
                  >

                    <input
                      type="radio"
                      value="recruteur"
                      {...register("role")}
                      className="sr-only"
                    />

                    <div className="flex items-center gap-3">

                      <div
                        className={`
                          flex h-11 w-11 items-center justify-center rounded-xl
                          ${
                            selectedRole === "recruteur"
                              ? "bg-pink-500 text-white"
                              : "bg-slate-100 text-slate-500"
                          }
                        `}
                      >
                        <BriefcaseBusiness size={21} />
                      </div>

                      <div>
                        <p className="font-semibold text-slate-900">
                          Recruteur
                        </p>

                        <p className="text-xs text-slate-500">
                          Je recrute des candidats
                        </p>
                      </div>

                    </div>

                  </label>

                </div>

                {errors.role && (
                  <p className="mt-2 text-xs text-red-500">
                    {errors.role.message}
                  </p>
                )}

              </div>

              {/* ==============================================
                  NOM + USERNAME
              ============================================== */}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* NOM */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Nom complet
                  </label>

                  <div className="relative">

                    <User
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      placeholder="Votre nom"
                      autoComplete="name"
                      {...register("name")}
                      className={inputClass("name")}
                    />

                  </div>

                  {errors.name && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.name.message}
                    </p>
                  )}

                </div>

                {/* USERNAME */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Nom d'utilisateur
                    <span className="ml-1 font-normal text-slate-400">
                      (optionnel)
                    </span>
                  </label>

                  <div className="relative">

                    <UserRound
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="text"
                      placeholder="Ex: goorco123"
                      autoComplete="username"
                      {...register("username")}
                      className={inputClass("username")}
                    />

                  </div>

                  {errors.username && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.username.message}
                    </p>
                  )}

                </div>

              </div>

              {/* ==============================================
                  EMAIL
              ============================================== */}

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Adresse email
                </label>

                <div className="relative">

                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    placeholder="vous@example.com"
                    autoComplete="email"
                    {...register("email")}
                    className={inputClass("email")}
                  />

                </div>

                {errors.email && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.email.message}
                  </p>
                )}

              </div>

              {/* ==============================================
                  TELEPHONE
              ============================================== */}

              <div>

                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Téléphone
                  <span className="ml-1 font-normal text-slate-400">
                    (optionnel)
                  </span>
                </label>

                <div className="relative">

                  <Phone
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="tel"
                    placeholder="+225 07 00 00 00 00"
                    autoComplete="tel"
                    {...register("telephone")}
                    className={inputClass("telephone")}
                  />

                </div>

                {errors.telephone && (
                  <p className="mt-1.5 text-xs text-red-500">
                    {errors.telephone.message}
                  </p>
                )}

              </div>

              {/* ==============================================
                  PASSWORD
              ============================================== */}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                {/* PASSWORD */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Mot de passe
                  </label>

                  <div className="relative">

                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="••••••••"
                      autoComplete="new-password"
                      {...register("password")}
                      className={`${inputClass("password")} pr-11`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          !showPassword
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>

                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.password.message}
                    </p>
                  )}

                </div>

                {/* CONFIRM PASSWORD */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Confirmer le mot de passe
                  </label>

                  <div className="relative">

                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      placeholder="••••••••"
                      autoComplete="new-password"
                      {...register(
                        "confirmPassword"
                      )}
                      className={`${inputClass("confirmPassword")} pr-11`}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>

                  {errors.confirmPassword && (
                    <p className="mt-1.5 text-xs text-red-500">
                      {errors.confirmPassword.message}
                    </p>
                  )}

                </div>

              </div>

              {/* ==============================================
                  CONDITIONS
              ============================================== */}

              <div>

                <label className="flex cursor-pointer items-start gap-3">

                  <input
                    type="checkbox"
                    {...register("acceptTerms")}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />

                  <span className="text-sm leading-6 text-slate-600">
                    J'accepte les{" "}
                    <Link
                      to="/conditions"
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      conditions d'utilisation
                    </Link>{" "}
                    et la{" "}
                    <Link
                      to="/confidentialite"
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      politique de confidentialité
                    </Link>
                    .
                  </span>

                </label>

                {errors.acceptTerms && (
                  <p className="mt-2 text-xs text-red-500">
                    {errors.acceptTerms.message}
                  </p>
                )}

              </div>

              {/* ==============================================
                  SUBMIT
              ============================================== */}

              <button
                type="submit"
                disabled={isSubmitting}
                className="
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-blue-600
                  px-6
                  py-3.5
                  font-poppins
                  text-sm
                  font-bold
                  text-white
                  shadow-lg
                  shadow-blue-600/20
                  transition-all
                  hover:bg-blue-700
                  hover:shadow-xl
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                "
              >

                {isSubmitting ? (
                  <>
                    <Loader2
                      size={19}
                      className="animate-spin"
                    />

                    Création du compte...
                  </>
                ) : (
                  <>
                    <Check size={19} />

                    Créer mon compte
                  </>
                )}

              </button>

              {/* ==============================================
                  LOGIN
              ============================================== */}

              <p className="text-center text-sm text-slate-500">

                Vous avez déjà un compte ?{" "}

                <Link
                  to="/login"
                  className="font-bold text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Se connecter
                </Link>

              </p>

            </form>

          </div>

        </div>

      </div>

    </div>
  );
};

export default RegisterForm;

