import {
  User,
  FileText,
  Megaphone,
  ClipboardCheck,
  Store,
  Newspaper,
  PenSquare,
  Trash2,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Settings = () => {
  // ==========================================================
  // AUTH
  // ==========================================================

  const { user, isAdmin } = useAuth();

  // ==========================================================
  // ESPACE PROFESSIONNEL — regroupé par usage, pas par ordre
  // d'ajout, pour que l'utilisateur retrouve vite ce qu'il
  // cherche même quand la liste s'allonge.
  // ==========================================================

  const settingsGroups = [
    {
      label: "Profil",
      items: [
        {
          title: "Mon profil",
          description:
            "Vos informations professionnelles et votre présence publique sur Goorco.",
          icon: User,
          href: "/profile",
          accent: "text-blue-600 bg-blue-50",
        },
      ],
    },
    {
      label: "Activité commerciale",
      items: [
        {
          title: "Mes annonces",
          description:
            "Vos offres et opportunités professionnelles, publiées ou en attente.",
          icon: Megaphone,
          href: "/mes-annonces",
          accent: "text-amber-600 bg-amber-50",
        },
        {
          title: "Suivi des annonces",
          description:
            "L'état de validation de vos annonces par l'équipe Goorco.",
          icon: ClipboardCheck,
          href: "/annonces",
          accent: "text-amber-600 bg-amber-50",
        },
        {
          title: "Mes articles à vendre",
          description: "Les articles que vous proposez sur la marketplace.",
          icon: Store,
          href: "/marketplace",
          accent: "text-emerald-600 bg-emerald-50",
        },
      ],
    },
    {
      label: "Contenu",
      items: [
        {
          title: "Mes publications",
          description: "Les publications que vous avez partagées sur Goorco.",
          icon: FileText,
          href: "/mes-posts",
          accent: "text-violet-600 bg-violet-50",
        },
      ],
    },

    // ========================================================
    // ADMINISTRATION — BLOG
    // ========================================================

    ...(isAdmin
      ? [
          {
            label: "Administration",
            items: [
              {
                title: "Rédiger un article",
                description:
                  "Créez de nouveaux articles, vidéos et contenus pour le blog.",
                icon: PenSquare,
                href: "/blog-forms",
                accent: "text-slate-700 bg-slate-100",
              },
              {
                title: "Gérer le blog",
                description:
                  "Modifiez ou supprimez les articles, vidéos et contenus existants.",
                icon: Trash2,
                href: "/gestions-blog",
                accent: "text-slate-700 bg-slate-100",
              },
            ],
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#fafafa] text-slate-900">

      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="mx-auto max-w-5xl px-6 pb-8 pt-12">

        <div className="max-w-2xl">

          <p className="mb-3 text-sm font-medium text-blue-600">
            Espace professionnel
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950 md:text-4xl">
            Mon espace{user?.firstName ? `, ${user.firstName}` : ""}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-slate-500 md:text-base">
            Retrouvez ici votre profil, vos annonces, vos publications
            et vos articles à vendre, classés par type d'activité.
          </p>

        </div>

      </header>

      {/* =====================================================
          NAVIGATION — groupée par section
      ===================================================== */}

      <main className="mx-auto max-w-5xl px-6 pb-20">

        <div className="space-y-10">

          {settingsGroups.map((group) => (

            <section key={group.label}>

              <h2 className="mb-3 px-1 text-sm font-semibold text-slate-400">
                {group.label}
              </h2>

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

                {group.items.map((item, index) => {

                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      className={`
                        group flex items-center justify-between gap-6
                        px-5 py-5 transition-colors duration-150
                        hover:bg-slate-50
                        ${index !== group.items.length - 1 ? "border-b border-slate-100" : ""}
                      `}
                    >

                      {/* GAUCHE */}

                      <div className="flex min-w-0 items-center gap-4">

                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.accent}`}
                        >
                          <Icon size={19} strokeWidth={1.8} />
                        </div>

                        <div className="min-w-0">

                          <h3 className="text-[15px] font-semibold text-slate-900">
                            {item.title}
                          </h3>

                          <p className="mt-0.5 max-w-xl text-sm leading-relaxed text-slate-500">
                            {item.description}
                          </p>

                        </div>

                      </div>

                      {/* ACTION */}

                      <ChevronRight
                        size={18}
                        strokeWidth={1.8}
                        className="
                          shrink-0 text-slate-300 transition-all
                          duration-150 group-hover:translate-x-0.5 group-hover:text-blue-600
                        "
                      />

                    </Link>
                  );

                })}

              </div>

            </section>

          ))}

        </div>

        {/* =====================================================
            INFORMATIONS ADMIN
        ===================================================== */}

        {isAdmin && (
          <div className="mt-10 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5">

            <ShieldCheck size={20} className="mt-0.5 shrink-0 text-blue-600" />

            <div>

              <p className="text-sm font-semibold text-blue-900">
                Accès administrateur
              </p>

              <p className="mt-1 text-sm leading-relaxed text-blue-700">
                Vous disposez des droits administrateur : la section
                « Administration » ci-dessus vous permet de gérer le
                contenu du blog.
              </p>

            </div>

          </div>
        )}

      </main>

    </div>
  );
};

export default Settings;