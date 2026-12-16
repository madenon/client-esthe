
import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const WhatsAppFloat = () => {
  const phoneNumber = "2250596132058";
  const message =
    "Bonjour, je souhaite obtenir des informations sur Goorco.";

  return (
    <motion.a
      href={`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter Goorco sur WhatsApp"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      className="
        fixed bottom-6 right-6 z-[9999]
        flex items-center gap-3
        rounded-2xl
        bg-[#071A2B]
        border border-white/10
        pl-4 pr-3 py-3
        shadow-[0_12px_35px_rgba(7,26,43,0.25)]
        hover:shadow-[0_16px_40px_rgba(7,26,43,0.35)]
        transition-shadow duration-300
        group
      "
      style={{
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* Texte */}
      <div className="flex flex-col gap-1">
        <span className="text-white text-[12px] font-semibold tracking-wide">
          Parlons de votre projet
        </span>

        <span className="flex items-center gap-1.5 text-slate-400 text-[10px] font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
          Contactez-nous sur WhatsApp
        </span>
      </div>

      {/* Icône */}
      <div className="
        w-11 h-11 rounded-xl
        bg-[#25D366]
        flex items-center justify-center
        text-white
        shadow-sm
        group-hover:bg-[#20bd5a]
        transition-colors duration-300
      ">
        <MessageCircle size={22} strokeWidth={2.2} />
      </div>
    </motion.a>
  );
};

export default WhatsAppFloat;
