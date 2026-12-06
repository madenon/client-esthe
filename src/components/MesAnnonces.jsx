import { useEffect, useState } from "react";
import {
  Megaphone,
  MapPin,
  BriefcaseBusiness,
  ChevronRight,
  Trash2,
  Plus,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Building2,
  BedDouble,
  Crown,
  X,
  Send,
  Loader2,
  MessageCircle,
  Phone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { axiosInstance } from "../context/axios";

// ==============================================================
// LIBELLÉS DES CHAMPS POUR LES ERREURS DE VALIDATION BACKEND
// ==============================================================
// Utilisé pour transformer les clés techniques (whatsapp, title...)
// renvoyées par le backend en labels lisibles pour l'utilisateur.

const LABELS_CHAMPS = {
  zone: "Zone",
  location: "Localisation",
  category: "Catégorie",
  title: "Titre",
  description: "Description",
  salary: "Rémunération",
  whatsapp: "WhatsApp",
  number: "Téléphone",
};

const MesAnnonces = () => {
  // ==========================================================
  // ÉTATS
  // ==========================================================

  const [offres, setOffres] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  // Formulaire
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const [formData, setFormData] = useState({
    zone: "",
    location: "",
    category: "",
    title: "",
    description: "",
    salary: "",
    whatsapp: "",
    number: "",
    isUrgent: false,
    hasDortoir: false,
    isPremium: false,
    isPublish: true,
  });

  // ==========================================================
  // RÉCUPÉRER MES ANNONCES
  // ==========================================================

  const fetchMesAnnonces = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await axiosInstance.get("/offres/my");

      const data = response?.data;

      const annonces = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.offres)
        ? data.offres
        : Array.isArray(data?.results)
        ? data.results
        : [];

      setOffres(annonces);
    } catch (err) {
      console.error("Erreur récupération des annonces :", err);

      setError(
        err?.response?.data?.message ||
          "Impossible de récupérer vos annonces."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // ==========================================================
  // CHARGEMENT
  // ==========================================================

  useEffect(() => {
    fetchMesAnnonces();
  }, []);

  // ==========================================================
  // OUVRIR LE FORMULAIRE
  // ==========================================================

  const handleOpenForm = () => {
    setFormError("");
    setFormSuccess("");
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================================
  // FERMER LE FORMULAIRE
  // ==========================================================

  const handleCloseForm = () => {
    if (isSubmitting) return;

    setShowForm(false);
    setFormError("");
    setFormSuccess("");
  };

  // ==========================================================
  // CHANGEMENT DES CHAMPS
  // ==========================================================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (formError) {
      setFormError("");
    }

    if (formSuccess) {
      setFormSuccess("");
    }
  };

  // ==========================================================
  // SOUMETTRE UNE ANNONCE
  // ==========================================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");
    setFormSuccess("");

    // ------------------------------------------
    // VALIDATION FRONTEND
    // ------------------------------------------

    if (!formData.zone.trim()) {
      setFormError("La zone est requise.");
      return;
    }

    if (!formData.location.trim()) {
      setFormError("La localisation est requise.");
      return;
    }

    if (!formData.category.trim()) {
      setFormError("La catégorie est requise.");
      return;
    }

    if (!formData.title.trim()) {
      setFormError("Le titre est requis.");
      return;
    }

    if (formData.title.trim().length < 3) {
      setFormError("Le titre doit contenir au moins 3 caractères.");
      return;
    }

    if (!formData.description.trim()) {
      setFormError("La description est requise.");
      return;
    }

    if (formData.description.trim().length < 10) {
      setFormError(
        "La description doit contenir au moins 10 caractères."
      );
      return;
    }

    try {
      setIsSubmitting(true);

      // ------------------------------------------
      // PAYLOAD
      // ------------------------------------------

      const payload = {
        zone: formData.zone.trim(),
        location: formData.location.trim(),
        category: formData.category.trim(),
        title: formData.title.trim(),
        description: formData.description.trim(),
        salary: formData.salary.trim() || "À discuter",
        whatsapp: formData.whatsapp.trim(),
        number: formData.number.trim(),
        isUrgent: Boolean(formData.isUrgent),
        hasDortoir: Boolean(formData.hasDortoir),
        isPremium: Boolean(formData.isPremium),
        isPublish: Boolean(formData.isPublish),
      };

      // ------------------------------------------
      // CRÉATION
      // ------------------------------------------

      const response = await axiosInstance.post("/offres", payload);

      const createdOffer =
        response?.data?.data ||
        response?.data?.offre ||
        response?.data?.offer ||
        response?.data;

      // ------------------------------------------
      // AJOUT IMMÉDIAT À LA LISTE
      // ------------------------------------------

      if (
        createdOffer &&
        typeof createdOffer === "object" &&
        !Array.isArray(createdOffer) &&
        createdOffer._id
      ) {
        setOffres((previous) => [createdOffer, ...previous]);
      } else {
        // Si le backend ne renvoie pas directement
        // l'annonce créée, on recharge la liste.
        await fetchMesAnnonces();
      }

      // ------------------------------------------
      // SUCCÈS
      // ------------------------------------------

      setFormSuccess(
        formData.isPublish
          ? "Votre annonce a été publiée avec succès."
          : "Votre annonce a été enregistrée comme brouillon."
      );

      // ------------------------------------------
      // RESET
      // ------------------------------------------

      setFormData({
        zone: "",
        location: "",
        category: "",
        title: "",
        description: "",
        salary: "",
        whatsapp: "",
        number: "",
        isUrgent: false,
        hasDortoir: false,
        isPremium: false,
        isPublish: true,
      });

      // ------------------------------------------
      // FERMETURE APRÈS UN COURT DÉLAI
      // ------------------------------------------

      setTimeout(() => {
        setShowForm(false);
        setFormSuccess("");
      }, 1200);
    } catch (err) {
      console.error("Erreur création annonce :", err);

      // ------------------------------------------
      // ✅ CORRECTIF : ERREURS DE VALIDATION PAR CHAMP
      // ------------------------------------------
      // Le backend renvoie le détail des erreurs Zod dans
      // `error.errors` (ex: { whatsapp: ["Le numéro de
      // téléphone est invalide"] }). Avant, ce détail était
      // ignoré et l'utilisateur ne voyait que le message
      // générique "Les données de l'offre sont invalides.",
      // sans savoir quel champ corriger.

      const responseData = err?.response?.data;
      const fieldErrors = responseData?.errors;

      if (
        fieldErrors &&
        typeof fieldErrors === "object" &&
        Object.keys(fieldErrors).length > 0
      ) {
        const messages = Object.entries(fieldErrors).map(
          ([champ, msgs]) => {
            const label = LABELS_CHAMPS[champ] || champ;
            const detail = Array.isArray(msgs) ? msgs[0] : String(msgs);
            return `${label} : ${detail}`;
          }
        );

        setFormError(messages.join(" • "));
      } else {
        setFormError(
          responseData?.message ||
            responseData?.error ||
            "Impossible de créer cette annonce."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================================
  // SUPPRIMER UNE ANNONCE
  // ==========================================================

  const handleDelete = async (offreId) => {
    if (!offreId) return;

    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette annonce ? Cette action est irréversible."
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(offreId);

      await axiosInstance.delete(`/offres/${offreId}`);

      setOffres((previous) =>
        previous.filter((offre) => String(offre._id) !== String(offreId))
      );
    } catch (err) {
      console.error("Erreur suppression annonce :", err);

      alert(
        err?.response?.data?.message ||
          "Impossible de supprimer cette annonce."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================================
  // FORMAT DATE
  // ==========================================================

  const formatDate = (date) => {
    if (!date) return "Date inconnue";

    try {
      return new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(date));
    } catch {
      return "Date inconnue";
    }
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-900">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="max-w-6xl mx-auto px-6 pt-12 pb-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          {/* TITRE */}

          <div>
            <p
              className="
                text-xs
                font-semibold
                uppercase
                tracking-[0.18em]
                text-blue-600
                mb-3
              "
            >
              Espace professionnel
            </p>

            <div className="flex items-center gap-3">
              {/* ICÔNE + badge dégradé bleu → rose, écho du logo de la navbar */}
              <div className="relative">
                <Megaphone
                  size={25}
                  strokeWidth={1.8}
                  className="text-slate-700"
                />

                <div
                  className="
                    absolute -top-1 -right-1
                    w-2 h-2 rounded-full
                    bg-gradient-to-br from-blue-500 to-[#ff4da6]
                  "
                />
              </div>

              <h1
                className="
                  text-3xl
                  md:text-4xl
                  font-bold
                  tracking-tight
                  text-slate-950
                "
              >
                Mes annonces
              </h1>
            </div>

            <p
              className="
                mt-3
                text-sm
                md:text-base
                text-slate-500
              "
            >
              Gérez vos offres et opportunités professionnelles.
            </p>
          </div>

          {/* NOUVELLE ANNONCE */}

          <button
            type="button"
            onClick={showForm ? handleCloseForm : handleOpenForm}
            className="
              inline-flex
              items-center
              justify-center
              gap-2
              px-5
              py-2.5
              rounded-lg
              bg-blue-600
              text-white
              text-sm
              font-semibold
              hover:bg-blue-700
              transition-colors
              shrink-0
            "
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}

            {showForm ? "Fermer" : "Nouvelle annonce"}
          </button>
        </div>
      </header>

      {/* =====================================================
          CONTENU
      ===================================================== */}

      <main className="max-w-6xl mx-auto px-6 pb-20">
        {/* ===================================================
            FORMULAIRE
        =================================================== */}

        {showForm && (
          <section
            className="
              border-t
              border-b
              border-slate-200
              mb-12
            "
          >
            {/* FORM HEADER */}

            <div
              className="
                py-7
                border-b
                border-slate-200
              "
            >
              <div className="flex items-start gap-4">
                <div
                  className="
                    w-10
                    h-10
                    shrink-0
                    flex
                    items-center
                    justify-center
                    text-blue-600
                  "
                >
                  <Megaphone size={22} strokeWidth={1.7} />
                </div>

                <div>
                  <h2
                    className="
                      text-lg
                      md:text-xl
                      font-semibold
                      text-slate-950
                    "
                  >
                    Publier une annonce
                  </h2>

                  <p
                    className="
                      mt-1
                      text-sm
                      text-slate-500
                    "
                  >
                    Présentez votre besoin et permettez
                    aux professionnels de vous contacter.
                  </p>
                </div>
              </div>
            </div>

            {/* FORMULAIRE */}

            <form onSubmit={handleSubmit} className="py-8">
              {/* ERREUR */}

              {formError && (
                <div
                  className="
                    mb-7
                    flex
                    items-start
                    gap-3
                    border-b
                    border-red-200
                    pb-5
                  "
                >
                  <AlertCircle
                    size={19}
                    className="
                      text-red-500
                      shrink-0
                      mt-0.5
                    "
                  />

                  <p className="text-sm text-red-600">{formError}</p>
                </div>
              )}

              {/* SUCCÈS */}

              {formSuccess && (
                <div
                  className="
                    mb-7
                    flex
                    items-start
                    gap-3
                    border-b
                    border-emerald-200
                    pb-5
                  "
                >
                  <CheckCircle2
                    size={19}
                    className="
                      text-emerald-600
                      shrink-0
                      mt-0.5
                    "
                  />

                  <p className="text-sm text-emerald-700">{formSuccess}</p>
                </div>
              )}

              {/* CHAMPS PRINCIPAUX */}

              <div
                className="
                  grid
                  grid-cols-1
                  md:grid-cols-2
                  gap-x-8
                  gap-y-6
                "
              >
                {/* TITRE */}

                <div className="md:col-span-2">
                  <label
                    htmlFor="title"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    Titre de l'annonce
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <input
                    id="title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleChange}
                    maxLength={200}
                    placeholder="Ex. Recherche coiffeuse expérimentée"
                    disabled={isSubmitting}
                    className="
                      w-full
                      px-4
                      py-3
                      bg-white
                      border
                      border-slate-200
                      rounded-lg
                      text-sm
                      text-slate-900
                      placeholder:text-slate-400
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                      transition
                      disabled:bg-slate-50
                    "
                  />
                </div>

                {/* CATÉGORIE */}

                <div>
                  <label
                    htmlFor="category"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    Catégorie
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <BriefcaseBusiness
                      size={17}
                      className="
                        absolute
                        left-3
                        top-1/2
                        -translate-y-1/2
                        text-slate-400
                      "
                    />

                    <input
                      id="category"
                      name="category"
                      type="text"
                      value={formData.category}
                      onChange={handleChange}
                      maxLength={100}
                      placeholder="Ex. Coiffure"
                      disabled={isSubmitting}
                      className="
                        w-full
                        pl-10
                        pr-4
                        py-3
                        bg-white
                        border
                        border-slate-200
                        rounded-lg
                        text-sm
                        text-slate-900
                        placeholder:text-slate-400
                        outline-none
                        focus:border-blue-500
                        focus:ring-2
                        focus:ring-blue-100
                        transition
                        disabled:bg-slate-50
                      "
                    />
                  </div>
                </div>

                {/* ZONE */}

                <div>
                  <label
                    htmlFor="zone"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    Zone
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <MapPin
                      size={17}
                      className="
                        absolute
                        left-3
                        top-1/2
                        -translate-y-1/2
                        text-slate-400
                      "
                    />

                    <input
                      id="zone"
                      name="zone"
                      type="text"
                      value={formData.zone}
                      onChange={handleChange}
                      maxLength={100}
                      placeholder="Ex. Casablanca"
                      disabled={isSubmitting}
                      className="
                        w-full
                        pl-10
                        pr-4
                        py-3
                        bg-white
                        border
                        border-slate-200
                        rounded-lg
                        text-sm
                        text-slate-900
                        placeholder:text-slate-400
                        outline-none
                        focus:border-blue-500
                        focus:ring-2
                        focus:ring-blue-100
                        transition
                        disabled:bg-slate-50
                      "
                    />
                  </div>
                </div>

                {/* LOCALISATION */}

                <div className="md:col-span-2">
                  <label
                    htmlFor="location"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    Localisation précise
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <div className="relative">
                    <Building2
                      size={17}
                      className="
                        absolute
                        left-3
                        top-1/2
                        -translate-y-1/2
                        text-slate-400
                      "
                    />

                    <input
                      id="location"
                      name="location"
                      type="text"
                      value={formData.location}
                      onChange={handleChange}
                      maxLength={250}
                      placeholder="Ex. Maarif, Casablanca"
                      disabled={isSubmitting}
                      className="
                        w-full
                        pl-10
                        pr-4
                        py-3
                        bg-white
                        border
                        border-slate-200
                        rounded-lg
                        text-sm
                        text-slate-900
                        placeholder:text-slate-400
                        outline-none
                        focus:border-blue-500
                        focus:ring-2
                        focus:ring-blue-100
                        transition
                        disabled:bg-slate-50
                      "
                    />
                  </div>
                </div>

                {/* DESCRIPTION */}

                <div className="md:col-span-2">
                  <label
                    htmlFor="description"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    Description
                    <span className="text-red-500 ml-1">*</span>
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    maxLength={5000}
                    rows={7}
                    placeholder="Décrivez le poste, le profil recherché, les missions, les conditions..."
                    disabled={isSubmitting}
                    className="
                      w-full
                      px-4
                      py-3
                      bg-white
                      border
                      border-slate-200
                      rounded-lg
                      text-sm
                      text-slate-900
                      placeholder:text-slate-400
                      outline-none
                      resize-y
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                      transition
                      disabled:bg-slate-50
                    "
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    {formData.description.length}/5000
                  </p>
                </div>

                {/* SALAIRE */}

                <div>
                  <label
                    htmlFor="salary"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    Rémunération
                  </label>

                  <input
                    id="salary"
                    name="salary"
                    type="text"
                    value={formData.salary}
                    onChange={handleChange}
                    maxLength={200}
                    placeholder="Ex. 4 000 - 6 000 DH / mois"
                    disabled={isSubmitting}
                    className="
                      w-full
                      px-4
                      py-3
                      bg-white
                      border
                      border-slate-200
                      rounded-lg
                      text-sm
                      text-slate-900
                      placeholder:text-slate-400
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                      transition
                      disabled:bg-slate-50
                    "
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    Laissez vide si la rémunération est à discuter.
                  </p>
                </div>

                {/* WHATSAPP */}

                <div>
                  <label
                    htmlFor="whatsapp"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    WhatsApp
                  </label>

                  <div className="relative">
                    <MessageCircle
                      size={17}
                      className="
                        absolute
                        left-3
                        top-1/2
                        -translate-y-1/2
                        text-slate-400
                      "
                    />

                    <input
                      id="whatsapp"
                      name="whatsapp"
                      type="text"
                      value={formData.whatsapp}
                      onChange={handleChange}
                      maxLength={30}
                      placeholder="Ex. +212 6 00 00 00 00"
                      disabled={isSubmitting}
                      className="
                        w-full
                        pl-10
                        pr-4
                        py-3
                        bg-white
                        border
                        border-slate-200
                        rounded-lg
                        text-sm
                        text-slate-900
                        placeholder:text-slate-400
                        outline-none
                        focus:border-blue-500
                        focus:ring-2
                        focus:ring-blue-100
                        transition
                        disabled:bg-slate-50
                      "
                    />
                  </div>
                </div>

                {/* TÉLÉPHONE */}

                <div>
                  <label
                    htmlFor="number"
                    className="
                      block
                      text-sm
                      font-semibold
                      text-slate-800
                      mb-2
                    "
                  >
                    Téléphone
                  </label>

                  <div className="relative">
                    <Phone
                      size={17}
                      className="
                        absolute
                        left-3
                        top-1/2
                        -translate-y-1/2
                        text-slate-400
                      "
                    />

                    <input
                      id="number"
                      name="number"
                      type="text"
                      value={formData.number}
                      onChange={handleChange}
                      maxLength={100}
                      placeholder="Numéro de contact"
                      disabled={isSubmitting}
                      className="
                        w-full
                        pl-10
                        pr-4
                        py-3
                        bg-white
                        border
                        border-slate-200
                        rounded-lg
                        text-sm
                        text-slate-900
                        placeholder:text-slate-400
                        outline-none
                        focus:border-blue-500
                        focus:ring-2
                        focus:ring-blue-100
                        transition
                        disabled:bg-slate-50
                      "
                    />
                  </div>
                </div>
              </div>

              {/* OPTIONS */}

              <div
                className="
                  mt-8
                  pt-7
                  border-t
                  border-slate-200
                "
              >
                <p
                  className="
                    text-sm
                    font-semibold
                    text-slate-800
                    mb-4
                  "
                >
                  Options de l'annonce
                </p>

                <div
                  className="
                    grid
                    grid-cols-1
                    sm:grid-cols-2
                    lg:grid-cols-3
                    gap-4
                  "
                >
                  {/* URGENTE */}

                  <label
                    className="
                      flex
                      items-center
                      gap-3
                      cursor-pointer
                    "
                  >
                    <input
                      type="checkbox"
                      name="isUrgent"
                      checked={formData.isUrgent}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="
                        w-4
                        h-4
                        accent-blue-600
                      "
                    />

                    <span className="flex items-center gap-2 text-sm text-slate-700">
                      <AlertCircle size={16} className="text-red-500" />
                      Annonce urgente
                    </span>
                  </label>

                  {/* DORTOIR */}

                  <label
                    className="
                      flex
                      items-center
                      gap-3
                      cursor-pointer
                    "
                  >
                    <input
                      type="checkbox"
                      name="hasDortoir"
                      checked={formData.hasDortoir}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="
                        w-4
                        h-4
                        accent-blue-600
                      "
                    />

                    <span className="flex items-center gap-2 text-sm text-slate-700">
                      <BedDouble size={16} className="text-slate-500" />
                      Dortoir disponible
                    </span>
                  </label>

                  {/* PREMIUM */}

                  <label
                    className="
                      flex
                      items-center
                      gap-3
                      cursor-pointer
                    "
                  >
                    <input
                      type="checkbox"
                      name="isPremium"
                      checked={formData.isPremium}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="
                        w-4
                        h-4
                        accent-blue-600
                      "
                    />

                    <span className="flex items-center gap-2 text-sm text-slate-700">
                      <Crown size={16} className="text-[#ff4da6]" />
                      Annonce Premium
                    </span>
                  </label>
                </div>
              </div>

              {/* PUBLICATION */}

              <div
                className="
                  mt-7
                  pt-7
                  border-t
                  border-slate-200
                "
              >
                <label
                  className="
                    flex
                    items-start
                    gap-3
                    cursor-pointer
                  "
                >
                  <input
                    type="checkbox"
                    name="isPublish"
                    checked={formData.isPublish}
                    onChange={handleChange}
                    disabled={isSubmitting}
                    className="
                      w-4
                      h-4
                      mt-0.5
                      accent-blue-600
                    "
                  />

                  <span>
                    <span
                      className="
                        block
                        text-sm
                        font-semibold
                        text-slate-800
                      "
                    >
                      Publier immédiatement
                    </span>

                    <span
                      className="
                        block
                        mt-1
                        text-xs
                        text-slate-500
                      "
                    >
                      Si cette option est désactivée,
                      l'annonce sera enregistrée comme brouillon.
                    </span>
                  </span>
                </label>
              </div>

              {/* ACTIONS FORMULAIRE */}

              <div
                className="
                  flex
                  flex-col-reverse
                  sm:flex-row
                  sm:items-center
                  sm:justify-end
                  gap-3
                  mt-8
                  pt-7
                  border-t
                  border-slate-200
                "
              >
                <button
                  type="button"
                  onClick={handleCloseForm}
                  disabled={isSubmitting}
                  className="
                    inline-flex
                    items-center
                    justify-center
                    px-5
                    py-2.5
                    rounded-lg
                    border
                    border-slate-200
                    bg-white
                    text-slate-700
                    text-sm
                    font-semibold
                    hover:bg-slate-50
                    disabled:opacity-50
                    transition-colors
                  "
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="
                    inline-flex
                    items-center
                    justify-center
                    gap-2
                    px-5
                    py-2.5
                    rounded-lg
                    bg-blue-600
                    text-white
                    text-sm
                    font-semibold
                    hover:bg-blue-700
                    disabled:opacity-60
                    disabled:cursor-not-allowed
                    transition-colors
                  "
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Publication...
                    </>
                  ) : (
                    <>
                      <Send size={17} />

                      {formData.isPublish
                        ? "Publier l'annonce"
                        : "Enregistrer le brouillon"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* ===================================================
            CHARGEMENT
        =================================================== */}

        {isLoading && (
          <div className="border-t border-slate-200">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="
                  py-7
                  border-b
                  border-slate-200
                  animate-pulse
                "
              >
                <div
                  className="
                    flex
                    items-center
                    justify-between
                    gap-6
                  "
                >
                  <div
                    className="
                      flex
                      items-center
                      gap-5
                      w-full
                    "
                  >
                    <div
                      className="
                        w-10
                        h-10
                        bg-slate-200
                        rounded-lg
                        shrink-0
                      "
                    />

                    <div
                      className="
                        space-y-2
                        w-full
                        max-w-xl
                      "
                    >
                      <div
                        className="
                          h-4
                          bg-slate-200
                          rounded
                          w-1/3
                        "
                      />

                      <div
                        className="
                          h-3
                          bg-slate-200
                          rounded
                          w-2/3
                        "
                      />
                    </div>
                  </div>

                  <div
                    className="
                      w-5
                      h-5
                      bg-slate-200
                      rounded
                      shrink-0
                    "
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ===================================================
            ERREUR
        =================================================== */}

        {!isLoading && error && (
          <div
            className="
              border-t
              border-b
              border-slate-200
              py-8
              flex
              items-start
              gap-4
            "
          >
            <AlertCircle
              size={21}
              className="
                text-red-500
                shrink-0
                mt-0.5
              "
            />

            <div>
              <p
                className="
                  font-semibold
                  text-slate-900
                "
              >
                Impossible de charger vos annonces
              </p>

              <p
                className="
                  text-sm
                  text-slate-500
                  mt-1
                "
              >
                {error}
              </p>

              <button
                type="button"
                onClick={fetchMesAnnonces}
                className="
                  mt-4
                  text-sm
                  font-semibold
                  text-blue-600
                  hover:text-blue-700
                "
              >
                Réessayer
              </button>
            </div>
          </div>
        )}

        {/* ===================================================
            AUCUNE ANNONCE
        =================================================== */}

        {!isLoading && !error && offres.length === 0 && (
          <div
            className="
              border-t
              border-b
              border-slate-200
              py-16
              text-center
            "
          >
            <Megaphone
              size={38}
              strokeWidth={1.5}
              className="
                mx-auto
                text-slate-300
              "
            />

            <h2
              className="
                mt-5
                text-lg
                font-semibold
                text-slate-900
              "
            >
              Vous n'avez encore aucune annonce
            </h2>

            <p
              className="
                mt-2
                text-sm
                text-slate-500
                max-w-md
                mx-auto
              "
            >
              Publiez votre première annonce pour
              présenter une opportunité aux professionnels
              de votre secteur.
            </p>

            {!showForm && (
              <button
                type="button"
                onClick={handleOpenForm}
                className="
                  inline-flex
                  items-center
                  gap-2
                  mt-6
                  px-5
                  py-2.5
                  rounded-lg
                  bg-blue-600
                  text-white
                  text-sm
                  font-semibold
                  hover:bg-blue-700
                  transition-colors
                "
              >
                <Plus size={18} />
                Créer une annonce
              </button>
            )}
          </div>
        )}

        {/* ===================================================
            LISTE
        =================================================== */}

        {!isLoading && !error && offres.length > 0 && (
          <div className="border-t border-slate-200">
            {offres.map((offre) => {
              const offreId = offre?._id;

              const isDeleting = String(deletingId) === String(offreId);

              return (
                <article
                  key={offreId}
                  className="
                    group
                    py-7
                    border-b
                    border-slate-200
                    transition-colors
                    hover:bg-white
                  "
                >
                  {/* =======================================
                      LIGNE PRINCIPALE
                  ======================================= */}

                  <div
                    className="
                      flex
                      flex-col
                      lg:flex-row
                      lg:items-center
                      lg:justify-between
                      gap-6
                    "
                  >
                    {/* INFORMATIONS */}

                    <div
                      className="
                        flex
                        items-start
                        gap-5
                        min-w-0
                      "
                    >
                      {/* ICÔNE */}

                      <div
                        className="
                          w-10
                          h-10
                          shrink-0
                          flex
                          items-center
                          justify-center
                          text-slate-400
                          group-hover:text-blue-600
                          transition-colors
                        "
                      >
                        <Megaphone size={21} strokeWidth={1.7} />
                      </div>

                      {/* TEXTE */}

                      <div className="min-w-0">
                        <div
                          className="
                            flex
                            flex-wrap
                            items-center
                            gap-2
                          "
                        >
                          <h2
                            className="
                              text-base
                              md:text-lg
                              font-semibold
                              text-slate-900
                              group-hover:text-blue-600
                              transition-colors
                            "
                          >
                            {offre.title || "Sans titre"}
                          </h2>

                          {/* STATUT */}

                          {offre.isPublish ? (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                text-xs
                                font-medium
                                text-emerald-700
                              "
                            >
                              <CheckCircle2 size={14} />
                              Publiée
                            </span>
                          ) : (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                text-xs
                                font-medium
                                text-amber-600
                              "
                            >
                              <Clock3 size={14} />
                              Brouillon
                            </span>
                          )}
                        </div>

                        {/* DESCRIPTION */}

                        <p
                          className="
                            mt-2
                            text-sm
                            text-slate-500
                            leading-relaxed
                            max-w-3xl
                            line-clamp-2
                          "
                        >
                          {offre.description || "Aucune description."}
                        </p>

                        {/* META */}

                        <div
                          className="
                            flex
                            flex-wrap
                            items-center
                            gap-x-5
                            gap-y-2
                            mt-4
                            text-xs
                            text-slate-500
                          "
                        >
                          {/* CATÉGORIE */}

                          {offre.category && (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                              "
                            >
                              <BriefcaseBusiness size={14} />
                              {offre.category}
                            </span>
                          )}

                          {/* ZONE */}

                          {offre.zone && (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                              "
                            >
                              <MapPin size={14} />
                              {offre.zone}
                            </span>
                          )}

                          {/* LOCATION */}

                          {offre.location && (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                              "
                            >
                              <Building2 size={14} />
                              {offre.location}
                            </span>
                          )}

                          {/* SALAIRE */}

                          {offre.salary && (
                            <span
                              className="
                                font-medium
                                text-slate-600
                              "
                            >
                              {offre.salary}
                            </span>
                          )}

                          {/* DATE */}

                          <span>Créée le {formatDate(offre.createdAt)}</span>
                        </div>

                        {/* OPTIONS */}

                        <div
                          className="
                            flex
                            flex-wrap
                            items-center
                            gap-4
                            mt-4
                          "
                        >
                          {offre.isUrgent && (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                text-xs
                                font-semibold
                                text-red-600
                              "
                            >
                              <AlertCircle size={14} />
                              Urgente
                            </span>
                          )}

                          {offre.hasDortoir && (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                text-xs
                                font-medium
                                text-slate-600
                              "
                            >
                              <BedDouble size={14} />
                              Dortoir
                            </span>
                          )}

                          {offre.isPremium && (
                            <span
                              className="
                                inline-flex
                                items-center
                                gap-1.5
                                text-xs
                                font-semibold
                                text-[#ff4da6]
                              "
                            >
                              <Crown size={14} />
                              Premium
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ACTIONS */}

                    <div
                      className="
                        flex
                        items-center
                        gap-4
                        lg:pl-10
                        shrink-0
                      "
                    >
                      {/* VOIR */}

                      {offreId && (
                        <Link
                          to={`/annonces/${offreId}`}
                          className="
                            inline-flex
                            items-center
                            gap-1.5
                            text-sm
                            font-semibold
                            text-slate-600
                            hover:text-blue-600
                            transition-colors
                          "
                        >
                          Voir
                          <ChevronRight size={17} strokeWidth={1.8} />
                        </Link>
                      )}

                      {/* SUPPRIMER */}

                      {offreId && (
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => handleDelete(offreId)}
                          className="
                            inline-flex
                            items-center
                            justify-center
                            w-9
                            h-9
                            rounded-lg
                            text-slate-400
                            hover:text-red-600
                            hover:bg-red-50
                            disabled:opacity-50
                            disabled:cursor-not-allowed
                            transition-colors
                          "
                          title="Supprimer l'annonce"
                          aria-label="Supprimer l'annonce"
                        >
                          {isDeleting ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Trash2 size={17} strokeWidth={1.8} />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default MesAnnonces;