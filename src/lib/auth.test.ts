import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it, vi } from "vitest";
import { bootstrapAdmin } from "../../scripts/bootstrap-admin";
import { db, schema } from "../db";
import { auth } from "./auth";

const email = `test-owner-${Date.now()}@ordex.test`;
const password = "test-password-123";

const createdUserIds: string[] = [];
let ownerUserId: string;
let phoneUserId: string;

/** Extract the session cookie from a `returnHeaders: true` response. */
function cookieFrom(headers: Headers): string {
  const setCookie = headers.get("set-cookie");
  expect(setCookie).toBeTruthy();
  return setCookie!.split(";")[0];
}

/** Fresh owner session cookie (password sign-in). */
async function ownerSessionHeaders(): Promise<Headers> {
  const { headers } = await auth.api.signInEmail({
    body: { email, password },
    returnHeaders: true,
  });
  return new Headers({ cookie: cookieFrom(headers) });
}

afterAll(async () => {
  if (createdUserIds.length) {
    await db.delete(schema.user).where(inArray(schema.user.id, createdUserIds));
  }
  await db.$client.end();
});

describe("admin bootstrap + sign-in", () => {
  it("creates an OWNER with a credential account", async () => {
    const user = await bootstrapAdmin({ email, name: "Test Owner", password });
    ownerUserId = user.id;
    createdUserIds.push(user.id);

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

describe("phone-number plugin (console OTP)", () => {
  const phone = "+15551234567";

  it("verifies a phone number via OTP and creates a session", async () => {
    phoneUserId = crypto.randomUUID();
    createdUserIds.push(phoneUserId);
    await db.insert(schema.user).values({
      id: phoneUserId,
      name: "Phone User",
      email: `phone-${phoneUserId}@ordex.test`,
      emailVerified: true,
      phoneNumber: phone,
      phoneNumberVerified: false,
      role: "CUSTOMER",
    });

    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      await auth.api.sendPhoneNumberOTP({ body: { phoneNumber: phone } });

      const line = spy.mock.calls
        .map((call) => String(call[0]))
        .find((msg) => msg.includes(`phone OTP ${phone}`));
      expect(line).toBeTruthy();
      const otp = line!.trim().split(" ").at(-1)!;

      const { headers } = await auth.api.verifyPhoneNumber({
        body: { phoneNumber: phone, code: otp },
        returnHeaders: true,
      });

      const session = await auth.api.getSession({
        headers: new Headers({ cookie: cookieFrom(headers) }),
      });
      expect(session?.user.id).toBe(phoneUserId);
      expect(session?.user.phoneNumber).toBe(phone);
      expect(session?.user.phoneNumberVerified).toBe(true);
    } finally {
      spy.mockRestore();
    }
  });

  it("rejects an invalid phone number format", async () => {
    await expect(
      auth.api.sendPhoneNumberOTP({ body: { phoneNumber: "12345" } }),
    ).rejects.toThrow(/invalid phone number/i);
  });
});

describe("email-otp plugin (console OTP)", () => {
  it("verifies an email address with an OTP", async () => {
    const otpEmail = `otp-${crypto.randomUUID()}@ordex.test`;
    const id = crypto.randomUUID();
    createdUserIds.push(id);
    await db.insert(schema.user).values({
      id,
      name: "OTP User",
      email: otpEmail,
      role: "CUSTOMER",
    });

    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    try {
      await auth.api.sendVerificationOTP({
        body: { email: otpEmail, type: "email-verification" },
      });

      const line = spy.mock.calls
        .map((call) => String(call[0]))
        .find((msg) => msg.includes(otpEmail) && msg.includes("email OTP"));
      expect(line).toBeTruthy();
      const otp = line!.trim().split(" ").at(-1)!;

      await auth.api.verifyEmailOTP({ body: { email: otpEmail, otp } });
    } finally {
      spy.mockRestore();
    }

    const [row] = await db
      .select()
      .from(schema.user)
      .where(eq(schema.user.id, id));
    expect(row?.emailVerified).toBe(true);
  });
});

describe("admin plugin (roles + permissions)", () => {
  it("lists users and sets a role as OWNER", async () => {
    const headers = await ownerSessionHeaders();

    const listed = await auth.api.listUsers({
      headers,
      query: { limit: 100 },
    });
    expect(listed.users.some((u) => u.id === phoneUserId)).toBe(true);

    const updated = await auth.api.setRole({
      headers,
      body: { userId: phoneUserId, role: "MANAGER" },
    });
    expect(updated.user.role).toBe("MANAGER");
  });

  it("rejects role changes from a non-admin session", async () => {
    // phone user (now MANAGER) signs in via OTP and must NOT be able to set roles
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    let headers: Headers;
    try {
      await auth.api.sendPhoneNumberOTP({
        body: { phoneNumber: "+15551234567" },
      });
      const line = spy.mock.calls
        .map((call) => String(call[0]))
        .find((msg) => msg.includes("phone OTP"));
      const otp = line!.trim().split(" ").at(-1)!;
      const { headers: h } = await auth.api.verifyPhoneNumber({
        body: { phoneNumber: "+15551234567", code: otp },
        returnHeaders: true,
      });
      headers = new Headers({ cookie: cookieFrom(h) });
    } finally {
      spy.mockRestore();
    }

    await expect(
      auth.api.setRole({
        headers,
        body: { userId: ownerUserId, role: "STAFF" },
      }),
    ).rejects.toThrow();
  });
});

describe("bearer, api-key, passkey", () => {
  it("authenticates a session token via Authorization bearer", async () => {
    const { token } = await auth.api.signInEmail({ body: { email, password } });

    const session = await auth.api.getSession({
      headers: new Headers({ authorization: `Bearer ${token}` }),
    });
    expect(session?.user.email).toBe(email);
  });

  it("creates an API key and verifies it", async () => {
    const created = await auth.api.createApiKey({
      body: { userId: ownerUserId, name: "vitest" },
    });
    expect(created.key).toBeTruthy();

    const verified = await auth.api.verifyApiKey({
      body: { key: created.key },
    });
    expect(verified.valid).toBe(true);
  });

  it("lists passkeys for the owner", async () => {
    const headers = await ownerSessionHeaders();
    const res = await auth.api.listPasskeys({ headers });
    expect(res).toEqual([]);
  });
});

describe("two-factor plugin", () => {
  it("enables TOTP (row + backup codes) and disables again", async () => {
    console.log("[2fa] T1 sign-in");
    const headers = await ownerSessionHeaders();
    console.log("[2fa] T2 enable");

    const enabled = await auth.api.enableTwoFactor({
      headers,
      body: { method: "totp", password },
    });
    console.log("[2fa] T3 enabled");
    if (enabled.method !== "totp") throw new Error("expected totp method");
    expect(enabled.totpURI).toMatch(/^otpauth:\/\//);
    expect(enabled.backupCodes.length).toBeGreaterThan(0);

    console.log("[2fa] T4 db read");
    const [row] = await db
      .select()
      .from(schema.twoFactor)
      .where(eq(schema.twoFactor.userId, ownerUserId));
    expect(row?.secret).toBeTruthy();
    expect(row?.verified).toBe(false);

    console.log("[2fa] T5 disable");
    await auth.api.disableTwoFactor({ headers, body: { password } });
    console.log("[2fa] T6 disabled");

    const [gone] = await db
      .select()
      .from(schema.twoFactor)
      .where(eq(schema.twoFactor.userId, ownerUserId));
    expect(gone).toBeUndefined();

    const [user] = await db
      .select()
      .from(schema.user)
      .where(eq(schema.user.id, ownerUserId));
    expect(user?.twoFactorEnabled).toBeFalsy();
  }, 30_000); // heaviest test: sign-in + enable + disable + 3 reads against remote Neon
});
