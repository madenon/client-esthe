
import { useState } from "react";
import { motion } from "framer-motion";
import {
  MessageCircle,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
} from "lucide-react";

const Contact = () => {
  // =====================================================
  // LOCALISATION DES BUREAUX
  // =====================================================

  const offices = [
    {
      country: "Côte d'Ivoire",
      city: "Abidjan, Cocody",
      phone: "+225 05 96 13 20 58",
      whatsapp: "2250596132058",
      color: "bg-orange-500",

      // Coordonnées Google Maps originales
      mapUrl:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15888.364405378772!2d-3.9877761!3d5.3484224!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xffc2f52077ef29d%3A0x6bba843343361bd4!2sCocody%2C%20Abidjan!5e0!3m2!1sfr!2sci!4v1716900000000!5m2!1sfr!2sci",

      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Cocody%2C+Abidjan%2C+C%C3%B4te+d%27Ivoire",
    },

    {
      country: "Maroc",
      city: "Casablanca, Maarif",
      phone: "+212 6 00 00 00 00",
      whatsapp: "212600000000",
      color: "bg-red-600",

      // Coordonnées Google Maps originales
      mapUrl:
        "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3323.8463567634346!2d-7.6324838!3d33.5833118!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xda7d297af0bf94d%3A0x4460f3ef0f94a8c!2sMaarif%2C%20Casablanca!5e0!3m2!1sfr!2sma!4v1716900000000!5m2!1sfr!2sma",

      googleMapsUrl:
        "https://www.google.com/maps/search/?api=1&query=Maarif%2C+Casablanca%2C+Maroc",
    },
  ];

  // =====================================================
  // ÉTAT DE LA CARTE
  // =====================================================

  const [selectedOffice, setSelectedOffice] = useState(0);

  const activeOffice = offices[selectedOffice];

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="bg-slate-50 min-h-screen font-poppins pb-20">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="bg-[#0f172a] py-16 px-6 text-center text-white">

        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="
            font-montserrat
            font-black
            text-3xl sm:text-4xl
            uppercase
            tracking-tighter
          "
        >
          Contactez{" "}
          <span className="text-blue-500">
            l'Équipe
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="
            text-slate-400
            mt-4
            max-w-xl
            mx-auto
            font-light
            text-sm sm:text-base
          "
        >
          Une question ? Un besoin de personnel ?
          Nos équipes à Abidjan et Casablanca vous répondent.
        </motion.p>

      </section>

      {/* =================================================
          BUREAUX ET CARTOGRAPHIE
      ================================================= */}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-10">

        <div className="
          grid
          grid-cols-1
          lg:grid-cols-3
          gap-6 lg:gap-8
          items-start
        ">

          {/* =============================================
              LISTE DES BUREAUX
          ============================================= */}

          <div className="lg:col-span-1 space-y-5">

            {offices.map((office, index) => (

              <motion.div
                key={office.country}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  delay: index * 0.2,
                  duration: 0.5,
                }}
                onClick={() => setSelectedOffice(index)}
                role="button"
                tabIndex={0}
                aria-pressed={selectedOffice === index}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedOffice(index);
                  }
                }}
                className={`
                  bg-white
                  rounded-2xl
                  shadow-sm
                  border
                  p-5 sm:p-6
                  cursor-pointer
                  transition-all duration-300
                  outline-none
                  ${
                    selectedOffice === index
                      ? "border-blue-500 ring-2 ring-blue-500/10 shadow-md"
                      : "border-slate-200 hover:shadow-md"
                  }
                `}
              >

                {/* PAYS */}

                <div className={`
                  inline-block
                  px-3 py-1
                  rounded-full
                  text-white
                  text-[10px]
                  font-bold
                  uppercase
                  mb-4
                  ${office.color}
                `}>
                  Bureau {office.country}
                </div>

                {/* VILLE */}

                <h3 className="
                  text-lg sm:text-xl
                  font-bold
                  text-slate-900
                  flex items-center
                  gap-2
                  mb-4
                ">
                  <MapPin
                    size={19}
                    className="text-blue-500 shrink-0"
                  />

                  {office.city}
                </h3>

                {/* INFORMATIONS */}

                <div className="space-y-3 mb-6">

                  <div className="
                    flex items-center
                    gap-3
                    text-slate-600
                    text-sm
                  ">
                    <Phone
                      size={16}
                      className="text-blue-500 shrink-0"
                    />

                    <span>{office.phone}</span>
                  </div>

                  <div className="
                    flex items-center
                    gap-3
                    text-slate-600
                    text-sm
                  ">
                    <Mail
                      size={16}
                      className="text-blue-500 shrink-0"
                    />

                    <span>contact@monoffre.ci</span>
                  </div>

                </div>

                {/* WHATSAPP */}

                <a
                  href={`https://wa.me/${office.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="
                    flex items-center
                    justify-center
                    gap-2
                    w-full
                    bg-[#25D366]
                    text-white
                    font-bold
                    text-sm
                    py-3
                    rounded-xl
                    hover:bg-[#20ba5a]
                    transition-all
                    active:scale-95
                    shadow-lg
                    shadow-green-500/10
                  "
                >
                  <MessageCircle size={20} />

                  WHATSAPP {office.country.toUpperCase()}
                </a>

                {/* SÉLECTION */}

                {selectedOffice === index && (
                  <div className="
                    mt-4
                    text-center
                    text-xs
                    text-blue-600
                    font-semibold
                  ">
                    <MapPin
                      size={13}
                      className="inline mr-1"
                    />
                    Localisation affichée sur la carte
                  </div>
                )}

              </motion.div>

            ))}

          </div>

          {/* =============================================
              CARTE GOOGLE MAPS
          ============================================= */}

          <motion.div
            key={selectedOffice}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="
              lg:col-span-2
              bg-white
              rounded-3xl
              shadow-sm
              border border-slate-200
              overflow-hidden
              min-w-0
            "
          >

            {/* HEADER CARTE */}

            <div className="
              flex items-center
              justify-between
              gap-3
              p-4 sm:p-5
              border-b border-slate-100
            ">

              <div className="min-w-0">

                <div className="
                  text-xs
                  text-slate-400
                  uppercase
                  font-bold
                  tracking-wider
                  mb-1
                ">
                  Notre localisation
                </div>

                <h3 className="
                  text-base sm:text-lg
                  font-bold
                  text-slate-900
                  flex items-center
                  gap-2
                ">
                  <MapPin
                    size={18}
                    className="text-blue-500 shrink-0"
                  />

                  <span className="truncate">
                    {activeOffice.city}
                  </span>
                </h3>

              </div>

              <a
                href={activeOffice.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  shrink-0
                  flex items-center
                  gap-2
                  text-blue-600
                  text-xs sm:text-sm
                  font-semibold
                  hover:text-blue-800
                "
              >
                <ExternalLink size={16} />

                <span className="hidden sm:inline">
                  Itinéraire
                </span>
              </a>

            </div>

            {/* IFRAME GOOGLE MAPS */}

            <div className="
              relative
              w-full
              h-[350px]
              sm:h-[450px]
              lg:h-[550px]
              bg-slate-100
            ">

              <iframe
                key={selectedOffice}
                title={`Localisation bureau ${activeOffice.city}`}
                src={activeOffice.mapUrl}
                width="100%"
                height="100%"
                style={{
                  border: 0,
                  display: "block",
                }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 w-full h-full"
              />

            </div>

            {/* FOOTER CARTE */}

            <div className="
              px-4 py-4
              flex items-center
              justify-between
              gap-3
              bg-white
            ">

              <div className="
                flex items-center
                gap-2
                text-slate-500
                text-xs sm:text-sm
              ">
                <span className="
                  w-2 h-2
                  rounded-full
                  bg-green-500
                  shrink-0
                " />

                Bureau {activeOffice.country}
              </div>

              <a
                href={activeOffice.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  text-blue-600
                  text-xs
                  sm:text-sm
                  font-semibold
                  hover:underline
                "
              >
                Voir sur Google Maps
              </a>

            </div>

          </motion.div>

        </div>

      </div>

    </div>
  );
};

export default Contact;
