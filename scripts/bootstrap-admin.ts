import "dotenv/config";
import { hashPassword } from "better-auth/crypto";
import { eq } from "drizzle-orm";
import { db, schema } from "../src/db";

/**
 * Creates the first (or an additional) administrator directly in the database.
 * Used until the admin UI exists — no public sign-up is enabled (blueprint).
 */
export async function bootstrapAdmin(input: {
  email: string;
  name: string;
  password: string;
  role?: "OWNER" | "ADMIN";
}) {
  const [existing] = await db
    .select()
    .from(schema.user)
    .where(eq(schema.user.email, input.email))
    .limit(1);
  if (existing) {
    throw new Error(`User already exists: ${input.email}`);
  }

  const [user] = await db
    .insert(schema.user)
    .values({
      email: input.email,
      name: input.name,
      emailVerified: true,
      role: input.role ?? "OWNER",
    })
    .returning();

  await db.insert(schema.account).values({
    userId: user.id,
    providerId: "credential",
    accountId: user.id,
    password: await hashPassword(input.password),
  });

  return user;
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}

if (process.argv[1]?.endsWith("bootstrap-admin.ts")) {
  const email = arg("email");
  const name = arg("name");
  const password = arg("password");
  if (!email || !name || !password) {
    console.error(
      "Usage: bun run admin:bootstrap -- --email <email> --name <name> --password <password>",
    );
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  const user = await bootstrapAdmin({ email, name, password });
  console.log(`Created ${user.role}: ${user.email} (${user.id})`);
  process.exit(0);
}
