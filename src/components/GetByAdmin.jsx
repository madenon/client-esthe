
import { useEffect, useState } from "react";
import {
  Edit3,
  Trash2,
  X,
  Save,
  Loader2,
  Plus,
  Eye,
  CalendarDays,
  Clock3,
  Lock,
  CheckCircle2,
  FileText,
  AlertTriangle,
} from "lucide-react";

import { axiosInstance } from "../context/axios";
import { toast } from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

// ============================================================
// HELPERS
// ============================================================

const extractErrorMessage = (error) => {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    "Une erreur est survenue."
  );
};

const formatDate = (date) => {
  if (!date) return "—";

  try {
    return new Intl.DateTimeFormat("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).format(new Date(date));
  } catch {
    return "—";
  }
};

// ============================================================
// COMPOSANT
// ============================================================

const GetByAdmin = () => {
  const {
    isAdmin,
    isCheckingAuth,
  } = useAuth();

  // ==========================================================
  // STATE
  // ==========================================================

  const [blogs, setBlogs] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [deleting, setDeleting] =
    useState(false);

  const [error, setError] =
    useState("");

  // ----------------------------------------------------------
  // MODAL EDIT
  // ----------------------------------------------------------

  const [editingBlog, setEditingBlog] =
    useState(null);

  // ----------------------------------------------------------
  // MODAL DELETE
  // ----------------------------------------------------------

  const [deletingBlog, setDeletingBlog] =
    useState(null);

  // ==========================================================
  // FORM EDITION
  // ==========================================================

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    content: "",
    category: "",
    status: "draft",
    accessType: "free",
    isFeatured: false,
    tags: "",
    seoTitle: "",
    seoDescription: "",
  });

  // ==========================================================
  // CHARGER LES ARTICLES ADMIN
  // ==========================================================

  const fetchBlogs = async () => {
    if (!isAdmin) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response =
        await axiosInstance.get(
          "/blog/admin/all",
          {
            params: {
              limit: 100,
              page: 1,
            },
          }
        );

      const data =
        response?.data;

      let articles = [];

      if (Array.isArray(data)) {
        articles = data;
      } else if (
        Array.isArray(data?.data)
      ) {
        articles = data.data;
      } else if (
        Array.isArray(data?.blogs)
      ) {
        articles = data.blogs;
      } else if (
        Array.isArray(data?.articles)
      ) {
        articles = data.articles;
      } else if (
        Array.isArray(data?.data?.blogs)
      ) {
        articles =
          data.data.blogs;
      }

      console.log(
        "========== BLOG ADMIN =========="
      );

      console.log(
        "Réponse :",
        data
      );

      console.log(
        "Articles :",
        articles
      );

      console.log(
        "Nombre :",
        articles.length
      );

      console.log(
        "================================"
      );

      setBlogs(articles);
    } catch (error) {
      console.error(
        "Erreur chargement articles admin :",
        error
      );

      setError(
        extractErrorMessage(error)
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================================
  // EFFECT
  // ==========================================================

  useEffect(() => {
    if (isCheckingAuth) {
      return;
    }

    if (!isAdmin) {
      setLoading(false);
      return;
    }

    fetchBlogs();
  }, [
    isAdmin,
    isCheckingAuth,
  ]);

  // ==========================================================
  // OUVRIR MODAL MODIFICATION
  // ==========================================================

  const openEditModal = (blog) => {
    if (!isAdmin) {
      toast.error(
        "Vous n'avez pas les autorisations nécessaires."
      );
      return;
    }

    setEditingBlog(blog);

    setForm({
      title:
        blog?.title || "",

      excerpt:
        blog?.excerpt || "",

      content:
        blog?.content || "",

      category:
        blog?.category || "",

      status:
        blog?.status || "draft",

      accessType:
        blog?.accessType || "free",

      isFeatured:
        blog?.isFeatured === true,

      tags:
        Array.isArray(blog?.tags)
          ? blog.tags.join(", ")
          : "",

      seoTitle:
        blog?.seo?.title || "",

      seoDescription:
        blog?.seo?.description || "",
    });
  };

  // ==========================================================
  // FERMER MODAL MODIFICATION
  // ==========================================================

  const closeEditModal = () => {
    if (saving) {
      return;
    }

    setEditingBlog(null);

    setForm({
      title: "",
      excerpt: "",
      content: "",
      category: "",
      status: "draft",
      accessType: "free",
      isFeatured: false,
      tags: "",
      seoTitle: "",
      seoDescription: "",
    });
  };

  // ==========================================================
  // CHANGEMENT FORM
  // ==========================================================

  const handleChange = (event) => {
    const {
      name,
      value,
      type,
      checked,
    } = event.target;

    setForm((previous) => ({
      ...previous,

      [name]:
        type === "checkbox"
          ? checked
          : value,
    }));
  };

  // ==========================================================
  // MODIFIER ARTICLE
  // ==========================================================

  const handleUpdate = async (
    event
  ) => {
    event.preventDefault();

    if (!isAdmin) {
      toast.error(
        "Vous n'avez pas les autorisations nécessaires."
      );
      return;
    }

    if (!editingBlog?._id) {
      toast.error(
        "Article invalide."
      );
      return;
    }

    if (!form.title.trim()) {
      toast.error(
        "Le titre est obligatoire."
      );
      return;
    }

    try {
      setSaving(true);

      const tags = form.tags
        .split(",")
        .map((tag) =>
          tag.trim()
        )
        .filter(Boolean);

      const payload = {
        title:
          form.title.trim(),

        excerpt:
          form.excerpt.trim(),

        content:
          form.content,

        category:
          form.category.trim(),

        status:
          form.status,

        accessType:
          form.accessType,

        isFeatured:
          form.isFeatured,

        tags,

        seo: {
          title:
            form.seoTitle.trim(),

          description:
            form.seoDescription.trim(),
        },
      };

      const response =
        await axiosInstance.put(
          `/blog/${editingBlog._id}`,
          payload
        );

      console.log(
        "Article modifié :",
        response.data
      );

      toast.success(
        "Article modifié avec succès."
      );

      closeEditModal();

      await fetchBlogs();
    } catch (error) {
      console.error(
        "Erreur modification article :",
        error
      );

      toast.error(
        extractErrorMessage(error)
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================================
  // OUVRIR MODAL SUPPRESSION
  // ==========================================================

  const openDeleteModal = (blog) => {
    if (!isAdmin) {
      toast.error(
        "Vous n'avez pas les autorisations nécessaires."
      );
      return;
    }

    setDeletingBlog(blog);
  };

  // ==========================================================
  // FERMER MODAL SUPPRESSION
  // ==========================================================

  const closeDeleteModal = () => {
    if (deleting) {
      return;
    }

    setDeletingBlog(null);
  };

  // ==========================================================
  // SUPPRIMER ARTICLE
  // ==========================================================

  const handleDelete = async () => {
    if (!isAdmin) {
      toast.error(
        "Vous n'avez pas les autorisations nécessaires."
      );
      return;
    }

    if (!deletingBlog?._id) {
      toast.error(
        "Article invalide."
      );
      return;
    }

    try {
      setDeleting(true);

      await axiosInstance.delete(
        `/blog/${deletingBlog._id}`
      );

      toast.success(
        "Article supprimé avec succès."
      );

      setBlogs((previous) =>
        previous.filter(
          (blog) =>
            blog._id !==
            deletingBlog._id
        )
      );

      setDeletingBlog(null);
    } catch (error) {
      console.error(
        "Erreur suppression article :",
        error
      );

      toast.error(
        extractErrorMessage(error)
      );
    } finally {
      setDeleting(false);
    }
  };

  // ==========================================================
  // CHARGEMENT AUTH
  // ==========================================================

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#ff4da6]" />

          <p className="text-sm text-[#777]">
            Vérification des autorisations...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // NON ADMIN
  // ==========================================================

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#faf9f7] px-4 py-20">
        <div className="mx-auto max-w-xl rounded-3xl border border-red-100 bg-white p-10 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50">
            <Lock className="h-6 w-6 text-red-500" />
          </div>

          <h1 className="mt-5 font-playfair text-2xl font-black text-[#111]">
            Accès refusé
          </h1>

          <p className="mt-3 text-[#777]">
            Cette page est réservée aux
            administrateurs.
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf9f7] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#ff4da6]" />

          <p className="text-sm text-[#777]">
            Chargement des articles...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="min-h-screen bg-[#faf9f7] px-3 py-6 md:px-6">
      <div className="mx-auto max-w-7xl">
        {/* ====================================================
            HEADER
        ==================================================== */}

        <div className="mb-6 overflow-hidden rounded-[28px] bg-[#0a0f1c] px-6 py-8 text-white md:px-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff4da6]">
                Administration
              </span>

              <h1 className="mt-2 font-playfair text-3xl font-black md:text-4xl">
                Gestion du blog
              </h1>

              <p className="mt-2 text-sm text-white/60">
                Gérez vos articles,
                publications et contenus.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                window.location.href =
                  "/blog-forms"
              }
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ff4da6] px-5 py-3 text-sm font-bold text-white transition hover:scale-[1.02]"
            >
              <Plus size={18} />
              Nouvel article
            </button>
          </div>
        </div>

        {/* ====================================================
            ERREUR
        ==================================================== */}

        {error && (
          <div className="mb-6 rounded-2xl border border-red-100 bg-red-50 p-5">
            <p className="font-semibold text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchBlogs}
              className="mt-3 rounded-full bg-red-600 px-4 py-2 text-sm font-bold text-white"
            >
              Réessayer
            </button>
          </div>
        )}

        {/* ====================================================
            STATISTIQUES
        ==================================================== */}

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#e7e7e7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#777]">
                Total
              </span>

              <FileText
                size={20}
                className="text-[#ff4da6]"
              />
            </div>

            <p className="mt-3 text-3xl font-black text-[#111]">
              {blogs.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7e7e7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#777]">
                Publiés
              </span>

              <CheckCircle2
                size={20}
                className="text-green-500"
              />
            </div>

            <p className="mt-3 text-3xl font-black text-[#111]">
              {
                blogs.filter(
                  (blog) =>
                    blog.status ===
                      "published" &&
                    blog.isPublished ===
                      true
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7e7e7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#777]">
                Brouillons
              </span>

              <Edit3
                size={20}
                className="text-orange-500"
              />
            </div>

            <p className="mt-3 text-3xl font-black text-[#111]">
              {
                blogs.filter(
                  (blog) =>
                    blog.status ===
                    "draft"
                ).length
              }
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7e7e7] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#777]">
                Premium
              </span>

              <Lock
                size={20}
                className="text-[#ff4da6]"
              />
            </div>

            <p className="mt-3 text-3xl font-black text-[#111]">
              {
                blogs.filter(
                  (blog) =>
                    blog.accessType ===
                    "premium"
                ).length
              }
            </p>
          </div>
        </div>

        {/* ====================================================
            LISTE
        ==================================================== */}

        <div className="overflow-hidden rounded-[28px] border border-[#e7e7e7] bg-white shadow-sm">
          <div className="border-b border-[#eee] px-6 py-5 md:px-8">
            <h2 className="font-playfair text-2xl font-black text-[#111]">
              Tous les articles
            </h2>

            <p className="mt-1 text-sm text-[#888]">
              {blogs.length} article
              {blogs.length > 1
                ? "s"
                : ""}{" "}
              dans votre espace.
            </p>
          </div>

          {blogs.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <FileText
                size={42}
                className="mx-auto text-[#ccc]"
              />

              <h3 className="mt-5 font-playfair text-xl font-black text-[#111]">
                Aucun article
              </h3>

              <p className="mt-2 text-sm text-[#888]">
                Commencez par créer votre
                premier article.
              </p>

              <button
                type="button"
                onClick={() =>
                  window.location.href =
                    "/blog-forms"
                }
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0a0f1c] px-5 py-3 text-sm font-bold text-white"
              >
                <Plus size={18} />
                Créer un article
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#f1f1f1]">
              {blogs.map((blog) => {
                const id =
                  blog?._id ||
                  blog?.id;

                const image =
                  blog?.coverImage
                    ?.url ||
                  "/blimg.jpeg";

                const isPublished =
                  blog?.status ===
                    "published" &&
                  blog?.isPublished ===
                    true;

                return (
                  <article
                    key={id}
                    className="p-5 md:p-8"
                  >
                    <div className="flex flex-col gap-6 lg:flex-row">
                      {/* IMAGE */}

                      <div className="relative h-48 w-full flex-shrink-0 overflow-hidden rounded-2xl bg-[#eee] lg:w-72">
                        <img
                          src={image}
                          alt={
                            blog?.coverImage
                              ?.alt ||
                            blog?.title ||
                            "Article"
                          }
                          className="h-full w-full object-cover"
                        />

                        {blog?.accessType ===
                          "premium" && (
                          <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-[#ff4da6] px-3 py-1.5 text-xs font-bold text-white">
                            <Lock
                              size={12}
                            />
                            Premium
                          </div>
                        )}
                      </div>

                      {/* CONTENU */}

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {blog?.category && (
                            <span className="rounded-full bg-[#faf9f7] px-3 py-1 text-xs font-bold text-[#777]">
                              {blog.category}
                            </span>
                          )}

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-bold ${
                              isPublished
                                ? "bg-green-50 text-green-700"
                                : blog?.status ===
                                  "archived"
                                ? "bg-slate-100 text-slate-600"
                                : "bg-orange-50 text-orange-700"
                            }`}
                          >
                            {isPublished
                              ? "Publié"
                              : blog?.status ===
                                "archived"
                              ? "Archivé"
                              : "Brouillon"}
                          </span>
                        </div>

                        <h3 className="mt-3 font-playfair text-xl font-black leading-tight text-[#111] md:text-2xl">
                          {blog?.title ||
                            "Sans titre"}
                        </h3>

                        {blog?.excerpt && (
                          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#666]">
                            {blog.excerpt}
                          </p>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#999]">
                          {blog?.publishedAt && (
                            <span className="flex items-center gap-1">
                              <CalendarDays
                                size={14}
                              />
                              {formatDate(
                                blog.publishedAt
                              )}
                            </span>
                          )}

                          {blog?.readingTime >
                            0 && (
                            <span className="flex items-center gap-1">
                              <Clock3
                                size={14}
                              />
                              {
                                blog.readingTime
                              }{" "}
                              min
                            </span>
                          )}

                          <span className="flex items-center gap-1">
                            <Eye
                              size={14}
                            />
                            {blog?.views ||
                              0}{" "}
                            vue
                            {Number(
                              blog?.views ||
                                0
                            ) > 1
                              ? "s"
                              : ""}
                          </span>
                        </div>

                        {/* ACTIONS */}

                        <div className="mt-6 flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              openEditModal(
                                blog
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-full bg-[#0a0f1c] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#151b2b]"
                          >
                            <Edit3
                              size={16}
                            />
                            Modifier
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              openDeleteModal(
                                blog
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2
                              size={16}
                            />
                            Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ======================================================
          MODAL MODIFICATION
      ====================================================== */}

      {editingBlog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm md:p-6">
          <div className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl">
            {/* HEADER */}

            <div className="flex items-center justify-between border-b border-[#eee] px-5 py-5 md:px-7">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.15em] text-[#ff4da6]">
                  Modifier
                </span>

                <h2 className="mt-1 font-playfair text-2xl font-black text-[#111]">
                  Modifier l'article
                </h2>
              </div>

              <button
                type="button"
                onClick={
                  closeEditModal
                }
                disabled={saving}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f5f5f5] text-[#555] transition hover:bg-[#eee]"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={
                handleUpdate
              }
              className="overflow-y-auto px-5 py-6 md:px-7"
            >
              <div className="space-y-5">
                {/* TITRE */}

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#222]">
                    Titre
                  </label>

                  <input
                    type="text"
                    name="title"
                    value={
                      form.title
                    }
                    onChange={
                      handleChange
                    }
                    className="w-full rounded-2xl border border-[#ddd] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#ff4da6]"
                    placeholder="Titre de l'article"
                  />
                </div>

                {/* CATEGORIE */}

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#222]">
                      Catégorie
                    </label>

                    <input
                      type="text"
                      name="category"
                      value={
                        form.category
                      }
                      onChange={
                        handleChange
                      }
                      className="w-full rounded-2xl border border-[#ddd] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#ff4da6]"
                      placeholder="Ex : Emploi"
                    />
                  </div>

                  {/* STATUS */}

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#222]">
                      Statut
                    </label>

                    <select
                      name="status"
                      value={
                        form.status
                      }
                      onChange={
                        handleChange
                      }
                      className="w-full rounded-2xl border border-[#ddd] bg-white px-4 py-3 text-sm outline-none focus:border-[#ff4da6]"
                    >
                      <option value="draft">
                        Brouillon
                      </option>

                      <option value="published">
                        Publié
                      </option>

                      <option value="archived">
                        Archivé
                      </option>
                    </select>
                  </div>
                </div>

                {/* EXCERPT */}

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#222]">
                    Extrait
                  </label>

                  <textarea
                    name="excerpt"
                    value={
                      form.excerpt
                    }
                    onChange={
                      handleChange
                    }
                    rows={3}
                    className="w-full resize-none rounded-2xl border border-[#ddd] px-4 py-3 text-sm outline-none focus:border-[#ff4da6]"
                    placeholder="Court résumé de l'article..."
                  />
                </div>

                {/* CONTENU */}

                <div>
                  <label className="mb-2 block text-sm font-bold text-[#222]">
                    Contenu
                  </label>

                  <textarea
                    name="content"
                    value={
                      form.content
                    }
                    onChange={
                      handleChange
                    }
                    rows={10}
                    className="w-full resize-y rounded-2xl border border-[#ddd] px-4 py-3 text-sm leading-6 outline-none focus:border-[#ff4da6]"
                    placeholder="Contenu de l'article..."
                  />
                </div>

                {/* ACCESS TYPE */}

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#222]">
                      Accès
                    </label>

                    <select
                      name="accessType"
                      value={
                        form.accessType
                      }
                      onChange={
                        handleChange
                      }
                      className="w-full rounded-2xl border border-[#ddd] bg-white px-4 py-3 text-sm outline-none focus:border-[#ff4da6]"
                    >
                      <option value="free">
                        Gratuit
                      </option>

                      <option value="premium">
                        Premium
                      </option>
                    </select>
                  </div>

                  {/* TAGS */}

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#222]">
                      Tags
                    </label>

                    <input
                      type="text"
                      name="tags"
                      value={
                        form.tags
                      }
                      onChange={
                        handleChange
                      }
                      className="w-full rounded-2xl border border-[#ddd] px-4 py-3 text-sm outline-none focus:border-[#ff4da6]"
                      placeholder="emploi, carrière, conseils"
                    />
                  </div>
                </div>

                {/* FEATURED */}

                <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-[#eee] bg-[#faf9f7] p-4">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={
                      form.isFeatured
                    }
                    onChange={
                      handleChange
                    }
                    className="h-5 w-5 accent-[#ff4da6]"
                  />

                  <div>
                    <p className="text-sm font-bold text-[#222]">
                      Article à la une
                    </p>

                    <p className="text-xs text-[#888]">
                      Mettre cet article
                      en avant.
                    </p>
                  </div>
                </label>

                {/* SEO */}

                <div className="rounded-2xl border border-[#eee] bg-[#faf9f7] p-5">
                  <h3 className="mb-4 font-bold text-[#222]">
                    SEO
                  </h3>

                  <div className="space-y-4">
                    <input
                      type="text"
                      name="seoTitle"
                      value={
                        form.seoTitle
                      }
                      onChange={
                        handleChange
                      }
                      className="w-full rounded-2xl border border-[#ddd] bg-white px-4 py-3 text-sm outline-none focus:border-[#ff4da6]"
                      placeholder="Titre SEO"
                    />

                    <textarea
                      name="seoDescription"
                      value={
                        form.seoDescription
                      }
                      onChange={
                        handleChange
                      }
                      rows={3}
                      className="w-full resize-none rounded-2xl border border-[#ddd] bg-white px-4 py-3 text-sm outline-none focus:border-[#ff4da6]"
                      placeholder="Description SEO"
                    />
                  </div>
                </div>
              </div>

              {/* ACTIONS */}

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[#eee] pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={
                    closeEditModal
                  }
                  disabled={saving}
                  className="rounded-full border border-[#ddd] px-6 py-3 text-sm font-bold text-[#555]"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ff4da6] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#f03c98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <Save
                        size={17}
                      />
                      Enregistrer
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================
          MODAL SUPPRESSION
      ====================================================== */}

      {deletingBlog && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-[28px] bg-white shadow-2xl">
            <div className="p-7 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
                <AlertTriangle
                  size={28}
                  className="text-red-500"
                />
              </div>

              <h2 className="mt-5 font-playfair text-2xl font-black text-[#111]">
                Supprimer l'article ?
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#777]">
                Vous êtes sur le point
                de supprimer :
              </p>

              <div className="mt-4 rounded-2xl bg-[#faf9f7] p-4">
                <p className="font-bold text-[#222]">
                  {deletingBlog.title ||
                    "Article sans titre"}
                </p>
              </div>

              <p className="mt-4 text-xs leading-5 text-red-500">
                Cette action supprimera
                également les fichiers
                associés sur Cloudinary.
                Cette action est
                irréversible.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={
                    closeDeleteModal
                  }
                  disabled={deleting}
                  className="flex-1 rounded-full border border-[#ddd] px-5 py-3 text-sm font-bold text-[#555]"
                >
                  Annuler
                </button>

                <button
                  type="button"
                  onClick={
                    handleDelete
                  }
                  disabled={deleting}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleting ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Suppression...
                    </>
                  ) : (
                    <>
                      <Trash2
                        size={17}
                      />
                      Supprimer
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GetByAdmin;

