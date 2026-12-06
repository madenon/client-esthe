import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { jobOffers } from "../apis/datas";
import { FaWhatsapp } from "react-icons/fa";
import {
  MapPin,
  ArrowLeft,
  Calendar,
  DollarSign,
  Briefcase,
  Share2,
  Users,
  Clock,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

const DetailPage = () => {
  const { id } = useParams();

  const offer = jobOffers.find((item) => item.id === Number(id));

  /* =========================================================
     SCROLL TOP
  ========================================================= */

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  /* =========================================================
     URL PARTAGE
  ========================================================= */

  const shareUrl = `${window.location.origin}/offre/${id}`;

  /* =========================================================
     PARTAGE
  ========================================================= */

  const handleShare = async () => {
    if (!offer) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Offre Goorco : ${offer.title}`,
          text: `Regarde cette offre d'emploi que j'ai trouvée sur Goorco : ${offer.title}`,
          url: shareUrl,
        });
      } catch (error) {
        if (error?.name !== "AbortError") {
          console.log("Erreur de partage :", error);
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        alert("Lien de l'offre copié dans le presse-papier !");
      } catch (error) {
        console.error("Impossible de copier le lien :", error);
      }
    }
  };

  /* =========================================================
     WHATSAPP
  ========================================================= */

  const whatsappUrl = offer
    ? `https://api.whatsapp.com/send?phone=${offer.whatsapp}&text=${encodeURIComponent(
        `Bonjour, je vous contacte via Goorco.com pour l'offre : ${offer.title}\nLien : ${shareUrl}`
      )}`
    : "#";

  /* =========================================================
     OFFRE INTROUVABLE
  ========================================================= */

  if (!offer) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5 font-poppins">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
            <Briefcase size={28} className="text-slate-400" />
          </div>

          <h2 className="text-xl font-black text-slate-900">
            Oups ! Offre introuvable.
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Cette offre n'existe plus ou n'est plus disponible.
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-xs font-black uppercase tracking-wider text-white transition hover:bg-blue-700"
          >
            <ArrowLeft size={16} />
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24 font-poppins text-slate-900 md:pb-12">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <Link
            to="/"
            className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-slate-100 sm:h-10 sm:w-10"
            aria-label="Retour"
          >
            <ArrowLeft size={20} className="text-slate-700" />
          </Link>

          <span className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 sm:text-xs">
            Détails de l'offre
          </span>

          <button
            type="button"
            onClick={handleShare}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 transition hover:bg-slate-200 sm:h-10 sm:w-10"
            aria-label="Partager"
          >
            <Share2 size={17} className="text-slate-700" />
          </button>
        </div>
      </header>

      {/* =====================================================
          MAIN
      ===================================================== */}

      <main className="mx-auto w-full max-w-5xl px-3 py-4 sm:px-5 sm:py-6 md:px-6 md:py-8">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">
          {/* =================================================
              HERO / INFORMATIONS PRINCIPALES
          ================================================= */}

          <section className="bg-blue-600 px-5 py-6 text-white sm:px-8 sm:py-9 md:px-10 md:py-10">
            {/* BADGES */}

            <div className="mb-4 flex flex-wrap items-center gap-2">
              {offer.category && (
                <span className="rounded-md bg-white/15 px-2.5 py-1.5 text-[8px] font-black uppercase tracking-wider backdrop-blur-sm sm:text-[9px]">
                  {offer.category}
                </span>
              )}

              {offer.isUrgent && (
                <span className="animate-pulse rounded-md bg-red-500 px-2.5 py-1.5 text-[8px] font-black uppercase tracking-wider text-white sm:text-[9px]">
                  Urgent
                </span>
              )}
            </div>

            {/* TITRE */}

            <h1 className="max-w-3xl text-2xl font-black leading-tight tracking-tight sm:text-3xl md:text-4xl">
              {offer.title}
            </h1>

            {/* META */}

            <div className="mt-5 flex flex-col gap-3 text-blue-100 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-3">
              {offer.location && (
                <div className="flex min-w-0 items-center gap-2">
                  <MapPin size={16} className="shrink-0" />

                  <span className="truncate text-xs font-medium sm:text-sm">
                    {offer.location}
                  </span>
                </div>
              )}

              {offer.salary && (
                <div className="flex items-center gap-2">
                  <DollarSign size={16} className="shrink-0" />

                  <span className="text-sm font-black text-white">
                    {offer.salary}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* =================================================
              CONTENU
          ================================================= */}

          <div className="p-4 sm:p-7 md:p-10">
            {/* =================================================
                INFORMATIONS RAPIDES
            ================================================= */}

            <section className="grid grid-cols-2 gap-2.5 sm:grid-cols-2 sm:gap-4">
              {/* CONTRAT */}

              <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                  <Briefcase
                    size={17}
                    className="text-blue-600"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-[8px] font-black uppercase tracking-wider text-slate-400 sm:text-[9px]">
                    Contrat
                  </p>

                  <p className="mt-0.5 truncate text-[10px] font-bold text-slate-700 sm:text-xs">
                    Temps plein
                  </p>
                </div>
              </div>

              {/* PUBLICATION */}

              <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                  <Calendar
                    size={17}
                    className="text-blue-600"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-[8px] font-black uppercase tracking-wider text-slate-400 sm:text-[9px]">
                    Publication
                  </p>

                  <p className="mt-0.5 truncate text-[10px] font-bold text-slate-700 sm:text-xs">
                    {offer.date || "Récemment"}
                  </p>
                </div>
              </div>

              {/* LOCALISATION */}

              <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                  <MapPin
                    size={17}
                    className="text-blue-600"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-[8px] font-black uppercase tracking-wider text-slate-400 sm:text-[9px]">
                    Localisation
                  </p>

                  <p className="mt-0.5 truncate text-[10px] font-bold text-slate-700 sm:text-xs">
                    {offer.location || "Non précisée"}
                  </p>
                </div>
              </div>

              {/* DISPONIBILITÉ */}

              <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3 sm:p-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50">
                  <ShieldCheck
                    size={17}
                    className="text-emerald-600"
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-[8px] font-black uppercase tracking-wider text-slate-400 sm:text-[9px]">
                    Statut
                  </p>

                  <p className="mt-0.5 truncate text-[10px] font-bold text-emerald-700 sm:text-xs">
                    Offre disponible
                  </p>
                </div>
              </div>
            </section>

            {/* =================================================
                DESCRIPTION
            ================================================= */}

            <section className="mt-8 sm:mt-10">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-5 w-1 rounded-full bg-blue-600" />

                <h2 className="text-lg font-black tracking-tight text-slate-900 sm:text-xl">
                  Description du poste
                </h2>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-white">
                <p className="whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-[15px]">
                  {offer.description}
                </p>
              </div>
            </section>

            {/* =================================================
                SALAIRE
            ================================================= */}

            {offer.salary && (
              <section className="mt-7 rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                    <DollarSign size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[9px] font-black uppercase tracking-wider text-blue-500">
                      Rémunération
                    </p>

                    <p className="mt-0.5 text-base font-black text-blue-900 sm:text-lg">
                      {offer.salary}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* =================================================
                SEPARATEUR
            ================================================= */}

            <div className="my-8 h-px bg-slate-100 sm:my-10" />

            {/* =================================================
                ACTIONS
            ================================================= */}

            <section>
              <div className="mb-5">
                <h2 className="text-lg font-black text-slate-900">
                  Cette offre vous intéresse ?
                </h2>

                <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
                  Contactez l'annonceur directement ou partagez cette
                  opportunité avec votre entourage.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* =============================================
                    WHATSAPP
                ============================================= */}

                <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500 text-white shadow-sm">
                      <FaWhatsapp size={23} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-emerald-900">
                        Contacter l'annonceur
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-emerald-700">
                        Échangez directement avec le recruteur via WhatsApp.
                      </p>
                    </div>
                  </div>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3.5 text-[10px] font-black uppercase tracking-wider text-white shadow-sm transition-all hover:bg-emerald-600 active:scale-[0.98]"
                  >
                    <FaWhatsapp size={16} />
                    Je suis intéressé
                    <ExternalLink size={13} />
                  </a>
                </div>

                {/* =============================================
                    PARTAGER
                ============================================= */}

                <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:p-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                      <Users size={22} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-black text-blue-900">
                        Aider un proche ?
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-blue-700">
                        Partagez cette opportunité avec quelqu'un qui pourrait
                        être intéressé.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-[10px] font-black uppercase tracking-wider text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.98]"
                  >
                    <Share2 size={15} />
                    Partager l'offre
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* =====================================================
            RETOUR
        ===================================================== */}

        <div className="mt-5 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-500 transition hover:bg-white hover:text-slate-900"
          >
            <ArrowLeft size={15} />
            Voir les autres offres
          </Link>
        </div>
      </main>

      {/* =====================================================
          BARRE ACTION MOBILE
      ===================================================== */}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-lg gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
            aria-label="Partager l'offre"
          >
            <Share2 size={18} />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-[10px] font-black uppercase tracking-wider text-white shadow-sm active:scale-[0.98]"
          >
            <FaWhatsapp size={18} />
            Je suis intéressé
          </a>
        </div>
      </div>
    </div>
  );
};

export default DetailPage;