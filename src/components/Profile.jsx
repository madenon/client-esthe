import  { useEffect, useState } from "react";
import {
  User,
  Mail,
  Phone,
  Camera,
  Save,
  Loader2,
  ShieldCheck,
  CalendarDays,
  AtSign,
} from "lucide-react";
import { toast } from "react-hot-toast";

import { axiosInstance } from "../context/axios";
import { useAuth } from "../context/AuthContext";

const Profile = () => {
  const {
    user,
    isAuthenticated,
    isCheckingAuth,
    setAuthenticatedUser,
  } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    telephone: "",
    photo: "",
  });

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);

  // ============================================================
  // CHARGER LE PROFIL
  // ============================================================

  useEffect(() => {
    const loadProfile = async () => {
      if (isCheckingAuth) return;

      if (!isAuthenticated) {
        setLoadingProfile(false);
        return;
      }

      try {
        setLoadingProfile(true);

        const response = await axiosInstance.get("/auth/me");

        const currentUser =
          response?.data?.user ||
          response?.data?.data?.user ||
          null;

        if (!currentUser) {
          throw new Error(
            "Utilisateur introuvable dans la réponse."
          );
        }

        setFormData({
          name: currentUser.name || "",
          username: currentUser.username || "",
          email: currentUser.email || "",
          telephone: currentUser.telephone || "",
          photo: currentUser.photo || "",
        });

        // Mettre également à jour AuthContext
        if (setAuthenticatedUser) {
          setAuthenticatedUser(currentUser);
        }
      } catch (error) {
        console.error(
          "Erreur chargement profil:",
          error
        );

        toast.error(
          error?.response?.data?.message ||
            "Impossible de récupérer votre profil."
        );

        // Si le profil n'a pas pu être chargé,
        // on utilise quand même les données déjà présentes
        if (user) {
          setFormData({
            name: user.name || "",
            username: user.username || "",
            email: user.email || "",
            telephone: user.telephone || "",
            photo: user.photo || "",
          });
        }
      } finally {
        setLoadingProfile(false);
      }
    };

    loadProfile();
  }, [
    isAuthenticated,
    isCheckingAuth,
    setAuthenticatedUser,
    user,
  ]);

  // ============================================================
  // CHANGEMENT CHAMP
  // ============================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ============================================================
  // PHOTO
  // ============================================================

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(
        "Veuillez sélectionner une image valide."
      );
      return;
    }

    const maxSize = 5 * 1024 * 1024;

    if (file.size > maxSize) {
      toast.error(
        "La photo ne doit pas dépasser 5 Mo."
      );
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setFormData((previous) => ({
        ...previous,
        photo: reader.result,
      }));
    };

    reader.readAsDataURL(file);
  };

  // ============================================================
  // SAUVEGARDER
  // ============================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      const payload = {
        name: formData.name.trim(),
        username: formData.username.trim(),
        email: formData.email.trim(),
        telephone: formData.telephone.trim(),
        photo: formData.photo,
      };

      const response = await axiosInstance.put(
        "/auth/user",
        payload
      );

      const updatedUser =
        response?.data?.user ||
        response?.data?.data?.user ||
        null;

      if (!updatedUser) {
        throw new Error(
          "Utilisateur mis à jour introuvable."
        );
      }

      // Mettre à jour AuthContext
      if (setAuthenticatedUser) {
        setAuthenticatedUser(updatedUser);
      }

      // Mettre le formulaire à jour avec
      // la réponse réelle du serveur
      setFormData({
        name: updatedUser.name || "",
        username: updatedUser.username || "",
        email: updatedUser.email || "",
        telephone: updatedUser.telephone || "",
        photo: updatedUser.photo || "",
      });

      toast.success(
        response?.data?.message ||
          "Profil mis à jour avec succès."
      );
    } catch (error) {
      console.error(
        "Erreur mise à jour profil:",
        error
      );

      const message =
        error?.response?.data?.message ||
        "Impossible de mettre à jour votre profil.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // INITIALISATION
  // ============================================================

  if (isCheckingAuth || loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Chargement de votre profil...</span>
        </div>
      </div>
    );
  }

  // ============================================================
  // NON CONNECTÉ
  // ============================================================

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center max-w-md w-full shadow-sm">
          <ShieldCheck className="w-12 h-12 mx-auto text-slate-400 mb-4" />

          <h1 className="text-xl font-bold text-slate-900">
            Connexion requise
          </h1>

          <p className="mt-2 text-slate-500">
            Vous devez être connecté pour accéder
            à votre profil.
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // PROFIL
  // ============================================================

  const initials =
    formData.name
      ?.trim()
      ?.split(" ")
      ?.filter(Boolean)
      ?.slice(0, 2)
      ?.map((word) => word[0]?.toUpperCase())
      ?.join("") || "U";

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
            Mon profil
          </h1>

          <p className="mt-2 text-slate-500">
            Gérez vos informations personnelles et
            les informations de votre compte.
          </p>
        </div>

        {/* =====================================================
            CARD
        ====================================================== */}

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden"
        >

          {/* ===================================================
              PROFIL HEADER
          ==================================================== */}

          <div className="p-6 md:p-8 border-b border-slate-200">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">

              {/* PHOTO */}

              <div className="relative">

                <div className="w-28 h-28 rounded-full overflow-hidden bg-slate-100 border-4 border-white shadow-md flex items-center justify-center">

                  {formData.photo ? (
                    <img
                      src={formData.photo}
                      alt={formData.name || "Photo de profil"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-bold text-slate-500">
                      {initials}
                    </span>
                  )}

                </div>

                <label
                  htmlFor="photo"
                  className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center cursor-pointer hover:bg-slate-700 transition"
                >
                  <Camera className="w-5 h-5" />

                  <input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>

              </div>

              {/* INFORMATIONS */}

              <div className="text-center sm:text-left">
                <h2 className="text-xl font-bold text-slate-900">
                  {formData.name || "Utilisateur"}
                </h2>

                {formData.username && (
                  <p className="text-slate-500 mt-1">
                    @{formData.username}
                  </p>
                )}

                {user?.role && (
                  <div className="inline-flex items-center gap-2 mt-3 px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    {user.role}
                  </div>
                )}
              </div>

            </div>
          </div>

          {/* ===================================================
              INFORMATIONS PERSONNELLES
          ==================================================== */}

          <div className="p-6 md:p-8">

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-slate-900">
                Informations personnelles
              </h3>

              <p className="text-sm text-slate-500 mt-1">
                Modifiez les informations que vous
                souhaitez mettre à jour.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* NOM */}

              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Nom complet
                </label>

                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                    placeholder="Votre nom"
                  />
                </div>
              </div>

              {/* USERNAME */}

              <div>
                <label
                  htmlFor="username"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Nom d'utilisateur
                </label>

                <div className="relative">
                  <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={formData.username}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                    placeholder="nom_utilisateur"
                  />
                </div>
              </div>

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Adresse email
                </label>

                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                    placeholder="vous@example.com"
                  />
                </div>
              </div>

              {/* TELEPHONE */}

              <div>
                <label
                  htmlFor="telephone"
                  className="block text-sm font-medium text-slate-700 mb-2"
                >
                  Téléphone
                </label>

                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />

                  <input
                    id="telephone"
                    name="telephone"
                    type="tel"
                    value={formData.telephone}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900"
                    placeholder="+212..."
                  />
                </div>
              </div>

            </div>

            {/* =================================================
                INFOS COMPTE
            ================================================== */}

            <div className="mt-8 pt-8 border-t border-slate-200">

              <h3 className="text-lg font-semibold text-slate-900 mb-5">
                Informations du compte
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* ROLE */}

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-slate-500" />

                    <div>
                      <p className="text-xs text-slate-500">
                        Rôle
                      </p>

                      <p className="font-medium text-slate-900 capitalize">
                        {user?.role || "Utilisateur"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* DATE */}

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-3">
                    <CalendarDays className="w-5 h-5 text-slate-500" />

                    <div>
                      <p className="text-xs text-slate-500">
                        Membre depuis
                      </p>

                      <p className="font-medium text-slate-900">
                        {user?.createdAt
                          ? new Date(
                              user.createdAt
                            ).toLocaleDateString(
                              "fr-FR",
                              {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              }
                            )
                          : "—"}
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>

          {/* ===================================================
              FOOTER
          ==================================================== */}

          <div className="px-6 md:px-8 py-5 bg-slate-50 border-t border-slate-200 flex justify-end">

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Enregistrement...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Enregistrer les modifications
                </>
              )}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
};

export default Profile;