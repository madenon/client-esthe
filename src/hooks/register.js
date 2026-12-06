
// src/validators/user.validator.js

import { z } from "zod";
import { parsePhoneNumberFromString } from "libphonenumber-js";

// ============================================================
// VALIDATION TÉLÉPHONE
// ============================================================
//
// Le numéro est converti en format international E.164.
//
// Exemple :
// +225 07 00 00 00 00
// devient :
// +2250700000000
//
// ============================================================

const phoneSchema = z
  .string()
  .trim()
  .min(1, "Le numéro de téléphone est requis")
  .max(30, "Le numéro de téléphone est trop long")
  .refine(
    (phone) => {
      const phoneNumber =
        parsePhoneNumberFromString(phone);

      return (
        phoneNumber &&
        phoneNumber.isValid()
      );
    },
    {
      message: "Le numéro de téléphone est invalide",
    }
  )
  .transform((phone) => {
    const phoneNumber =
      parsePhoneNumberFromString(phone);

    return phoneNumber
      ? phoneNumber.number
      : phone;
  });

// ============================================================
// USER
// ============================================================
//
// Schéma général d'un utilisateur.
//
// IMPORTANT :
// Ce schéma décrit les données utilisateur,
// mais les champs sensibles comme isAdmin,
// isBanned, isActive et deletedAt ne doivent
// PAS être contrôlés par le formulaire frontend.
//
// ============================================================

export const userSchema = z.object({

  // ==========================================================
  // NOM
  // ==========================================================

  name: z
    .string({
      required_error: "Le nom est requis",
    })
    .trim()
    .min(
      2,
      "Le nom doit contenir au moins 2 caractères"
    )
    .max(
      100,
      "Le nom ne peut pas dépasser 100 caractères"
    ),

  // ==========================================================
  // USERNAME
  // ==========================================================

  username: z
    .string()
    .trim()
    .max(
      50,
      "Le username ne peut pas dépasser 50 caractères"
    )
    .optional()
    .default(""),

  // ==========================================================
  // EMAIL
  // ==========================================================

  email: z
    .string({
      required_error: "L'email est requis",
    })
    .trim()
    .toLowerCase()
    .email("L'adresse email est invalide")
    .max(
      150,
      "L'email ne peut pas dépasser 150 caractères"
    ),

  // ==========================================================
  // MOT DE PASSE
  // ==========================================================

  password: z
    .string()
    .min(
      6,
      "Le mot de passe doit contenir au moins 6 caractères"
    )
    .max(
      100,
      "Le mot de passe est trop long"
    )
    .optional(),

  // ==========================================================
  // PHOTO
  // ==========================================================

  photo: z
    .string()
    .trim()
    .optional()
    .default(""),

  // ==========================================================
  // TÉLÉPHONE
  // ==========================================================

  telephone: phoneSchema
    .optional()
    .or(z.literal("")),

  // ==========================================================
  // ROLE
  // ==========================================================

  role: z
    .enum(
      ["candidat", "recruteur"],
      {
        errorMap: () => ({
          message:
            "Le rôle doit être candidat ou recruteur",
        }),
      }
    )
    .default("candidat"),
});

// ============================================================
// INSCRIPTION
// ============================================================
//
// Champs réellement utilisés lors de l'inscription.
//
// confirmPassword et acceptTerms sont uniquement
// destinés au formulaire frontend.
//
// Ils ne sont jamais envoyés au backend.
//
// ============================================================

export const registerSchema = z
  .object({

    // ========================================================
    // NOM
    // ========================================================

    name: z
      .string({
        required_error: "Le nom est requis",
      })
      .trim()
      .min(
        2,
        "Le nom doit contenir au moins 2 caractères"
      )
      .max(
        100,
        "Le nom ne peut pas dépasser 100 caractères"
      ),

    // ========================================================
    // USERNAME
    // ========================================================

    username: z
      .string()
      .trim()
      .max(
        50,
        "Le username ne peut pas dépasser 50 caractères"
      )
      .optional()
      .or(z.literal("")),

    // ========================================================
    // EMAIL
    // ========================================================

    email: z
      .string({
        required_error: "L'email est requis",
      })
      .trim()
      .toLowerCase()
      .email("L'adresse email est invalide")
      .max(
        150,
        "L'email ne peut pas dépasser 150 caractères"
      ),

    // ========================================================
    // TÉLÉPHONE
    // ========================================================

    telephone: phoneSchema
      .optional()
      .or(z.literal("")),

    // ========================================================
    // ROLE
    // ========================================================

    role: z
      .enum(
        ["candidat", "recruteur"],
        {
          errorMap: () => ({
            message:
              "Le rôle doit être candidat ou recruteur",
          }),
        }
      )
      .default("candidat"),

    // ========================================================
    // MOT DE PASSE
    // ========================================================

    password: z
      .string({
        required_error:
          "Le mot de passe est requis",
      })
      .min(
        6,
        "Le mot de passe doit contenir au moins 6 caractères"
      )
      .max(
        100,
        "Le mot de passe est trop long"
      ),

    // ========================================================
    // CONFIRMATION MOT DE PASSE
    // ========================================================
    //
    // FRONTEND UNIQUEMENT
    //
    // Ne jamais envoyer au backend.
    //

    confirmPassword: z
      .string({
        required_error:
          "Veuillez confirmer votre mot de passe",
      })
      .min(
        1,
        "Veuillez confirmer votre mot de passe"
      ),

    // ========================================================
    // CONDITIONS
    // ========================================================
    //
    // FRONTEND UNIQUEMENT
    //
    // Ne jamais envoyer au backend.
    //

    acceptTerms: z
      .boolean()
      .refine(
        (value) => value === true,
        {
          message:
            "Vous devez accepter les conditions d'utilisation et la politique de confidentialité.",
        }
      ),
  })

  // ==========================================================
  // CONFIRMATION PASSWORD
  // ==========================================================

  .refine(
    (data) =>
      data.password ===
      data.confirmPassword,
    {
      message:
        "Les mots de passe ne correspondent pas",
      path: ["confirmPassword"],
    }
  );

