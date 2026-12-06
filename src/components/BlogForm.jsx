import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Save,
  Loader2,
  Plus,
  X,
  Video,
  Image as ImageIcon,
  Search,
  Eye,
  EyeOff,
  FileText,
  Star,
  Crown,
  Link as LinkIcon,
  Clock3,
  Tag,
  Trash2,
  Upload,
  Film,
} from "lucide-react";

import { toast } from "react-hot-toast";
import { axiosInstance } from "../context/axios";
import { useAuth } from "../context/AuthContext";

// ============================================================
// CONSTANTES
// ============================================================

const MAX_VIDEO_SIZE = 500 * 1024 * 1024;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const INITIAL_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "",
  tags: [],

  coverImage: {
    url: "",
    publicId: "",
    alt: "",
  },

  author: {
    name: "",
    avatar: "",
  },

  status: "draft",

  isFeatured: false,

  seo: {
    title: "",
    description: "",
    keywords: [],
    canonicalUrl: "",
    noIndex: false,
  },

  video: {
    enabled: false,
    url: "",
    publicId: "",
    thumbnail: "",
    duration: 0,
  },

  accessType: "free",

  previewDuration: 0,
};

// ============================================================
// UTILITAIRES
// ============================================================

const generateSlug = (text) => {
  return String(text || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
};

const formatDuration = (seconds) => {
  const value = Number(seconds || 0);

  if (!value || value < 0) {
    return "00:00";
  }

  const hours = Math.floor(value / 3600);
  const minutes = Math.floor((value % 3600) / 60);
  const secs = Math.floor(value % 60);

  if (hours > 0) {
    return [hours, minutes, secs]
      .map((part) => String(part).padStart(2, "0"))
      .join(":");
  }

  return [minutes, secs]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
};

const formatFileSize = (bytes) => {
  const value = Number(bytes || 0);

  if (!value) {
    return "0 Mo";
  }

  const mb = value / (1024 * 1024);

  if (mb < 1024) {
    return `${mb.toFixed(1)} Mo`;
  }

  return `${(mb / 1024).toFixed(2)} Go`;
};

const extractErrorMessage = (error) => {
  const response = error?.response?.data;

  if (response?.errors?.length) {
    return response.errors
      .map((item) => item?.message)
      .filter(Boolean)
      .join(" ");
  }

  return (
    response?.message ||
    error?.message ||
    "Une erreur est survenue."
  );
};

// ============================================================
// COMPOSANT
// ============================================================

const BlogForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  // ==========================================================
  // REFS
  // ==========================================================

  const videoInputRef = useRef(null);
  const coverImageInputRef = useRef(null);

  // ==========================================================
  // STATES
  // ==========================================================

  const [form, setForm] = useState(INITIAL_FORM);

  const [loading, setLoading] = useState(isEditMode);

  const [saving, setSaving] = useState(false);

  const [tagInput, setTagInput] = useState("");

  const [seoKeywordInput, setSeoKeywordInput] =
    useState("");

  const [slugManuallyEdited, setSlugManuallyEdited] =
    useState(false);

  // ==========================================================
  // FICHIERS LOCAUX
  // ==========================================================

  const [videoFile, setVideoFile] = useState(null);

  const [videoPreviewUrl, setVideoPreviewUrl] =
    useState("");

  const [videoDuration, setVideoDuration] =
    useState(0);

  const [coverImageFile, setCoverImageFile] =
    useState(null);

  const [coverImagePreviewUrl, setCoverImagePreviewUrl] =
    useState("");

  // ==========================================================
  // CHARGER LE BLOG
  // ==========================================================

  useEffect(() => {
    if (!isEditMode) {
      setLoading(false);
      return;
    }

    const loadBlog = async () => {
      try {
        setLoading(true);

        const response = await axiosInstance.get(
          `/blog/${id}`
        );

        const blog = response?.data?.data;

        if (!blog) {
          throw new Error(
            "Article introuvable."
          );
        }

        setForm({
          title: blog.title || "",

          slug: blog.slug || "",

          excerpt: blog.excerpt || "",

          content: blog.content || "",

          category: blog.category || "",

          tags: Array.isArray(blog.tags)
            ? blog.tags
            : [],

          coverImage: {
            url:
              blog.coverImage?.url || "",

            publicId:
              blog.coverImage?.publicId || "",

            alt:
              blog.coverImage?.alt || "",
          },

          author: {
            name:
              blog.author?.name || "",

            avatar:
              blog.author?.avatar || "",
          },

          status:
            blog.status || "draft",

          isFeatured:
            blog.isFeatured === true,

          seo: {
            title:
              blog.seo?.title || "",

            description:
              blog.seo?.description || "",

            keywords:
              Array.isArray(
                blog.seo?.keywords
              )
                ? blog.seo.keywords
                : [],

            canonicalUrl:
              blog.seo?.canonicalUrl || "",

            noIndex:
              blog.seo?.noIndex === true,
          },

          video: {
            enabled:
              blog.video?.enabled === true,

            url:
              blog.video?.url || "",

            publicId:
              blog.video?.publicId || "",

            thumbnail:
              blog.video?.thumbnail || "",

            duration:
              Number(
                blog.video?.duration || 0
              ),
          },

          accessType:
            blog.accessType || "free",

          previewDuration:
            Number(
              blog.previewDuration || 0
            ),
        });

        setSlugManuallyEdited(true);
      } catch (error) {
        console.error(
          "loadBlog error:",
          error
        );

        toast.error(
          extractErrorMessage(error)
        );

        navigate("/admin/blog");
      } finally {
        setLoading(false);
      }
    };

    loadBlog();
  }, [id, isEditMode, navigate]);

  // ==========================================================
  // CLEANUP DES URL LOCALES
  // ==========================================================

  useEffect(() => {
    return () => {
      if (videoPreviewUrl) {
        URL.revokeObjectURL(videoPreviewUrl);
      }

      if (coverImagePreviewUrl) {
        URL.revokeObjectURL(
          coverImagePreviewUrl
        );
      }
    };
  }, [
    videoPreviewUrl,
    coverImagePreviewUrl,
  ]);

  // ==========================================================
  // UPDATE GENERIQUE
  // ==========================================================

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateNestedField = (
    parent,
    field,
    value
  ) => {
    setForm((previous) => ({
      ...previous,

      [parent]: {
        ...previous[parent],
        [field]: value,
      },
    }));
  };

  // ==========================================================
  // TITRE → SLUG
  // ==========================================================

  const handleTitleChange = (value) => {
    setForm((previous) => ({
      ...previous,

      title: value,

      slug: slugManuallyEdited
        ? previous.slug
        : generateSlug(value),
    }));
  };

  const handleSlugChange = (value) => {
    setSlugManuallyEdited(true);

    setForm((previous) => ({
      ...previous,

      slug: generateSlug(value),
    }));
  };

  // ==========================================================
  // TAGS
  // ==========================================================

  const addTag = () => {
    const tag = tagInput
      .trim()
      .toLowerCase();

    if (!tag) {
      return;
    }

    if (form.tags.includes(tag)) {
      setTagInput("");
      return;
    }

    setForm((previous) => ({
      ...previous,

      tags: [
        ...previous.tags,
        tag,
      ],
    }));

    setTagInput("");
  };

  const removeTag = (tagToRemove) => {
    setForm((previous) => ({
      ...previous,

      tags: previous.tags.filter(
        (tag) =>
          tag !== tagToRemove
      ),
    }));
  };

  const handleTagKeyDown = (event) => {
    if (
      event.key === "Enter" ||
      event.key === ","
    ) {
      event.preventDefault();

      addTag();
    }
  };

  // ==========================================================
  // SEO KEYWORDS
  // ==========================================================

  const addSeoKeyword = () => {
    const keyword =
      seoKeywordInput
        .trim()
        .toLowerCase();

    if (!keyword) {
      return;
    }

    if (
      form.seo.keywords.includes(
        keyword
      )
    ) {
      setSeoKeywordInput("");

      return;
    }

    updateNestedField(
      "seo",
      "keywords",
      [
        ...form.seo.keywords,
        keyword,
      ]
    );

    setSeoKeywordInput("");
  };

  const removeSeoKeyword = (
    keywordToRemove
  ) => {
    updateNestedField(
      "seo",
      "keywords",
      form.seo.keywords.filter(
        (keyword) =>
          keyword !== keywordToRemove
      )
    );
  };

  const handleSeoKeywordKeyDown = (
    event
  ) => {
    if (
      event.key === "Enter" ||
      event.key === ","
    ) {
      event.preventDefault();

      addSeoKeyword();
    }
  };

  // ==========================================================
  // UPLOAD VIDEO
  // ==========================================================

  const handleVideoFileChange = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    // --------------------------------------------------------
    // TYPE
    // --------------------------------------------------------

    if (!file.type.startsWith("video/")) {
      toast.error(
        "Veuillez sélectionner un fichier vidéo valide."
      );

      event.target.value = "";

      return;
    }

    // --------------------------------------------------------
    // TAILLE
    // --------------------------------------------------------

    if (file.size > MAX_VIDEO_SIZE) {
      toast.error(
        "La vidéo ne doit pas dépasser 500 Mo."
      );

      event.target.value = "";

      return;
    }

    // --------------------------------------------------------
    // ANCIENNE URL LOCALE
    // --------------------------------------------------------

    if (videoPreviewUrl) {
      URL.revokeObjectURL(
        videoPreviewUrl
      );
    }

    // --------------------------------------------------------
    // CREER PREVIEW
    // --------------------------------------------------------

    const localUrl =
      URL.createObjectURL(file);

    setVideoFile(file);

    setVideoPreviewUrl(localUrl);

    setVideoDuration(0);

    // --------------------------------------------------------
    // ACTIVER LA VIDEO
    // --------------------------------------------------------

    setForm((previous) => ({
      ...previous,

      video: {
        ...previous.video,
        enabled: true,
      },
    }));
  };

  // ==========================================================
  // METADATA VIDEO
  // ==========================================================

  const handleVideoMetadataLoaded = (
    event
  ) => {
    const duration = Number(
      event.currentTarget.duration || 0
    );

    if (!duration) {
      return;
    }

    setVideoDuration(duration);

    setForm((previous) => {
      const currentPreview =
        Number(
          previous.previewDuration || 0
        );

      return {
        ...previous,

        video: {
          ...previous.video,

          enabled: true,

          duration:
            Math.round(duration),
        },

        previewDuration:
          currentPreview > duration
            ? Math.floor(duration)
            : currentPreview,
      };
    });
  };

  // ==========================================================
  // RETIRER FICHIER VIDEO LOCAL
  // ==========================================================

  const clearSelectedVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(
        videoPreviewUrl
      );
    }

    setVideoFile(null);

    setVideoPreviewUrl("");

    setVideoDuration(0);

    if (videoInputRef.current) {
      videoInputRef.current.value =
        "";
    }

    // --------------------------------------------------------
    // CREATION
    // --------------------------------------------------------

    if (!isEditMode) {
      setForm((previous) => ({
        ...previous,

        video: {
          enabled: false,
          url: "",
          publicId: "",
          thumbnail: "",
          duration: 0,
        },

        previewDuration: 0,
      }));

      return;
    }

    // --------------------------------------------------------
    // MODIFICATION
    //
    // On revient à la vidéo Cloudinary existante.
    // --------------------------------------------------------

    setForm((previous) => ({
      ...previous,

      video: {
        ...previous.video,
      },
    }));
  };

  // ==========================================================
  // RETIRER VIDEO
  // ==========================================================

  const clearVideo = () => {
    if (videoPreviewUrl) {
      URL.revokeObjectURL(
        videoPreviewUrl
      );
    }

    setVideoFile(null);

    setVideoPreviewUrl("");

    setVideoDuration(0);

    if (videoInputRef.current) {
      videoInputRef.current.value =
        "";
    }

    setForm((previous) => ({
      ...previous,

      video: {
        enabled: false,
        url: "",
        publicId: "",
        thumbnail: "",
        duration: 0,
      },

      previewDuration: 0,
    }));
  };

  // ==========================================================
  // UPLOAD IMAGE
  // ==========================================================

  const handleCoverImageChange = (
    event
  ) => {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    // --------------------------------------------------------
    // TYPE
    // --------------------------------------------------------

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (
      !allowedTypes.includes(
        file.type
      )
    ) {
      toast.error(
        "Veuillez sélectionner une image JPG, PNG ou WEBP."
      );

      event.target.value = "";

      return;
    }

    // --------------------------------------------------------
    // TAILLE
    // --------------------------------------------------------

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error(
        "L'image ne doit pas dépasser 10 Mo."
      );

      event.target.value = "";

      return;
    }

    // --------------------------------------------------------
    // ANCIENNE URL
    // --------------------------------------------------------

    if (coverImagePreviewUrl) {
      URL.revokeObjectURL(
        coverImagePreviewUrl
      );
    }

    // --------------------------------------------------------
    // NOUVELLE URL
    // --------------------------------------------------------

    const localUrl =
      URL.createObjectURL(file);

    setCoverImageFile(file);

    setCoverImagePreviewUrl(
      localUrl
    );
  };

  // ==========================================================
  // RETIRER IMAGE LOCALE
  // ==========================================================

  const clearSelectedCoverImage = () => {
    if (coverImagePreviewUrl) {
      URL.revokeObjectURL(
        coverImagePreviewUrl
      );
    }

    setCoverImageFile(null);

    setCoverImagePreviewUrl("");

    if (coverImageInputRef.current) {
      coverImageInputRef.current.value =
        "";
    }
  };

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = async (
    event
  ) => {
    event.preventDefault();

    // ========================================================
    // VALIDATION TITRE
    // ========================================================

    const title =
      form.title.trim();

    if (!title) {
      toast.error(
        "Le titre est obligatoire."
      );

      return;
    }

    if (title.length < 3) {
      toast.error(
        "Le titre doit contenir au moins 3 caractères."
      );

      return;
    }

    // ========================================================
    // VALIDATION SLUG
    // ========================================================

    const slug =
      form.slug.trim() ||
      generateSlug(title);

    if (!slug) {
      toast.error(
        "Le slug est obligatoire."
      );

      return;
    }

    // ========================================================
    // CATEGORIE
    // ========================================================

    const category =
      form.category.trim();

    if (!category) {
      toast.error(
        "La catégorie est obligatoire."
      );

      return;
    }

    // ========================================================
    // VIDEO
    // ========================================================

    const hasExistingVideo =
      Boolean(
        form.video?.url
      );

    const hasNewVideo =
      Boolean(videoFile);

    const hasVideo =
      hasExistingVideo ||
      hasNewVideo;

    // ========================================================
    // ARTICLE PUBLIE
    // ========================================================

    if (
      form.status === "published" &&
      !form.content.trim() &&
      !hasVideo
    ) {
      toast.error(
        "Un article publié doit contenir du contenu ou une vidéo."
      );

      return;
    }

    // ========================================================
    // VIDEO ACTIVE
    // ========================================================

    if (
      form.video.enabled &&
      !hasVideo
    ) {
      toast.error(
        "Veuillez sélectionner une vidéo."
      );

      return;
    }

    // ========================================================
    // PREMIUM
    // ========================================================

    if (
      form.accessType ===
        "premium" &&
      hasVideo
    ) {
      const duration =
        Number(
          videoFile
            ? videoDuration ||
                form.video.duration
            : form.video.duration
        ) || 0;

      const preview =
        Number(
          form.previewDuration
        ) || 0;

      if (
        duration > 0 &&
        preview > duration
      ) {
        toast.error(
          "La durée de prévisualisation ne peut pas dépasser la durée de la vidéo."
        );

        return;
      }
    }

    // ========================================================
    // FORM DATA
    // ========================================================

    const formData = new FormData();

    // ========================================================
    // CHAMPS SIMPLES
    // ========================================================

    formData.append(
      "title",
      title
    );

    formData.append(
      "slug",
      slug
    );

    formData.append(
      "excerpt",
      form.excerpt.trim()
    );

    formData.append(
      "content",
      form.content
    );

    formData.append(
      "category",
      category
    );

    formData.append(
      "status",
      form.status
    );

    formData.append(
      "isFeatured",
      String(
        form.isFeatured === true
      )
    );

    formData.append(
      "accessType",
      form.accessType
    );

    formData.append(
      "previewDuration",
      String(
        Number(
          form.previewDuration
        ) || 0
      )
    );

    // ========================================================
    // TAGS
    // ========================================================

    formData.append(
      "tags",
      JSON.stringify(
        Array.isArray(form.tags)
          ? form.tags
          : []
      )
    );

    // ========================================================
    // IMAGE DE COUVERTURE
    // ========================================================

    if (coverImageFile) {
      // IMPORTANT :
      // Le nom doit correspondre à multer :
      // { name: "coverImage", maxCount: 1 }

      formData.append(
        "coverImage",
        coverImageFile
      );

      // Alt séparé
      formData.append(
        "coverImageAlt",
        form.coverImage.alt.trim()
      );
    } else {
      // Conservation de l'ancienne image

      formData.append(
        "coverImage",
        JSON.stringify({
          url:
            form.coverImage.url.trim(),

          publicId:
            form.coverImage.publicId.trim(),

          alt:
            form.coverImage.alt.trim(),
        })
      );
    }

    // ========================================================
    // AUTEUR
    // ========================================================

    formData.append(
      "author",
      JSON.stringify({
        name:
          form.author.name.trim(),

        avatar:
          form.author.avatar.trim(),
      })
    );

    // ========================================================
    // SEO
    // ========================================================

    formData.append(
      "seo",
      JSON.stringify({
        title:
          form.seo.title.trim(),

        description:
          form.seo.description.trim(),

        keywords:
          Array.isArray(
            form.seo.keywords
          )
            ? form.seo.keywords
            : [],

        canonicalUrl:
          form.seo.canonicalUrl.trim(),

        noIndex:
          form.seo.noIndex === true,
      })
    );

    // ========================================================
    // VIDEO
    // ========================================================

    if (videoFile) {
      // IMPORTANT :
      // Le nom "video" doit correspondre à multer :
      //
      // { name: "video", maxCount: 1 }

      formData.append(
        "video",
        videoFile
      );

      // Métadonnées complémentaires
      formData.append(
        "videoEnabled",
        "true"
      );

      formData.append(
        "videoDuration",
        String(
          Math.round(
            videoDuration ||
              form.video.duration ||
              0
          )
        )
      );
    } else {
      // Pas de nouveau fichier.
      // On conserve les informations existantes.

      formData.append(
        "video",
        JSON.stringify({
          enabled:
            form.video.enabled ===
            true,

          url:
            form.video.url.trim(),

          publicId:
            form.video.publicId.trim(),

          thumbnail:
            form.video.thumbnail.trim(),

          duration:
            Number(
              form.video.duration
            ) || 0,
        })
      );
    }

    // ========================================================
    // DEBUG OPTIONNEL
    // ========================================================
    //
    // Très utile si le backend dit :
    // title undefined / slug undefined / category undefined.
    //
    // Tu peux temporairement décommenter :
    //
    // for (const [key, value] of formData.entries()) {
    //   console.log(
    //     key,
    //     value instanceof File
    //       ? value.name
    //       : value
    //   );
    // }

    // ========================================================
    // ENVOI
    // ========================================================

    try {
      setSaving(true);

      let response;

      if (isEditMode) {
        response =
          await axiosInstance.put(
            `/blog/${id}`,
            formData
          );
      } else {
        response =
          await axiosInstance.post(
            "/blog",
            formData
          );
      }

      if (
        response?.data?.success
      ) {
        toast.success(
          isEditMode
            ? "Article modifié avec succès."
            : "Article créé avec succès."
        );

        navigate("/admin/blog");

        return;
      }

      throw new Error(
        response?.data?.message ||
          "Impossible d'enregistrer l'article."
      );
    } catch (error) {
      console.error(
        "handleSubmit BlogForm error:",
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
  // URL PUBLIQUE
  // ==========================================================

  const publicUrl = useMemo(() => {
    if (!form.slug) {
      return "";
    }

    return `/blog/${form.slug}`;
  }, [form.slug]);

  // ==========================================================
  // VIDEO
  // ==========================================================

  const hasExistingVideo =
    Boolean(form.video?.url);

  const hasNewVideo =
    Boolean(videoFile);

  const displayedVideoUrl =
    videoPreviewUrl ||
    form.video?.url ||
    "";

  // ==========================================================
  // IMAGE
  // ==========================================================

  const displayedCoverImage =
    coverImagePreviewUrl ||
    form.coverImage?.url ||
    "";

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />

          <p className="text-sm text-slate-500">
            Chargement de l'article...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="flex min-h-[72px] items-center justify-between gap-4">

            <div className="flex items-center gap-3">

              <button
                type="button"
                onClick={() =>
                  navigate("/admin/blog")
                }
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div>

                <h1 className="text-xl font-bold text-slate-900">
                  {isEditMode
                    ? "Modifier l'article"
                    : "Nouvel article"}
                </h1>

                <p className="text-sm text-slate-500">
                  {isEditMode
                    ? "Modifiez les informations de votre article."
                    : "Créez un nouvel article pour GOORCO."}
                </p>

              </div>

            </div>

            <div className="flex items-center gap-2">

              {publicUrl && (
                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      publicUrl,
                      "_blank"
                    )
                  }
                  className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Eye className="h-4 w-4" />
                  Aperçu
                </button>
              )}

              <button
                type="submit"
                form="blog-form"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />

                    {isEditMode
                      ? "Enregistrer"
                      : "Créer l'article"}
                  </>
                )}

              </button>

            </div>

          </div>

        </div>

      </div>

      {/* ======================================================
          FORM
      ====================================================== */}

      <form
        id="blog-form"
        onSubmit={handleSubmit}
        className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
      >

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

          {/* ==================================================
              COLONNE PRINCIPALE
          ================================================== */}

          <div className="space-y-6 lg:col-span-2">

            {/* =================================================
                INFORMATIONS PRINCIPALES
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <FileText className="h-5 w-5" />
                </div>

                <div>

                  <h2 className="font-bold text-slate-900">
                    Informations principales
                  </h2>

                  <p className="text-sm text-slate-500">
                    Le contenu principal de votre article.
                  </p>

                </div>

              </div>

              <div className="space-y-5">

                {/* TITRE */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Titre *
                  </label>

                  <input
                    type="text"
                    value={form.title}
                    onChange={(event) =>
                      handleTitleChange(
                        event.target.value
                      )
                    }
                    maxLength={200}
                    placeholder="Ex. Comment bien gérer son salon de coiffure ?"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <div className="mt-1 text-right text-xs text-slate-400">
                    {form.title.length}/200
                  </div>

                </div>

                {/* SLUG */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Slug
                  </label>

                  <div className="relative">

                    <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                    <input
                      type="text"
                      value={form.slug}
                      onChange={(event) =>
                        handleSlugChange(
                          event.target.value
                        )
                      }
                      placeholder="mon-article"
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    />

                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    Le slug est généré automatiquement à partir du titre.
                  </p>

                </div>

                {/* EXCERPT */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Extrait
                  </label>

                  <textarea
                    value={form.excerpt}
                    onChange={(event) =>
                      updateField(
                        "excerpt",
                        event.target.value
                      )
                    }
                    maxLength={500}
                    rows={4}
                    placeholder="Courte présentation de l'article..."
                    className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <div className="mt-1 text-right text-xs text-slate-400">
                    {form.excerpt.length}/500
                  </div>

                </div>

                {/* CONTENU */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Contenu
                  </label>

                  <textarea
                    value={form.content}
                    onChange={(event) =>
                      updateField(
                        "content",
                        event.target.value
                      )
                    }
                    rows={18}
                    placeholder="Écrivez le contenu de votre article..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    Le temps de lecture sera calculé automatiquement par le backend.
                  </p>

                </div>

              </div>

            </section>

            {/* =================================================
                IMAGE DE COUVERTURE
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                  <ImageIcon className="h-5 w-5" />
                </div>

                <div>

                  <h2 className="font-bold text-slate-900">
                    Image de couverture
                  </h2>

                  <p className="text-sm text-slate-500">
                    Téléversez l'image directement vers Cloudinary.
                  </p>

                </div>

              </div>

              <div className="space-y-5">

                {/* INPUT */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Image
                  </label>

                  <input
                    ref={coverImageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={
                      handleCoverImageChange
                    }
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      coverImageInputRef.current?.click()
                    }
                    className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center transition hover:border-emerald-400 hover:bg-emerald-50/50"
                  >

                    <Upload className="mb-3 h-8 w-8 text-emerald-500" />

                    <span className="text-sm font-semibold text-slate-700">
                      Cliquez pour choisir une image
                    </span>

                    <span className="mt-1 text-xs text-slate-400">
                      JPG, PNG ou WEBP — 10 Mo maximum
                    </span>

                  </button>

                </div>

                {/* FICHIER */}

                {coverImageFile && (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                    <div className="flex items-center gap-3">

                      <ImageIcon className="h-5 w-5 text-emerald-600" />

                      <div>

                        <p className="text-sm font-semibold text-slate-800">
                          {coverImageFile.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {formatFileSize(
                            coverImageFile.size
                          )}
                        </p>

                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={
                        clearSelectedCoverImage
                      }
                      className="rounded-lg p-2 text-red-500 transition hover:bg-red-100"
                    >
                      <X className="h-4 w-4" />
                    </button>

                  </div>
                )}

                {/* ALT */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Texte alternatif
                  </label>

                  <input
                    type="text"
                    value={
                      form.coverImage.alt
                    }
                    onChange={(event) =>
                      updateNestedField(
                        "coverImage",
                        "alt",
                        event.target.value
                      )
                    }
                    placeholder="Description de l'image"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                </div>

                {/* PREVIEW */}

                {displayedCoverImage && (
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">

                    <img
                      src={
                        displayedCoverImage
                      }
                      alt={
                        form.coverImage.alt ||
                        form.title
                      }
                      className="max-h-[320px] w-full object-cover"
                    />

                  </div>
                )}

                {!coverImageFile &&
                  form.coverImage.publicId && (
                    <p className="text-xs text-slate-400">
                      Image Cloudinary actuelle conservée.
                    </p>
                  )}

              </div>

            </section>

            {/* =================================================
                VIDEO
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                    <Video className="h-5 w-5" />
                  </div>

                  <div>

                    <h2 className="font-bold text-slate-900">
                      Vidéo
                    </h2>

                    <p className="text-sm text-slate-500">
                      Téléversez directement votre vidéo vers Cloudinary.
                    </p>

                  </div>

                </div>

                <label className="relative inline-flex cursor-pointer items-center">

                  <input
                    type="checkbox"
                    checked={
                      form.video.enabled
                    }
                    onChange={(event) => {
                      const enabled =
                        event.target.checked;

                      if (!enabled) {
                        clearVideo();
                        return;
                      }

                      updateNestedField(
                        "video",
                        "enabled",
                        true
                      );
                    }}
                    className="peer sr-only"
                  />

                  <div className="h-6 w-11 rounded-full bg-slate-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-500/20" />

                </label>

              </div>

              {form.video.enabled ? (

                <div className="space-y-5">

                  {/* =================================================
                      INPUT VIDEO
                  ================================================= */}

                  <div>

                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Fichier vidéo
                    </label>

                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/x-msvideo,video/x-matroska"
                      onChange={
                        handleVideoFileChange
                      }
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        videoInputRef.current?.click()
                      }
                      className="flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-purple-300 bg-purple-50/40 px-6 py-12 text-center transition hover:border-purple-500 hover:bg-purple-50"
                    >

                      <Film className="mb-3 h-10 w-10 text-purple-500" />

                      <span className="text-sm font-semibold text-slate-700">
                        Cliquez pour sélectionner une vidéo
                      </span>

                      <span className="mt-1 text-xs text-slate-400">
                        MP4, WEBM, MOV, AVI ou MKV — 500 Mo maximum
                      </span>

                    </button>

                  </div>

                  {/* =================================================
                      NOUVEAU FICHIER
                  ================================================= */}

                  {videoFile && (

                    <div className="rounded-xl border border-purple-200 bg-purple-50 p-4">

                      <div className="flex items-center justify-between gap-4">

                        <div className="flex min-w-0 items-center gap-3">

                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
                            <Video className="h-5 w-5" />
                          </div>

                          <div className="min-w-0">

                            <p className="truncate text-sm font-semibold text-slate-800">
                              {videoFile.name}
                            </p>

                            <p className="text-xs text-slate-500">

                              {formatFileSize(
                                videoFile.size
                              )}

                              {videoDuration > 0 && (
                                <>
                                  {" • "}
                                  {formatDuration(
                                    videoDuration
                                  )}
                                </>
                              )}

                            </p>

                          </div>

                        </div>

                        <button
                          type="button"
                          onClick={
                            clearSelectedVideo
                          }
                          className="shrink-0 rounded-lg p-2 text-red-500 transition hover:bg-red-100"
                        >
                          <X className="h-4 w-4" />
                        </button>

                      </div>

                    </div>

                  )}

                  {/* =================================================
                      PREVIEW
                  ================================================= */}

                  {displayedVideoUrl && (

                    <div>

                      <div className="mb-2 flex items-center justify-between">

                        <label className="text-sm font-semibold text-slate-700">
                          Aperçu
                        </label>

                        {videoFile && (
                          <span className="text-xs font-medium text-purple-600">
                            Nouvelle vidéo
                          </span>
                        )}

                        {!videoFile &&
                          hasExistingVideo && (
                            <span className="text-xs font-medium text-emerald-600">
                              Vidéo actuelle
                            </span>
                          )}

                      </div>

                      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black">

                        <video
                          src={
                            displayedVideoUrl
                          }
                          poster={
                            !videoFile
                              ? form.video.thumbnail ||
                                undefined
                              : undefined
                          }
                          controls
                          preload="metadata"
                          onLoadedMetadata={
                            videoFile
                              ? handleVideoMetadataLoaded
                              : undefined
                          }
                          className="max-h-[420px] w-full"
                        />

                      </div>

                    </div>

                  )}

                  {/* =================================================
                      DUREE
                  ================================================= */}

                  <div>

                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Durée
                    </label>

                    <div className="relative">

                      <Clock3 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="text"
                        readOnly
                        value={formatDuration(
                          videoFile
                            ? videoDuration ||
                                form.video.duration
                            : form.video.duration
                        )}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-slate-700 outline-none"
                      />

                    </div>

                    <p className="mt-1 text-xs text-slate-400">
                      La durée est détectée automatiquement.
                    </p>

                  </div>

                  {/* =================================================
                      VIDEO EXISTANTE
                  ================================================= */}

                  {!videoFile &&
                    hasExistingVideo && (

                      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">

                        <div className="flex items-start gap-3">

                          <Video className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />

                          <div>

                            <p className="text-sm font-semibold text-emerald-800">
                              Vidéo Cloudinary actuelle
                            </p>

                            <p className="mt-1 text-xs text-emerald-700">
                              Si vous sélectionnez une nouvelle vidéo, elle remplacera automatiquement la vidéo actuelle lors de l'enregistrement.
                            </p>

                          </div>

                        </div>

                      </div>

                    )}

                  {/* =================================================
                      RETIRER
                  ================================================= */}

                  {(hasExistingVideo ||
                    hasNewVideo) && (

                    <button
                      type="button"
                      onClick={
                        clearVideo
                      }
                      className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />
                      Retirer la vidéo
                    </button>

                  )}

                </div>

              ) : (

                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center">

                  <Video className="mx-auto mb-2 h-8 w-8 text-slate-300" />

                  <p className="text-sm font-medium text-slate-600">
                    Aucune vidéo activée
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Activez cette option pour ajouter une vidéo.
                  </p>

                </div>

              )}

            </section>

            {/* =================================================
                SEO
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-6 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Search className="h-5 w-5" />
                </div>

                <div>

                  <h2 className="font-bold text-slate-900">
                    Référencement SEO
                  </h2>

                  <p className="text-sm text-slate-500">
                    Optimisez l'article pour Google.
                  </p>

                </div>

              </div>

              <div className="space-y-5">

                {/* SEO TITLE */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Titre SEO
                  </label>

                  <input
                    type="text"
                    maxLength={70}
                    value={
                      form.seo.title
                    }
                    onChange={(event) =>
                      updateNestedField(
                        "seo",
                        "title",
                        event.target.value
                      )
                    }
                    placeholder="Titre affiché dans Google"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <div className="mt-1 text-right text-xs text-slate-400">
                    {form.seo.title.length}/70
                  </div>

                </div>

                {/* DESCRIPTION */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Description SEO
                  </label>

                  <textarea
                    rows={3}
                    maxLength={170}
                    value={
                      form.seo.description
                    }
                    onChange={(event) =>
                      updateNestedField(
                        "seo",
                        "description",
                        event.target.value
                      )
                    }
                    placeholder="Description affichée dans les résultats de recherche"
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                  <div className="mt-1 text-right text-xs text-slate-400">
                    {
                      form.seo.description.length
                    }
                    /170
                  </div>

                </div>

                {/* KEYWORDS */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Mots-clés SEO
                  </label>

                  <div className="flex gap-2">

                    <input
                      type="text"
                      value={
                        seoKeywordInput
                      }
                      onChange={(event) =>
                        setSeoKeywordInput(
                          event.target.value
                        )
                      }
                      onKeyDown={
                        handleSeoKeywordKeyDown
                      }
                      placeholder="Ex. coiffure"
                      className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                    />

                    <button
                      type="button"
                      onClick={
                        addSeoKeyword
                      }
                      className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 text-white transition hover:bg-slate-800"
                    >
                      <Plus className="h-5 w-5" />
                    </button>

                  </div>

                  {form.seo.keywords.length >
                    0 && (

                    <div className="mt-3 flex flex-wrap gap-2">

                      {form.seo.keywords.map(
                        (keyword) => (

                          <span
                            key={keyword}
                            className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                          >

                            {keyword}

                            <button
                              type="button"
                              onClick={() =>
                                removeSeoKeyword(
                                  keyword
                                )
                              }
                              className="ml-1 rounded-full hover:bg-blue-100"
                            >
                              <X className="h-3 w-3" />
                            </button>

                          </span>

                        )
                      )}

                    </div>

                  )}

                </div>

                {/* CANONICAL */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    URL canonique
                  </label>

                  <input
                    type="url"
                    value={
                      form.seo.canonicalUrl
                    }
                    onChange={(event) =>
                      updateNestedField(
                        "seo",
                        "canonicalUrl",
                        event.target.value
                      )
                    }
                    placeholder="https://goorco.com/blog/..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                </div>

                {/* NO INDEX */}

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4">

                  <div className="flex items-center gap-3">

                    {form.seo.noIndex ? (
                      <EyeOff className="h-5 w-5 text-orange-500" />
                    ) : (
                      <Eye className="h-5 w-5 text-emerald-500" />
                    )}

                    <div>

                      <p className="text-sm font-semibold text-slate-800">
                        Ne pas indexer
                      </p>

                      <p className="text-xs text-slate-500">
                        Empêcher les moteurs de recherche d'indexer cet article.
                      </p>

                    </div>

                  </div>

                  <input
                    type="checkbox"
                    checked={
                      form.seo.noIndex
                    }
                    onChange={(event) =>
                      updateNestedField(
                        "seo",
                        "noIndex",
                        event.target.checked
                      )
                    }
                    className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />

                </label>

              </div>

            </section>

          </div>

          {/* ==================================================
              SIDEBAR
          ================================================== */}

          <div className="space-y-6">

            {/* =================================================
                PUBLICATION
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Star className="h-5 w-5" />
                </div>

                <div>

                  <h2 className="font-bold text-slate-900">
                    Publication
                  </h2>

                  <p className="text-sm text-slate-500">
                    Paramètres de publication.
                  </p>

                </div>

              </div>

              <div className="space-y-5">

                {/* STATUS */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Statut
                  </label>

                  <select
                    value={
                      form.status
                    }
                    onChange={(event) =>
                      updateField(
                        "status",
                        event.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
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

                {/* CATEGORY */}

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Catégorie *
                  </label>

                  <input
                    type="text"
                    value={
                      form.category
                    }
                    onChange={(event) =>
                      updateField(
                        "category",
                        event.target.value
                      )
                    }
                    maxLength={100}
                    placeholder="Formation, Conseils..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                </div>

                {/* FEATURED */}

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4">

                  <div className="flex items-center gap-3">

                    <Star className="h-5 w-5 text-amber-500" />

                    <div>

                      <p className="text-sm font-semibold text-slate-800">
                        Article à la une
                      </p>

                      <p className="text-xs text-slate-500">
                        Mettre en avant cet article.
                      </p>

                    </div>

                  </div>

                  <input
                    type="checkbox"
                    checked={
                      form.isFeatured
                    }
                    onChange={(event) =>
                      updateField(
                        "isFeatured",
                        event.target.checked
                      )
                    }
                    className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />

                </label>

              </div>

            </section>

            {/* =================================================
                TAGS
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
                  <Tag className="h-5 w-5" />
                </div>

                <div>

                  <h2 className="font-bold text-slate-900">
                    Tags
                  </h2>

                  <p className="text-sm text-slate-500">
                    Classez votre article.
                  </p>

                </div>

              </div>

              <div className="flex gap-2">

                <input
                  type="text"
                  value={tagInput}
                  onChange={(event) =>
                    setTagInput(
                      event.target.value
                    )
                  }
                  onKeyDown={
                    handleTagKeyDown
                  }
                  placeholder="Ajouter un tag"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                />

                <button
                  type="button"
                  onClick={addTag}
                  className="rounded-xl bg-slate-900 px-3 text-white transition hover:bg-slate-800"
                >
                  <Plus className="h-5 w-5" />
                </button>

              </div>

              {form.tags.length > 0 && (

                <div className="mt-4 flex flex-wrap gap-2">

                  {form.tags.map(
                    (tag) => (

                      <span
                        key={tag}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700"
                      >

                        #{tag}

                        <button
                          type="button"
                          onClick={() =>
                            removeTag(
                              tag
                            )
                          }
                          className="ml-1 rounded-full hover:bg-slate-200"
                        >
                          <X className="h-3 w-3" />
                        </button>

                      </span>

                    )
                  )}

                </div>

              )}

            </section>

            {/* =================================================
                ACCES
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                  <Crown className="h-5 w-5" />
                </div>

                <div>

                  <h2 className="font-bold text-slate-900">
                    Accès au contenu
                  </h2>

                  <p className="text-sm text-slate-500">
                    Gratuit ou premium.
                  </p>

                </div>

              </div>

              <div className="space-y-3">

                {/* FREE */}

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    form.accessType ===
                    "free"
                      ? "border-emerald-300 bg-emerald-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >

                  <input
                    type="radio"
                    name="accessType"
                    value="free"
                    checked={
                      form.accessType ===
                      "free"
                    }
                    onChange={(event) =>
                      updateField(
                        "accessType",
                        event.target.value
                      )
                    }
                    className="h-4 w-4 text-indigo-600"
                  />

                  <div>

                    <p className="text-sm font-semibold text-slate-800">
                      Gratuit
                    </p>

                    <p className="text-xs text-slate-500">
                      Accessible à tous.
                    </p>

                  </div>

                </label>

                {/* PREMIUM */}

                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    form.accessType ===
                    "premium"
                      ? "border-violet-300 bg-violet-50"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >

                  <input
                    type="radio"
                    name="accessType"
                    value="premium"
                    checked={
                      form.accessType ===
                      "premium"
                    }
                    onChange={(event) =>
                      updateField(
                        "accessType",
                        event.target.value
                      )
                    }
                    className="h-4 w-4 text-indigo-600"
                  />

                  <div>

                    <p className="text-sm font-semibold text-slate-800">
                      Premium
                    </p>

                    <p className="text-xs text-slate-500">
                      Contenu réservé aux utilisateurs ayant payé.
                    </p>

                  </div>

                </label>

              </div>

              {/* PREVIEW DURATION */}

              {form.accessType ===
                "premium" &&
                form.video.enabled && (

                  <div className="mt-5">

                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Aperçu gratuit
                    </label>

                    <div className="relative">

                      <Clock3 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                      <input
                        type="number"
                        min="0"
                        max={
                          videoFile
                            ? videoDuration ||
                              undefined
                            : form.video
                                .duration ||
                              undefined
                        }
                        value={
                          form.previewDuration
                        }
                        onChange={(event) =>
                          updateField(
                            "previewDuration",
                            Number(
                              event.target
                                .value
                            ) || 0
                          )
                        }
                        className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                      />

                    </div>

                    <p className="mt-1 text-xs text-slate-400">

                      {formatDuration(
                        form.previewDuration
                      )}{" "}

                      gratuites avant le paywall.

                    </p>

                  </div>

                )}

            </section>

            {/* =================================================
                AUTEUR
            ================================================= */}

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="mb-5 font-bold text-slate-900">
                Auteur
              </h2>

              <div className="space-y-4">

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Nom
                  </label>

                  <input
                    type="text"
                    value={
                      form.author.name
                    }
                    onChange={(event) =>
                      updateNestedField(
                        "author",
                        "name",
                        event.target.value
                      )
                    }
                    placeholder="Nom de l'auteur"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                </div>

                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Avatar
                  </label>

                  <input
                    type="url"
                    value={
                      form.author.avatar
                    }
                    onChange={(event) =>
                      updateNestedField(
                        "author",
                        "avatar",
                        event.target.value
                      )
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                  />

                </div>

                {form.author.avatar && (

                  <img
                    src={
                      form.author.avatar
                    }
                    alt={
                      form.author.name ||
                      "Auteur"
                    }
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-slate-100"
                  />

                )}

              </div>

            </section>

            {/* =================================================
                MOBILE ACTION
            ================================================= */}

            <div className="sticky bottom-4 lg:hidden">

              <button
                type="submit"
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >

                {saving ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="h-5 w-5" />

                    {isEditMode
                      ? "Enregistrer les modifications"
                      : "Créer l'article"}
                  </>
                )}

              </button>

            </div>

          </div>

        </div>

      </form>

    </div>
  );
};

export default BlogForm;