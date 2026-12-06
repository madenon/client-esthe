
import { useState, useRef } from "react";
import {
  Heart,
  Zap,
  Search,
  Users,
  Briefcase,
  MapPin,
  ChevronLeft,
  ChevronRight,
  CalendarDays
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { jobOffers as initialOffers } from "../apis/datas";
import Temoignage from "./Temoignage";

// ============================================================
// HOME PAGE - GOORCO
// Nouvelle identité : Beige / Orange / Bleu / Vert
// ============================================================

const HomePage = () => {
  const [activeZone, setActiveZone] = useState(null);
  const [activeCat, setActiveCat] = useState("Tous");
  const [userRole, setUserRole] = useState("Candidat");
  const [searchQuery, setSearchQuery] = useState("");
  const [offers, setOffers] = useState(initialOffers);
  const [serviceFilter, setServiceFilter] = useState("Tous");

  const [searchParams, setSearchParams] = useSearchParams();

  // ==========================================================
  // PAGINATION
  // ==========================================================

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
    sessionStorage.setItem("lastPage", page.toString());
    setSearchParams({ page: page.toString() });
    setTimeout(scrollToResults, 100);
  };

  // ==========================================================
  // FILTRES
  // ==========================================================

  const handleZoneChange = (zone) => {
    const newZone = activeZone === zone ? null : zone;
    setActiveZone(newZone);
    changePage(1);
  };

  const handleServiceChange = (value) => {
    setServiceFilter(value);
    changePage(1);
  };

  // ==========================================================
  // FAVORIS
  // ==========================================================

  const toggleFavorite = (id) => {
    setOffers(
      offers.map((offer) => {
        if (offer.id === id) {
          return {
            ...offer,
            isFavorite: !offer.isFavorite,
            likes: offer.isFavorite
              ? offer.likes - 1
              : offer.likes + 1,
          };
        }
        return offer;
      }),
    );
  };

  // ==========================================================
  // FILTRAGE DES OFFRES
  // ==========================================================

  const filteredOffers = offers.filter((offer) => {
    const matchZone = activeZone
      ? offer.zone.trim() === activeZone.trim()
      : true;

    const matchCat =
      activeCat === "Tous" || offer.category === activeCat;

    const query = searchQuery.toLowerCase();

    const matchSearch =
      offer.title.toLowerCase().includes(query) ||
      offer.description.toLowerCase().includes(query) ||
      offer.location.toLowerCase().includes(query) ||
      offer.category.toLowerCase().includes(query);

    const content = `
      ${offer.title}
      ${offer.description}
      ${offer.category}
      ${offer.location}
    `.toLowerCase();

    const matchService =
      serviceFilter === "Tous" ||
      (serviceFilter === "Travail" &&
        (content.includes("travail") ||
          content.includes("emploi") ||
          content.includes("recrutement"))) ||
      (serviceFilter === "Coiffeur" &&
        (content.includes("coiffeur") ||
          content.includes("coiffeuse"))) ||
      (serviceFilter === "Esthéticienne" &&
        (content.includes("esthétique") ||
          content.includes("esthéticienne"))) ||
      (serviceFilter === "Barbier" &&
        (content.includes("barbier") ||
          content.includes("barber"))) ||
      (serviceFilter === "Apprenant" &&
        (content.includes("apprenti") ||
          content.includes("stagiaire") ||
          content.includes("formation"))) ||
      (serviceFilter === "Formation" &&
        (content.includes("formation") ||
          content.includes("centre"))) ||
      (serviceFilter === "Gérance Libre" &&
        (content.includes("gérance libre") ||
          content.includes("gerance libre"))) ||
      (serviceFilter === "Vente Salon" &&
        (content.includes("vente salon") ||
          content.includes("fonds de commerce")));

    return matchZone && matchCat && matchSearch && matchService;
  });

  // ==========================================================
  // PAGINATION DES RÉSULTATS
  // ==========================================================

  const indexOfLastOffer = currentPage * offersPerPage;
  const indexOfFirstOffer = indexOfLastOffer - offersPerPage;

  const currentOffers = filteredOffers.slice(
    indexOfFirstOffer,
    indexOfLastOffer
  );

  const totalPages = Math.ceil(
    filteredOffers.length / offersPerPage
  );

  // ==========================================================
  // FILTRES SERVICES
  // ==========================================================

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

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="
      bg-[#FFFDF8]
      min-h-screen
      font-poppins
      pb-20
      text-[#263238]
      relative
    ">

      {/* ======================================================
          SECTION RECHERCHE ET PRÉSENTATION
      ====================================================== */}

      <section className="px-4 py-8 text-center">

        <div className="max-w-5xl mx-auto">

          {/* ESPACES UTILISATEURS */}

          <div className="
            flex
            items-center
            justify-center
            gap-4
            mb-8
            flex-wrap
          ">

            {/* ESPACE CANDIDAT */}

            <button
              className={`
                flex items-center gap-2
                px-5 py-3
                rounded-full
                text-[11px]
                font-black
                uppercase
                tracking-widest
                transition-all
                shadow-sm
                ${
                  userRole === "Candidat"
                    ? "bg-[#1870C0] text-white shadow-lg shadow-blue-900/10"
                    : "bg-white text-[#64748B] border border-[#E8D8B8] hover:border-[#1870C0] hover:text-[#1870C0]"
                }
              `}
              onClick={() => setUserRole("Candidat")}
            >
              <Users size={16} />

              <Link to="/espace-candidat">
                Espace Candidat
              </Link>
            </button>

            {/* ESPACE RECRUTEUR */}

            <button
              className={`
                flex items-center gap-2
                px-5 py-3
                rounded-full
                text-[11px]
                font-black
                uppercase
                tracking-widest
                transition-all
                shadow-sm
                ${
                  userRole === "Employeur"
                    ? "bg-[#F87818] text-white shadow-lg shadow-orange-900/10"
                    : "bg-white text-[#64748B] border border-[#E8D8B8] hover:border-[#F87818] hover:text-[#F87818]"
                }
              `}
              onClick={() => setUserRole("Employeur")}
            >
              <Briefcase size={16} />

              <Link to="/espace-recruteur">
                Espace Recruteur
              </Link>
            </button>

          </div>

          {/* TITRE GOORCO */}

          <h2 className="
            text-3xl
            md:text-5xl
            font-black
            mb-4
            tracking-tight
          ">
            <span className="text-[#F87818]">Goor</span>
            <span className="text-[#1870C0]">co</span>
            <span className="text-[#10B040]">.com</span>
          </h2>

          <p className="
            text-[#64748B]
            text-sm
            md:text-base
            font-medium
            mb-8
          ">
            Coiffure • Esthétique • Opportunités
          </p>

          {/* ==================================================
              ZONE GÉOGRAPHIQUE
          ================================================== */}

          <div className="
            flex flex-col
            md:flex-row
            items-center
            gap-4
            max-w-2xl
            mx-auto
            mb-10
          ">

            <div className="
              flex
              bg-[#E8D8B8]/40
              p-1.5
              rounded-2xl
              shadow-sm
              w-full
              md:flex-1
              border
              border-[#E8D8B8]
            ">

              {["Abidjan", "Intérieur"].map((zone) => (
                <button
                  key={zone}
                  onClick={() => handleZoneChange(zone)}
                  className={`
                    flex-1
                    py-3
                    rounded-xl
                    font-bold
                    text-[11px]
                    uppercase
                    tracking-widest
                    transition-all
                    ${
                      activeZone === zone
                        ? "bg-[#1870C0] text-white shadow-md"
                        : "text-[#64748B] hover:bg-white hover:text-[#F87818]"
                    }
                  `}
                >
                  {zone}
                </button>
              ))}

            </div>

          </div>

          {/* ==================================================
              FILTRE SERVICES
          ================================================== */}

          <div className="
            flex flex-col
            gap-3
            max-w-md
            mx-auto
            mb-4
          ">

            <div>
              <span className="
                text-sm
                font-black
                text-[#1870C0]
                uppercase
                tracking-wider
              ">
                Je cherche
              </span>
            </div>

            <select
              value={serviceFilter}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="
                w-full
                bg-white
                border
                border-[#E8D8B8]
                rounded-2xl
                px-4
                py-4
                text-sm
                font-bold
                text-[#263238]
                shadow-sm
                focus:outline-none
                focus:border-[#F87818]
                focus:ring-2
                focus:ring-[#F87818]/10
                transition-all
              "
            >
              {serviceFilters.map((filter) => (
                <option key={filter} value={filter}>
                  {`   ${filter}`}
                </option>
              ))}
            </select>

          </div>

        </div>

      </section>

      {/* ======================================================
          LISTE DES OFFRES
      ====================================================== */}

      <div
        ref={resultsSectionRef}
        className="max-w-6xl mx-auto px-4"
      >

        <AnimatePresence mode="wait">

          {currentOffers.length > 0 ? (

            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >

              {/* GRILLE DES OFFRES */}

              <div className="
                grid
                grid-cols-1
                md:grid-cols-2
                lg:grid-cols-2
                gap-6
                md:gap-8
              ">

                {currentOffers.map((offer) => (

                  <motion.div
                    layout
                    key={offer.id}
                    className="
                      bg-white
                      rounded-[2rem]
                      border
                      border-[#E8D8B8]/70
                      shadow-sm
                      overflow-hidden
                      group
                      hover:shadow-xl
                      hover:border-[#E8D8B8]
                      transition-all
                      duration-500
                      text-[#263238]
                      flex flex-col
                    "
                  >

                    {/* ==================================================
                        EN-TÊTE DE LA CARTE
                    ================================================== */}

                    <div className="
                      bg-[#FFF8EA]
                      relative
                      flex flex-col
                      items-center
                      overflow-hidden
                      w-full
                    ">

                      {/* URGENT */}

                      {offer.isUrgent && (
                        <div className="
                          w-full
                          bg-[#E10600]
                          text-white
                          py-3
                          flex
                          items-center
                          justify-center
                          gap-2
                          text-sm
                          md:text-base
                          font-black
                          uppercase
                          tracking-widest
                          shadow-inner
                        ">
                          <span>URGENT</span>

                          <Zap
                            size={20}
                            fill="currentColor"
                            className="animate-pulse"
                          />
                        </div>
                      )}

                      {/* FAVORIS */}

                      <div className={`
                        absolute
                        right-4
                        bg-white/95
                        px-3
                        py-2
                        rounded-full
                        shadow-sm
                        flex items-center gap-2
                        text-[#64748B]
                        border border-[#E8D8B8]
                        z-10
                        ${offer.isUrgent ? "top-16" : "top-4"}
                      `}>

                        <Heart
                          size={15}
                          onClick={() => toggleFavorite(offer.id)}
                          className={`
                            transition-all
                            duration-300
                            cursor-pointer
                            ${
                              offer.isFavorite
                                ? "text-[#F87818] fill-[#F87818] scale-110"
                                : "text-[#94A3B8] group-hover:text-[#F87818]"
                            }
                          `}
                        />

                        <span className={`
                          text-xs
                          font-black
                          tracking-tighter
                          ${
                            offer.isFavorite
                              ? "text-[#F87818]"
                              : "text-[#64748B]"
                          }
                        `}>
                          {offer.likes}
                        </span>

                      </div>

                      {/* BADGE FAVORI */}

                      {offer.isFavorite && (
                        <div className={`
                          absolute
                          left-4
                          bg-[#F87818]/10
                          text-[#F87818]
                          px-3
                          py-1.5
                          rounded-full
                          text-[10px]
                          font-black
                          uppercase
                          tracking-wider
                          flex items-center gap-1
                          shadow-sm
                          border border-[#F87818]/20
                          z-10
                          ${offer.isUrgent ? "top-16" : "top-4"}
                        `}>

                          <Heart size={11} fill="currentColor" />

                          Favori

                        </div>
                      )}

                      {/* LOGO GOORCO */}

                      <div className={`
                        py-10
                        text-center
                        ${offer.isUrgent ? "pt-8 pb-10" : "py-12"}
                      `}>

                        <h2 className="
                          text-4xl
                          font-black
                          tracking-tight
                        ">
                          <span className="text-[#F87818]">
                            Goor
                          </span>

                          <span className="text-[#1870C0]">
                            co
                          </span>
                        </h2>

                        <div className="
                          flex
                          justify-center
                          gap-1.5
                          mt-2
                        ">
                          <span className="w-2 h-2 rounded-full bg-[#F87818]" />
                          <span className="w-2 h-2 rounded-full bg-[#1870C0]" />
                          <span className="w-2 h-2 rounded-full bg-[#10B040]" />
                        </div>

                      </div>

                    </div>

                    {/* ==================================================
                        CONTENU DE LA CARTE
                    ================================================== */}

                    <div className="
                      p-6
                      md:p-7
                      flex flex-col
                      flex-grow
                    ">

                      {/* CATÉGORIE ET DISPONIBILITÉ */}

                      <div className="
                        flex
                        items-center
                        justify-between
                        mb-4
                        gap-2
                        flex-wrap
                      ">

                        <div className="
                          flex
                          gap-2
                          flex-wrap
                        ">

                          {/* CATÉGORIE */}

                          <span className="
                            bg-[#E8D8B8]/40
                            text-[#64748B]
                            px-3
                            py-1.5
                            rounded-lg
                            text-[10px]
                            font-black
                            uppercase
                            tracking-wider
                          ">
                            {offer.category}
                          </span>

                          {/* DISPONIBILITÉ */}

                          <span className={`
                            px-3
                            py-1.5
                            rounded-lg
                            text-[10px]
                            font-black
                            uppercase
                            tracking-wider
                            flex
                            items-center
                            gap-1.5
                            ${
                              offer.isDisponible !== false
                                ? "bg-[#10B040]/10 text-[#10933A]"
                                : "bg-red-50 text-red-600"
                            }
                          `}>

                            <span className={`
                              w-1.5
                              h-1.5
                              rounded-full
                              ${
                                offer.isDisponible !== false
                                  ? "bg-[#10B040] animate-pulse"
                                  : "bg-red-500"
                              }
                            `}></span>

                            {offer.isDisponible !== false
                              ? "Disponible"
                              : "Indisponible"}

                          </span>

                        </div>

                        {/* RÉMUNÉRATION */}

                        <span className="
                          text-[#F87818]
                          font-black
                          text-sm
                        ">
                          {offer.salary}
                        </span>

                      </div>

                      {/* TITRE */}

                      <h3 className="
                        font-black
                        text-[18px]
                        mb-3
                        leading-snug
                        text-[#263238]
                        group-hover:text-[#1870C0]
                        transition-colors
                      ">
                        {offer.title}
                      </h3>

                      {/* LOCALISATION */}

                      <div className="
                        flex
                        items-center
                        gap-1.5
                        mb-4
                      ">

                        <MapPin
                          size={15}
                          className="text-[#F87818]"
                        />

                        <span className="
                          text-[12px]
                          font-bold
                          uppercase
                          text-[#64748B]
                        ">
                          {offer.location}
                        </span>

                      </div>

                      {/* DESCRIPTION */}

                      <p className="
                        text-[#64748B]
                        text-[13px]
                        leading-relaxed
                        line-clamp-2
                        mb-6
                      ">
                        {offer.description}
                      </p>

                      {/* ==================================================
                          IMAGE ET INFORMATIONS
                      ================================================== */}

                      <div className="mt-auto">

                        {/* IMAGE DE L'OFFRE */}

                        {offer?.img && (
                          <div className="
                            w-full
                            mb-5
                            overflow-hidden
                            rounded-2xl
                            bg-[#FFF8EA]
                          ">
                            <img
                              src={offer.img}
                              alt={offer.title}
                              className="
                                w-full
                                h-52
                                object-cover
                                rounded-2xl
                                transition-transform
                                duration-500
                                group-hover:scale-[1.02]
                              "
                            />
                          </div>
                        )}

                        {/* DATE DE PUBLICATION */}

                        <div className="
                          flex
                          items-center
                          justify-between
                          mb-5
                        ">

                          <span className="
                            text-[11px]
                            font-black
                            uppercase
                            tracking-[2px]
                            text-[#94A3B8]
                          ">
                            Publié le
                          </span>

                          <div className="
                            flex
                            items-center
                            gap-2
                          ">

                            <CalendarDays
                              size={14}
                              className="text-[#1870C0]"
                            />

                            <span className="
                              bg-[#E8D8B8]/30
                              text-[#475569]
                              px-3
                              py-1.5
                              rounded-xl
                              text-[11px]
                              font-extrabold
                              border
                              border-[#E8D8B8]
                            ">
                              {offer.date}
                            </span>

                          </div>

                        </div>

                        {/* BOUTON DÉTAILS */}

                        <Link
                          to={`/offre/${offer.id}`}
                          className="
                            flex
                            items-center
                            justify-center
                            gap-2
                            w-full
                            bg-[#F87818]
                            border-2
                            border-[#F87818]
                            text-white
                            font-black
                            py-3.5
                            rounded-2xl
                            transition-all
                            duration-300
                            text-[12px]
                            uppercase
                            tracking-widest
                            hover:bg-[#1870C0]
                            hover:border-[#1870C0]
                            hover:shadow-lg
                          "
                        >
                          Voir détails offre
                        </Link>

                      </div>

                    </div>

                  </motion.div>

                ))}

              </div>

              {/* ==================================================
                  PAGINATION
              ================================================== */}

              {totalPages > 1 && (

                <div className="
                  flex
                  items-center
                  justify-center
                  gap-3
                  mt-14
                  flex-wrap
                ">

                  {/* PRÉCÉDENT */}

                  <button
                    onClick={() =>
                      changePage(Math.max(currentPage - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="
                      w-11
                      h-11
                      rounded-xl
                      bg-white
                      border
                      border-[#E8D8B8]
                      text-[#1870C0]
                      flex
                      items-center
                      justify-center
                      hover:bg-[#E8D8B8]/30
                      disabled:opacity-40
                      transition-all
                    "
                  >
                    <ChevronLeft size={18} />
                  </button>

                  {/* NUMÉROS */}

                  {[...Array(totalPages)].map((_, index) => (

                    <button
                      key={index}
                      onClick={() => changePage(index + 1)}
                      className={`
                        w-11
                        h-11
                        rounded-xl
                        font-black
                        text-sm
                        transition-all
                        ${
                          currentPage === index + 1
                            ? "bg-[#1870C0] text-white shadow-lg shadow-blue-900/10"
                            : "bg-white border border-[#E8D8B8] text-[#64748B] hover:bg-[#FFF8EA] hover:text-[#F87818]"
                        }
                      `}
                    >
                      {index + 1}
                    </button>

                  ))}

                  {/* SUIVANT */}

                  <button
                    onClick={() =>
                      changePage(Math.min(currentPage + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="
                      w-11
                      h-11
                      rounded-xl
                      bg-white
                      border
                      border-[#E8D8B8]
                      text-[#1870C0]
                      flex
                      items-center
                      justify-center
                      hover:bg-[#E8D8B8]/30
                      disabled:opacity-40
                      transition-all
                    "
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
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="
                flex
                flex-col
                items-center
                justify-center
                py-20
                text-center
              "
            >

              <div className="
                bg-white
                p-10
                md:p-12
                rounded-[2.5rem]
                shadow-sm
                border
                border-[#E8D8B8]
                max-w-md
                w-full
              ">

                <div className="
                  w-20
                  h-20
                  rounded-full
                  bg-[#E8D8B8]/30
                  flex
                  items-center
                  justify-center
                  mx-auto
                  mb-6
                ">

                  <Search
                    size={38}
                    className="text-[#1870C0]"
                  />

                </div>

                <h3 className="
                  font-black
                  text-2xl
                  mb-3
                  text-[#263238]
                ">
                  Aucun résultat
                </h3>

                <p className="
                  text-[#64748B]
                  text-sm
                  leading-relaxed
                ">
                  Nous n'avons trouvé aucune offre correspondant
                  à vos critères actuels.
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

export default HomePage;
