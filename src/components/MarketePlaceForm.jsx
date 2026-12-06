import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ImagePlus,
  X,
  Pencil,
  Trash2,
  PackageX,
  MapPin,
  Tag,
} from "lucide-react";

import { axiosInstance } from "../context/axios.js";
import { useAuth } from "../context/AuthContext";

// ============================================================
// CONFIGURATION
// ============================================================

const MAX_IMAGES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 Mo

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/gif",
  "image/webp",
];

// ============================================================
// HELPERS
// ============================================================

const getItemId = (item) => {
  return item?._id || item?.id || null;
};

const getOwnerId = (item) => {
  if (!item) return null;

  return (
    item.user?._id ||
    item.user?.id ||
    item.user ||
    item.seller?._id ||
    item.seller?.id ||
    item.seller ||
    item.recruteur?._id ||
    item.recruteur?.id ||
    item.recruteur ||
    item.createdBy?._id ||
    item.createdBy?.id ||
    item.createdBy ||
    item.owner?._id ||
    item.owner?.id ||
    item.owner ||
    null
  );
};

const getImageUrl = (image) => {
  if (!image) return null;

  if (typeof image === "string") {
    return image;
  }

  return (
    image.url ||
    image.secure_url ||
    image.path ||
    image.src ||
    null
  );
};

const getFirstImage = (item) => {
  if (!item) {
    return "/placeholder-product.png";
  }

  const image =
    item.images?.[0] ||
    item.image ||
    item.photo ||
    item.cover ||
    null;

  return (
    getImageUrl(image) ||
    "/placeholder-product.png"
  );
};

const formatPrice = (price) => {
  if (
    price === null ||
    price === undefined ||
    price === ""
  ) {
    return null;
  }

  const number = Number(price);

  if (Number.isNaN(number)) {
    return null;
  }

  return number.toLocaleString("fr-FR");
};

// ============================================================
// COMPONENT
// ============================================================

