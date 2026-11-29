import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  defaultInvitationConfig,
  invitationPackages,
  invitationTemplates,
} from "../src/features/invitations/config.ts";

describe("Digital Invitations configuration", () => {
  it("has four distinct reusable templates", () => {
    assert.equal(invitationTemplates.length, 4);
    assert.equal(new Set(invitationTemplates.map((template) => template.background)).size, 4);
  });

  it("keeps launch packages and prices centrally defined", () => {
    assert.deepEqual(
      invitationPackages.map((pack) => pack.price),
      [25000, 35000, 60000],
    );
    assert.equal(
      invitationPackages.find((pack) => pack.id === "royal_motion")?.name,
      "Royal Motion",
    );
  });

  it("creates a complete editor default without sharing mutable programme entries", () => {
    const first = defaultInvitationConfig("royal-emerald");
    const second = defaultInvitationConfig("royal-emerald");
    first.programme.push({
      id: "one",
      title: "Reception",
      start_time: "18:00",
      description: "",
      location: "",
    });
    assert.equal(second.programme.length, 0);
    assert.equal(first.template_id, "royal-emerald");
    assert.equal(first.rsvp_enabled, true);
  });
});
