import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import mongoose from "mongoose";
import { connectMongo } from "./mongodb";

const DEV_FALLBACK_SECRET = "dev-secret-pixelmart-change-me-in-production";

/**
 * The secret signs Better Auth cookies AND the HS256 JWT understood by Express.
 * A missing secret in production must never silently fall back to a public string
 * (that would allow session forgery). During `next build` we defer the failure to
 * runtime via getAuth() so CI builds without secrets still compile.
 */
function resolveSecret(): string {
  const secret = process.env.BETTER_AUTH_SECRET;
  if (secret) return secret;
  const isBuild = process.env.NEXT_PHASE === "phase-production-build";
  if (process.env.NODE_ENV === "production" && !isBuild) {
    throw new Error(
      "BETTER_AUTH_SECRET is not configured. Set it in the environment before starting the production server."
    );
  }
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      "[auth] BETTER_AUTH_SECRET is not set — using an insecure development-only fallback. Set it before deploying."
    );
  }
  return isBuild ? "" : DEV_FALLBACK_SECRET;
}

export const BETTER_AUTH_SECRET = resolveSecret();

/* eslint-disable @typescript-eslint/no-explicit-any */
let authInstance: any = null;

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

/**
 * Better Auth server instance (MongoDB adapter).
 * `additionalFields` MUST stay in sync with server/src/seed/seed.ts —
 * `role` and `isBlocked` are `input: false`, so a client can never grant itself
 * admin/seller permissions or unblock itself through the auth API.
 */
export async function getAuth() {
  if (authInstance) return authInstance;
  if (!BETTER_AUTH_SECRET) {
    // Reached only when a production build was produced without the secret.
    throw new Error(
      "BETTER_AUTH_SECRET is not configured. Set it in the environment before starting the production server."
    );
  }
  await connectMongo();
  const db = mongoose.connection.db!;

  authInstance = betterAuth({
    baseURL:
      process.env.NEXT_PUBLIC_APP_URL ??
      process.env.BETTER_AUTH_URL ??
      "http://localhost:3000",
    secret: BETTER_AUTH_SECRET,
    database: mongodbAdapter(db),
    session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6, // complexity (upper/lower) is validated on the client & mirrored in the register API check
    },
    ...(googleEnabled
      ? {
          socialProviders: {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID!,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
              // Google signups always land with the Buyer role
              mapProfileToUser: () => ({ role: "buyer", isBlocked: false }),
            },
          },
        }
      : {}),
    user: {
      additionalFields: {
        role: { type: "string", defaultValue: "buyer", required: false, input: false },
        isBlocked: { type: "boolean", defaultValue: false, required: false, input: false },
        bio: { type: "string", defaultValue: "", required: false },
        phone: { type: "string", defaultValue: "", required: false },
      },
    },
    advanced: { useSecureCookies: process.env.NODE_ENV === "production" },
  });

  return authInstance;
}

export { googleEnabled };
