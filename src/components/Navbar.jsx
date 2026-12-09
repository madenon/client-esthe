
import { useState } from "react";
import {
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Settings,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const navigate = useNavigate();

  const {
    user,
    isAuthenticated,
    logout,
    isLoading,
  } = useAuth();

  // Navigation
  const navLinks = [
    { name: "Accueil", href: "/" },
    { name: "Rendez-vous", href: "/blog" },
    { name: "G-market", href: "/espace-de-vente" },
    { name: "À propos", href: "/a-propos" },
    { name: "Contact", href: "/contact" },
  ];

  // Fermer les menus
  const closeMenus = () => {
    setIsOpen(false);
    setIsUserMenuOpen(false);
  };

  // Déconnexion
  const handleLogout = async () => {
    closeMenus();

    try {
      await logout();
    } finally {
      navigate("/");
    }
  };

  // Nom utilisateur
  const displayName =
    user?.name ||
    user?.username ||
    user?.email ||
    "Mon compte";

  return (
    <>
      <nav
        className="
          sticky top-0 z-50
          bg-[#FFFDF8]
          font-montserrat
          text-[#263238]
          border-b border-[#E8D8B8]/70
          shadow-sm
          isolation-auto
        "
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">

          <div className="flex justify-between items-center h-20">

            {/* LOGO */}
            <Link
              to="/"
              onClick={closeMenus}
              className="flex items-center gap-4 cursor-pointer group min-w-0"
            >
              <div
                className="
                  relative flex items-center justify-center
                  w-12 h-12 shrink-0
                  rounded-xl
                  bg-[#E8D8B8]/40
                  border border-[#E8D8B8]
                  shadow-sm
                "
              >
                <img
                  src="/logis.jpeg"
                  alt="Logo Goorco Cosmétique"
                  className="
                    w-10 h-10 object-contain
                    transition-transform duration-300
                    group-hover:scale-110
                  "
                />

                <div
                  className="
                    absolute -top-1 -right-1
                    w-3 h-3
                    bg-[#10B040]
                    rounded-full
                    border-2 border-[#FFFDF8]
                    shadow-sm
                  "
                />
              </div>

              <div className="flex flex-col justify-center min-w-0">

                <div className="flex items-center gap-1.5">
                  <span className="font-black text-2xl tracking-tighter leading-none">
                    <span className="text-[#F87818]">Goor</span>
                    <span className="text-[#1870C0]">co</span>
                  </span>

                  <span className="text-[#10B040] font-black text-2xl leading-none">
                    .com
                  </span>
                </div>

                <div className="flex items-center gap-1 mt-1">
                  <span
                    className="
                      text-[9px] font-semibold
                      text-[#64748B]
                      uppercase tracking-[0.15em]
                      leading-none whitespace-nowrap
                    "
                  >
                    Coiffure{" "}
                    <span className="text-[#F87818]">•</span>{" "}
                    Esthétique{" "}
                    <span className="text-[#10B040]">•</span>{" "}
                    Opportunités
                  </span>
                </div>

              </div>
            </Link>

            {/* NAVIGATION DESKTOP */}
            <div
              className="
                hidden md:flex
                items-center
                gap-6 lg:gap-8
                text-[#263238]
              "
            >
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  onClick={closeMenus}
                  className="
                    relative py-2
                    text-sm uppercase font-semibold
                    hover:text-[#F87818]
                    transition-colors duration-200
                    group whitespace-nowrap
                  "
                >
                  {link.name}

                  <span
                    className="
                      absolute bottom-0 left-0
                      w-0 h-0.5
                      bg-[#F87818]
                      rounded-full
                      transition-all duration-300
                      group-hover:w-full
                    "
                  />
                </Link>
              ))}

              {/* NON CONNECTÉ */}
              {!isLoading && !isAuthenticated && (
                <Link
                  to="/login"
                  onClick={closeMenus}
                  className="
                    flex items-center gap-2
                    px-5 py-2.5
                    text-sm font-semibold
                    text-[#1870C0]
                    border border-[#1870C0]/30
                    rounded-lg
                    hover:bg-[#1870C0]
                    hover:text-white
                    hover:border-[#1870C0]
                    transition-all duration-200
                  "
                >
                  <User size={17} />
                  Se connecter
                </Link>
              )}

              {/* UTILISATEUR CONNECTÉ */}
              {!isLoading && isAuthenticated && (
                <div className="relative">

                  <button
                    type="button"
                    onClick={() =>
                      setIsUserMenuOpen((previous) => !previous)
                    }
                    aria-expanded={isUserMenuOpen}
                    aria-haspopup="menu"
                    className="
                      flex items-center gap-3
                      px-3 py-2
                      rounded-xl
                      hover:bg-[#E8D8B8]/40
                      transition-all
                    "
                  >
                    {user?.photo ? (
                      <img
                        src={user.photo}
                        alt={displayName}
                        className="
                          w-9 h-9 rounded-full
                          object-cover
                          border-2 border-[#E8D8B8]
                        "
                      />
                    ) : (
                      <div
                        className="
                          w-9 h-9 rounded-full
                          bg-[#1870C0] text-white
                          flex items-center justify-center
                        "
                      >
                        <User size={17} />
                      </div>
                    )}

                    <span
                      className="
                        max-w-[130px] truncate
                        text-sm font-semibold
                        text-[#263238]
                      "
                    >
                      {displayName}
                    </span>

                    <ChevronDown
                      size={17}
                      className={`
                        text-[#64748B]
                        transition-transform duration-200
                        ${isUserMenuOpen ? "rotate-180" : ""}
                      `}
                    />
                  </button>

                  {/* DROPDOWN */}
                  {isUserMenuOpen && (
                    <div
                      className="
                        absolute right-0 top-full mt-2
                        w-56
                        bg-white
                        border border-[#E8D8B8]
                        rounded-xl shadow-xl
                        overflow-hidden z-[100]
                      "
                      role="menu"
                    >
                      <div
                        className="
                          px-4 py-3
                          border-b border-[#E8D8B8]/70
                          bg-[#FFF8EA]
                        "
                      >
                        <p className="text-sm font-semibold text-[#263238] truncate">
                          {displayName}
                        </p>

                        {user?.role && (
                          <p className="text-xs text-[#1870C0] capitalize mt-1">
                            {user.role}
                          </p>
                        )}
                      </div>

                      <Link
                        to="/profile"
                        onClick={closeMenus}
                        role="menuitem"
                        className="
                          flex items-center gap-3
                          px-4 py-3 text-sm font-medium
                          text-[#475569]
                          hover:text-[#1870C0]
                          hover:bg-[#E8D8B8]/30
                        "
                      >
                        <User size={18} />
                        Mon profil
                      </Link>

                      <Link
                        to="/settings"
                        onClick={closeMenus}
                        role="menuitem"
                        className="
                          flex items-center gap-3
                          px-4 py-3 text-sm font-medium
                          text-[#475569]
                          hover:text-[#1870C0]
                          hover:bg-[#E8D8B8]/30
                        "
                      >
                        <Settings size={18} />
                        Paramètres
                      </Link>

                      <button
                        type="button"
                        onClick={handleLogout}
                        role="menuitem"
                        className="
                          flex items-center gap-3
                          w-full px-4 py-3
                          text-sm font-medium
                          text-red-500
                          hover:text-red-600
                          hover:bg-red-50
                          border-t border-[#E8D8B8]/70
                        "
                      >
                        <LogOut size={18} />
                        Déconnexion
                      </button>
                    </div>
                  )}

                </div>
              )}
            </div>

            {/* BOUTON MOBILE */}
            <div className="md:hidden shrink-0">

              <button
                type="button"
                onClick={() => setIsOpen((previous) => !previous)}
                aria-label={
                  isOpen ? "Fermer le menu" : "Ouvrir le menu"
                }
                aria-expanded={isOpen}
                className="
                  p-2
                  text-[#1870C0]
                  hover:text-[#F87818]
                  transition-colors
                "
              >
                {isOpen ? (
                  <X size={30} />
                ) : (
                  <Menu size={30} />
                )}
              </button>

            </div>

          </div>
        </div>
      </nav>

      {/* OVERLAY MOBILE */}
      {isOpen && (
        <div
          className="
            fixed inset-0
            bg-[#263238]/40
            backdrop-blur-sm
            z-[100]
            md:hidden
          "
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR MOBILE */}
      <aside
        className={`
          fixed inset-y-0 left-0
          h-[100dvh]
          w-[85%] max-w-80
          bg-[#FFF8EA]
          transform
          ${
            isOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }
          transition-transform
          duration-300
          ease-in-out
          z-[110]
          shadow-2xl
          md:hidden
          border-r border-[#E8D8B8]
          overflow-y-auto
          overscroll-contain
        `}
        aria-hidden={!isOpen}
      >

        <div className="p-6 sm:p-8 min-h-full flex flex-col">

          {/* HEADER MOBILE */}
          <div
            className="
              flex justify-between items-center
              mb-10
            "
          >
            <span
              className="
                font-bold text-xl
                text-[#F87818]
                uppercase tracking-widest
              "
            >
              Menu
            </span>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Fermer le menu"
              className="
                text-[#64748B]
                hover:text-[#F87818]
                transition-colors
              "
            >
              <X size={28} />
            </button>
          </div>

          {/* UTILISATEUR MOBILE */}
          {isAuthenticated && (
            <div
              className="
                mb-8 pb-6
                border-b border-[#E8D8B8]
              "
            >
              <div className="flex items-center gap-3">

                {user?.photo ? (
                  <img
                    src={user.photo}
                    alt={displayName}
                    className="
                      w-11 h-11
                      rounded-full
                      object-cover
                      border-2 border-[#E8D8B8]
                    "
                  />
                ) : (
                  <div
                    className="
                      w-11 h-11 rounded-full
                      bg-[#1870C0] text-white
                      flex items-center justify-center
                    "
                  >
                    <User size={20} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-[#263238] font-semibold truncate">
                    {displayName}
                  </p>

                  {user?.role && (
                    <p className="text-xs text-[#1870C0] capitalize">
                      {user.role}
                    </p>
                  )}
                </div>

              </div>

              <Link
                to="/profile"
                onClick={closeMenus}
                className="
                  flex items-center gap-3 mt-5
                  text-[#475569]
                  hover:text-[#1870C0]
                "
              >
                <User size={18} />
                Mon profil
              </Link>

              <Link
                to="/settings"
                onClick={closeMenus}
                className="
                  flex items-center gap-3 mt-4
                  text-[#475569]
                  hover:text-[#1870C0]
                "
              >
                <Settings size={18} />
                Paramètres
              </Link>
            </div>
          )}

          {/* NAVIGATION MOBILE */}
          <div className="flex flex-col space-y-6">

            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.href}
                onClick={closeMenus}
                className="
                  text-lg font-medium
                  text-[#263238]
                  hover:text-[#F87818]
                  border-b border-[#E8D8B8]/70
                  pb-2
                  transition-all
                "
              >
                {link.name}
              </Link>
            ))}

          </div>

          {/* AUTHENTIFICATION MOBILE */}
          <div
            className="
              mt-10 pt-6
              border-t border-[#E8D8B8]
            "
          >

            {!isLoading && !isAuthenticated && (
              <Link
                to="/login"
                onClick={closeMenus}
                className="
                  flex items-center justify-center gap-2
                  w-full px-4 py-3
                  bg-[#F87818] text-white
                  rounded-lg text-sm font-semibold
                  hover:bg-[#E96810]
                  shadow-sm transition-all
                "
              >
                <User size={18} />
                Se connecter
              </Link>
            )}

            {!isLoading && isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className="
                  flex items-center justify-center gap-2
                  w-full px-4 py-3
                  text-red-500
                  border border-red-200
                  rounded-lg
                  hover:bg-red-50
                  transition-all
                "
              >
                <LogOut size={18} />
                Déconnexion
              </button>
            )}

          </div>

          {/* SIGNATURE MOBILE */}
          <div
            className="
              mt-auto pt-12 pb-4
              text-center text-xs
              text-[#94A3B8]
              tracking-widest uppercase
            "
          >
            Goorco

            <div className="flex justify-center gap-2 mt-3">
              <span className="w-2 h-2 rounded-full bg-[#F87818]" />
              <span className="w-2 h-2 rounded-full bg-[#1870C0]" />
              <span className="w-2 h-2 rounded-full bg-[#10B040]" />
            </div>
          </div>

        </div>
      </aside>
    </>
  );
};

export default Navbar;
