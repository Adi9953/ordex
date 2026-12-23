import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db, schema } from "@/db";

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
        disableSignUp: true, // blueprint: no public registration
    },
    user: {
        additionalFields: {
            role: {
                type: ["OWNER", "ADMIN", "MANAGER", "STAFF", "CUSTOMER"],
                required: true,
                defaultValue: "CUSTOMER",
                input: false, // server-owned, never client-writable
            },
        },
    },
    advanced: {
        database: {
            generateId: "uuid", // blueprint: UUID identifiers
        },
    },
    database: drizzleAdapter(db, {
        provider: "pg",
        schema,
    }),
});
