
import { useState } from "react";
import { motion } from "framer-motion";
import {
  MessageCircle,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
} from "lucide-react";

const offices = [
  {
    country: "Côte d'Ivoire",
    city: "Abidjan, Cocody",
    address: "Cocody, Abidjan, Côte d'Ivoire",
    phone: "+225 05 96 13 20 58",
    whatsapp: "2250596132058",
    email: "contact@goorco.com",
  },
  {
    country: "Maroc",
    city: "Casablanca, Maarif",
    address: "Maarif, Casablanca, Maroc",
    phone: "+212 6 00 00 00 00",
    whatsapp: "212600000000",
    email: "contact@goorco.com",
  },
];

const Contact = () => {
  const [selectedOffice, setSelectedOffice] = useState(0);

  const activeOffice = offices[selectedOffice];

  // URL Google Maps intégrée
  const mapUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    activeOffice.address
  )}&output=embed`;

  // URL Google Maps pour ouvrir l'itinéraire
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    activeOffice.address
  )}`;

  return (
    <div className="min-h-screen bg-[#f7f8fa] pb-20 font-poppins">

      {/* HERO */}
      <section className="bg-[#071A2B] px-6 py-16 text-center text-white">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-montserrat text-3xl font-black uppercase tracking-tight sm:text-4xl"
        >
          Contactez{" "}
          <span className="text-orange-500">l'Équipe</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mx-auto mt-4 max-w-xl text-sm font-light text-slate-300 sm:text-base"
        >
          Une question ? Un besoin de personnel ?
          Nos équipes à Abidjan et Casablanca vous répondent.
        </motion.p>
      </section>

      {/* BUREAUX ET CARTE */}
      <div className="mx-auto -mt-10 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3 lg:gap-8">

          {/* LISTE DES BUREAUX */}
          <div className="space-y-5 lg:col-span-1">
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
                className={`cursor-pointer rounded-2xl border bg-white p-5 shadow-sm outline-none transition-all duration-300 sm:p-6 ${
                  selectedOffice === index
                    ? "border-orange-500 shadow-md ring-2 ring-orange-500/10"
                    : "border-slate-200 hover:shadow-md"
                }`}
              >
                <div className="mb-4 inline-block rounded-full bg-[#071A2B] px-3 py-1 text-[10px] font-bold uppercase text-white">
                  Bureau {office.country}
                </div>

                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-[#071A2B] sm:text-xl">
                  <MapPin
                    className="shrink-0 text-orange-500"
                    size={19}
                  />
                  {office.city}
                </h3>

                <div className="mb-6 space-y-3">
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Phone
                      size={16}
                      className="shrink-0 text-orange-500"
                    />
                    <span>{office.phone}</span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <Mail
                      size={16}
                      className="shrink-0 text-orange-500"
                    />
                    <span>{office.email}</span>
                  </div>
                </div>

                <a
                  href={`https://wa.me/${office.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-sm font-bold text-white shadow-lg shadow-green-500/10 transition-all hover:bg-[#20ba5a] active:scale-95"
                >
                  <MessageCircle size={20} />
                  WHATSAPP {office.country.toUpperCase()}
                </a>

                {selectedOffice === index && (
                  <div className="mt-4 text-center text-xs font-semibold text-orange-600">
                    <MapPin size={13} className="mr-1 inline" />
                    Localisation affichée sur la carte
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* CARTE GOOGLE MAPS */}
          <motion.div
            key={selectedOffice}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:col-span-2"
          >
            {/* EN-TÊTE */}
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
              <div className="min-w-0">
                <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Notre localisation
                </div>

                <h3 className="flex items-center gap-2 text-base font-bold text-[#071A2B] sm:text-lg">
                  <MapPin
                    size={18}
                    className="shrink-0 text-orange-500"
                  />
                  <span className="truncate">
                    {activeOffice.city}
                  </span>
                </h3>
              </div>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex shrink-0 items-center gap-2 text-xs font-semibold text-orange-600 hover:text-orange-700 sm:text-sm"
              >
                <ExternalLink size={16} />
                <span className="hidden sm:inline">
                  Itinéraire
                </span>
              </a>
            </div>

            {/* GOOGLE MAPS */}
            <div className="relative h-[350px] w-full bg-slate-100 sm:h-[450px] lg:h-[550px]">
              <iframe
                key={activeOffice.address}
                title={`Localisation bureau ${activeOffice.city}`}
                src={mapUrl}
                width="100%"
                height="100%"
                style={{
                  border: 0,
                  display: "block",
                }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full w-full"
              />
            </div>

            {/* PIED DE CARTE */}
            <div className="flex items-center justify-between gap-3 bg-white px-4 py-4">
              <div className="flex items-center gap-2 text-xs text-slate-500 sm:text-sm">
                <span className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
                Bureau {activeOffice.country}
              </div>

              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-orange-600 hover:underline sm:text-sm"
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
