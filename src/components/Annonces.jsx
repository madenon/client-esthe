import  { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Crown,
  BedDouble,
  MapPin,
  Phone,
  MessageCircle,
  User,
  BriefcaseBusiness,
  Clock3,
 
  Loader2,
  Save,
} from "lucide-react";
import { toast } from "react-hot-toast";

import { axiosInstance } from "../context/axios";
import { useAuth } from "../context/AuthContext";

const Annonces = () => {
  const {
    isAdmin,
    isCheckingAuth,
  } = useAuth();

  // ============================================================
  // STATES
  // ============================================================

  const [offres, setOffres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [search, setSearch] = useState("");
  const [filterPublication, setFilterPublication] = useState("all");
  const [filterPremium, setFilterPremium] = useState("all");

  const [selectedOffre, setSelectedOffre] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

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
    isPublish: false,
  });

  // ============================================================
  // GET ADMIN OFFRES
  // ============================================================

  const fetchOffres = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get(
        "/offres/admin/all"
      );

      const data =
        response?.data?.offres ||
        response?.data?.data ||
        [];

      setOffres(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("fetchOffres error:", error);

      if (error?.response?.status === 403) {
        toast.error(
          "Vous n'avez pas les autorisations nécessaires."
        );
      } else {
        toast.error(
          error?.response?.data?.message ||
            "Impossible de récupérer les annonces."
        );
      }

      setOffres([]);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // AUTH + INITIAL LOAD
  // ============================================================

  useEffect(() => {
    if (isCheckingAuth) return;

    if (!isAdmin) {
      setLoading(false);
      return;
    }

    fetchOffres();
  }, [isAdmin, isCheckingAuth]);

  // ============================================================
  // FILTER
  // ============================================================

  const filteredOffres = useMemo(() => {
    const term = search.trim().toLowerCase();

    return offres.filter((offre) => {
      const recruiter = offre?.recruteur;

      const matchesSearch =
        !term ||
        offre?.title?.toLowerCase().includes(term) ||
        offre?.category?.toLowerCase().includes(term) ||
        offre?.zone?.toLowerCase().includes(term) ||
        offre?.location?.toLowerCase().includes(term) ||
        offre?.description?.toLowerCase().includes(term) ||
        recruiter?.name?.toLowerCase().includes(term) ||
        recruiter?.username?.toLowerCase().includes(term) ||
        recruiter?.email?.toLowerCase().includes(term);

      const matchesPublication =
        filterPublication === "all" ||
        (filterPublication === "published" &&
          offre?.isPublish === true) ||
        (filterPublication === "draft" &&
          offre?.isPublish !== true);

      const matchesPremium =
        filterPremium === "all" ||
        (filterPremium === "premium" &&
          offre?.isPremium === true) ||
        (filterPremium === "free" &&
          offre?.isPremium !== true);

      return (
        matchesSearch &&
        matchesPublication &&
        matchesPremium
      );
    });
  }, [
    offres,
    search,
    filterPublication,
    filterPremium,
  ]);

  // ============================================================
  // STATS
  // ============================================================

  const stats = useMemo(() => {
    return {
      total: offres.length,

      published: offres.filter(
        (offre) => offre?.isPublish === true
      ).length,

      draft: offres.filter(
        (offre) => offre?.isPublish !== true
      ).length,

      premium: offres.filter(
        (offre) => offre?.isPremium === true
      ).length,

      urgent: offres.filter(
        (offre) => offre?.isUrgent === true
      ).length,
    };
  }, [offres]);

  // ============================================================
  // OPEN EDIT MODAL
  // ============================================================

  const handleOpenEdit = (offre) => {
    setSelectedOffre(offre);

    setFormData({
      zone: offre?.zone || "",
      location: offre?.location || "",
      category: offre?.category || "",
      title: offre?.title || "",
      description: offre?.description || "",
      salary:
        offre?.salary !== undefined &&
        offre?.salary !== null
          ? String(offre.salary)
          : "",
      whatsapp: offre?.whatsapp || "",
      number: offre?.number || "",
      isUrgent: offre?.isUrgent === true,
      hasDortoir: offre?.hasDortoir === true,
      isPremium: offre?.isPremium === true,
      isPublish: offre?.isPublish === true,
    });

    setShowEditModal(true);
  };

  // ============================================================
  // CLOSE MODAL
  // ============================================================

  const handleCloseEdit = () => {
    if (saving) return;

    setShowEditModal(false);
    setSelectedOffre(null);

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
      isPublish: false,
    });
  };

  // ============================================================
  // FORM CHANGE
  // ============================================================

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ============================================================
  // UPDATE
  // ============================================================

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!selectedOffre?._id) {
      toast.error("Annonce introuvable.");
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Le titre de l'annonce est obligatoire.");
      return;
    }

    if (!formData.description.trim()) {
      toast.error(
        "La description de l'annonce est obligatoire."
      );
      return;
    }

    try {
      setSaving(true);

      const payload = {
        zone: formData.zone.trim(),
        location: formData.location.trim(),
        category: formData.category.trim(),
        title: formData.title.trim(),
        description: formData.description.trim(),
        salary:
          formData.salary === ""
            ? undefined
            : Number(formData.salary),
        whatsapp: formData.whatsapp.trim(),
        number: formData.number.trim(),
        isUrgent: formData.isUrgent,
        hasDortoir: formData.hasDortoir,
        isPremium: formData.isPremium,
        isPublish: formData.isPublish,
      };

      const response = await axiosInstance.put(
        `/offres/admin/${selectedOffre._id}`,
        payload
      );

      const updatedOffre =
        response?.data?.offre ||
        response?.data?.data;

      if (updatedOffre) {
        setOffres((previous) =>
          previous.map((offre) =>
            offre._id === selectedOffre._id
              ? {
                  ...offre,
                  ...updatedOffre,
                  recruteur:
                    updatedOffre.recruteur ||
                    offre.recruteur,
                }
              : offre
          )
        );
      } else {
        await fetchOffres();
      }

      toast.success(
        "L'annonce a été modifiée avec succès."
      );

      handleCloseEdit();
    } catch (error) {
      console.error("handleUpdate error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Impossible de modifier l'annonce."
      );
    } finally {
      setSaving(false);
    }
  };

  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async (offre) => {
    if (!offre?._id) return;

    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer l'annonce "${offre.title}" ?\n\nCette action est définitive.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(offre._id);

      await axiosInstance.delete(
        `/offres/admin/${offre._id}`
      );

      setOffres((previous) =>
        previous.filter(
          (item) => item._id !== offre._id
        )
      );

      toast.success(
        "L'annonce a été supprimée avec succès."
      );
    } catch (error) {
      console.error("handleDelete error:", error);

      toast.error(
        error?.response?.data?.message ||
          "Impossible de supprimer l'annonce."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================================
  // FORMAT DATE
  // ============================================================

  const formatDate = (date) => {
    if (!date) return "—";

    try {
      return new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(new Date(date));
    } catch {
      return "—";
    }
  };

  // ============================================================
  // ACCESS CHECK
  // ============================================================

  if (isCheckingAuth) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Vérification des autorisations...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4 ">
        <div className="max-w-md w-full rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <div className="w-12 h-12 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>

          <h2 className="text-lg font-bold text-gray-900">
            Accès refusé
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Vous devez être administrateur pour accéder
            à la gestion des annonces.
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* ======================================================
            HEADER
        ====================================================== */}

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center shadow-sm">
                <BriefcaseBusiness className="w-6 h-6 text-white" />
              </div>

              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                  Gestion des annonces
                </h1>

                <p className="text-sm text-gray-500 mt-1">
                  Gérez toutes les offres publiées par les
                  recruteurs.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchOffres}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition disabled:opacity-50"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                loading ? "animate-spin" : ""
              }`}
            />

            Actualiser
          </button>
        </div>

        {/* ======================================================
            STATS
        ====================================================== */}

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Total
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900">
              {stats.total}
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Publiées
            </p>

            <p className="mt-2 text-2xl font-bold text-green-600">
              {stats.published}
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Brouillons
            </p>

            <p className="mt-2 text-2xl font-bold text-orange-600">
              {stats.draft}
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Premium
            </p>

            <p className="mt-2 text-2xl font-bold text-purple-600">
              {stats.premium}
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-medium text-gray-500">
              Urgentes
            </p>

            <p className="mt-2 text-2xl font-bold text-red-600">
              {stats.urgent}
            </p>
          </div>
        </div>

        {/* ======================================================
            FILTERS
        ====================================================== */}

        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">

            {/* SEARCH */}

            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Rechercher une annonce, recruteur, ville..."
                className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* PUBLICATION */}

            <select
              value={filterPublication}
              onChange={(event) =>
                setFilterPublication(event.target.value)
              }
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">
                Toutes les annonces
              </option>

              <option value="published">
                Publiées uniquement
              </option>

              <option value="draft">
                Non publiées
              </option>
            </select>

            {/* PREMIUM */}

            <select
              value={filterPremium}
              onChange={(event) =>
                setFilterPremium(event.target.value)
              }
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">
                Gratuit + Premium
              </option>

              <option value="premium">
                Premium uniquement
              </option>

              <option value="free">
                Gratuit uniquement
              </option>
            </select>
          </div>
        </div>

        {/* ======================================================
            TABLE
        ====================================================== */}

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-gray-500">
              <Loader2 className="w-8 h-8 animate-spin mb-3" />

              <p>
                Chargement des annonces...
              </p>
            </div>
          ) : filteredOffres.length === 0 ? (
            <div className="py-20 px-6 text-center">
              <div className="w-14 h-14 mx-auto rounded-full bg-gray-100 flex items-center justify-center mb-4">
                <BriefcaseBusiness className="w-7 h-7 text-gray-400" />
              </div>

              <h3 className="font-semibold text-gray-900">
                Aucune annonce trouvée
              </h3>

              <p className="text-sm text-gray-500 mt-1">
                Aucune annonce ne correspond à vos
                critères de recherche.
              </p>
            </div>
          ) : (
            <>
              {/* DESKTOP */}

              <div className="hidden lg:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Annonce
                      </th>

                      <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Recruteur
                      </th>

                      <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Localisation
                      </th>

                      <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Statut
                      </th>

                      <th className="text-left px-5 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Date
                      </th>

                      <th className="text-right px-5 py-4 text-xs font-semibold text-gray-500 uppercase">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredOffres.map((offre) => {
                      const recruiter =
                        offre?.recruteur;

                      return (
                        <tr
                          key={offre._id}
                          className="hover:bg-gray-50 transition"
                        >
                          {/* ANNONCE */}

                          <td className="px-5 py-4">
                            <div className="max-w-sm">
                              <div className="flex items-start gap-2">
                                <h3 className="font-semibold text-gray-900 line-clamp-2">
                                  {offre?.title ||
                                    "Sans titre"}
                                </h3>

                                {offre?.isPremium && (
                                  <Crown className="w-4 h-4 text-purple-500 shrink-0 mt-0.5" />
                                )}

                                {offre?.isUrgent && (
                                  <span className="text-[10px] font-bold bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                                    URGENT
                                  </span>
                                )}
                              </div>

                              <p className="text-xs text-gray-500 mt-1">
                                {offre?.category ||
                                  "Catégorie non renseignée"}
                              </p>
                            </div>
                          </td>

                          {/* RECRUTEUR */}

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              {recruiter?.photo ? (
                                <img
                                  src={recruiter.photo}
                                  alt={
                                    recruiter?.name ||
                                    "Recruteur"
                                  }
                                  className="w-9 h-9 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
                                  <User className="w-4 h-4 text-gray-500" />
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="font-medium text-gray-900 truncate max-w-[180px]">
                                  {recruiter?.name ||
                                    recruiter?.username ||
                                    "Recruteur"}
                                </p>

                                <p className="text-xs text-gray-500 truncate max-w-[180px]">
                                  {recruiter?.email ||
                                    "Email non renseigné"}
                                </p>
                              </div>
                            </div>
                          </td>

                          {/* LOCATION */}

                          <td className="px-5 py-4">
                            <div className="flex items-start gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />

                              <div>
                                <p>
                                  {offre?.location ||
                                    "—"}
                                </p>

                                {offre?.zone && (
                                  <p className="text-xs text-gray-400">
                                    {offre.zone}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* STATUS */}

                          <td className="px-5 py-4">
                            <div className="flex flex-col gap-1.5 items-start">
                              {offre?.isPublish ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  Publiée
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-medium">
                                  <XCircle className="w-3.5 h-3.5" />
                                  Non publiée
                                </span>
                              )}

                              {offre?.isPremium && (
                                <span className="inline-flex items-center gap-1.5 text-xs text-purple-600">
                                  <Crown className="w-3.5 h-3.5" />
                                  Premium
                                </span>
                              )}

                              {offre?.hasDortoir && (
                                <span className="inline-flex items-center gap-1.5 text-xs text-blue-600">
                                  <BedDouble className="w-3.5 h-3.5" />
                                  Dortoir
                                </span>
                              )}
                            </div>
                          </td>

                          {/* DATE */}

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                              <Clock3 className="w-4 h-4" />

                              {formatDate(
                                offre?.createdAt
                              )}
                            </div>
                          </td>

                          {/* ACTIONS */}

                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleOpenEdit(offre)
                                }
                                className="w-9 h-9 rounded-lg border border-gray-200 bg-white flex items-center justify-center text-blue-600 hover:bg-blue-50 transition"
                                title="Modifier"
                              >
                                <Edit className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDelete(offre)
                                }
                                disabled={
                                  deletingId ===
                                  offre._id
                                }
                                className="w-9 h-9 rounded-lg border border-red-200 bg-white flex items-center justify-center text-red-600 hover:bg-red-50 transition disabled:opacity-50"
                                title="Supprimer"
                              >
                                {deletingId ===
                                offre._id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* MOBILE */}

              <div className="lg:hidden divide-y divide-gray-100">
                {filteredOffres.map((offre) => {
                  const recruiter =
                    offre?.recruteur;

                  return (
                    <div
                      key={offre._id}
                      className="p-4"
                    >
                      <div className="flex items-start justify-between gap-3">

                        <div className="min-w-0">
                          <div className="flex items-start gap-2">
                            <h3 className="font-semibold text-gray-900">
                              {offre?.title ||
                                "Sans titre"}
                            </h3>

                            {offre?.isPremium && (
                              <Crown className="w-4 h-4 text-purple-500 shrink-0" />
                            )}
                          </div>

                          <p className="text-xs text-gray-500 mt-1">
                            {offre?.category || "—"}
                          </p>
                        </div>

                        {offre?.isPublish ? (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-[11px] font-medium">
                            <CheckCircle2 className="w-3 h-3" />
                            Publiée
                          </span>
                        ) : (
                          <span className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-orange-100 text-orange-700 text-[11px] font-medium">
                            <XCircle className="w-3 h-3" />
                            Brouillon
                          </span>
                        )}
                      </div>

                      <div className="mt-4 space-y-2">

                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <User className="w-4 h-4 text-gray-400" />

                          <span>
                            {recruiter?.name ||
                              recruiter?.username ||
                              "Recruteur"}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 text-gray-400" />

                          <span>
                            {offre?.location || "—"}
                            {offre?.zone
                              ? ` — ${offre.zone}`
                              : ""}
                          </span>
                        </div>

                        {offre?.number && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="w-4 h-4 text-gray-400" />

                            <span>
                              {offre.number}
                            </span>
                          </div>
                        )}

                        {offre?.whatsapp && (
                          <div className="flex items-center gap-2 text-sm text-green-600">
                            <MessageCircle className="w-4 h-4" />

                            <span>
                              {offre.whatsapp}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-3">

                        <span className="text-xs text-gray-400">
                          {formatDate(
                            offre?.createdAt
                          )}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenEdit(offre)
                            }
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 text-sm font-medium"
                          >
                            <Edit className="w-4 h-4" />
                            Modifier
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              handleDelete(offre)
                            }
                            disabled={
                              deletingId ===
                              offre._id
                            }
                            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-red-50 text-red-600 text-sm font-medium disabled:opacity-50"
                          >
                            {deletingId ===
                            offre._id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}

                            Supprimer
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* ======================================================
            RESULT COUNT
        ====================================================== */}

        {!loading && (
          <div className="text-sm text-gray-500">
            {filteredOffres.length} annonce
            {filteredOffres.length > 1 ? "s" : ""} affichée
            {filteredOffres.length > 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* ========================================================
          EDIT MODAL
      ======================================================== */}

      {showEditModal && selectedOffre && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseEdit();
            }
          }}
        >
          <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">

            {/* MODAL HEADER */}

            <div className="sticky top-0  pt-16 z-10 bg-white border-b border-gray-200 px-5 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Modifier l'annonce
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Modification par l'administrateur
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseEdit}
                disabled={saving}
                className="w-9 h-9 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* FORM */}

            <form
              onSubmit={handleUpdate}
              className="p-5 space-y-5"
            >

              {/* TITLE */}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Titre
                </label>

                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Titre de l'annonce"
                />
              </div>

              {/* CATEGORY / ZONE */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Catégorie
                  </label>

                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Catégorie"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Zone
                  </label>

                  <input
                    type="text"
                    name="zone"
                    value={formData.zone}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Zone"
                  />
                </div>
              </div>

              {/* LOCATION */}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Localisation
                </label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ville / quartier / localisation"
                />
              </div>

              {/* DESCRIPTION */}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={7}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none resize-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Description de l'offre..."
                />
              </div>

              {/* SALARY / PHONE */}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Salaire
                  </label>

                  <input
                    type="number"
                    name="salary"
                    value={formData.salary}
                    onChange={handleChange}
                    min="0"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Salaire"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Téléphone
                  </label>

                  <input
                    type="text"
                    name="number"
                    value={formData.number}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Téléphone"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    WhatsApp
                  </label>

                  <input
                    type="text"
                    name="whatsapp"
                    value={formData.whatsapp}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="WhatsApp"
                  />
                </div>
              </div>

              {/* OPTIONS */}

              <div className="border border-gray-200 rounded-xl p-4">
                <p className="text-sm font-semibold text-gray-900 mb-3">
                  Options de l'annonce
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">

                  <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isUrgent"
                      checked={formData.isUrgent}
                      onChange={handleChange}
                      className="w-4 h-4"
                    />

                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Offre urgente
                      </p>

                      <p className="text-xs text-gray-500">
                        Marquer l'offre comme urgente
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      name="hasDortoir"
                      checked={formData.hasDortoir}
                      onChange={handleChange}
                      className="w-4 h-4"
                    />

                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Dortoir
                      </p>

                      <p className="text-xs text-gray-500">
                        Hébergement disponible
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg bg-purple-50 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isPremium"
                      checked={formData.isPremium}
                      onChange={handleChange}
                      className="w-4 h-4"
                    />

                    <div>
                      <p className="text-sm font-medium text-purple-900">
                        Offre Premium
                      </p>

                      <p className="text-xs text-purple-600">
                        Activer le statut premium
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-lg bg-green-50 cursor-pointer">
                    <input
                      type="checkbox"
                      name="isPublish"
                      checked={formData.isPublish}
                      onChange={handleChange}
                      className="w-4 h-4"
                    />

                    <div>
                      <p className="text-sm font-medium text-green-900">
                        Publier l'annonce
                      </p>

                      <p className="text-xs text-green-600">
                        Visible publiquement
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* RECRUITER INFO */}

              <div className="border border-blue-100 bg-blue-50 rounded-xl p-4">
                <p className="text-xs font-semibold text-blue-700 uppercase mb-2">
                  Recruteur
                </p>

                <div className="flex items-center gap-3">
                  {selectedOffre?.recruteur?.photo ? (
                    <img
                      src={
                        selectedOffre.recruteur.photo
                      }
                      alt={
                        selectedOffre?.recruteur?.name ||
                        "Recruteur"
                      }
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
                      <User className="w-5 h-5 text-blue-500" />
                    </div>
                  )}

                  <div>
                    <p className="font-medium text-gray-900">
                      {selectedOffre?.recruteur?.name ||
                        selectedOffre?.recruteur
                          ?.username ||
                        "Recruteur"}
                    </p>

                    <p className="text-xs text-gray-500">
                      {selectedOffre?.recruteur?.email ||
                        "Email non renseigné"}
                    </p>
                  </div>
                </div>
              </div>

              {/* BUTTONS */}

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">

                <button
                  type="button"
                  onClick={handleCloseEdit}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl border border-gray-200 bg-white text-gray-700 font-medium hover:bg-gray-50 transition disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Enregistrement...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Enregistrer
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Annonces;