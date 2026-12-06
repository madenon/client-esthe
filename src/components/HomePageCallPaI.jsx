import { useState, useRef, useEffect } from "react";
import {
  Heart,
  Zap,
  Search,
  Users,
  Briefcase,
  MapPin,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from "lucide-react";
import { axiosInstance } from "../context/axios";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import Temoignage from "./Temoignage";

const HomePageCallPaI = () => {
  const [activeZone, setActiveZone] = useState(null);
  const [activeCat, setActiveCat] = useState("Tous");
  const [userRole, setUserRole] = useState("Candidat");
  const [searchQuery, setSearchQuery] = useState("");
  const [offers, setOffers] = useState([]);
  const [serviceFilter, setServiceFilter] = useState("Tous");
  const [loadingOffers, setLoadingOffers] = useState(true);

  const [searchParams, setSearchParams] = useSearchParams();

  // ============================================================
  // RÉCUPÉRATION DES OFFRES DEPUIS LE BACKEND
  // GET /api/v1/offres
  // ============================================================

  useEffect(() => {
    const getOffers = async () => {
      try {
        setLoadingOffers(true);

        const response = await axiosInstance.get("/offres");

        setOffers(response?.data?.offres || []);
      } catch (error) {
        console.error(
          "Erreur récupération des offres :",
          error
        );

        setOffers([]);
      } finally {
        setLoadingOffers(false);
      }
    };

    getOffers();
  }, []);

  // ============================================================
  // PAGINATION
  // ============================================================

  const savedPage = sessionStorage.getItem("lastPage");

  const currentPage = parseInt(
    searchParams.get("page") || savedPage || "1",
    10
  );

  const offersPerPage = 10;

  const resultsSectionRef = useRef(null);

  const scrollToResults = () => {
    if (resultsSectionRef.current) {
      resultsSectionRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  const changePage = (page) => {
    sessionStorage.setItem(
      "lastPage",
      page.toString()
    );

    setSearchParams({
      page: page.toString(),
    });

    setTimeout(scrollToResults, 100);
  };

  // ============================================================
  // FILTRE ZONE
  // ============================================================

  const handleZoneChange = (zone) => {
    const newZone =
      activeZone === zone ? null : zone;

    setActiveZone(newZone);

    changePage(1);
  };

  // ============================================================
  // FILTRE SERVICE
  // ============================================================

  const handleServiceChange = (value) => {
    setServiceFilter(value);

    changePage(1);
  };

  // ============================================================
  // FAVORIS
  // ============================================================
  // Conservation du fonctionnement visuel existant.
  // Les favoris restent locaux pour le moment.

  const toggleFavorite = (id) => {
    setOffers((prevOffers) =>
      prevOffers.map((offer) => {
        const offerId =
          offer?._id || offer?.id;

        if (offerId === id) {
          const currentFavorite =
            offer?.isFavorite === true;

          const currentLikes =
            Number(offer?.likes) || 0;

          return {
            ...offer,
            isFavorite: !currentFavorite,
            likes: currentFavorite
              ? Math.max(currentLikes - 1, 0)
              : currentLikes + 1,
          };
        }

        return offer;
      })
    );
  };

  // ============================================================
  // FILTRAGE
  // ============================================================

  const filteredOffers = offers.filter((offer) => {
    const zone =
      String(offer?.zone || "").trim();

    const category =
      String(offer?.category || "");

    const title =
      String(offer?.title || "");

    const description =
      String(offer?.description || "");

    const location =
      String(offer?.location || "");

    // ------------------------------
    // ZONE
    // ------------------------------

    const matchZone = activeZone
      ? zone.toLowerCase() ===
        activeZone.trim().toLowerCase()
      : true;

    // ------------------------------
    // CATÉGORIE
    // ------------------------------

    const matchCat =
      activeCat === "Tous" ||
      category === activeCat;

    // ------------------------------
    // RECHERCHE
    // ------------------------------

    const query =
      searchQuery.trim().toLowerCase();

    const matchSearch =
      !query ||
      title.toLowerCase().includes(query) ||
      description.toLowerCase().includes(query) ||
      location.toLowerCase().includes(query) ||
      category.toLowerCase().includes(query);

    // ------------------------------
    // SERVICES
    // ------------------------------

    const content = `
      ${title}
      ${description}
      ${category}
      ${location}
    `.toLowerCase();

    const matchService =
      serviceFilter === "Tous" ||
      (serviceFilter === "Travail" &&
        (
          content.includes("travail") ||
          content.includes("emploi") ||
          content.includes("recrutement")
        )) ||
      (serviceFilter === "Coiffeuse" &&
        (
          content.includes("coiffeur") ||
          content.includes("coiffeuse")
        )) ||
      (serviceFilter === "Esthéticienne" &&
        (
          content.includes("esthétique") ||
          content.includes("esthéticienne")
        )) ||
      (serviceFilter === "Barbier" &&
        (
          content.includes("barbier") ||
          content.includes("barber")
        )) ||
      (serviceFilter === "Apprenant" &&
        (
          content.includes("apprenti") ||
          content.includes("stagiaire") ||
          content.includes("formation")
        )) ||
      (serviceFilter === "Formation" &&
        (
          content.includes("formation") ||
          content.includes("centre")
        )) ||
      (serviceFilter === "Gérance Libre" &&
        (
          content.includes("gérance libre") ||
          content.includes("gerance libre")
        )) ||
      (serviceFilter === "Vente Salon" &&
        (
          content.includes("vente salon") ||
          content.includes("fonds de commerce")
        ));

    return (
      matchZone &&
      matchCat &&
      matchSearch &&
      matchService
    );
  });

  // ============================================================
  // PAGINATION
  // ============================================================

  const indexOfLastOffer =
    currentPage * offersPerPage;

  const indexOfFirstOffer =
    indexOfLastOffer - offersPerPage;

  const currentOffers =
    filteredOffers.slice(
      indexOfFirstOffer,
      indexOfLastOffer
    );

  const totalPages = Math.ceil(
    filteredOffers.length / offersPerPage
  );

  // ============================================================
  // FILTRES SERVICES
  // ============================================================

  const serviceFilters = [
    "Tous",
    "Travail",
    "Coiffeuse",
    "Esthéticienne",
    "Barbier",
    "Apprenant",
    "Formation",
    "Gérance Libre",
  ];

  // ============================================================
  // AFFICHAGE
  // ============================================================

  return (
    <div className="bg-[#f0f4f8] min-h-screen font-poppins pb-20 text-[#1e293b] relative">

      {/* ======================================================
          HEADER
      ====================================================== */}

      <section className="px-0 py-1 text-center">
        <div className="max-w-5xl mx-auto">

          {/* ESPACE CANDIDAT / RECRUTEUR */}

          <div className="flex items-center justify-center gap-4 mb-8">

            <button
              className={`flex items-center gap-2 px-1 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all shadow-sm ${
                userRole === "Candidat"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-400"
              }`}
              onClick={() =>
                setUserRole("Candidat")
              }
            >
              <Users size={14} />

              <Link to="/espace-candidat">
                Espace Candidat
              </Link>
            </button>

            <button
              className={`flex items-center gap-2 px-1 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest transition-all shadow-sm ${
                userRole === "Employeur"
                  ? "bg-white text-[#ff4da6]"
                  : "bg-[#ff4da6] text-white"
              }`}
              onClick={() =>
                setUserRole("Employeur")
              }
            >
              <Briefcase size={14} />

              <Link to="/espace-recruteur">
                Espace Recruteur
              </Link>
            </button>

          </div>

          {/* LOGO */}

          <h2 className="text-3xl md:text-5xl font-black mb-4 text-blue-500">
            Goor
            <span className="text-[#ff4da6]">
              co
            </span>
            <span className="text-blue-600">
              .com
            </span>
          </h2>

          {/* ZONES */}

          <div className="flex flex-col md:flex-row items-center gap-4 max-w-2xl mx-auto mb-10">

            <div className="flex bg-gray-600 p-1.5 rounded-2xl shadow-xl shadow-blue-900/10 w-full md:flex-1 border border-slate-200">

              {["Abidjan", "Intérieur"].map(
                (zone) => (
                  <button
                    key={zone}
                    onClick={() =>
                      handleZoneChange(zone)
                    }
                    className={`flex-1 py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all ${
                      activeZone === zone
                        ? "bg-[#1e293b] text-white"
                        : "text-white hover:text-blue-500"
                    }`}
                  >
                    {zone}
                  </button>
                )
              )}

            </div>

          </div>

          {/* FILTRE SERVICE */}

          <div className="flex flex-col gap-2 max-w-md mx-auto mb-3">

            <div>
              <span className="text-sm font-black text-slate-600 uppercase tracking-wider">
                Je cherche
              </span>
            </div>

            <select
              value={serviceFilter}
              onChange={(e) =>
                handleServiceChange(
                  e.target.value
                )
              }
              className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-4 text-sm font-bold text-slate-600 shadow-xl shadow-blue-900/5 focus:outline-none focus:border-pink-400"
            >
              {serviceFilters.map(
                (filter) => (
                  <option
                    key={filter}
                    value={filter}
                  >
                    {`   ${filter}`}
                  </option>
                )
              )}
            </select>

          </div>

        </div>
      </section>

      {/* ======================================================
          RÉSULTATS
      ====================================================== */}

      <div
        ref={resultsSectionRef}
        className="max-w-6xl mx-auto px-1"
      >

        <AnimatePresence mode="wait">

          {/* CHARGEMENT */}

          {loadingOffers ? (

            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="bg-white p-12 rounded-[3rem] shadow-xl shadow-blue-900/5 border border-slate-100 max-w-md">

                <div className="w-10 h-10 border-4 border-blue-100 border-t-blue-600 rounded-full animate-spin mx-auto mb-6" />

                <h3 className="font-bold text-2xl mb-3 text-slate-900">
                  Chargement des offres
                </h3>

                <p className="text-slate-400 text-sm">
                  Nous récupérons les dernières offres disponibles.
                </p>

              </div>
            </motion.div>

          ) : currentOffers.length > 0 ? (

            <motion.div
              key="results"
              initial={{
                opacity: 0,
                y: 20,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -20,
              }}
            >

              {/* ==================================================
                  LISTE DES OFFRES
              ================================================== */}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">

                {currentOffers.map(
                  (offer) => {

                    const offerId =
                      offer?._id ||
                      offer?.id;

                    const isFavorite =
                      offer?.isFavorite === true;

                    const likes =
                      Number(
                        offer?.likes
                      ) || 0;

                    const salary =
                      offer?.salary !==
                        undefined &&
                      offer?.salary !==
                        null &&
                      offer?.salary !== ""
                        ? offer.salary
                        : "Salaire à négocier";

                    const publishedDate =
                      offer?.publishedAt ||
                      offer?.createdAt;

                    return (
                      <motion.div
                        layout
                        key={offerId}
                        className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden group hover:shadow-2xl transition-all duration-500 text-slate-800 flex flex-col"
                      >

                        {/* ==================================================
                            EN-TÊTE CARTE
                        ================================================== */}

                        <div className="bg-rose-50 relative flex flex-col items-center overflow-hidden w-full">

                          {/* URGENT */}

                          {offer?.isUrgent && (
                            <div className="w-full bg-[#E10600] text-white py-3.5 flex items-center justify-center gap-2 text-xl font-black uppercase tracking-widest shadow-inner">

                              <span>
                                URGENT
                              </span>

                              <Zap
                                size={20}
                                fill="currentColor"
                                className="animate-pulse"
                              />

                            </div>
                          )}

                          {/* FAVORIS */}

                          <div
                            className={`absolute right-4 bg-white/95 px-3 py-1.5 rounded-full shadow-sm flex items-center gap-2 text-slate-500 border border-slate-100 z-10 ${
                              offer?.isUrgent
                                ? "top-16"
                                : "top-4"
                            }`}
                          >

                            <Heart
                              size={14}
                              onClick={() =>
                                toggleFavorite(
                                  offerId
                                )
                              }
                              className={`transition-all duration-300 cursor-pointer ${
                                isFavorite
                                  ? "text-blue-500 fill-blue-500 scale-110"
                                  : "text-slate-400 group-hover:text-red-400"
                              }`}
                            />

                            <span
                              className={`text-xs font-black tracking-tighter ${
                                isFavorite
                                  ? "text-blue-600"
                                  : "text-slate-500"
                              }`}
                            >
                              {likes}
                            </span>

                          </div>

                          {/* FAVORI */}

                          {isFavorite && (
                            <div
                              className={`absolute left-4 bg-blue-100 text-blue-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-sm border border-blue-200 z-10 ${
                                offer?.isUrgent
                                  ? "top-16"
                                  : "top-4"
                              }`}
                            >
                              <Heart
                                size={11}
                                fill="currentColor"
                              />

                              Favori
                            </div>
                          )}

                          {/* LOGO */}

                          <div
                            className={`py-10 text-center ${
                              offer?.isUrgent
                                ? "pt-8 pb-10"
                                : "py-12"
                            }`}
                          >
                            <h2 className="text-4xl font-black tracking-tight text-blue-600">
                              Goor
                              <span className="text-[#ff4da6]">
                                co
                              </span>
                            </h2>
                          </div>

                        </div>

                        {/* ==================================================
                            CONTENU
                        ================================================== */}

                        <div className="p-7 flex flex-col flex-grow">

                          {/* CATÉGORIE / DISPONIBILITÉ */}

                          <div className="flex items-center justify-between mb-3">

                            <div className="flex gap-2 flex-wrap">

                              <span className="bg-slate-100 text-slate-600 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider">
                                {offer?.category ||
                                  "Non catégorisé"}
                              </span>

                              <span className="px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider flex items-center gap-1 bg-emerald-100 text-emerald-600">

                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />

                                Disponible

                              </span>

                            </div>

                            <span className="text-orange-600 font-black text-sm underline decoration-green-600 decoration-2 rounded-md px-0 py-1">
                              {salary}
                            </span>

                          </div>

                          {/* TITRE */}

                          <h3 className="font-black text-[18px] mb-3 leading-snug text-slate-900">
                            {offer?.title ||
                              "Offre d'emploi"}
                          </h3>

                          {/* LOCALISATION */}

                          <div className="flex items-center gap-1.5 mb-4">

                            <MapPin
                              size={14}
                              className="text-slate-400"
                            />

                            <span className="text-[12px] font-bold uppercase text-slate-500">
                              {offer?.location ||
                                "Localisation non précisée"}
                            </span>

                          </div>

                          {/* DESCRIPTION */}

                          <p className="text-slate-500 text-[13px] leading-relaxed line-clamp-2 mb-6">
                            {offer?.description ||
                              "Aucune description disponible."}
                          </p>

                          <div className="mt-auto">

                            {/* IMAGE */}

                            {offer?.img && (
                              <div className="w-full mb-4 overflow-hidden rounded-2xl">

                                <img
                                  src={offer.img}
                                  alt={
                                    offer?.title ||
                                    "Offre"
                                  }
                                  className="w-full h-52 object-cover rounded-2xl"
                                />

                              </div>
                            )}

                            {/* DATE */}

                            <div className="flex items-center justify-between mb-4">

                              <span className="text-[11px] font-black uppercase tracking-[2px] text-slate-400">
                                Publié le
                              </span>

                              <div className="flex items-center gap-1">

                                <CalendarDays
                                  size={14}
                                  className="text-slate-400"
                                />

                                <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-xl text-[11px] font-extrabold shadow-sm border border-slate-200">

                                  {publishedDate
                                    ? new Date(
                                        publishedDate
                                      ).toLocaleDateString(
                                        "fr-FR"
                                      )
                                    : "—"}

                                </span>

                              </div>

                            </div>

                            {/* DÉTAILS */}

                            <Link
                              to={`/offre/${offerId}`}
                              className="flex items-center justify-center gap-2 w-full bg-white border-2 border-slate-200 text-slate-600 font-black py-3.5 rounded-2xl transition-all text-[12px] uppercase tracking-widest hover:bg-slate-900 hover:text-white hover:border-slate-900"
                            >
                              Voir détails offre
                            </Link>

                          </div>

                        </div>

                      </motion.div>
                    );
                  }
                )}

              </div>

              {/* ==================================================
                  PAGINATION
              ================================================== */}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 mt-14 flex-wrap">

                  {/* PRÉCÉDENT */}

                  <button
                    onClick={() =>
                      changePage(
                        Math.max(
                          currentPage - 1,
                          1
                        )
                      )
                    }
                    disabled={
                      currentPage === 1
                    }
                    className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {/* PAGES */}

                  {[
                    ...Array(totalPages),
                  ].map((_, index) => {

                    const page =
                      index + 1;

                    return (
                      <button
                        key={page}
                        onClick={() =>
                          changePage(page)
                        }
                        className={`w-11 h-11 rounded-xl font-black text-sm transition-all ${
                          currentPage === page
                            ? "bg-blue-600 text-white"
                            : "bg-white border border-slate-200 text-slate-500 hover:bg-blue-50"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  {/* SUIVANT */}

                  <button
                    onClick={() =>
                      changePage(
                        Math.min(
                          currentPage + 1,
                          totalPages
                        )
                      )
                    }
                    disabled={
                      currentPage ===
                      totalPages
                    }
                    className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>

                </div>
              )}

            </motion.div>

          ) : (

            /* ==================================================
               AUCUN RÉSULTAT
            ================================================== */

            <motion.div
              key="empty"
              initial={{
                opacity: 0,
              }}
              animate={{
                opacity: 1,
              }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >

              <div className="bg-white p-12 rounded-[3rem] shadow-xl shadow-blue-900/5 border border-slate-100 max-w-md">

                <Search
                  size={48}
                  className="text-slate-200 mx-auto mb-6"
                />

                <h3 className="font-bold text-2xl mb-3 text-slate-900">
                  Aucune offre disponible
                </h3>

                <p className="text-slate-400 text-sm">
                  Nous n'avons trouvé aucune
                  offre correspondant à vos
                  critères actuels.
                </p>

              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </div>

      {/* ======================================================
          TÉMOIGNAGES
      ====================================================== */}

      <Temoignage />

    </div>
  );
};

export default HomePageCallPaI; 