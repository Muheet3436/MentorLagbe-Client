
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(
  process.env.BETTER_AUTH_MONGODB_URI || process.env.MONGODB_URI
);

// MentorLagbe must always use the `mentorlagbe` database (never the legacy `booknook` DB).
const DB_NAME = process.env.DB_NAME || "mentorlagbe";
if (DB_NAME !== "mentorlagbe") {
  throw new Error(`Invalid DB_NAME "${DB_NAME}": MentorLagbe requires DB_NAME=mentorlagbe.`);
}

const db = client.db(DB_NAME);

// Normalize BETTER_AUTH_URL: BA appends /api/auth itself, so a configured
// ".../api/auth" suffix would duplicate the prefix and 404 every auth route.
const AUTH_BASE_URL = (process.env.BETTER_AUTH_URL || "").trim().replace(/\/+$/, "").replace(/\/api\/auth$/, "");
console.log("Application: MentorLagbe");
console.log(`BetterAuth Database: ${DB_NAME}`);

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: AUTH_BASE_URL || undefined,

  emailAndPassword: {
    enabled: true,
  },

  // Public signup can never create an Admin or a Pro account, whatever the client sends.
  // Role/plan are only ever changed by trusted backend code (Express) or the admin scripts.
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: {
            ...user,
            role: user.role === "tutor" ? "tutor" : "student",
            plan: "free",
            phone: typeof user.phone === "string" ? user.phone : "",
            bio: typeof user.bio === "string" ? user.bio : "",
          },
        }),
      },
      update: {
        before: async (user) => {
          // Reject any direct BetterAuth update carrying role/plan; those change
          // only through trusted Express backend code / admin scripts.
          if ("role" in user || "plan" in user) return false;
          return { data: user };
        },
      },
    },
    session: {
      create: {
        // Disabled (admin-removed) accounts cannot start a new session via
        // email/password or Google OAuth.
        before: async (session) => {
          try {
            const { ObjectId } = await import("mongodb");
            const candidates = [session.userId];
            try { candidates.push(new ObjectId(String(session.userId))); } catch { /* ignore */ }
            const user = await db.collection("user").findOne({ _id: { $in: candidates } });
            if (user?.isDisabled === true) return false;
          } catch { /* lookup failure must not break legitimate logins */ }
          return undefined;
        },
      },
    },
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
        input: true,
      },
      plan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      isDisabled: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  plugins: [
    jwt(),
  ],
});
