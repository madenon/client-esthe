
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  Package,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  UserRound,
  X,
} from "lucide-react";
import { axiosInstance } from "../context/axios";

const WHATSAPP_NUMBER = "2250596132058";

const categories = [
  { value: "cosmetiques", label: "Cosmétiques" },
  { value: "soins", label: "Soins" },
  { value: "mobilier", label: "Mobilier" },
  { value: "equipement-electrique", label: "Équipement électrique" },
  { value: "accessoires", label: "Accessoires" },
  { value: "coiffure", label: "Coiffure" },
  { value: "esthetique", label: "Esthétique" },
  { value: "onglerie", label: "Onglerie" },
];

const getCategoryLabel = (category) => {
  return (
    categories.find((item) => item.value === category)?.label ||
    category ||
    "Marketplace"
  );
};

const getImageUrls = (images) => {
  if (!Array.isArray(images)) {
    return [];
  }

  return images
    .map((image) => {
      if (typeof image === "string") {
        return image;
      }

      if (
        image &&
        typeof image === "object" &&
        typeof image.url === "string"
      ) {
        return image.url;
      }

      return null;
    })
    .filter(Boolean);
};

const formatPrice = (price) => {
  if (price === undefined || price === null || price === "") {
    return "Prix sur demande";
  }

  const numericPrice = Number(price);

  if (Number.isNaN(numericPrice)) {
    return "Prix sur demande";
  }

  return `${numericPrice.toLocaleString("fr-FR")} FCFA`;
};