// ============================================================
// CONNEXION
// ============================================================
//
// POST /auth/login
//
// Le backend reçoit uniquement :
// {
//   email,
//   password
// }
//
// ============================================================

export const loginSchema = z
  .object({

    email: z
      .string({
        required_error: "L'email est requis",
      })
      .trim()
      .toLowerCase()
      .email("L'adresse email est invalide")
      .max(
        150,
        "L'email ne peut pas dépasser 150 caractères"
      ),

    password: z
      .string({
        required_error:
          "Le mot de passe est requis",
      })
      .min(
        1,
        "Le mot de passe est requis"
      ),
  })
  .strict();

// ============================================================
// MISE À JOUR DU PROFIL
// ============================================================
//
// PUT /auth/profile
//
// Le frontend peut modifier uniquement les informations
// personnelles autorisées.
//
// INTERDIT depuis le frontend :
// - role
// - isAdmin
// - isBanned
// - isActive
// - deletedAt
// - password
//
// ============================================================

export const updateUserSchema = z
  .object({

    // ========================================================
    // NOM
    // ========================================================

    name: z
      .string()
      .trim()
      .min(
        2,
        "Le nom doit contenir au moins 2 caractères"
      )
      .max(
        100,
        "Le nom ne peut pas dépasser 100 caractères"
      )
      .optional(),

    // ========================================================
    // USERNAME
    // ========================================================

    username: z
      .string()
      .trim()
      .max(
        50,
        "Le username ne peut pas dépasser 50 caractères"
      )
      .optional()
      .or(z.literal("")),

    // ========================================================
    // EMAIL
    // ========================================================

    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("L'adresse email est invalide")
      .max(
        150,
        "L'email ne peut pas dépasser 150 caractères"
      )
      .optional(),

    // ========================================================
    // PHOTO
    // ========================================================

    photo: z
      .string()
      .trim()
      .url("URL photo invalide")
      .optional()
      .or(z.literal("")),

    // ========================================================
    // TÉLÉPHONE
    // ========================================================

    telephone: phoneSchema
      .optional()
      .or(z.literal("")),
  })
  .strict();

// ============================================================
// CHANGEMENT DE MOT DE PASSE
// ============================================================

export const changePasswordSchema = z
  .object({

    currentPassword: z
      .string({
        required_error:
          "Le mot de passe actuel est requis",
      })
      .min(
        1,
        "Le mot de passe actuel est requis"
      ),

    newPassword: z
      .string({
        required_error:
          "Le nouveau mot de passe est requis",
      })
      .min(
        6,
        "Le nouveau mot de passe doit contenir au moins 6 caractères"
      )
      .max(
        100,
        "Le nouveau mot de passe est trop long"
      ),

    confirmPassword: z
      .string({
        required_error:
          "La confirmation du mot de passe est requise",
      })
      .min(
        6,
        "La confirmation du mot de passe doit contenir au moins 6 caractères"
      )
      .max(
        100,
        "La confirmation du mot de passe est trop longue"
      ),
  })

  .refine(
    (data) =>
      data.newPassword ===
      data.confirmPassword,
    {
      message:
        "Les mots de passe ne correspondent pas",
      path: ["confirmPassword"],
    }
  );

// ============================================================
// MOT DE PASSE OUBLIÉ
// ============================================================
//
// POST /auth/forgot-password
//
// ============================================================

export const forgotPasswordSchema =
  z.object({

    email: z
      .string({
        required_error:
          "L'email est requis",
      })
      .trim()
      .toLowerCase()
      .email("L'adresse email est invalide")
      .max(
        150,
        "L'email ne peut pas dépasser 150 caractères"
      ),
  });

// ============================================================
// RÉINITIALISATION MOT DE PASSE
// ============================================================
//
// POST /auth/reset-password
//
// ============================================================

export const resetPasswordSchema = z
  .object({

    token: z
      .string({
        required_error:
          "Le token est requis",
      })
      .min(
        1,
        "Le token est requis"
      ),

    password: z
      .string({
        required_error:
          "Le mot de passe est requis",
      })
      .min(
        6,
        "Le mot de passe doit contenir au moins 6 caractères"
      )
      .max(
        100,
        "Le mot de passe est trop long"
      ),

    confirmPassword: z
      .string({
        required_error:
          "La confirmation du mot de passe est requise",
      })
      .min(
        6,
        "La confirmation du mot de passe doit contenir au moins 6 caractères"
      )
      .max(
        100,
        "La confirmation du mot de passe est trop longue"
      ),
  })

  .refine(
    (data) =>
      data.password ===
      data.confirmPassword,
    {
      message:
        "Les mots de passe ne correspondent pas",
      path: ["confirmPassword"],
    }
  );

