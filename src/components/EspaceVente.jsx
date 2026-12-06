import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  MessageCircle,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  ArrowUpRight,
  Tag,
  RefreshCw,
  CheckCircle2,
  Store,
  ShoppingBag,
  Zap,
  BadgeCheck,
  Phone,
  Layers3,
  Truck,
} from "lucide-react";

import { axiosInstance } from "../context/axios";
import { Link } from "react-router-dom";

const WHATSAPP_NUMBER = "2250596132058";
const MAX_LIMIT = 12;

const categories = [
  { value: "", label: "Toutes les catégories" },
  { value: "cosmetiques", label: "Cosmétiques" },
  { value: "soins", label: "Soins" },
  { value: "mobilier", label: "Mobilier" },
  {
    value: "equipement-electrique",
    label: "Équipement électrique",
  },
  { value: "accessoires", label: "Accessoires" },
  { value: "coiffure", label: "Coiffure" },
  { value: "esthetique", label: "Esthétique" },
  { value: "onglerie", label: "Onglerie" },
];

const conditions = [
  { value: "", label: "Tous les états" },
  { value: "new", label: "Neuf" },
  { value: "used", label: "Occasion" },
];

const sorts = [
  { value: "newest", label: "Plus récentes" },
  { value: "price_asc", label: "Prix croissant" },
  { value: "price_desc", label: "Prix décroissant" },
  { value: "featured", label: "À la une" },
];

/* =========================================================
   HELPERS
========================================================= */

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

const getCategoryLabel = (category) => {
  return (
    categories.find((item) => item.value === category)?.label ||
    category ||
    "Marketplace"
  );
};

const getConditionLabel = (condition) => {
  if (condition === "new") return "Neuf";
  if (condition === "used") return "Occasion";

  return "Non précisé";
};

const getConditionClass = (condition) => {
  if (condition === "new") {
    return "border-emerald-100 bg-emerald-50 text-emerald-700";
  }

  if (condition === "used") {
    return "border-amber-100 bg-amber-50 text-amber-700";
  }

  return "border-slate-100 bg-slate-50 text-slate-600";
};

