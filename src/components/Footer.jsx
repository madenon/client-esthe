
import { FaPhoneAlt, FaMapMarkerAlt, FaFacebookF, FaTiktok } from 'react-icons/fa';
import { FaMailchimp } from 'react-icons/fa6';

const Footer = () => {
  return (
    <footer className="bg-[#071A2B] font-montserrat text-white pt-12 pb-6 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">

          {/* Section 1 : Identité & Réseaux sociaux */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3 group">
                <div className="relative p-1 rounded-lg shadow-lg">
                  <img
                    className="w-10 h-10 object-contain bg-[#071A2B] rounded-md p-1"
                    src="/hero.png"
                    alt="Logo Goorco"
                  />
                </div>

                <div className="flex flex-col">
                  <span className="font-black text-2xl tracking-tighter uppercase leading-none">
                    Goor<span className="text-orange-500">co</span>
                  </span>
                  <span className="text-[10px] text-orange-400 tracking-[0.2em] font-light uppercase">
                    Coiffure • Esthétique • Opportunité
                  </span>
                </div>
              </div>

              <p className="text-slate-400 text-sm max-w-sm leading-relaxed border-l-2 border-orange-500/40 pl-4">
                Votre plateforme de confiance pour les meilleures opportunités dans le secteur de la beauté.
              </p>
            </div>

            {/* Réseaux sociaux */}
            <div className="flex flex-col gap-4">
              <h3 className="text-white font-bold text-[10px] uppercase tracking-[0.2em]">
                Nous suivre
              </h3>

              <div className="flex gap-4">
                <a
                  href="https://www.facebook.com/share/1bRtYdaJPu/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook Goorco"
                  className="bg-slate-800 p-3 rounded-xl hover:bg-orange-500 hover:text-white transition-all duration-300 shadow-lg group"
                >
                  <FaFacebookF
                    size={18}
                    className="text-orange-500 group-hover:text-white transition-colors"
                  />
                </a>

                <a
                  href="https://vm.tiktok.com/ZS9FJm4k1LGQs-ShLLh/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="TikTok Goorco"
                  className="bg-slate-800 p-3 rounded-xl hover:bg-orange-500 hover:text-white transition-all duration-300 shadow-lg group"
                >
                  <FaTiktok
                    size={18}
                    className="text-orange-500 group-hover:text-white transition-colors"
                  />
                </a>
              </div>
            </div>
          </div>

          {/* Section 2 : Coordonnées des sièges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-2">

            {/* Siège Abidjan */}
            <div className="space-y-3">
              <h3 className="text-orange-500 font-bold text-sm uppercase tracking-widest">
                Abidjan
              </h3>

              <div className="flex items-center gap-3 group">
                <div className="bg-slate-800 p-2 rounded-full group-hover:bg-orange-500/20 transition-colors">
                  <FaPhoneAlt size={14} className="text-orange-500" />
                </div>
                <span className="text-sm font-medium">
                  +225 05 96 13 20 58
                </span>
              </div>

              <div className="flex items-center gap-3">
                <FaMapMarkerAlt size={14} className="text-slate-500" />
                <span className="text-xs text-slate-400 italic">
                  Côte d'Ivoire
                </span>
              </div>
            </div>

            {/* Siège Maroc */}
            <div className="space-y-3">
              <h3 className="text-orange-500 font-bold text-sm uppercase tracking-widest">
                Maroc
              </h3>

              <div className="flex items-center gap-3 group">
                <div className="bg-slate-800 p-2 rounded-full group-hover:bg-orange-500/20 transition-colors">
                  <FaPhoneAlt size={14} className="text-orange-500" />
                </div>
                <span className="text-sm font-medium">
                  +212 7 82 61 70 02
                </span>
              </div>

              <div className="flex items-center gap-3">
                <FaMailchimp size={14} className="text-slate-500" />
                <span className="text-xs text-slate-400 italic">
                  eleodedieu@gmail.com
                </span>
              </div>

              <div className="flex items-center gap-3">
                <FaMapMarkerAlt size={14} className="text-slate-500" />
                <span className="text-xs text-slate-400 italic">
                  Casablanca
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-12 pt-8 border-t border-slate-800/70 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-[10px] uppercase tracking-widest">
          <p>
            © {new Date().getFullYear()} Goorco. Réalisé avec excellence.
          </p>

          <div className="flex gap-6 font-bold">
            <a href="#" className="hover:text-orange-500 transition-colors">
              Confidentialité
            </a>
            <a href="#" className="hover:text-orange-500 transition-colors">
              Conditions
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
