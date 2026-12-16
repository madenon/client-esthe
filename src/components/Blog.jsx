import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Play,
  Lock,
  Clock3,
  SlidersHorizontal,
  FileText,
  Download,
  X,
  Search,
} from "lucide-react";
import jsPDF from "jspdf";

import { axiosInstance } from "../context/axios";

const Blog = () => {
  const [blogs, setBlogs] = useState([]);
  const [expandedBlogs, setExpandedBlogs] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // FILTRES — CORRESPONDENT AU BLOGFORM + MONGOOSE
  // category
  // tags
  // search
  // ============================================================

  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  // ============================================================
  // POP-UP DE DÉBLOCAGE
  // ============================================================

  const [showUnlockModal, setShowUnlockModal] = useState(false);

  // ============================================================
  // EXPORT PDF
  // ============================================================

  const [exportingId, setExportingId] = useState(null);

  // ============================================================
  // RESSOURCES
  // ============================================================

  const [resources, setResources] = useState([]);
  const [resourcesLoading, setResourcesLoading] = useState(true);

  // ============================================================
  // ACCÈS UTILISATEUR
  // ============================================================

  const isRegistered = () => {
    try {
      return Boolean(localStorage.getItem("token"));
    } catch {
      return false;
    }
  };

  // ============================================================
  // CHARGER LES ARTICLES
  // ============================================================

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await axiosInstance.get("/blog");

        const data = response?.data;

        let articles = [];

        if (Array.isArray(data)) {
          articles = data;
        } else if (Array.isArray(data?.blogs)) {
          articles = data.blogs;
        } else if (Array.isArray(data?.data)) {
          articles = data.data;
        } else if (Array.isArray(data?.articles)) {
          articles = data.articles;
        }

        setBlogs(articles);
      } catch (err) {
        console.error("Erreur chargement blog :", err);

        setError(
          err?.response?.data?.message ||
            "Impossible de charger les articles."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // ============================================================
  // CHARGER LES RESSOURCES PDF
  // ============================================================

  useEffect(() => {
    const fetchResources = async () => {
      try {
        setResourcesLoading(true);

        const response = await axiosInstance.get("/resources");

        const data = response?.data;

        let items = [];

        if (Array.isArray(data)) {
          items = data;
        } else if (Array.isArray(data?.resources)) {
          items = data.resources;
        } else if (Array.isArray(data?.data)) {
          items = data.data;
        }

        setResources(items);
      } catch (err) {
        console.error("Erreur chargement ressources PDF :", err);
        setResources([]);
      } finally {
        setResourcesLoading(false);
      }
    };

    fetchResources();
  }, []);

  // ============================================================
  // CATÉGORIES DISPONIBLES
  // RÉCUPÉRÉES DIRECTEMENT DES ARTICLES
  // ============================================================

  const availableCategories = useMemo(() => {
    const values = blogs
      .map((blog) => String(blog?.category || "").trim())
      .filter(Boolean);

    return [...new Set(values)].sort((a, b) =>
      a.localeCompare(b, "fr")
    );
  }, [blogs]);

  // ============================================================
  // TAGS DISPONIBLES
  // RÉCUPÉRÉS DIRECTEMENT DES ARTICLES
  // ============================================================

  const availableTags = useMemo(() => {
    const values = blogs.flatMap((blog) =>
      Array.isArray(blog?.tags) ? blog.tags : []
    );

    return [
      ...new Set(
        values
          .map((value) => String(value || "").trim())
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b, "fr"));
  }, [blogs]);

  // ============================================================
  // OUVRIR / FERMER UN ARTICLE
  // ============================================================

  const toggleBlog = (blog) => {
    const id = blog?._id || blog?.id || blog?.slug;

    if (isPremium(blog) && !isRegistered()) {
      setShowUnlockModal(true);
      return;
    }

    setExpandedBlogs((previous) => ({
      ...previous,
      [id]: !previous[id],
    }));
  };

  // ============================================================
  // FORMATAGE DATE
  // ============================================================

  const formatDate = (date) => {
    if (!date) {
      return "";
    }

    try {
      return new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      }).format(new Date(date));
    } catch {
      return "";
    }
  };

  // ============================================================
  // EXTRAIRE LE TEXTE DE L'ARTICLE
  // ============================================================

  const getContent = (blog) => {
    if (blog?.content) {
      return blog.content;
    }

    if (
      Array.isArray(blog?.contentBlocks) &&
      blog.contentBlocks.length > 0
    ) {
      return blog.contentBlocks
        .map((block) => block?.content || "")
        .filter(Boolean)
        .join("\n\n");
    }

    return "";
  };

  // ============================================================
  // TRANSFORMER LE CONTENU EN PARAGRAPHES
  // ============================================================

  const renderContent = (blog) => {
    const content = getContent(blog);

    if (!content) {
      return (
        <p className="text-[#64748b] italic">
          Aucun contenu disponible pour cet article.
        </p>
      );
    }

    const paragraphs = content
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);

    return paragraphs.map((paragraph, index) => {
      const lines = paragraph.split("\n");

      return (
        <p key={index}>
          {lines.map((line, lineIndex) => (
            <span key={lineIndex}>
              {line}
              {lineIndex < lines.length - 1 && <br />}
            </span>
          ))}
        </p>
      );
    });
  };

  // ============================================================
  // IMAGE DE COUVERTURE
  // ============================================================

  const getCoverImage = (blog) => {
    return blog?.coverImage?.url || "/blimg.jpeg";
  };

  // ============================================================
  // VIDÉO
  // ============================================================

  const hasVideo = (blog) => {
    return Boolean(blog?.video?.enabled && blog?.video?.url);
  };

  // ============================================================
  // ARTICLE PREMIUM
  // ============================================================

  const isPremium = (blog) => {
    return blog?.accessType === "premium";
  };

  // ============================================================
  // APERÇU VIDÉO
  // ============================================================

  const getPreviewDuration = (blog) => {
    const preview = Number(blog?.previewDuration || 0);
    const duration = Number(blog?.video?.duration || 0);

    if (!duration) {
      return preview;
    }

    return Math.min(preview, duration);
  };

  // ============================================================
  // CATÉGORIE
  // ============================================================

  const getCategoryLabel = (blog) => {
    return blog?.category || "Article";
  };

  // ============================================================
  // TAGS
  // ============================================================

  const getBlogTags = (blog) => {
    return Array.isArray(blog?.tags) ? blog.tags : [];
  };

  // ============================================================
  // FILTRES
  // ============================================================

  const resetFilters = () => {
    setCategory("");
    setTag("");
    setSearch("");
  };

  const activeFiltersCount = [
    category,
    tag,
    search.trim(),
  ].filter(Boolean).length;

  // ============================================================
  // ARTICLES FILTRÉS
  // ============================================================

  const filteredBlogs = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return blogs.filter((blog) => {
      // --------------------------------------------------------
      // CATÉGORIE
      // --------------------------------------------------------

      if (
        category &&
        String(blog?.category || "")
          .trim()
          .toLowerCase() !== category.trim().toLowerCase()
      ) {
        return false;
      }

      // --------------------------------------------------------
      // TAG
      // --------------------------------------------------------

      if (tag) {
        const blogTags = Array.isArray(blog?.tags)
          ? blog.tags.map((item) =>
              String(item || "")
                .trim()
                .toLowerCase()
            )
          : [];

        if (!blogTags.includes(tag.trim().toLowerCase())) {
          return false;
        }
      }

      // --------------------------------------------------------
      // RECHERCHE
      // --------------------------------------------------------

      if (searchValue) {
        const searchableText = [
          blog?.title,
          blog?.excerpt,
          blog?.content,
          blog?.category,
          ...(Array.isArray(blog?.tags) ? blog.tags : []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!searchableText.includes(searchValue)) {
          return false;
        }
      }

      return true;
    });
  }, [blogs, category, tag, search]);

  // ============================================================
  // EXPORT PDF — VERSION COMPLÈTE DE L'ARTICLE
  // ============================================================
  // Génère un PDF côté navigateur avec le titre, les métadonnées,
  // les tags et le CONTENU INTÉGRAL de l'article (pas l'extrait).
  // Nécessite la librairie "jspdf" : npm install jspdf
  // ============================================================

  const exportBlogToPDF = (blog) => {
    const id = blog?._id || blog?.id || blog?.slug;

    if (isPremium(blog) && !isRegistered()) {
      setShowUnlockModal(true);
      return;
    }

    try {
      setExportingId(id);

      const doc = new jsPDF({
        unit: "pt",
        format: "a4",
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 48;
      const marginTop = 56;
      const marginBottom = 56;
      const contentWidth = pageWidth - marginX * 2;

      let cursorY = marginTop;

      const ensureSpace = (neededHeight) => {
        if (cursorY + neededHeight > pageHeight - marginBottom) {
          doc.addPage();
          cursorY = marginTop;
        }
      };

      const writeParagraph = (text, options = {}) => {
        const {
          fontSize = 11,
          fontStyle = "normal",
          color = "#334155",
          lineHeight = 16,
          spacingAfter = 12,
        } = options;

        doc.setFont("helvetica", fontStyle);
        doc.setFontSize(fontSize);
        doc.setTextColor(color);

        const lines = doc.splitTextToSize(text, contentWidth);

        lines.forEach((line) => {
          ensureSpace(lineHeight);
          doc.text(line, marginX, cursorY);
          cursorY += lineHeight;
        });

        cursorY += spacingAfter;
      };

      // Bandeau catégorie
      if (blog?.category) {
        writeParagraph(getCategoryLabel(blog).toUpperCase(), {
          fontSize: 9,
          fontStyle: "bold",
          color: "#f97316",
          lineHeight: 12,
          spacingAfter: 6,
        });
      }

      // Titre
      writeParagraph(blog?.title || "Article sans titre", {
        fontSize: 20,
        fontStyle: "bold",
        color: "#071A2B",
        lineHeight: 26,
        spacingAfter: 10,
      });

      // Métadonnées (date, temps de lecture)
      const metaParts = [];

      if (blog?.publishedAt) {
        metaParts.push(formatDate(blog.publishedAt));
      }

      if (blog?.readingTime > 0) {
        metaParts.push(`${blog.readingTime} min de lecture`);
      }

      if (metaParts.length > 0) {
        writeParagraph(metaParts.join("  •  "), {
          fontSize: 9,
          fontStyle: "italic",
          color: "#64748b888",
          lineHeight: 12,
          spacingAfter: 16,
        });
      }

      // Ligne de séparation
      ensureSpace(20);
      doc.setDrawColor("#e2e8f0");
      doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
      cursorY += 20;

      // Extrait (en italique, s'il existe)
      if (blog?.excerpt) {
        writeParagraph(blog.excerpt, {
          fontSize: 12,
          fontStyle: "italic",
          color: "#475569555",
          lineHeight: 17,
          spacingAfter: 16,
        });
      }

      // Contenu intégral — paragraphe par paragraphe
      const fullContent = getContent(blog);

      if (fullContent) {
        const paragraphs = fullContent
          .split(/\n\s*\n/)
          .map((paragraph) => paragraph.trim())
          .filter(Boolean);

        paragraphs.forEach((paragraph) => {
          writeParagraph(paragraph, {
            fontSize: 11,
            fontStyle: "normal",
            color: "#334155",
            lineHeight: 16,
            spacingAfter: 14,
          });
        });
      } else {
        writeParagraph("Aucun contenu disponible pour cet article.", {
          fontSize: 11,
          fontStyle: "italic",
          color: "#64748b888",
        });
      }

      // Tags
      const blogTags = getBlogTags(blog);

      if (blogTags.length > 0) {
        ensureSpace(20);
        doc.setDrawColor("#e2e8f0");
        doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
        cursorY += 16;

        writeParagraph(
          blogTags.map((blogTag) => `#${blogTag}`).join("   "),
          {
            fontSize: 10,
            fontStyle: "bold",
            color: "#64748b777",
            lineHeight: 14,
            spacingAfter: 10,
          }
        );
      }

      // Nom de fichier propre
      const safeName = String(blog?.title || "article")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

      doc.save(`${safeName || "article"}.pdf`);
    } catch (err) {
      console.error("Erreur export PDF :", err);
    } finally {
      setExportingId(null);
    }
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8fa] font-sans">
        <div className="mx-auto max-w-4xl px-3 py-6">
          <div className="overflow-hidden rounded-[24px] bg-[#071A2B] px-6 py-14 text-white md:px-12">
            <div className="animate-pulse">
              <div className="mx-auto mb-8 h-2 w-40 rounded bg-white/10" />
              <div className="mx-auto h-10 max-w-2xl rounded bg-white/10" />
              <div className="mx-auto mt-4 h-5 max-w-xl rounded bg-white/10" />
            </div>
          </div>

          <div className="rounded-b-[24px] bg-white p-6 shadow-sm md:p-10">
            <div className="animate-pulse space-y-5">
              <div className="h-[300px] rounded-2xl bg-[#f1f5f9]" />
              <div className="h-8 w-3/4 rounded bg-[#f1f5f9]" />
              <div className="h-4 w-full rounded bg-[#f1f5f9]" />
              <div className="h-4 w-5/6 rounded bg-[#f1f5f9]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERREUR
  // ============================================================

  if (error) {
    return (
      <div className="min-h-screen bg-[#f7f8fa] px-4 py-20">
        <div className="mx-auto max-w-2xl rounded-3xl border border-red-100 bg-white p-10 text-center shadow-sm">
          <h1 className="font-playfair text-2xl font-black text-[#071A2B]">
            Impossible de charger le blog
          </h1>

          <p className="mt-3 text-[#64748b]">{error}</p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full bg-[#071A2B] px-6 py-3 text-sm font-bold text-white"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="min-h-screen bg-[#f7f8fa] font-sans">
      <div className="mx-auto max-w-6xl px-3 py-6">
        {/* ======================================================
            HEADER
        ====================================================== */}

        <header className="relative overflow-hidden rounded-t-[24px] border border-[#e2e8f0] border-b-0 bg-[#071A2B] px-6 py-14 text-white md:px-12">
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gradient-to-br from-blue-500/10 to-[#f97316]/10" />

          <div className="absolute bottom-0 left-20 h-20 w-20 rounded-full bg-[#f97316]/10" />

          <div className="relative mb-8">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f97316]">
              Blog Goorco
            </span>
          </div>

          <h1 className="relative font-playfair text-3xl font-black leading-tight tracking-[-0.02em] md:text-5xl">
            Conseils, métiers &{" "}
            <span className="text-[#f97316]">
              opportunités
            </span>
          </h1>

          <p className="relative mt-5 max-w-2xl font-playfair text-lg italic leading-8 text-white/50">
            Des conseils pratiques pour progresser, recruter,
            développer son activité et construire une équipe solide.
          </p>
        </header>

        {/* ======================================================
            FILTRES
        ====================================================== */}

        <div className="border border-[#e2e8f0] border-t-0 bg-white px-6 py-5 md:px-12">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() =>
                setShowFilters((prev) => !prev)
              }
              className="relative flex items-center justify-center gap-2 rounded-full border border-[#e2e8f0] bg-white px-5 py-3 text-xs font-bold text-[#071A2B] shadow-sm transition hover:border-[#071A2B]"
            >
              <SlidersHorizontal size={15} />

              Filtrer les articles

              {activeFiltersCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f97316] px-1 text-[10px] font-bold text-white">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-bold text-[#f97316] hover:underline sm:ml-1"
              >
                Réinitialiser
              </button>
            )}
          </div>

          {showFilters && (
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              {/* ==================================================
                  RECHERCHE
              ================================================== */}

              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">
                  Rechercher
                </label>

                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94a3b8]"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) =>
                      setSearch(e.target.value)
                    }
                    placeholder="Rechercher un article..."
                    className="w-full rounded-xl border border-[#e2e8f0] bg-[#f7f8fa] py-2.5 pl-9 pr-4 text-sm font-medium outline-none focus:border-[#071A2B]"
                  />
                </div>
              </div>

              {/* ==================================================
                  CATÉGORIE
              ================================================== */}

              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">
                  Catégorie
                </label>

                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value)
                  }
                  className="w-full rounded-xl border border-[#e2e8f0] bg-[#f7f8fa] px-4 py-2.5 text-sm font-medium outline-none"
                >
                  <option value="">
                    Toutes les catégories
                  </option>

                  {availableCategories.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        {item}
                      </option>
                    )
                  )}
                </select>
              </div>

              {/* ==================================================
                  TAG
              ================================================== */}

              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-[#94a3b8]">
                  Tag
                </label>

                <select
                  value={tag}
                  onChange={(e) =>
                    setTag(e.target.value)
                  }
                  className="w-full rounded-xl border border-[#e2e8f0] bg-[#f7f8fa] px-4 py-2.5 text-sm font-medium outline-none"
                >
                  <option value="">
                    Tous les tags
                  </option>

                  {availableTags.map(
                    (item) => (
                      <option
                        key={item}
                        value={item}
                      >
                        #{item}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* ======================================================
            ARTICLES
        ====================================================== */}

        <div className="divide-y divide-[#f1f5f9] rounded-b-[24px] border border-[#e2e8f0] border-t-0 bg-white shadow-sm">
          {filteredBlogs.length === 0 ? (
            <div className="px-6 py-20 text-center md:px-10">
              <h2 className="font-playfair text-2xl font-black text-[#071A2B]">
                {blogs.length === 0
                  ? "Aucun article disponible"
                  : "Aucun article ne correspond à ces filtres"}
              </h2>

              <p className="mt-3 text-[#64748b]">
                {blogs.length === 0
                  ? "Les prochains articles seront bientôt disponibles."
                  : "Essayez une autre catégorie, un autre tag ou une autre recherche."}
              </p>

              {activeFiltersCount > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 rounded-full bg-[#071A2B] px-6 py-3 text-sm font-bold text-white"
                >
                  Voir tous les articles
                </button>
              )}
            </div>
          ) : (
            filteredBlogs.map((blog) => {
              const id =
                blog?._id ||
                blog?.id ||
                blog?.slug;

              const expanded =
                expandedBlogs[id] === true;

              const premium =
                isPremium(blog);

              const video =
                hasVideo(blog);

              const previewDuration =
                getPreviewDuration(blog);

              const blogTags =
                getBlogTags(blog);

              const isExportingThis =
                exportingId === id;

              return (
                <article
                  key={id}
                  className="p-6 md:p-10"
                >
                  {/* ==================================================
                      IMAGE
                  ================================================== */}

                  <div className="relative mb-8 overflow-hidden rounded-2xl">
                    <img
                      src={getCoverImage(blog)}
                      alt={
                        blog?.coverImage?.alt ||
                        blog?.title ||
                        "Article Goorco"
                      }
                      className="h-[280px] w-full object-cover transition duration-500 hover:scale-[1.02] md:h-[420px]"
                    />

                    {/* CATÉGORIE */}

                    {blog?.category && (
                      <div className="absolute left-4 top-4 rounded-full bg-[#071A2B]/90 px-4 py-2 text-xs font-bold text-white backdrop-blur">
                        {getCategoryLabel(blog)}
                      </div>
                    )}

                    {/* PREMIUM */}

                    {premium && (
                      <div className="absolute right-4 top-4 flex items-center gap-2 rounded-full bg-[#f97316] px-4 py-2 text-xs font-bold text-white">
                        <Lock size={13} />
                        Premium
                      </div>
                    )}
                  </div>

                  {/* ==================================================
                      META
                  ================================================== */}

                  <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-[#94a3b8]">
                    {blog?.publishedAt && (
                      <span>
                        {formatDate(
                          blog.publishedAt
                        )}
                      </span>
                    )}

                    {blog?.readingTime > 0 && (
                      <span className="flex items-center gap-1">
                        <Clock3 size={14} />
                        {blog.readingTime} min
                      </span>
                    )}

                    {video && (
                      <span className="flex items-center gap-1">
                        <Play size={14} />
                        Vidéo
                      </span>
                    )}
                  </div>

                  {/* ==================================================
                      TAGS
                  ================================================== */}

                  {blogTags.length > 0 && (
                    <div className="mb-4 flex flex-wrap gap-2">
                      {blogTags.map(
                        (blogTag) => (
                          <button
                            key={blogTag}
                            type="button"
                            onClick={() =>
                              setTag(blogTag)
                            }
                            className="rounded-full bg-[#f7f8fa] px-3 py-1 text-[11px] font-bold text-[#64748b] transition hover:bg-[#f97316]/10 hover:text-[#f97316]"
                          >
                            #{blogTag}
                          </button>
                        )
                      )}
                    </div>
                  )}

                  {/* ==================================================
                      TITRE + EXPORT PDF
                  ================================================== */}

                  <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
                    <h2 className="font-playfair text-xl font-black leading-tight text-[#071A2B] md:text-3xl">
                      {blog?.title}
                    </h2>

                    <button
                      type="button"
                      onClick={() =>
                        exportBlogToPDF(blog)
                      }
                      disabled={isExportingThis}
                      className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-bold text-[#071A2B] transition hover:border-[#071A2B] disabled:opacity-50"
                    >
                      {premium && !isRegistered() ? (
                        <Lock size={13} />
                      ) : (
                        <Download size={13} />
                      )}
                      {isExportingThis
                        ? "Génération..."
                        : "Exporter en PDF"}
                    </button>
                  </div>

                  {/* ==================================================
                      EXTRAIT
                  ================================================== */}

                  {blog?.excerpt && (
                    <p className="mb-5 text-lg leading-8 text-[#475569]">
                      {blog.excerpt}
                    </p>
                  )}

                  {/* ==================================================
                      VIDÉO
                  ================================================== */}

                  {video && (
                    <div className="mb-8 overflow-hidden rounded-2xl border border-[#f1f5f9] bg-[#071A2B]">
                      {premium ? (
                        <div className="relative">
                          <img
                            src={
                              blog?.video
                                ?.thumbnail ||
                              getCoverImage(
                                blog
                              )
                            }
                            alt=""
                            className="h-[220px] w-full object-cover opacity-70 md:h-[350px]"
                          />

                          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 px-6 text-center">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#f97316] text-white">
                              <Lock size={22} />
                            </div>

                            <h3 className="font-playfair text-xl font-black text-white">
                              Formation vidéo
                              premium
                            </h3>

                            {previewDuration >
                              0 && (
                              <p className="mt-2 text-sm text-white/70">
                                Aperçu gratuit :{" "}
                                {Math.floor(
                                  previewDuration /
                                    60
                                )}{" "}
                                min
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  !isRegistered()
                                ) {
                                  setShowUnlockModal(
                                    true
                                  );
                                }
                              }}
                              className="mt-5 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#071A2B] transition hover:scale-[1.02]"
                            >
                              Voir la formation
                            </button>
                          </div>
                        </div>
                      ) : (
                        <video
                          controls
                          preload="metadata"
                          className="h-auto max-h-[500px] w-full"
                          poster={
                            blog?.video
                              ?.thumbnail ||
                            getCoverImage(
                              blog
                            )
                          }
                        >
                          <source
                            src={
                              blog.video.url
                            }
                          />

                          Votre navigateur ne
                          prend pas en charge la
                          lecture vidéo.
                        </video>
                      )}
                    </div>
                  )}

                  {/* ==================================================
                      CONTENU
                  ================================================== */}

                  <div className="leading-relaxed text-[#334155]">
                    {!expanded ? (
                      <div>
                        {getContent(blog) ? (
                          <p className="line-clamp-4">
                            {getContent(blog)}
                          </p>
                        ) : (
                          <p className="italic text-[#64748b]">
                            Aucun aperçu
                            disponible.
                          </p>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            toggleBlog(blog)
                          }
                          className="mt-5 flex items-center gap-2 font-bold text-[#f97316] hover:underline"
                        >
                          {premium &&
                          !isRegistered() ? (
                            <>
                              <Lock
                                size={16}
                              />
                              Débloquer la
                              suite
                            </>
                          ) : (
                            <>
                              Lire la suite
                              <ChevronDown
                                size={18}
                              />
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-6 pt-2">
                        {renderContent(blog)}

                        {/* TAGS */}

                        {blogTags.length >
                          0 && (
                          <div className="flex flex-wrap gap-2 border-t pt-6">
                            {blogTags.map(
                              (blogTag) => (
                                <button
                                  type="button"
                                  key={
                                    blogTag
                                  }
                                  onClick={() =>
                                    setTag(
                                      blogTag
                                    )
                                  }
                                  className="rounded-full bg-[#f7f8fa] px-3 py-1 text-xs font-semibold text-[#64748b] transition hover:bg-[#f97316]/10 hover:text-[#f97316]"
                                >
                                  #
                                  {blogTag}
                                </button>
                              )
                            )}
                          </div>
                        )}

                        {/* RÉDUIRE */}

                        <button
                          type="button"
                          onClick={() =>
                            toggleBlog(blog)
                          }
                          className="flex items-center gap-2 pt-4 font-bold text-[#64748b] hover:underline"
                        >
                          Réduire
                          <ChevronUp size={18} />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* ======================================================
            RESSOURCES PDF
        ====================================================== */}

        {(resourcesLoading ||
          resources.length > 0) && (
          <section className="mt-12 rounded-[28px] border border-[#e2e8f0] bg-white p-6 shadow-sm md:p-10">
            <div className="mb-6">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#f97316]">
                Centre de ressources
              </span>

              <h2 className="mt-2 font-playfair text-2xl font-black text-[#071A2B] md:text-3xl">
                Guides & fiches PDF
              </h2>

              <p className="mt-2 text-[#64748b]">
                Fiches d'hygiène, guides de démarrage gratuits et
                manuels de formation experts à télécharger.
              </p>
            </div>

            {resourcesLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({
                  length: 3,
                }).map((_, index) => (
                  <div
                    key={index}
                    className="animate-pulse rounded-2xl border border-[#f1f5f9] p-5"
                  >
                    <div className="h-11 w-11 rounded-xl bg-[#f1f5f9]" />

                    <div className="mt-4 h-3 w-16 rounded bg-[#f1f5f9]" />

                    <div className="mt-2 h-4 w-3/4 rounded bg-[#f1f5f9]" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {resources.map((resource) => {
                  const resId =
                    resource?._id ||
                    resource?.id;

                  const paid =
                    resource?.accessType ===
                      "premium" ||
                    Boolean(
                      resource?.isPaid
                    );

                  const locked =
                    paid &&
                    !isRegistered();

                  return (
                    <div
                      key={resId}
                      className="flex items-start gap-4 rounded-2xl border border-[#f1f5f9] p-5 transition hover:border-[#071A2B]/20"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7f8fa]">
                        <FileText
                          size={20}
                          className="text-[#071A2B]"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
                            paid
                              ? "bg-[#f97316]/10 text-[#f97316]"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {paid
                            ? "Payant"
                            : "Gratuit"}
                        </span>

                        <h3 className="mt-2 line-clamp-2 text-sm font-bold text-[#071A2B]">
                          {resource?.title ||
                            "Document sans titre"}
                        </h3>

                        {locked ? (
                          <button
                            type="button"
                            onClick={() =>
                              setShowUnlockModal(
                                true
                              )
                            }
                            className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#f97316] hover:underline"
                          >
                            <Lock size={13} />
                            Débloquer
                          </button>
                        ) : (
                          <a
                            href={
                              resource?.fileUrl
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-3 flex items-center gap-1.5 text-xs font-bold text-[#071A2B] hover:underline"
                          >
                            <Download
                              size={13}
                            />
                            Télécharger
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ======================================================
            FOOTER
        ====================================================== */}

        <footer className="mt-12 rounded-[28px] border border-[#e2e8f0] bg-[#071A2B] px-6 py-12 text-center md:px-12">
          <h2 className="font-playfair text-3xl font-black leading-tight text-white md:text-5xl">
            Apprends.
            <br />
            <span className="text-[#f97316]">
              Progresse. Construis.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-2xl text-[15px] leading-8 text-white/70">
            Des conseils pratiques, des formations et des opportunités
            pour faire évoluer ton activité et ta carrière.
          </p>

          <button
            type="button"
            className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#25D366] px-8 py-4 text-sm font-bold text-white transition hover:scale-[1.02] hover:bg-[#1ebe5d] md:w-auto"
          >
            <MessageCircle size={18} />
            Nous contacter sur WhatsApp
          </button>
        </footer>
      </div>

      {/* ==========================================================
          POP-UP D'INSCRIPTION
      ========================================================== */}

      {showUnlockModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4"
          onClick={() =>
            setShowUnlockModal(false)
          }
        >
          <div
            onClick={(e) =>
              e.stopPropagation()
            }
            className="relative w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() =>
                setShowUnlockModal(false)
              }
              aria-label="Fermer"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[#94a3b8] transition hover:bg-[#f7f8fa] hover:text-[#071A2B]"
            >
              <X size={18} />
            </button>

            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#f97316]/10">
              <Lock
                size={24}
                className="text-[#f97316]"
              />
            </div>

            <h3 className="font-playfair text-2xl font-black text-[#071A2B]">
              Inscription gratuite requise
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#64748b]">
              Crée un compte gratuit sur Goorco pour débloquer
              l'intégralité de cette formation et suivre ta progression
              dans ton espace membre.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <Link
                to="/inscription"
                className="rounded-full bg-[#071A2B] px-6 py-3 text-sm font-bold text-white transition hover:scale-[1.02]"
              >
                S'inscrire gratuitement
              </Link>

              <button
                type="button"
                onClick={() =>
                  setShowUnlockModal(
                    false
                  )
                }
                className="text-sm font-semibold text-[#64748b] hover:underline"
              >
                Plus tard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Blog;