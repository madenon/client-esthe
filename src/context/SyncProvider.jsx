// src/context/SyncProvider.jsx

import {
  createContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from "react";

import { useLiveQuery } from "dexie-react-hooks";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "react-hot-toast";

import { db } from "../lib/db";
import { axiosInstance } from "./axios";

export const SyncContext = createContext(null);

export function SyncProvider({ children }) {
  const queryClient = useQueryClient();

  const [syncing, setSyncing] = useState(false);

  const syncingRef = useRef(false);
  const mountedRef = useRef(false);

  // ============================================================
  // DONNÉES LOCALES NON SYNCHRONISÉES
  // ============================================================

  const facturesLocales =
    useLiveQuery(
      () =>
        db.factures
          .where("synced")
          .equals(0)
          .toArray(),
      [],
      []
    ) || [];

  const produitsLocaux =
    useLiveQuery(
      () =>
        db.produits
          .where("synced")
          .equals(0)
          .toArray(),
      [],
      []
    ) || [];

  const clientsLocaux =
    useLiveQuery(
      () =>
        db.clients
          .where("synced")
          .equals(0)
          .toArray(),
      [],
      []
    ) || [];

  // ============================================================
  // SYNCHRONISATION
  // ============================================================

  const synchroniser = useCallback(async () => {
    // ----------------------------------------------------------
    // Éviter plusieurs synchronisations simultanées
    // ----------------------------------------------------------

    if (syncingRef.current) {
      return;
    }

    // ----------------------------------------------------------
    // Pas de synchronisation hors ligne
    // ----------------------------------------------------------

    if (
      typeof navigator !== "undefined" &&
      !navigator.onLine
    ) {
      return;
    }

    // ----------------------------------------------------------
    // Récupération des données locales
    // ----------------------------------------------------------

    const [clients, produits, factures] =
      await Promise.all([
        db.clients
          .where("synced")
          .equals(0)
          .toArray(),

        db.produits
          .where("synced")
          .equals(0)
          .toArray(),

        db.factures
          .where("synced")
          .equals(0)
          .toArray(),
      ]);

    const total =
      clients.length +
      produits.length +
      factures.length;

    // Rien à synchroniser
    if (total === 0) {
      return;
    }

    // ----------------------------------------------------------
    // VERROU
    // ----------------------------------------------------------

    syncingRef.current = true;

    // On laisse React effectuer la mise à jour
    // après le cycle courant.
    setTimeout(() => {
      if (mountedRef.current) {
        setSyncing(true);
      }
    }, 0);

    toast.loading(
      `🔄 Synchronisation de ${total} élément(s)...`,
      {
        id: "sync",
      }
    );

    let succes = 0;
    let echecs = 0;

    // ==========================================================
    // MAP DES IDS
    // ==========================================================

    const idMap = new Map();

    try {
      // ========================================================
      // 1. CLIENTS
      // ========================================================

      for (const client of clients) {
        try {
          const {
            _id,
            synced,
            updatedAt,
            ...payload
          } = client;

          const { data } =
            await axiosInstance.post(
              "/clients",
              payload,
              {
                headers: {
                  "X-Idempotency-Key":
                    client.clientUuid,
                },
              }
            );

          const serverClientId =
            data?.client?._id;

          if (!serverClientId) {
            throw new Error(
              "ID client serveur manquant."
            );
          }

          idMap.set(
            client.clientUuid,
            serverClientId
          );

          await db.transaction(
            "rw",
            db.clients,
            async () => {
              await db.clients.delete(_id);

              await db.clients.put({
                ...data.client,
                clientUuid:
                  client.clientUuid,
                synced: 1,
                updatedAt:
                  new Date().toISOString(),
              });
            }
          );

          succes++;
        } catch (error) {
          console.error(
            "Erreur sync client :",
            error
          );

          echecs++;
        }
      }

      // ========================================================
      // 2. PRODUITS
      // ========================================================

      for (const produit of produits) {
        try {
          const {
            _id,
            synced,
            updatedAt,
            ...payload
          } = produit;

          const { data } =
            await axiosInstance.post(
              "/products",
              payload,
              {
                headers: {
                  "X-Idempotency-Key":
                    produit.clientUuid,
                },
              }
            );

          const serverProduitId =
            data?.data?._id;

          if (!serverProduitId) {
            throw new Error(
              "ID produit serveur manquant."
            );
          }

          idMap.set(
            produit.clientUuid,
            serverProduitId
          );

          await db.transaction(
            "rw",
            db.produits,
            async () => {
              await db.produits.delete(_id);

              await db.produits.put({
                ...data.data,
                clientUuid:
                  produit.clientUuid,
                synced: 1,
                updatedAt:
                  new Date().toISOString(),
              });
            }
          );

          succes++;
        } catch (error) {
          console.error(
            "Erreur sync produit :",
            error
          );

          echecs++;
        }
      }

      // ========================================================
      // 3. FACTURES
      // ========================================================

      for (const facture of factures) {
        try {
          const {
            _id,
            synced,
            updatedAt,
            ...payload
          } = facture;

          // ----------------------------------------------------
          // CLIENT
          // ----------------------------------------------------

          if (
            payload.clientLocalUuid &&
            idMap.has(
              payload.clientLocalUuid
            )
          ) {
            payload.clientId =
              idMap.get(
                payload.clientLocalUuid
              );
          }

          // ----------------------------------------------------
          // PRODUITS DES LIGNES
          // ----------------------------------------------------

          if (
            Array.isArray(payload.lignes)
          ) {
            payload.lignes =
              payload.lignes.map(
                (ligne) => {
                  if (
                    ligne.produitLocalUuid &&
                    idMap.has(
                      ligne.produitLocalUuid
                    )
                  ) {
                    return {
                      ...ligne,
                      produitId:
                        idMap.get(
                          ligne.produitLocalUuid
                        ),
                    };
                  }

                  return ligne;
                }
              );
          }

          // ----------------------------------------------------
          // ENVOI SERVEUR
          // ----------------------------------------------------

          const { data } =
            await axiosInstance.post(
              "/factures",
              payload,
              {
                headers: {
                  "X-Idempotency-Key":
                    facture.clientUuid,
                },
              }
            );

          if (!data?.facture) {
            throw new Error(
              "Facture serveur manquante."
            );
          }

          // ----------------------------------------------------
          // MISE À JOUR INDEXEDDB
          // ----------------------------------------------------

          await db.transaction(
            "rw",
            db.factures,
            async () => {
              await db.factures.delete(_id);

              await db.factures.put({
                ...data.facture,
                clientUuid:
                  facture.clientUuid,
                synced: 1,
                updatedAt:
                  new Date().toISOString(),
              });
            }
          );

          succes++;
        } catch (error) {
          console.error(
            "Erreur sync facture :",
            error
          );

          echecs++;
        }
      }

      // ========================================================
      // INVALIDATION REACT QUERY
      // ========================================================

      if (succes > 0) {
        await queryClient.invalidateQueries({
          queryKey: ["factures"],
        });

        await queryClient.invalidateQueries({
          queryKey: ["dashboard-factures"],
        });

        await queryClient.invalidateQueries({
          queryKey: ["products"],
        });

        await queryClient.invalidateQueries({
          queryKey: ["clients"],
        });
      }

      // ========================================================
      // MESSAGE
      // ========================================================

      if (echecs === 0) {
        toast.success(
          "✅ Synchronisation terminée",
          {
            id: "sync",
          }
        );
      } else {
        toast.error(
          `⚠️ ${succes} synchronisé(s), ${echecs} échec(s)`,
          {
            id: "sync",
          }
        );
      }
    } catch (error) {
      console.error(
        "❌ Erreur générale synchronisation :",
        error
      );

      toast.error(
        "❌ Erreur lors de la synchronisation.",
        {
          id: "sync",
        }
      );
    } finally {
      // --------------------------------------------------------
      // LIBÉRATION DU VERROU
      // --------------------------------------------------------

      syncingRef.current = false;

      setTimeout(() => {
        if (mountedRef.current) {
          setSyncing(false);
        }
      }, 0);
    }
  }, [queryClient]);

  // ============================================================
  // MONTAGE
  // ============================================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // ============================================================
  // SYNCHRONISATION AU RETOUR INTERNET
  // ============================================================

  useEffect(() => {
    const handleOnline = () => {
      // On attend le prochain cycle avant de lancer
      // la synchronisation.
      setTimeout(() => {
        synchroniser();
      }, 0);
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );
    };
  }, [synchroniser]);

  // ============================================================
  // SYNCHRONISATION INITIALE
  // ============================================================

  useEffect(() => {
    const timer = setTimeout(() => {
      if (
        typeof navigator !== "undefined" &&
        navigator.onLine
      ) {
        synchroniser();
      }
    }, 0);

    return () => {
      clearTimeout(timer);
    };
  }, [synchroniser]);

  // ============================================================
  // CONTEXT
  // ============================================================

  return (
    <SyncContext.Provider
      value={{
        facturesLocales,
        produitsLocaux,
        clientsLocaux,
        syncing,
        synchroniser,
      }}
    >
      {children}
    </SyncContext.Provider>
  );
}