const MarketePlaceForm = () => {
  const { user } = useAuth();

  // ==========================================================
  // FORM DATA
  // ==========================================================

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    condition: "new",
    price: "",
    negotiable: false,
    quantity: 1,
    location: "",
    description: "",
  });

  // ==========================================================
  // IMAGES
  // ==========================================================

  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);

  const previewsRef = useRef([]);

  // ==========================================================
  // UI FORMULAIRE
  // ==========================================================

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================================
  // GET MARKETPLACE
  // ==========================================================

  const [articles, setArticles] = useState([]);
  const [isLoadingArticles, setIsLoadingArticles] =
    useState(false);
  const [articlesError, setArticlesError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // ==========================================================
  // NETTOYAGE DES PREVIEWS
  // ==========================================================

  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);

  useEffect(() => {
    return () => {
      previewsRef.current.forEach((preview) => {
        try {
          URL.revokeObjectURL(preview);
        } catch (error) {
          console.warn(
            "Erreur nettoyage preview :",
            error
          );
        }
      });
    };
  }, []);

  // ==========================================================
  // GET /marketplaces
  // ==========================================================

  const fetchArticles = async () => {
    try {
      setIsLoadingArticles(true);
      setArticlesError("");

      const response = await axiosInstance.get(
        "/marketplaces"
      );

      console.log(
        "GET /marketplaces =>",
        response?.data
      );

      const payload = response?.data;

      /*
       * FORMAT ATTENDU :
       *
       * {
       *   success: true,
       *   data: [...]
       * }
       */

      let allArticles = [];

      if (Array.isArray(payload?.data)) {
        allArticles = payload.data;
      } else if (Array.isArray(payload?.articles)) {
        allArticles = payload.articles;
      } else if (
        Array.isArray(payload?.marketplaces)
      ) {
        allArticles = payload.marketplaces;
      } else if (Array.isArray(payload)) {
        allArticles = payload;
      }

      /*
       * IMPORTANT :
       *
       * Si le backend renvoie :
       *
       * {
       *   success: true,
       *   offre: {...}
       * }
       *
       * ce n'est PAS un article Marketplace.
       *
       * On ne met donc surtout pas "offre"
       * dans articles.
       */

      if (payload?.offre) {
        console.error(
          "ATTENTION : /marketplaces retourne une offre de recrutement :",
          payload.offre
        );

        setArticlesError(
          "Le serveur retourne actuellement une offre de recrutement au lieu des produits Marketplace."
        );

        setArticles([]);

        return;
      }

      /*
       * ------------------------------------------------------
       * FILTRAGE UTILISATEUR
       * ------------------------------------------------------
       */

      const currentUserId =
        user?._id || user?.id;

      if (!currentUserId) {
        setArticles([]);
        return;
      }

      const myArticles = allArticles.filter(
        (item) => {
          const ownerId = getOwnerId(item);

          if (!ownerId) {
            return false;
          }

          return (
            String(ownerId) ===
            String(currentUserId)
          );
        }
      );

      setArticles(myArticles);
    } catch (err) {
      console.error(
        "Erreur GET /marketplaces :",
        err
      );

      setArticles([]);

      setArticlesError(
        err?.response?.data?.message ||
          err?.message ||
          "Impossible de récupérer vos produits."
      );
    } finally {
      setIsLoadingArticles(false);
    }
  };

  // ==========================================================
  // CHARGEMENT AU MONTAGE
  // ==========================================================

  useEffect(() => {
    if (user?._id || user?.id) {
      fetchArticles();
    }
  }, [user?._id, user?.id]);
  // ==========================================================
  // HANDLE CHANGE
  // ==========================================================

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));

    if (error) {
      setError("");
    }

    if (success) {
      setSuccess("");
    }
  };

  // ==========================================================
  // AJOUT DES IMAGES
  // ==========================================================

  const handleImagesChange = (e) => {
    const selectedFiles = Array.from(
      e.target.files || []
    );

    if (selectedFiles.length === 0) {
      return;
    }

    // --------------------------------------------------------
    // Vérifier le nombre total
    // --------------------------------------------------------

    if (
      images.length + selectedFiles.length >
      MAX_IMAGES
    ) {
      setError(
        `Vous pouvez ajouter au maximum ${MAX_IMAGES} images.`
      );

      e.target.value = "";
      return;
    }

    // --------------------------------------------------------
    // Vérifier chaque fichier
    // --------------------------------------------------------

    for (const file of selectedFiles) {
      if (
        !ALLOWED_IMAGE_TYPES.includes(
          file.type
        )
      ) {
        setError(
          `Le fichier "${file.name}" n'est pas une image autorisée.`
        );

        e.target.value = "";
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        setError(
          `L'image "${file.name}" dépasse la taille maximale de 5 Mo.`
        );

        e.target.value = "";
        return;
      }
    }

    // --------------------------------------------------------
    // Création previews
    // --------------------------------------------------------

    const newPreviews =
      selectedFiles.map((file) =>
        URL.createObjectURL(file)
      );

    setImages((prev) => [
      ...prev,
      ...selectedFiles,
    ]);

    setPreviews((prev) => [
      ...prev,
      ...newPreviews,
    ]);

    setError("");

    e.target.value = "";
  };

  // ==========================================================
  // SUPPRIMER UNE IMAGE
  // ==========================================================

  const removeImage = (index) => {
    const previewToRemove =
      previews[index];

    if (previewToRemove) {
      try {
        URL.revokeObjectURL(
          previewToRemove
        );
      } catch (error) {
        console.warn(error);
      }
    }

    setImages((prev) =>
      prev.filter(
        (_, i) => i !== index
      )
    );

    setPreviews((prev) =>
      prev.filter(
        (_, i) => i !== index
      )
    );

    setError("");
  };

  // ==========================================================
  // VALIDATION
  // ==========================================================

  const validateForm = () => {
    if (!formData.title.trim()) {
      return "Veuillez renseigner le nom du produit.";
    }

    if (
      formData.title.trim().length < 3
    ) {
      return "Le nom du produit doit contenir au moins 3 caractères.";
    }

    if (!formData.category) {
      return "Veuillez sélectionner une catégorie.";
    }

    if (!formData.location.trim()) {
      return "Veuillez renseigner la localisation.";
    }

    if (!formData.description.trim()) {
      return "Veuillez renseigner la description.";
    }

    if (
      formData.description.trim()
        .length < 10
    ) {
      return "La description doit contenir au moins 10 caractères.";
    }

    if (
      !formData.negotiable &&
      (
        formData.price === "" ||
        Number(formData.price) < 0
      )
    ) {
      return "Indiquez un prix, ou cochez « Prix à discuter ».";
    }

    if (
      !formData.quantity ||
      Number(formData.quantity) < 1
    ) {
      return "La quantité doit être au moins égale à 1.";
    }

    if (images.length === 0) {
      return "Veuillez ajouter au moins une image.";
    }

    if (images.length > MAX_IMAGES) {
      return `Vous pouvez ajouter au maximum ${MAX_IMAGES} images.`;
    }

    return null;
  };

  // ==========================================================
  // RESET FORMULAIRE
  // ==========================================================

  const resetForm = () => {
    previewsRef.current.forEach((preview) => {
      try {
        URL.revokeObjectURL(preview);
      } catch (error) {
        console.warn(error);
      }
    });

    previewsRef.current = [];

    setFormData({
      title: "",
      category: "",
      condition: "new",
      price: "",
      negotiable: false,
      quantity: 1,
      location: "",
      description: "",
    });

    setImages([]);
    setPreviews([]);
  };

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError =
      validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setIsSubmitting(true);

      // ======================================================
      // FORMDATA
      // ======================================================

      const payload = new FormData();

      payload.append(
        "title",
        formData.title.trim()
      );

      payload.append(
        "category",
        formData.category
      );

      payload.append(
        "condition",
        formData.condition
      );

      payload.append(
        "price",
        formData.price || "0"
      );

      payload.append(
        "negotiable",
        String(formData.negotiable)
      );

      payload.append(
        "quantity",
        String(formData.quantity)
      );

      payload.append(
        "location",
        formData.location.trim()
      );

      payload.append(
        "description",
        formData.description.trim()
      );

      // ======================================================
      // IMAGES
      // ======================================================

      images.forEach((file) => {
        payload.append(
          "images",
          file
        );
      });

      // ======================================================
      // ENVOI
      // ======================================================

      const response =
        await axiosInstance.post(
          "/marketplaces",
          payload
        );

      console.log(
        "POST /marketplaces =>",
        response?.data
      );

      if (
        response?.data?.success === false
      ) {
        throw new Error(
          response?.data?.message ||
            "Impossible de publier le produit."
        );
      }

      // ======================================================
      // SUCCÈS
      // ======================================================

      setSuccess(
        "Produit publié avec succès."
      );

      // ======================================================
      // RESET
      // ======================================================

      resetForm();

      // ======================================================
      // RECHARGER LA LISTE
      // ======================================================

      await fetchArticles();
    } catch (err) {
      console.error(
        "Erreur publication produit :",
        err
      );

      const backendMessage =
        err?.response?.data?.message;

      const backendErrors =
        err?.response?.data?.errors;

      if (
        backendErrors &&
        typeof backendErrors ===
          "object"
      ) {
        const firstError =
          Object.values(
            backendErrors
          ).flat()?.[0];

        if (firstError) {
          setError(firstError);
          return;
        }
      }

      setError(
        backendMessage ||
          err?.message ||
          "Impossible de publier ce produit."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================================
  // MODIFIER PRODUIT
  // ==========================================================

  const handleEdit = (item) => {
    const id = getItemId(item);

    if (!id) {
      setError(
        "Impossible de modifier ce produit : identifiant manquant."
      );
      return;
    }

    window.location.href =
      `/marketplace/modifier/${id}`;
  };

  // ==========================================================
  // SUPPRIMER PRODUIT
  // ==========================================================

  const handleDelete = async (item) => {
    const id = getItemId(item);

    if (!id) {
      setError(
        "Impossible de supprimer ce produit : identifiant manquant."
      );
      return;
    }

    const confirmed =
      window.confirm(
        "Voulez-vous vraiment supprimer ce produit ?"
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      const response =
        await axiosInstance.delete(
          `/marketplaces/${id}`
        );

      if (
        response?.data?.success === false
      ) {
        throw new Error(
          response?.data?.message ||
            "Impossible de supprimer le produit."
        );
      }

      setArticles((prev) =>
        prev.filter(
          (article) =>
            String(
              getItemId(article)
            ) !== String(id)
        )
      );

      setSuccess(
        "Produit supprimé avec succès."
      );
    } catch (err) {
      console.error(
        "Erreur suppression produit :",
        err
      );

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Impossible de supprimer ce produit."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-[#FFFDF8] px-4 py-10 text-[#263238]">
      <div className="mx-auto max-w-5xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#263238]">
            Publier un produit
          </h1>

          <p className="mt-2 text-[#475569]">
            Ajoutez votre produit sur
            GOORCO Market.
          </p>
        </div>

        {/* ================================================== */}
        {/* FORM */}
        {/* ================================================== */}

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-[#E8D8B8]/70 bg-white p-6 shadow-sm md:p-8"
        >

          {/* ================================================= */}
          {/* ERREUR */}
          {/* ================================================= */}

          {error && (
            <div className="flex items-start gap-3 rounded-xl bg-red-50 px-4 py-3">
              <AlertCircle
                size={19}
                className="mt-0.5 shrink-0 text-red-500"
              />

              <p className="text-sm text-red-600">
                {error}
              </p>
            </div>
          )}

          {/* ================================================= */}
          {/* SUCCÈS */}
          {/* ================================================= */}

          {success && (
            <div className="flex items-start gap-3 rounded-xl bg-[#10B040]/10 px-4 py-3">
              <CheckCircle2
                size={19}
                className="mt-0.5 shrink-0 text-[#10B040]"
              />

              <p className="text-sm text-[#10933A]">
                {success}
              </p>
            </div>
          )}

          {/* ================================================= */}
          {/* NOM */}
          {/* ================================================= */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#334155]">
              Nom du produit *
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Ex : Fauteuil de coiffure professionnel"
              disabled={isSubmitting}
              maxLength={150}
              className="w-full rounded-xl border border-[#E8D8B8] px-4 py-3 outline-none transition focus:border-[#1870C0] focus:ring-2 focus:ring-[#1870C0]/10 disabled:bg-[#FFFDF8]"
            />
          </div>

          {/* ================================================= */}
          {/* CATÉGORIE + ÉTAT */}
          {/* ================================================= */}

          <div className="grid gap-5 md:grid-cols-2">

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#334155]">
                Catégorie *
              </label>

              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-[#E8D8B8] bg-white px-4 py-3 outline-none focus:border-[#1870C0] focus:ring-2 focus:ring-[#1870C0]/10 disabled:bg-[#FFFDF8]"
              >
                <option value="">
                  Sélectionner
                </option>

                <option value="cosmetiques">
                  Cosmétiques
                </option>

                <option value="soins">
                  Soins
                </option>

                <option value="mobilier">
                  Gros Mobilier
                </option>

                <option value="equipement-electrique">
                  Équipement Électrique
                </option>

                <option value="accessoires">
                  Accessoires
                </option>

                <option value="coiffure">
                  Matériel Coiffure
                </option>

                <option value="esthetique">
                  Matériel Esthétique
                </option>

                <option value="onglerie">
                  Matériel Onglerie
                </option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#334155]">
                État *
              </label>

              <select
                name="condition"
                value={formData.condition}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-[#E8D8B8] bg-white px-4 py-3 outline-none focus:border-[#1870C0] focus:ring-2 focus:ring-[#1870C0]/10 disabled:bg-[#FFFDF8]"
              >
                <option value="new">
                  🟢 Neuf
                </option>

                <option value="used">
                  🟠 Occasion
                </option>
              </select>
            </div>
          </div>

          {/* ================================================= */}
          {/* PRIX */}
          {/* ================================================= */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#334155]">
              Prix *
            </label>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

              <div className="relative flex-1">
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Ex : 150000"
                  min="0"
                  disabled={
                    isSubmitting ||
                    formData.negotiable
                  }
                  className="w-full rounded-xl border border-[#E8D8B8] px-4 py-3 pr-16 outline-none focus:border-[#1870C0] focus:ring-2 focus:ring-[#1870C0]/10 disabled:bg-[#FFFDF8]"
                />

                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#64748B]">
                  FCFA
                </span>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#E8D8B8]/80 bg-[#FFFDF8] px-4 py-3">
                <input
                  type="checkbox"
                  name="negotiable"
                  checked={
                    formData.negotiable
                  }
                  onChange={handleChange}
                  disabled={isSubmitting}
                  className="h-5 w-5 accent-[#F87818]"
                />

                <span className="text-sm font-medium text-[#334155]">
                  Prix à discuter
                </span>
              </label>
            </div>

            {formData.price && (
              <div className="mt-3 flex items-center gap-3">
                <span className="text-lg font-bold text-[#263238]">
                  {Number(
                    formData.price
                  ).toLocaleString(
                    "fr-FR"
                  )}{" "}
                  FCFA
                </span>

                {formData.negotiable && (
                  <span className="rounded-full bg-[#F87818]/10 px-3 py-1 text-xs font-semibold text-[#F87818]">
                    Prix à discuter
                  </span>
                )}
              </div>
            )}
          </div>

          {/* ================================================= */}
          {/* QUANTITÉ */}
          {/* ================================================= */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#334155]">
              Quantité disponible *
            </label>

            <input
              type="number"
              name="quantity"
              value={formData.quantity}
              onChange={handleChange}
              min="1"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E8D8B8] px-4 py-3 outline-none focus:border-[#1870C0] focus:ring-2 focus:ring-[#1870C0]/10 disabled:bg-[#FFFDF8]"
            />
          </div>

          {/* ================================================= */}
          {/* LOCALISATION */}
          {/* ================================================= */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#334155]">
              Localisation *
            </label>

            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="Ex : Cocody, Abidjan"
              disabled={isSubmitting}
              className="w-full rounded-xl border border-[#E8D8B8] px-4 py-3 outline-none focus:border-[#1870C0] focus:ring-2 focus:ring-[#1870C0]/10 disabled:bg-[#FFFDF8]"
            />
          </div>

          {/* ================================================= */}
          {/* DESCRIPTION */}
          {/* ================================================= */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#334155]">
              Description *
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="6"
              disabled={isSubmitting}
              maxLength={5000}
              placeholder="Décrivez votre produit : état, marque, caractéristiques, ancienneté..."
              className="w-full resize-none rounded-xl border border-[#E8D8B8] px-4 py-3 outline-none focus:border-[#1870C0] focus:ring-2 focus:ring-[#1870C0]/10 disabled:bg-[#FFFDF8]"
            />

            <p className="mt-1 text-right text-xs text-[#94A3B8]">
              {formData.description.length}/5000
            </p>
          </div>

          {/* ================================================= */}
          {/* IMAGES */}
          {/* ================================================= */}

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="block text-sm font-semibold text-[#334155]">
                Photos *
              </label>

              <span className="text-sm text-[#64748B]">
                {images.length}/{MAX_IMAGES}
              </span>
            </div>

            <p className="mb-4 text-xs text-[#64748B]">
              Ajoutez entre 1 et {MAX_IMAGES} photos.
              Taille maximale : 5 Mo par image.
            </p>

            <div className="flex flex-wrap gap-3">

              {previews.map(
                (src, index) => (
                  <div
                    key={`${src}-${index}`}
                    className="group relative h-28 w-28"
                  >
                    <img
                      src={src}
                      alt={`Aperçu ${
                        index + 1
                      }`}
                      className="h-28 w-28 rounded-xl object-cover"
                    />

                    <div className="absolute bottom-1 left-1 rounded-md bg-[#F87818]/70 px-2 py-0.5 text-xs font-semibold text-white">
                      {index + 1}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        removeImage(index)
                      }
                      disabled={
                        isSubmitting
                      }
                      className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#F87818] text-white shadow-md transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label={`Retirer l'image ${
                        index + 1
                      }`}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )
              )}

              {images.length <
                MAX_IMAGES && (
                <label
                  className={`flex h-28 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#E8D8B8] bg-[#FFF8EA]/50 text-[#64748B] transition hover:border-[#F87818] hover:text-[#F87818] ${
                    isSubmitting
                      ? "cursor-not-allowed opacity-50"
                      : ""
                  }`}
                >
                  <ImagePlus size={22} />

                  <span className="text-xs font-medium">
                    Ajouter
                  </span>

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,image/gif,image/webp"
                    multiple
                    onChange={
                      handleImagesChange
                    }
                    disabled={
                      isSubmitting
                    }
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* ================================================= */}
          {/* BOUTON */}
          {/* ================================================= */}

          <div className="border-t border-[#E8D8B8]/60 pt-6">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#F87818] px-6 py-3.5 font-semibold text-white shadow-sm transition hover:bg-[#E96810] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />

                  Publication...
                </>
              ) : (
                "Publier le produit"
              )}
            </button>
          </div>
        </form>

        {/* ================================================== */}
        {/* MES PRODUITS - GET /marketplaces */}
        {/* ================================================== */}

        <section className="mt-12">

          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-[#263238]">
                Mes produits
              </h2>

              <p className="mt-1 text-sm text-[#64748B]">
                Les produits que vous avez publiés
                sur la Marketplace.
              </p>
            </div>

            <div className="rounded-full bg-[#E8D8B8]/35 px-4 py-2 text-sm font-semibold text-[#334155]">
              {articles.length} produit
              {articles.length > 1
                ? "s"
                : ""}
            </div>
          </div>

          {/* ================================================= */}
          {/* CHARGEMENT */}
          {/* ================================================= */}

          {isLoadingArticles && (
            <div className="flex min-h-[200px] items-center justify-center rounded-2xl bg-white shadow-sm">
              <div className="flex items-center gap-3 text-[#64748B]">
                <Loader2
                  size={22}
                  className="animate-spin"
                />

                <span>
                  Chargement de vos produits...
                </span>
              </div>
            </div>
          )}

          {/* ================================================= */}
          {/* ERREUR GET */}
          {/* ================================================= */}

          {!isLoadingArticles &&
            articlesError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={21}
                    className="mt-0.5 shrink-0 text-red-500"
                  />

                  <div>
                    <p className="font-semibold text-red-700">
                      Erreur de chargement
                    </p>

                    <p className="mt-1 text-sm text-red-600">
                      {articlesError}
                    </p>

                    <button
                      type="button"
                      onClick={
                        fetchArticles
                      }
                      className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                    >
                      Réessayer
                    </button>
                  </div>
                </div>
              </div>
            )}

          {/* ================================================= */}
          {/* AUCUN PRODUIT */}
          {/* ================================================= */}

          {!isLoadingArticles &&
            !articlesError &&
            articles.length === 0 && (
              <div className="rounded-2xl bg-white px-6 py-12 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8D8B8]/35 text-[#94A3B8]">
                  <PackageX size={30} />
                </div>

                <h3 className="mt-4 text-lg font-bold text-[#263238]">
                  Aucun produit publié
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B]">
                  Vos produits apparaîtront ici
                  après leur publication.
                </p>
              </div>
            )}

          {/* ================================================= */}
          {/* LISTE PRODUITS */}
          {/* ================================================= */}

          {!isLoadingArticles &&
            !articlesError &&
            articles.length > 0 && (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

                {articles.map((item) => {
                  const id =
                    getItemId(item);

                  const image =
                    getFirstImage(item);

                  const price =
                    formatPrice(
                      item.price
                    );

                  return (
                    <article
                      key={id}
                      className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#E8D8B8]/70 transition hover:-translate-y-0.5 hover:shadow-md"
                    >

                      {/* IMAGE */}

                      <div className="relative aspect-[4/3] overflow-hidden bg-[#E8D8B8]/35">

                        <img
                          src={image}
                          alt={
                            item.title ||
                            "Produit"
                          }
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src =
                              "/placeholder-product.png";
                          }}
                        />

                        {item.category && (
                          <div className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#334155] shadow">
                            <Tag
                              size={13}
                            />

                            {item.category}
                          </div>
                        )}
                      </div>

                      {/* CONTENU */}

                      <div className="p-4">

                        <h3 className="line-clamp-2 text-lg font-bold text-[#263238]">
                          {item.title ||
                            "Produit sans nom"}
                        </h3>

                        {item.location && (
                          <div className="mt-2 flex items-center gap-1.5 text-sm text-[#64748B]">
                            <MapPin
                              size={15}
                            />

                            <span className="line-clamp-1">
                              {
                                item.location
                              }
                            </span>
                          </div>
                        )}

                        {/* PRIX */}

                        <div className="mt-3">

                          {item.negotiable ? (
                            <span className="font-bold text-[#F87818]">
                              Prix à discuter
                            </span>
                          ) : price ? (
                            <span className="text-lg font-bold text-[#263238]">
                              {price} FCFA
                            </span>
                          ) : (
                            <span className="text-sm text-[#64748B]">
                              Prix non renseigné
                            </span>
                          )}

                        </div>

                        {/* QUANTITÉ */}

                        {item.quantity !==
                          undefined && (
                          <p className="mt-1 text-xs text-[#64748B]">
                            Quantité :{" "}
                            {
                              item.quantity
                            }
                          </p>
                        )}

                        {/* ÉTAT */}

                        {item.condition && (
                          <p className="mt-2 text-xs text-[#64748B]">
                            État :{" "}
                            {item.condition ===
                            "new"
                              ? "Neuf"
                              : "Occasion"}
                          </p>
                        )}

                        {/* ACTIONS */}

                        <div className="mt-4 flex gap-2">

                          <button
                            type="button"
                            onClick={() =>
                              handleEdit(
                                item
                              )
                            }
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E8D8B8] px-3 py-2.5 text-sm font-semibold text-[#334155] transition hover:bg-[#FFFDF8]"
                          >
                            <Pencil
                              size={16}
                            />

                            Modifier
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(
                                item
                              )
                            }
                            disabled={
                              deletingId ===
                              id
                            }
                            className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId ===
                            id ? (
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2
                                size={16}
                              />
                            )}
                          </button>

                        </div>
                      </div>
                    </article>
                  );
                })}

              </div>
            )}

        </section>
      </div>
    </div>
  );
};

export default MarketePlaceForm;