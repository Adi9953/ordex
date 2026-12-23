import { eq } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { bootstrapAdmin } from "../../scripts/bootstrap-admin";
import { db, schema } from "../db";
import { auth } from "./auth";

const email = `test-owner-${Date.now()}@ordex.test`;
const password = "test-password-123";

describe("admin bootstrap + sign-in", () => {
  let userId: string;

  afterAll(async () => {
    if (userId) {
      await db.delete(schema.user).where(eq(schema.user.id, userId));
    }
    await db.$client.end();
  });

  it("creates an OWNER with a credential account", async () => {
    const user = await bootstrapAdmin({ email, name: "Test Owner", password });
    userId = user.id;

    expect(user.role).toBe("OWNER");
    expect(user.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/,
    );

    const [account] = await db
      .select()
      .from(schema.account)
      .where(eq(schema.account.userId, user.id));
    expect(account?.providerId).toBe("credential");
    expect(account?.password).not.toBe(password);
  });

  it("rejects duplicate bootstrap", async () => {
    await expect(
      bootstrapAdmin({ email, name: "Again", password }),
    ).rejects.toThrow(/already exists/);
  });

  it("signs the owner in with the password", async () => {
    const res = await auth.api.signInEmail({
      body: { email, password },
    });

    expect(res.user.email).toBe(email);
    expect(res.user.role).toBe("OWNER");
    expect(res.token).toBeTruthy();
  });
});
