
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
console.log("Application: MentorLagbe");
console.log(`BetterAuth Database: ${DB_NAME}`);

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,

  emailAndPassword: {
    enabled: true,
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
        input: true,
      },
      bio: {
        type: "string",
        required: false,
        input: true,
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
