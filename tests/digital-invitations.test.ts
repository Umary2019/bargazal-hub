import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  defaultInvitationConfig,
  invitationPackages,
  invitationSample,
  invitationTemplates,
} from "../src/features/invitations/config.ts";
import {
  formatInvitationDate,
  getCountdownParts,
  getInvitationDate,
} from "../src/features/invitations/invitation-time.ts";

describe("Digital Invitations configuration", () => {
  it("has six distinct reusable templates", () => {
    assert.equal(invitationTemplates.length, 6);
    assert.equal(new Set(invitationTemplates.map((template) => template.background)).size, 6);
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

  it("provides complete, distinct invitation samples for the public gallery", () => {
    const samples = invitationTemplates.map((template) => invitationSample(template.id));
    assert.deepEqual(
      samples.map((sample) => sample.template_id),
      invitationTemplates.map((template) => template.id),
    );
    assert.equal(new Set(samples.map((sample) => sample.groom_name)).size, 6);
    for (const sample of samples) {
      assert.ok(sample.groom_name);
      assert.ok(sample.bride_name);
      assert.ok(sample.event_date);
      assert.ok(sample.venue);
      assert.ok(Array.isArray(sample.programme));
    }
    const heritage = invitationSample("islamic-heritage");
    assert.equal(heritage.groom_family_name, "Malam Usman (Manu 44)");
    assert.equal(heritage.bride_family_name, "Malam Dahiru Driver");
    assert.equal(heritage.event_date_text, "Friday 27th November, 2026");
    assert.equal(heritage.event_time_text, "2:30pm prompt");
  });

  it("calculates event instants in the configured time zone and rejects invalid dates", () => {
    const config = {
      ...defaultInvitationConfig(),
      event_date: "2027-01-16",
      start_time: "12:30",
      event_timezone: "Africa/Lagos",
    };
    const eventDate = getInvitationDate(config);

    assert.equal(eventDate?.toISOString(), "2027-01-16T11:30:00.000Z");
    assert.equal(
      formatInvitationDate(eventDate!, config.event_timezone),
      "Saturday, 16 January 2027",
    );
    assert.equal(getInvitationDate({ ...config, event_date: "2027-02-30" }), null);
    assert.equal(getInvitationDate({ ...config, start_time: "25:00" }), null);
    assert.equal(
      getInvitationDate({ ...config, event_timezone: "Invalid/Timezone" })?.toISOString(),
      "2027-01-16T11:30:00.000Z",
    );
  });

  it("splits countdown time into days, hours, minutes, seconds, and past state", () => {
    assert.deepEqual(getCountdownParts(90_061_000), {
      days: 1,
      hours: 1,
      minutes: 1,
      seconds: 1,
      isPast: false,
    });
    assert.equal(getCountdownParts(-1).isPast, true);
  });
});
