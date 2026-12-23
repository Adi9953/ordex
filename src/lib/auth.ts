import { apiKey } from "@better-auth/api-key";
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import {
    admin,
    bearer,
    createAccessControl,
    emailOTP,
    openAPI,
    phoneNumber,
    twoFactor,
} from "better-auth/plugins";
import { db, schema } from "@/db";

// ---------------------------------------------------------------------------
// Roles & permissions (admin plugin access control).
// Statement names must match better-auth's admin plugin defaults:
// user: create/list/set-role/ban/impersonate/impersonate-admins/delete/
//       set-password/set-email/set-phone/get/update — session: list/revoke/delete
// ---------------------------------------------------------------------------
const userStatements = [
    "create",
    "list",
    "set-role",
    "ban",
    "impersonate",
    "impersonate-admins",
    "delete",
    "set-password",
    "set-email",
    "set-phone",
    "get",
    "update",
];
const sessionStatements = ["list", "revoke", "delete"];

const ac = createAccessControl({
    user: userStatements,
    session: sessionStatements,
});

const roles = {
    OWNER: ac.newRole({ user: userStatements, session: sessionStatements }),
    ADMIN: ac.newRole({
        user: userStatements.filter((s) => s !== "impersonate-admins"),
        session: sessionStatements,
    }),
    MANAGER: ac.newRole({
        user: ["list", "get", "update"],
        session: ["list", "revoke"],
    }),
    STAFF: ac.newRole({
        user: ["list", "get"],
        session: [],
    }),
    CUSTOMER: ac.newRole({ user: [], session: [] }),
};

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
        disableSignUp: true, // blueprint: no public registration
    },
    session: {
        cookieCache: {
            enabled: true,
            maxAge: 60 * 5, // serve cached session for 5 min, revalidate after
        },
    },
    rateLimit: {
        enabled: true,
        storage: "database", // memory storage breaks on restart / multi-instance
        customRules: {
            // built-in special rules already cover /sign-in* (3/10s) and
            // /email-otp/send-verification-otp (3/60s); these paths have none.
            // window is seconds, max is requests per window
            "/phone-number/*": { window: 60, max: 5 },
            "/email-otp/forget-password": { window: 60, max: 5 },
        },
    },
    trustedOrigins: [process.env.BETTER_AUTH_URL].filter((v): v is string => !!v),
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
    plugins: [
        phoneNumber({
            // Console OTP for development; swap for an SMS provider later.
            sendOTP: ({ phoneNumber, code }) => {
                console.log(`[ordex] phone OTP ${phoneNumber}: ${code}`);
            },
            // E.164: + followed by 8-15 digits, no leading zero
            phoneNumberValidator: (phone) => /^\+[1-9]\d{7,14}$/.test(phone),
            // no signUpOnVerification: blueprint forbids public registration,
            // so phone OTP signs in existing users only
        }),
        emailOTP({
            // plugin default is false — must mirror emailAndPassword.disableSignUp,
            // otherwise /sign-in/email-otp would create accounts
            disableSignUp: true,
            sendVerificationOTP: async ({ email, otp, type }) => {
                console.log(`[ordex] email OTP (${type}) ${email}: ${otp}`);
            },
        }),
        twoFactor(),
        admin({
            roles,
            adminRoles: ["OWNER", "ADMIN"],
            defaultRole: "CUSTOMER", // must be a valid UserRole enum value
        }),
        bearer(), // native apps / API clients send the session token as a bearer
        openAPI(),
        apiKey(),
        passkey(),
    ],
});
