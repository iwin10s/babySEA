import { describe, expect, it } from "vitest";
import { getPlaceholderAdvisorReply } from "./placeholderAdvisorReply";

describe("getPlaceholderAdvisorReply", () => {
  it("answers the HSA notification example question", () => {
    expect(getPlaceholderAdvisorReply("Do I need HSA notification?")).toMatch(/PRISM/i);
  });

  it("answers the approval timeline example question", () => {
    expect(getPlaceholderAdvisorReply("How long does approval take?")).toMatch(/business days/i);
  });

  it("answers the consumer preferences example question", () => {
    expect(getPlaceholderAdvisorReply("What are Singapore consumers looking for?")).toMatch(/ingredient-conscious/i);
  });

  it("answers the launch prep example question", () => {
    expect(getPlaceholderAdvisorReply("What should I prepare before launching?")).toMatch(/Responsible Person/i);
  });

  it("falls back gracefully for an unmatched question", () => {
    expect(getPlaceholderAdvisorReply("what's the weather like today")).toMatch(/don't have a placeholder answer/i);
  });
});
