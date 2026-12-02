import { describe, expect, it } from "vitest";
import { assertOwnerRole } from "@/lib/owner-access";

describe("owner workspace authorization", () => {
  it("allows only an explicitly verified owner role", () => {
    expect(() => assertOwnerRole(true)).not.toThrow();
  });

  it.each([false, null, undefined, "owner"])(
    "refuses a non-owner or unverified role value: %s",
    (role) => {
      try {
        assertOwnerRole(role);
        throw new Error("Expected owner authorization to be refused");
      } catch (error) {
        expect(error).toBeInstanceOf(Response);
        expect((error as Response).status).toBe(403);
      }
    },
  );
});