const getSellerName = (seller) => {
  if (!seller) {
    return "Vendeur Goorco";
  }

  const fullName = [seller.firstName, seller.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || "Vendeur Goorco";
};

const getConditionLabel = (condition) => {
  if (condition === "new") return "Neuf";
  if (condition === "used") return "Occasion";
  return "Non précisé";
};

const getGeneralConditionLabel = (condition) => {
  if (condition === "excellent") return "Excellent";
  if (condition === "good") return "Bon état";
  if (condition === "fair") return "État correct";
  return "Non précisé";
};

const getSellerTypeLabel = (sellerType) => {
  if (sellerType === "goorco") return "Vendeur Goorco";
  if (sellerType === "professional") return "Professionnel";
  if (sellerType === "individual") return "Particulier";

  return "Vendeur";
};

const getWhatsAppUrl = (item) => {
  const message = [
    "Bonjour Goorco 👋",
    "",
    "Je suis intéressé(e) par cette annonce :",
    `*${item.title}*`,
    "",
    `Prix : ${formatPrice(item.price)}`,
    `Localisation : ${
      item.location || item.city || "Non précisée"
    }`,
    "",
    "Pouvez-vous me donner plus d'informations ?",
  ].join("\n");

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message,
  )}`;
};

const getRelativeDate = (date) => {
  if (!date) return "";

  const createdAt = new Date(date);

  if (Number.isNaN(createdAt.getTime())) {
    return "";
  }

  const now = new Date();
  const diff = now.getTime() - createdAt.getTime();

  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return "À l'instant";
  if (minutes < 60) return `Il y a ${minutes} min`;
  if (hours < 24) return `Il y a ${hours} h`;
  if (days === 1) return "Hier";
  if (days < 30) return `Il y a ${days} jours`;

  return createdAt.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const MarketplaceDetailPage = () => {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);

  const [activeImage, setActiveImage] = useState(0);

  const [isLoading, setIsLoading] = useState(true);
  const [isSimilarLoading, setIsSimilarLoading] = useState(false);
  const [error, setError] = useState("");

  const [isFavorite, setIsFavorite] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const imageUrls = useMemo(
    () => getImageUrls(product?.images),
    [product?.images],
  );

  const currentImage =
    imageUrls[activeImage] || "/placeholder-product.png";

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await axiosInstance.get(
          `/marketplaces/${id}`,
        );

        const data = response?.data;

        if (!data?.success || !data?.marketplace) {
          throw new Error(
            data?.message || "Annonce marketplace introuvable.",
          );
        }

        setProduct(data.marketplace);
        setActiveImage(0);
      } catch (err) {
        console.error(
          "Erreur récupération annonce :",
          err,
        );

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Impossible de charger cette annonce.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id]);

  useEffect(() => {
    const fetchSimilarProducts = async () => {
      if (!product?.category) {
        return;
      }

      try {
        setIsSimilarLoading(true);

        const response = await axiosInstance.get(
          "/marketplaces",
          {
            params: {
              category: product.category,
              limit: 4,
              page: 1,
            },
          },
        );

        const data = response?.data;

        if (!data?.success) {
          return;
        }

        const products = Array.isArray(data.marketplaces)
          ? data.marketplaces
          : [];

        setSimilarProducts(
          products
            .filter((item) => item._id !== product._id)
            .slice(0, 4),
        );
      } catch (err) {
        console.error(
          "Erreur récupération annonces similaires :",
          err,
        );
      } finally {
        setIsSimilarLoading(false);
      }
    };

    fetchSimilarProducts();
  }, [product]);

  const previousImage = () => {
    if (imageUrls.length <= 1) return;

    setActiveImage((current) =>
      current === 0
        ? imageUrls.length - 1
        : current - 1,
    );
  };

  const nextImage = () => {
    if (imageUrls.length <= 1) return;

    setActiveImage((current) =>
      current === imageUrls.length - 1
        ? 0
        : current + 1,
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 h-5 w-32 animate-pulse rounded bg-slate-200" />

          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="aspect-square animate-pulse rounded-[2rem] bg-slate-200" />

            <div className="space-y-5">
              <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-12 w-4/5 animate-pulse rounded bg-slate-200" />
              <div className="h-28 animate-pulse rounded-2xl bg-slate-200" />
              <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
              <div className="h-16 animate-pulse rounded-2xl bg-slate-200" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-lg rounded-[2rem] border border-slate-200 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Package
              className="text-slate-500"
              size={30}
            />
          </div>

          <h1 className="text-2xl font-bold text-slate-900">
            Annonce introuvable
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {error ||
              "Cette annonce n'existe plus ou n'est plus disponible."}
          </p>

          <Link
            to="/marketplace"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <ArrowLeft size={17} />
            Retour au marketplace
          </Link>
        </div>
      </div>
    );
  }

  const sellerName = getSellerName(product.seller);
  const categoryLabel = getCategoryLabel(product.category);
  const conditionLabel = getConditionLabel(product.condition);
  const relativeDate = getRelativeDate(product.createdAt);

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/marketplace"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-950"
          >
            <ArrowLeft size={17} />
            Retour au marketplace
          </Link>

          <div className="hidden items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600 sm:flex">
            <Sparkles size={14} />
            Marketplace Goorco
          </div>
        </div>
      </div>

      {/* =====================================================
          BANDEAU G-MARKET
      ===================================================== */}

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-sm">
                <MessageCircle size={17} />
              </div>

              <div className="min-w-0">
                <p className="text-xs font-black uppercase tracking-wider text-emerald-800">
                  G-Market
                </p>

                <p className="mt-0.5 text-xs leading-5 text-slate-600 sm:text-sm">
                  Commandez vos matériels, cosmétiques et équipements
                  professionnels{" "}
                  <span className="font-bold text-slate-800">
                    (neuf & occasion)
                  </span>{" "}
                  directement en un clic via WhatsApp.
                </p>
              </div>
            </div>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Bonjour Goorco 👋 Je souhaite commander un matériel, cosmétique ou équipement professionnel via G-Market.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-black text-white shadow-sm transition hover:bg-[#128C7E] active:scale-95"
            >
              <MessageCircle size={15} />
              Commander via WhatsApp
            </a>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        {/* =====================================================
            BREADCRUMB
        ===================================================== */}

        <div className="mb-8 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link
            to="/marketplace"
            className="transition hover:text-slate-950"
          >
            Marketplace
          </Link>

          <span>/</span>

          <span>{categoryLabel}</span>

          <span>/</span>

          <span className="max-w-[250px] truncate text-slate-900">
            {product.title}
          </span>
        </div>

        {/* =====================================================
            MAIN PRODUCT
        ===================================================== */}

        <section className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          {/* GALERIE */}

          <div>
            <div className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm">
              <div className="aspect-square bg-slate-100">
                <img
                  src={currentImage}
                  alt={product.title}
                  className="h-full w-full cursor-zoom-in object-cover transition duration-500 hover:scale-[1.02]"
                  onClick={() => setLightboxOpen(true)}
                  onError={(event) => {
                    event.currentTarget.src =
                      "/placeholder-product.png";
                  }}
                />
              </div>

              {/* BADGES */}

              <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                {product.isFeatured && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-950 px-3 py-2 text-xs font-bold text-white shadow-lg">
                    <Sparkles size={13} />
                    À la une
                  </span>
                )}

                <span className="rounded-full border border-white/70 bg-white/90 px-3 py-2 text-xs font-bold text-slate-800 shadow-sm backdrop-blur">
                  {conditionLabel}
                </span>
              </div>

              {/* FAVORITE */}

              <button
                type="button"
                onClick={() =>
                  setIsFavorite((value) => !value)
                }
                className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-white/70 bg-white/90 text-slate-700 shadow-lg backdrop-blur transition hover:scale-105"
                aria-label="Ajouter aux favoris"
              >
                <Heart
                  size={19}
                  className={
                    isFavorite ? "fill-current" : ""
                  }
                />
              </button>

              {/* NAVIGATION */}

              {imageUrls.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={previousImage}
                    className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-lg backdrop-blur transition hover:scale-105"
                    aria-label="Image précédente"
                  >
                    <ChevronLeft size={20} />
                  </button>

                  <button
                    type="button"
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-lg backdrop-blur transition hover:scale-105"
                    aria-label="Image suivante"
                  >
                    <ChevronRight size={20} />
                  </button>

                  <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-slate-950/70 px-3 py-2 backdrop-blur">
                    {imageUrls.map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() =>
                          setActiveImage(index)
                        }
                        className={`h-1.5 rounded-full transition-all ${
                          index === activeImage
                            ? "w-6 bg-white"
                            : "w-1.5 bg-white/50"
                        }`}
                        aria-label={`Afficher l'image ${
                          index + 1
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* THUMBNAILS */}

            {imageUrls.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-3">
                {imageUrls.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() =>
                      setActiveImage(index)
                    }
                    className={`aspect-square overflow-hidden rounded-2xl border-2 bg-white transition ${
                      activeImage === index
                        ? "border-slate-950"
                        : "border-transparent hover:border-slate-300"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.title} ${
                        index + 1
                      }`}
                      className="h-full w-full object-cover"
                      onError={(event) => {
                        event.currentTarget.src =
                          "/placeholder-product.png";
                      }}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* TRUST */}

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <ShieldCheck
                  size={19}
                  className="mb-2 text-emerald-600"
                />

                <p className="text-xs font-bold text-slate-900">
                  Annonce vérifiée
                </p>

                <p className="mt-1 text-[11px] leading-4 text-slate-500">
                  Publiée sur Goorco
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Truck
                  size={19}
                  className="mb-2 text-slate-700"
                />

                <p className="text-xs font-bold text-slate-900">
                  Localisation
                </p>

                <p className="mt-1 text-[11px] leading-4 text-slate-500">
                  {product.city ||
                    product.location ||
                    "Côte d'Ivoire"}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <Package
                  size={19}
                  className="mb-2 text-slate-700"
                />

                <p className="text-xs font-bold text-slate-900">
                  Disponibilité
                </p>

                <p className="mt-1 text-[11px] leading-4 text-slate-500">
                  {product.quantity > 0
                    ? `${product.quantity} disponible(s)`
                    : "À confirmer"}
                </p>
              </div>
            </div>
          </div>

          {/* INFORMATIONS */}

          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                {categoryLabel}
              </span>

              {relativeDate && (
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                  <Clock size={13} />
                  {relativeDate}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
              {product.title}
            </h1>

            <div className="mt-6 flex flex-wrap items-end gap-3">
              <span className="text-3xl font-black tracking-tight text-slate-950">
                {formatPrice(product.price)}
              </span>

              {product.negotiable && (
                <span className="mb-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                  Prix négociable  à partir   {product.quantity} pièces
                </span>
              )}
            </div>

            {/* DESCRIPTION */}

            <div className="mt-8 rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-950">
                Description
              </h2>

              <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                {product.description}
              </p>
            </div>

            {/* DETAILS */}

            <div className="mt-4 rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-950">
                Détails du produit
              </h2>

              <div className="mt-5 divide-y divide-slate-100">
                <div className="flex items-center justify-between gap-5 py-3">
                  <span className="text-sm text-slate-500">
                    État
                  </span>

                  <span className="text-sm font-bold text-slate-900">
                    {conditionLabel}
                  </span>
                </div>

                {product.generalCondition && (
                  <div className="flex items-center justify-between gap-5 py-3">
                    <span className="text-sm text-slate-500">
                      État général
                    </span>

                    <span className="text-sm font-bold text-slate-900">
                      {getGeneralConditionLabel(
                        product.generalCondition,
                      )}
                    </span>
                  </div>
                )}

                {product.usageDuration && (
                  <div className="flex items-center justify-between gap-5 py-3">
                    <span className="text-sm text-slate-500">
                      Durée d'utilisation
                    </span>

                    <span className="text-sm font-bold text-slate-900">
                      {product.usageDuration}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-5 py-3">
                  <span className="text-sm text-slate-500">
                    Quantité
                  </span>

                  <span className="text-sm font-bold text-slate-900">
                    {product.quantity ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-5 py-3">
                  <span className="text-sm text-slate-500">
                    Garantie
                  </span>

                  <span
                    className={`text-sm font-bold ${
                      product.warranty
                        ? "text-emerald-600"
                        : "text-slate-500"
                    }`}
                  >
                    {product.warranty
                      ? product.warrantyDuration || "Oui"
                      : "Non"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-5 py-3">
                  <span className="text-sm text-slate-500">
                    Catégorie
                  </span>

                  <span className="text-sm font-bold text-slate-900">
                    {categoryLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* LOCATION */}

            <div className="mt-4 rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                  <MapPin
                    size={19}
                    className="text-slate-700"
                  />
                </div>

                <div>
                  <p className="text-sm font-black text-slate-950">
                    Localisation
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {product.location ||
                      "Localisation non précisée"}
                  </p>

                  {product.city && (
                    <p className="mt-1 text-xs text-slate-400">
                      {product.city}, Côte d'Ivoire
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* SELLER */}

            <div className="mt-4 rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
                    <UserRound
                      size={21}
                      className="text-slate-600"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black text-slate-950">
                        {sellerName}
                      </p>

                      <BadgeCheck
                        size={17}
                        className="text-emerald-500"
                      />
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      {getSellerTypeLabel(
                        product.sellerType,
                      )}
                    </p>
                  </div>
                </div>

                <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-700 sm:inline-flex">
                  Vendeur vérifié
                </span>
              </div>
            </div>

            {/* ACTIONS */}

            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto]">
              <a
                href={getWhatsAppUrl(product)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-[#25D366] px-6 text-sm font-black text-white shadow-lg shadow-emerald-500/10 transition hover:-translate-y-0.5 hover:bg-[#128C7E]"
              >
                <MessageCircle size={20} />
                Commander / Contacter via WhatsApp
              </a>

              <button
                type="button"
                onClick={() =>
                  setIsFavorite((value) => !value)
                }
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <Heart
                  size={18}
                  className={
                    isFavorite ? "fill-current" : ""
                  }
                />

                <span className="sm:hidden">
                  Favori
                </span>
              </button>
            </div>

            <p className="mt-3 text-center text-[11px] leading-5 text-slate-400">
              Échangez directement avec le vendeur pour confirmer
              la disponibilité, le prix et les modalités.
            </p>
          </div>
        </section>

        {/* =====================================================
            ANNONCES SIMILAIRES
        ===================================================== */}

        <section className="mt-20">
          <div className="mb-7 flex items-end justify-between gap-5">
            <div>
              <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-slate-400">
                Vous pourriez aimer
              </p>

              <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                Annonces similaires
              </h2>
            </div>

            <Link
              to="/marketplace"
              className="hidden items-center gap-2 text-sm font-bold text-slate-700 transition hover:text-slate-950 sm:flex"
            >
              Voir tout
              <ArrowRight size={16} />
            </Link>
          </div>

          {isSimilarLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-slate-200" />

                    <div className="space-y-3 p-5">
                      <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />

                      <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />

                      <div className="h-5 w-1/2 animate-pulse rounded bg-slate-200" />
                    </div>
                  </div>
                ),
              )}
            </div>
          ) : similarProducts.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {similarProducts.map((item, index) => {
                const images = getImageUrls(item.images);
                const image =
                  images[0] ||
                  "/placeholder-product.png";

                return (
                  <motion.div
                    key={item._id || index}
                    initial={{
                      opacity: 0,
                      y: 15,
                    }}
                    whileInView={{
                      opacity: 1,
                      y: 0,
                    }}
                    viewport={{
                      once: true,
                    }}
                    transition={{
                      duration: 0.35,
                    }}
                  >
                    <Link
                      to={`/marketplace/${item._id}`}
                      className="group block overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                        <img
                          src={image}
                          alt={item.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          onError={(event) => {
                            event.currentTarget.src =
                              "/placeholder-product.png";
                          }}
                        />

                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1.5 text-[10px] font-bold text-slate-700 shadow-sm backdrop-blur">
                          {getCategoryLabel(
                            item.category,
                          )}
                        </span>
                      </div>

                      <div className="p-5">
                        <h3 className="line-clamp-2 min-h-[44px] text-sm font-black text-slate-950">
                          {item.title}
                        </h3>

                        <p className="mt-3 text-base font-black text-slate-950">
                          {formatPrice(item.price)}
                        </p>

                        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                          <MapPin size={13} />

                          <span className="truncate">
                            {item.city ||
                              item.location ||
                              "Côte d'Ivoire"}
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-8 text-center">
              <Tag
                size={25}
                className="mx-auto mb-3 text-slate-300"
              />

              <p className="text-sm font-semibold text-slate-500">
                Aucune annonce similaire pour le moment.
              </p>
            </div>
          )}
        </section>

        {/* =====================================================
            CTA
        ===================================================== */}

        <section className="mt-20 overflow-hidden rounded-[2rem] bg-slate-950 p-8 text-white sm:p-10">
          <div className="flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-300">
                <Sparkles size={13} />
                G-Market
              </div>

              <h2 className="max-w-2xl text-2xl font-black tracking-tight sm:text-3xl">
                Besoin d'un matériel ou d'un équipement
                professionnel ?
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                Commandez vos matériels, cosmétiques et équipements
                professionnels, neufs ou d'occasion, directement
                via WhatsApp.
              </p>
            </div>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Bonjour Goorco 👋 Je souhaite commander un matériel, cosmétique ou équipement professionnel via G-Market.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-black text-white transition hover:bg-[#128C7E]"
            >
              <MessageCircle size={17} />
              Commander via WhatsApp
              <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>

      {/* =====================================================
          LIGHTBOX
      ===================================================== */}

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/95 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            aria-label="Fermer"
          >
            <X size={22} />
          </button>

          <div
            className="relative flex max-h-[90vh] max-w-6xl items-center justify-center"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <img
              src={currentImage}
              alt={product.title}
              className="max-h-[85vh] max-w-full rounded-2xl object-contain"
              onError={(event) => {
                event.currentTarget.src =
                  "/placeholder-product.png";
              }}
            />

            {imageUrls.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={previousImage}
                  className="absolute left-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-950 shadow-xl transition hover:scale-105"
                  aria-label="Image précédente"
                >
                  <ChevronLeft size={22} />
                </button>

                <button
                  type="button"
                  onClick={nextImage}
                  className="absolute right-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-950 shadow-xl transition hover:scale-105"
                  aria-label="Image suivante"
                >
                  <ChevronRight size={22} />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketplaceDetailPage;

