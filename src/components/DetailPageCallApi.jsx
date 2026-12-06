
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { FaWhatsapp } from "react-icons/fa";

import {
  MapPin,
  ArrowLeft,
  Calendar,
  DollarSign,
  Briefcase,
  Share2,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { axiosInstance } from "../context/axios";


const DetailPageCallPage = () => {
  const { id } = useParams();

  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ============================================================
  // CHARGEMENT DE L'OFFRE
  // ============================================================

  useEffect(() => {
    window.scrollTo(0, 0);

    const fetchOffer = async () => {
      try {
        setLoading(true);
        setError("");
        setOffer(null);

        console.log("🔎 Récupération de l'offre :", id);

        const response = await axiosInstance.get(
          `/offres/${id}`
        );

        console.log("✅ Réponse API offre :", response.data);

        /*
         * Selon ton controller, la réponse peut être :
         *
         * {
         *   success: true,
         *   offre: {...}
         * }
         *
         * ou :
         *
         * {
         *   success: true,
         *   data: {...}
         * }
         */

        const fetchedOffer =
          response?.data?.offre ||
          response?.data?.data ||
          response?.data?.offer;

        if (!fetchedOffer) {
          throw new Error("Offre introuvable dans la réponse API.");
        }

        setOffer(fetchedOffer);
      } catch (err) {
        console.error(
          "❌ Erreur récupération de l'offre :",
          err
        );

        const message =
          err?.response?.data?.message ||
          "Impossible de récupérer cette offre.";

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchOffer();
    } else {
      setLoading(false);
      setError("Identifiant de l'offre manquant.");
    }
  }, [id]);

  // ============================================================
  // URL DE PARTAGE
  // ============================================================

  const shareUrl = `${window.location.origin}/offre/${id}`;

  // ============================================================
  // PARTAGE
  // ============================================================

  const handleShare = async () => {
    if (!offer) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `Offre Goorco : ${offer.title || offer.titre || "Offre d'emploi"}`,
          text: `Regarde cette offre d'emploi que j'ai trouvée sur Goorco : ${
            offer.title || offer.titre || "Offre d'emploi"
          }`,
          url: shareUrl,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);

        alert(
          "Lien de l'offre copié dans le presse-papier !"
        );
      } else {
        alert(`Lien de l'offre : ${shareUrl}`);
      }
    } catch (err) {
      console.log("Erreur de partage :", err);
    }
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center px-6">
        <div className="flex flex-col items-center text-center">
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 mb-5">
            <Loader2
              size={36}
              className="text-blue-600 animate-spin"
            />
          </div>

          <h2 className="text-xl font-black text-slate-800">
            Chargement de l'offre...
          </h2>

          <p className="text-sm text-slate-500 mt-2">
            Nous récupérons les informations de cette opportunité.
          </p>
        </div>
      </div>
    );
  }

  // ============================================================
  // ERREUR
  // ============================================================

  if (error || !offer) {
    return (
      <div className="min-h-screen bg-[#f0f4f8] flex items-center justify-center px-6">
        <div className="bg-white max-w-md w-full rounded-[2rem] shadow-sm border border-slate-100 p-8 text-center">

          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center">
            <AlertCircle size={32} />
          </div>

          <h2 className="text-2xl font-black text-slate-900 mb-3">
            Offre introuvable
          </h2>

          <p className="text-slate-500 text-sm leading-relaxed mb-7">
            {error ||
              "Cette offre n'existe plus ou n'est plus disponible."}
          </p>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-black px-6 py-3 rounded-2xl transition-all"
          >
            <ArrowLeft size={18} />
            Retour aux offres
          </Link>
        </div>
      </div>
    );
  }

  // ============================================================
  // VALEURS SÉCURISÉES
  // ============================================================

  const title =
    offer.title ||
    offer.titre ||
    "Offre d'emploi";

  const category =
    offer.category ||
    offer.categorie ||
    "Emploi";

  const location =
    offer.location ||
    offer.lieu ||
    offer.ville ||
    "Non précisé";

  const salary =
    offer.salary ||
    offer.salaire ||
    "Salaire à négocier";

  const description =
    offer.description ||
    offer.descriptionPoste ||
    "Aucune description disponible.";

  const whatsapp =
    offer.whatsapp ||
    offer.telephone ||
    offer.phone ||
    "";

  const date =
    offer.date ||
    offer.datePublication ||
    offer.createdAt ||
    "Récemment";

  const isUrgent =
    offer.isUrgent ||
    offer.urgent ||
    false;

  const contract =
    offer.contractType ||
    offer.typeContrat ||
    offer.contrat ||
    "Temps plein";

  // ============================================================
  // FORMATAGE DE LA DATE
  // ============================================================

  const formatDate = (value) => {
    if (!value) return "Récemment";

    try {
      const parsedDate = new Date(value);

      if (Number.isNaN(parsedDate.getTime())) {
        return value;
      }

      return parsedDate.toLocaleDateString("fr-FR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    } catch {
      return value;
    }
  };

  // ============================================================
  // WHATSAPP
  // ============================================================

  const whatsappMessage = encodeURIComponent(
    `Bonjour, je vous contacte via Goorco.com concernant l'offre : ${title}

Lien de l'offre :
${shareUrl}`
  );

  const whatsappUrl = whatsapp
    ? `https://api.whatsapp.com/send?phone=${encodeURIComponent(
        whatsapp
      )}&text=${whatsappMessage}`
    : null;

  // ============================================================
  // AFFICHAGE
  // ============================================================

  return (
    <div className="bg-[#f0f4f8] min-h-screen pb-20 font-poppins text-[#1e293b]">

      {/* ========================================================
          HEADER FIXE
      ======================================================== */}

      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">

          <Link
            to="/"
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            aria-label="Retour"
          >
            <ArrowLeft
              size={24}
              className="text-slate-600"
            />
          </Link>

          <span className="font-black text-sm uppercase tracking-widest text-slate-400">
            Détails de l'offre
          </span>

          <div className="w-10" />
        </div>
      </div>

      {/* ========================================================
          CONTENU
      ======================================================== */}

      <div className="max-w-4xl mx-auto px-6 mt-8">

        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">

          {/* ====================================================
              BANNIÈRE
          ==================================================== */}

          <div className="bg-blue-600 p-10 text-white">

            <div className="flex flex-wrap gap-3 mb-4">

              <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] font-bold uppercase">
                {category}
              </span>

              {isUrgent && (
                <span className="bg-red-500 px-3 py-1 rounded-lg text-[10px] font-bold uppercase animate-pulse">
                  Urgent
                </span>
              )}
            </div>

            <h1 className="text-3xl md:text-4xl font-black mb-5 leading-tight">
              {title}
            </h1>

            <div className="flex flex-wrap gap-6 text-blue-100">

              <div className="flex items-center gap-2">
                <MapPin size={18} />

                <span className="font-medium">
                  {location}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <DollarSign size={18} />

                <span className="font-bold text-white">
                  {salary}
                </span>
              </div>

            </div>
          </div>

          {/* ====================================================
              CORPS
          ==================================================== */}

          <div className="p-8 md:p-12">

            {/* ==================================================
                INFORMATIONS RAPIDES
            ================================================== */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">

              {/* CONTRAT */}

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">

                <Briefcase
                  className="text-blue-500"
                  size={20}
                />

                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">
                    Contrat
                  </p>

                  <p className="text-slate-700 font-bold text-sm">
                    {contract}
                  </p>
                </div>

              </div>

              {/* PUBLICATION */}

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">

                <Calendar
                  className="text-blue-500"
                  size={20}
                />

                <div>
                  <p className="text-slate-400 text-[10px] uppercase font-bold">
                    Publication
                  </p>

                  <p className="text-slate-700 font-bold text-sm">
                    {formatDate(date)}
                  </p>
                </div>

              </div>

            </div>

            {/* ==================================================
                DESCRIPTION
            ================================================== */}

            <div className="prose prose-slate max-w-none mb-12">

              <h3 className="text-xl font-black text-slate-900 mb-4 uppercase tracking-tight">
                Description du poste
              </h3>

              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {description}
              </p>

            </div>

            <hr className="border-slate-100 mb-12" />

            {/* ==================================================
                ACTIONS
            ================================================== */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* =================================================
                  WHATSAPP
              ================================================= */}

              <div className="p-8 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 flex flex-col items-center text-center">

                <div className="bg-emerald-500 text-white p-4 rounded-2xl mb-4 shadow-lg shadow-emerald-200">
                  <FaWhatsapp size={32} />
                </div>

                <h3 className="text-lg font-bold text-emerald-900 mb-2">
                  Intéressé par cette offre ?
                </h3>

                <p className="text-emerald-700 text-xs mb-6">
                  Contactez le recruteur directement via WhatsApp.
                </p>

                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-black py-4 rounded-2xl transition-all shadow-md uppercase tracking-widest text-[10px] flex items-center justify-center gap-2"
                  >
                    <FaWhatsapp size={18} />
                    Contacter sur WhatsApp
                  </a>
                ) : (
                  <div className="w-full bg-slate-200 text-slate-500 font-black py-4 rounded-2xl text-[10px] uppercase tracking-widest">
                    Contact non disponible
                  </div>
                )}

              </div>

              {/* =================================================
                  PARTAGE
              ================================================= */}

              <div className="p-8 bg-blue-50 rounded-[2.5rem] border border-blue-100 flex flex-col items-center text-center">

                <div className="bg-blue-600 text-white p-4 rounded-2xl mb-4 shadow-lg shadow-blue-200">
                  <Users size={32} />
                </div>

                <h3 className="text-lg font-bold text-blue-900 mb-2">
                  Aider un ami ?
                </h3>

                <p className="text-blue-700 text-xs mb-6">
                  Partagez cette opportunité avec quelqu'un de votre entourage.
                </p>

                <button
                  onClick={handleShare}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-4 rounded-2xl transition-all shadow-md uppercase tracking-widest text-[10px] flex items-center justify-center gap-2"
                >
                  <Share2 size={16} />
                  Partager l'offre
                </button>

              </div>

            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailPageCallPage;