const getImageUrl = (item) => {
  if (!Array.isArray(item?.images) || item.images.length === 0) {
    return "/placeholder-product.png";
  }

  const firstImage = item.images[0];

  if (typeof firstImage === "string") {
    return firstImage;
  }

  if (firstImage && typeof firstImage === "object" && firstImage.url) {
    return firstImage.url;
  }

  return "/placeholder-product.png";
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

/* =========================================================
   COMPONENT
========================================================= */

const EspaceVente = () => {
  const [articles, setArticles] = useState([]);

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: MAX_LIMIT,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [sort, setSort] = useState("newest");

  const [showFilters, setShowFilters] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [error, setError] = useState("");

  /* =====================================================
     FETCH
  ===================================================== */

  const fetchMarketplaces = useCallback(
    async ({ currentPage = 1, silent = false } = {}) => {
      try {
        if (silent) {
          setIsRefreshing(true);
        } else {
          setIsLoading(true);
        }

        setError("");

        const response = await axiosInstance.get("/marketplaces", {
          params: {
            page: currentPage,
            limit: MAX_LIMIT,
            category: category || undefined,
            condition: condition || undefined,
            search: search.trim() || undefined,
            sort,
          },
        });

        const data = response?.data;

        if (!data?.success) {
          throw new Error(
            data?.message || "Impossible de récupérer les annonces.",
          );
        }

        setArticles(
          Array.isArray(data.marketplaces) ? data.marketplaces : [],
        );

        setPagination(
          data.pagination || {
            page: currentPage,
            limit: MAX_LIMIT,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          },
        );
      } catch (err) {
        console.error("Erreur récupération marketplace :", err);

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Impossible de charger les annonces.",
        );

        setArticles([]);
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [category, condition, search, sort],
  );

  useEffect(() => {
    fetchMarketplaces({
      currentPage: page,
    });
  }, [fetchMarketplaces, page]);

  /* =====================================================
     SEARCH
  ===================================================== */

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    setPage(1);
    setSearch(searchInput.trim());
  };

  /* =====================================================
     FILTERS
  ===================================================== */

  const handleCategoryChange = (value) => {
    setCategory(value);
    setPage(1);
  };

  const handleConditionChange = (value) => {
    setCondition(value);
    setPage(1);
  };

  const handleSortChange = (value) => {
    setSort(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setCategory("");
    setCondition("");
    setSort("newest");
    setPage(1);
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;

    if (category) count++;
    if (condition) count++;
    if (search) count++;
    if (sort !== "newest") count++;

    return count;
  }, [category, condition, search, sort]);

  /* =====================================================
     WHATSAPP
  ===================================================== */

  const getWhatsappUrl = (item) => {
    const message = `Bonjour, je suis intéressé par l'article "${item.title}" affiché à ${formatPrice(
      item.price,
    )} sur Goorco.`;

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      message,
    )}`;
  };

  /* =====================================================
     CATEGORY ICONS
  ===================================================== */

  const categoryIcons = {
    cosmetiques: Sparkles,
    soins: ShieldCheck,
    mobilier: Store,
    "equipement-electrique": Zap,
    accessoires: ShoppingBag,
    coiffure: ScissorsIcon,
    esthetique: Sparkles,
    onglerie: Layers3,
  };

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="min-h-screen bg-[#f7f8fa] font-sans text-slate-900">
      {/* =====================================================
          STICKY SEARCH BAR
      ===================================================== */}

      <div className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:px-6">
          <Link
            to="/"
            className="hidden shrink-0 items-center gap-2 sm:flex"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950">
              <ShoppingBag size={16} className="text-white" />
            </div>

            <span className="text-sm font-black tracking-tight text-slate-950">
              G-Market
            </span>
          </Link>

          <form
            onSubmit={handleSearchSubmit}
            className="flex flex-1 items-center gap-2"
          >
            <div className="flex flex-1 items-center rounded-xl bg-slate-100 px-3 ring-1 ring-transparent transition focus-within:bg-white focus-within:ring-slate-300">
              <Search size={16} className="shrink-0 text-slate-400" />

              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Rechercher un produit, une catégorie..."
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-slate-400"
              />
            </div>

            <button
              type="submit"
              className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-rose-500"
            >
              <Search size={14} />
              <span className="hidden sm:inline">Rechercher</span>
            </button>
          </form>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className="relative flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-slate-300"
          >
            <SlidersHorizontal size={15} />

            {activeFiltersCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                {activeFiltersCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* =====================================================
          HERO
      ===================================================== */}

      <section className="relative overflow-hidden bg-slate-950">
        <div className="absolute inset-0">
          <div className="absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-rose-500/10 blur-3xl" />

          <div className="absolute -bottom-48 -left-40 h-[520px] w-[520px] rounded-full bg-blue-500/10 blur-3xl" />

          <div className="absolute inset-0 opacity-[0.035] [background-image:linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] [background-size:50px_50px]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            {/* HERO CONTENT */}

            <motion.div
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />

                <span className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-300">
                  G-Market · Marketplace professionnelle
                </span>
              </div>

              <h1 className="max-w-4xl text-4xl font-black leading-[0.95] tracking-tight text-white sm:text-5xl md:text-6xl lg:text-7xl">
                Équipez votre activité.

                <br />

                <span className="bg-gradient-to-r from-rose-400 via-white to-slate-500 bg-clip-text text-transparent">
                  Neuf ou d’occasion.
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
                Matériels, cosmétiques, équipements, mobilier et accessoires
                professionnels. Trouvez ce dont votre activité a besoin et
                échangez directement avec les vendeurs.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5">
                  <ShieldCheck size={15} className="text-emerald-400" />

                  <span className="text-xs font-semibold text-slate-300">
                    Vendeurs vérifiés
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5">
                  <Tag size={15} className="text-amber-400" />

                  <span className="text-xs font-semibold text-slate-300">
                    Neuf & occasion
                  </span>
                </div>

                <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5">
                  <MessageCircle size={15} className="text-[#25D366]" />

                  <span className="text-xs font-semibold text-slate-300">
                    Contact direct
                  </span>
                </div>
              </div>
            </motion.div>

            {/* HERO CARD */}

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="hidden lg:block"
            >
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
                      G-Market
                    </p>

                    <h2 className="mt-1 text-lg font-black text-white">
                      Tout pour votre activité
                    </h2>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10">
                    <ShoppingBag size={19} className="text-rose-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      title: "Cosmétiques",
                      icon: Sparkles,
                    },
                    {
                      title: "Mobilier",
                      icon: Store,
                    },
                    {
                      title: "Coiffure",
                      icon: ScissorsIcon,
                    },
                    {
                      title: "Esthétique",
                      icon: BadgeCheck,
                    },
                  ].map((item) => {
                    const Icon = item.icon;

                    return (
                      <div
                        key={item.title}
                        className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 transition hover:bg-white/[0.08]"
                      >
                        <Icon size={18} className="text-slate-300" />

                        <p className="mt-4 text-xs font-bold text-white">
                          {item.title}
                        </p>

                        <p className="mt-1 text-[9px] text-slate-500">
                          Découvrir les offres
                        </p>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 rounded-2xl border border-emerald-400/10 bg-emerald-400/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-400/10">
                      <MessageCircle
                        size={17}
                        className="text-emerald-400"
                      />
                    </div>

                    <div>
                      <p className="text-xs font-bold text-white">
                        Contact direct avec le vendeur
                      </p>

                      <p className="mt-1 text-[9px] text-slate-500">
                        Échangez rapidement via WhatsApp
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6 md:py-12">
        {/* SEARCH CARD */}

        <section className="-mt-16 relative z-10 mb-12">
          <div className="rounded-[1.75rem] border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/5 md:p-4">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col gap-3 lg:flex-row"
            >
              <div className="flex flex-1 items-center rounded-2xl bg-slate-50 px-4 ring-1 ring-transparent transition focus-within:bg-white focus-within:ring-slate-200">
                <Search size={20} className="shrink-0 text-slate-400" />

                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Que recherchez-vous ? Exemple : fauteuil, shampoing, table..."
                  className="min-w-0 flex-1 bg-transparent px-4 py-4 text-sm outline-none placeholder:text-slate-400"
                />
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-7 py-4 text-xs font-black uppercase tracking-wider text-white transition hover:bg-rose-500"
              >
                <Search size={15} />
                Rechercher
              </button>
            </form>

            <div className="mt-3 flex flex-wrap items-center gap-2 px-1">
              <span className="mr-1 text-[9px] font-black uppercase tracking-wider text-slate-400">
                Recherches :
              </span>

              {[
                "Fauteuil coiffure",
                "Mobilier",
                "Cosmétiques",
                "Équipement esthétique",
              ].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setSearchInput(item);
                    setSearch(item);
                    setPage(1);
                  }}
                  className="rounded-full bg-slate-100 px-3 py-1.5 text-[9px] font-semibold text-slate-600 transition hover:bg-slate-900 hover:text-white"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CATEGORIES */}

        <section className="mb-14">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.22em] text-rose-500">
                Explorer
              </p>

              <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950 md:text-3xl">
                Trouvez ce qu’il vous faut
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Explorez nos principales catégories professionnelles.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {categories
              .filter((item) => item.value)
              .map((item) => {
                const Icon = categoryIcons[item.value] || Tag;

                const isActive = category === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleCategoryChange(item.value)}
                    className={`group rounded-2xl border p-4 text-left transition-all ${
                      isActive
                        ? "border-rose-500 bg-rose-50 shadow-sm"
                        : "border-slate-200 bg-white hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl transition ${
                        isActive
                          ? "bg-rose-500 text-white"
                          : "bg-slate-100 text-slate-500 group-hover:bg-slate-950 group-hover:text-white"
                      }`}
                    >
                      <Icon size={17} />
                    </div>

                    <p className="mt-4 text-[10px] font-black leading-4 text-slate-800">
                      {item.label}
                    </p>
                  </button>
                );
              })}
          </div>
        </section>

        {/* TRUST STRIP */}

        <section className="mb-14 overflow-hidden rounded-[2rem] border border-slate-200 bg-white">
          <div className="grid md:grid-cols-3">
            <div className="border-b border-slate-100 p-6 md:border-b-0 md:border-r md:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50">
                <ShieldCheck size={21} className="text-emerald-600" />
              </div>

              <h3 className="mt-5 text-sm font-black text-slate-950">
                Des vendeurs identifiés
              </h3>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                Consultez les informations disponibles sur les vendeurs
                avant de prendre contact.
              </p>
            </div>

            <div className="border-b border-slate-100 p-6 md:border-b-0 md:border-r md:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50">
                <MessageCircle size={21} className="text-blue-600" />
              </div>

              <h3 className="mt-5 text-sm font-black text-slate-950">
                Contact direct
              </h3>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                Échangez directement avec le vendeur et demandez les
                informations dont vous avez besoin.
              </p>
            </div>

            <div className="p-6 md:p-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-50">
                <Tag size={21} className="text-amber-600" />
              </div>

              <h3 className="mt-5 text-sm font-black text-slate-950">
                Neuf & occasion
              </h3>

              <p className="mt-2 text-xs leading-6 text-slate-500">
                Trouvez des équipements adaptés à vos besoins et à votre
                budget.
              </p>
            </div>
          </div>
        </section>

        {/* FILTERS */}

        <section className="mb-8">
          <div className="flex flex-col gap-3 lg:flex-row">
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="relative flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-xs font-bold text-slate-700 shadow-sm transition hover:border-slate-300"
            >
              <SlidersHorizontal size={16} />

              Filtres

              {activeFiltersCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <select
              value={sort}
              onChange={(e) => handleSortChange(e.target.value)}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-xs font-bold text-slate-700 outline-none shadow-sm"
            >
              {sorts.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{
                opacity: 1,
                height: "auto",
              }}
              className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-400">
                    Catégorie
                  </label>

                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none"
                  >
                    {categories.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-wider text-slate-400">
                    État
                  </label>

                  <select
                    value={condition}
                    onChange={(e) => handleConditionChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium outline-none"
                  >
                    {conditions.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 flex items-center gap-2 text-xs font-bold text-rose-500"
                >
                  <RefreshCw size={13} />
                  Réinitialiser les filtres
                </button>
              )}
            </motion.div>
          )}
        </section>

        {/* RESULTS HEADER */}

        {!isLoading && (
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-rose-500">
                Marketplace
              </p>

              <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
                Annonces disponibles
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {pagination.total || 0}{" "}
                {pagination.total > 1
                  ? "annonces disponibles"
                  : "annonce disponible"}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                fetchMarketplaces({
                  currentPage: page,
                  silent: true,
                })
              }
              disabled={isRefreshing}
              className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 shadow-sm transition hover:border-slate-300 sm:self-auto"
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? "animate-spin" : ""}
              />

              Actualiser
            </button>
          </div>
        )}

        {/* LOADING */}

        {isLoading && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm"
              >
                <div className="aspect-square animate-pulse bg-slate-100" />

                <div className="space-y-3 p-4">
                  <div className="h-3 w-20 animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                  <div className="h-5 w-1/2 animate-pulse rounded bg-slate-100" />
                  <div className="h-9 w-full animate-pulse rounded-xl bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ERROR */}

        {!isLoading && error && (
          <div className="rounded-[2rem] border border-red-100 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
              <RefreshCw size={24} className="text-red-500" />
            </div>

            <h3 className="text-xl font-black text-slate-900">
              Impossible de charger les annonces
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() =>
                fetchMarketplaces({
                  currentPage: page,
                })
              }
              className="mt-6 rounded-xl bg-slate-950 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!isLoading && !error && articles.length === 0 && (
          <div className="rounded-[2rem] border border-slate-100 bg-white px-6 py-20 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50">
              <PackageOpen size={28} className="text-slate-400" />
            </div>

            <h3 className="text-xl font-black text-slate-900">
              Aucune annonce trouvée
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Aucun produit ne correspond actuellement à vos critères de
              recherche.
            </p>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 rounded-xl bg-slate-950 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white"
              >
                Voir toutes les annonces
              </button>
            )}
          </div>
        )}

        {/* PRODUCTS */}

        {!isLoading && !error && articles.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {articles.map((item, index) => {
              const imageUrl = getImageUrl(item);

              const location =
                [item.city, item.location].filter(Boolean).join(" • ") ||
                "Localisation non précisée";

              const sellerName = getSellerName(item.seller);

              const price =
                item.price !== undefined && item.price !== null
                  ? Number(item.price)
                  : null;

              return (
                <motion.article
                  key={item._id || item.id}
                  initial={{
                    opacity: 0,
                    y: 15,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: index * 0.03,
                    duration: 0.3,
                  }}
                  viewport={{
                    once: true,
                    amount: 0.05,
                  }}
                  className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  {/* IMAGE */}

                  <Link
                    to={`/marketplace/${item._id}`}
                    className="relative block aspect-square overflow-hidden bg-slate-100"
                  >
                    <img
                      src={imageUrl}
                      alt={item.title || "Produit"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        if (
                          e.currentTarget.src !==
                          `${window.location.origin}/placeholder-product.png`
                        ) {
                          e.currentTarget.src = "/placeholder-product.png";
                        }
                      }}
                    />

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/40 to-transparent" />

                    <div className="absolute left-2 top-2 flex items-center gap-1 rounded-md border border-white/70 bg-white/95 px-2 py-1 shadow-sm backdrop-blur">
                      <ShieldCheck size={10} className="text-blue-600" />

                      <span className="text-[7px] font-black uppercase tracking-wide text-slate-800">
                        Vérifié
                      </span>
                    </div>

                    {item.condition && (
                      <span
                        className={`absolute bottom-2 left-2 rounded-md border px-2 py-1 text-[7px] font-black uppercase tracking-wide shadow-sm ${getConditionClass(
                          item.condition,
                        )}`}
                      >
                        {getConditionLabel(item.condition)}
                      </span>
                    )}

                    {item.isFeatured && (
                      <span className="absolute right-2 top-2 rounded-md bg-amber-400 px-2 py-1 text-[7px] font-black uppercase tracking-wide text-slate-950">
                        À la une
                      </span>
                    )}

                    {Array.isArray(item.images) && item.images.length > 1 && (
                      <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-[7px] font-bold text-white backdrop-blur">
                        {item.images.length} photos
                      </span>
                    )}
                  </Link>

                  {/* CONTENT */}

                  <div className="flex flex-1 flex-col p-3 sm:p-4">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="min-w-0 truncate text-[8px] font-black uppercase tracking-wider text-rose-500 sm:text-[9px]">
                        {getCategoryLabel(item.category)}
                      </span>
                    </div>

                    <Link to={`/marketplace/${item._id}`}>
                      <h2 className="line-clamp-2 min-h-[36px] text-xs font-bold leading-5 text-slate-900 transition-colors group-hover:text-rose-600 sm:min-h-[40px] sm:text-sm">
                        {item.title || "Annonce sans titre"}
                      </h2>
                    </Link>

                    {/* =================================================
                        PRIX + NÉGOCIABLE + QUANTITÉ
                    ================================================= */}

                    <div className="mt-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {price !== null ? (
                          <div className="flex items-baseline gap-1">
                            <span className="text-base font-black tracking-tight text-slate-950 sm:text-lg">
                              {price.toLocaleString("fr-FR")}
                            </span>

                            <span className="text-[8px] font-bold text-slate-500 sm:text-[9px]">
                              FCFA
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm font-black text-slate-900">
                            Prix sur demande
                          </span>
                        )}

                        {item.negotiable && (
                          <span className="rounded-md bg-orange-50 px-2 py-1 text-[8px] font-bold text-orange-600 sm:text-[9px]">
                            Négociable  à partir de 
                          </span>
                        )}

                        {item.quantity !== undefined &&
                          item.quantity !== null && (
                            <span className="text-[8px] font-semibold text-slate-500 sm:text-[9px]">
                              • {item.quantity}{" "}
                              {Number(item.quantity) > 1
                                ? "unités"
                                : "unité"}
                            </span>
                          )}
                      </div>
                    </div>

                    {/* INFORMATIONS */}

                    <div className="mt-3 space-y-1.5">
                      <div className="flex min-w-0 items-center gap-1.5 text-slate-400">
                        <MapPin size={11} className="shrink-0" />

                        <span className="truncate text-[8px] font-medium sm:text-[9px]">
                          {location}
                        </span>
                      </div>

                      {(item.usageDuration || item.generalCondition) && (
                        <div className="flex min-w-0 items-center gap-1.5 text-slate-400">
                          <Clock size={11} className="shrink-0" />

                          <span className="truncate text-[8px] font-medium sm:text-[9px]">
                            {item.usageDuration || item.generalCondition}
                          </span>
                        </div>
                      )}

                      <div className="flex min-w-0 items-center gap-1.5">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[7px] font-black uppercase text-white">
                          {sellerName.charAt(0).toUpperCase()}
                        </div>

                        <span className="truncate text-[8px] font-semibold text-slate-500 sm:text-[9px]">
                          {sellerName}
                        </span>
                      </div>
                    </div>

                    {/* GARANTIE */}

                    {item.warranty && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span className="flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-[7px] font-bold text-emerald-700">
                          <ShieldCheck size={10} />
                          Garantie
                        </span>
                      </div>
                    )}

                    {/* ACTIONS */}

                    <div className="mt-auto pt-4">
                      <div className="flex gap-1.5">
                        <Link
                          to={`/marketplace/${item._id}`}
                          className="flex min-w-0 flex-1 items-center justify-center gap-1 rounded-xl bg-slate-950 px-2 py-2.5 text-[7px] font-black uppercase tracking-wide text-white transition hover:bg-rose-500 active:scale-95 sm:text-[8px]"
                        >
                          <span className="truncate">Voir le produit</span>

                          <ArrowUpRight size={11} className="shrink-0" />
                        </Link>

                        <a
                          href={getWhatsappUrl(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label="Contacter le vendeur sur WhatsApp"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white transition hover:bg-[#128C7E] active:scale-95"
                        >
                          <MessageCircle size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* PAGINATION */}

        {!isLoading &&
          !error &&
          articles.length > 0 &&
          pagination.totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage}
                onClick={() =>
                  setPage((prev) => Math.max(prev - 1, 1))
                }
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>

              <div className="flex h-11 items-center rounded-xl bg-slate-950 px-5 text-xs font-bold text-white">
                Page {pagination.page} / {pagination.totalPages}
              </div>

              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() =>
                  setPage((prev) =>
                    Math.min(prev + 1, pagination.totalPages),
                  )
                }
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}

        {/* HOW IT WORKS */}

        <section className="mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-rose-500">
              Simple et professionnel
            </p>

            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
              Trouvez. Comparez. Contactez.
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              G-Market vous permet de trouver rapidement le matériel
              nécessaire à votre activité et d’entrer directement en contact
              avec les vendeurs.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Recherchez",
                text: "Utilisez la recherche ou explorez les catégories pour trouver le produit qui correspond à votre besoin.",
                icon: Search,
              },
              {
                number: "02",
                title: "Comparez",
                text: "Consultez les photos, prix, état, localisation et informations disponibles sur chaque annonce.",
                icon: Layers3,
              },
              {
                number: "03",
                title: "Contactez",
                text: "Échangez directement avec le vendeur et poursuivez votre commande via WhatsApp.",
                icon: MessageCircle,
              },
            ].map((step) => {
              const Icon = step.icon;

              return (
                <div
                  key={step.number}
                  className="relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-7 shadow-sm"
                >
                  <span className="absolute right-5 top-3 text-6xl font-black text-slate-100">
                    {step.number}
                  </span>

                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-white">
                      <Icon size={19} />
                    </div>

                    <h3 className="mt-6 text-lg font-black text-slate-950">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {step.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SELLER CTA */}

        <section className="relative mt-24 overflow-hidden rounded-[2.25rem] bg-slate-950 px-6 py-14 md:px-12 md:py-16">
          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-rose-500/10 blur-3xl" />

          <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2">
                <Store size={14} className="text-rose-400" />

                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-300">
                  Espace vendeur
                </span>
              </div>

              <h2 className="text-3xl font-black tracking-tight text-white md:text-4xl">
                Vous avez du matériel
                <br />

                <span className="text-slate-500">à vendre ?</span>
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-400">
                Donnez plus de visibilité à vos équipements, matériels,
                mobiliers et produits professionnels. Publiez votre annonce
                et échangez directement avec les acheteurs intéressés.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {[
                  "Publication d’annonces",
                  "Contact direct",
                  "WhatsApp",
                ].map((item) => (
                  <span
                    key={item}
                    className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-2 text-[9px] font-bold text-slate-300"
                  >
                    <CheckCircle2
                      size={11}
                      className="text-emerald-400"
                    />

                    {item}
                  </span>
                ))}
              </div>
            </div>

            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                "Bonjour, je souhaite déposer une annonce sur Goorco.",
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 text-xs font-black uppercase tracking-wider text-slate-950 transition hover:bg-rose-500 hover:text-white active:scale-95"
            >
              Déposer une annonce

              <ArrowUpRight size={16} />
            </a>
          </div>
        </section>

        {/* FINAL INFO */}

        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Truck size={19} className="text-slate-700" />

            <h3 className="mt-4 text-sm font-black">
              Équipez votre activité
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Des solutions pour les professionnels à la recherche de
              matériel et d’équipements.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <BadgeCheck size={19} className="text-slate-700" />

            <h3 className="mt-4 text-sm font-black">
              Comparez les offres
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Consultez les annonces et choisissez selon votre besoin.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <Phone size={19} className="text-slate-700" />

            <h3 className="mt-4 text-sm font-black">
              Échangez directement
            </h3>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Prenez contact avec les vendeurs directement depuis chaque
              annonce.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

/* =========================================================
   SIMPLE ICON
========================================================= */

const ScissorsIcon = ({ size = 18, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <circle cx="6" cy="6" r="3" />
    <circle cx="6" cy="18" r="3" />
    <path d="M20 4 8.12 15.88" />
    <path d="M14.47 14.47 20 20" />
    <path d="M8.12 8.12 12 12" />
  </svg>
);

export default EspaceVente;