import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { getAcademyNextPath } from "../apps/academy/src/auth-flow.ts";

const academyOrigin = "https://academy.bargazalandsonstechs.me";

describe("Academy auth continuation", () => {
  it("preserves the requested course application after sign-in or confirmation", () => {
    assert.equal(
      getAcademyNextPath("?next=%2Fapply%3Fcourse%3Dweb-development", academyOrigin),
      "/apply?course=web-development",
    );
  });

  it("rejects external redirect destinations", () => {
    assert.equal(
      getAcademyNextPath("?next=https%3A%2F%2Fevil.example", academyOrigin),
      "/apply",
    );
    assert.equal(getAcademyNextPath("?next=%2F%2Fevil.example", academyOrigin), "/apply");
  });

  it("uses the supplied fallback when no continuation is requested", () => {
    assert.equal(getAcademyNextPath("", academyOrigin, "/courses"), "/courses");
  });
});
