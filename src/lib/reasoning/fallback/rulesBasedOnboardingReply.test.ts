import { describe, expect, it } from "vitest";
import { rulesBasedOnboardingReply } from "./rulesBasedOnboardingReply";
import type { OnboardingChatInput } from "../onboardingTypes";

describe("rulesBasedOnboardingReply", () => {
  it("opens by asking for the company name when there's no conversation yet", () => {
    const input: OnboardingChatInput = { messages: [], profileSoFar: {} };
    const reply = rulesBasedOnboardingReply(input);
    expect(reply.assistantMessage).toMatch(/company's name/i);
    expect(reply.source).toBe("rules_fallback");
    expect(reply.isConfirmed).toBe(false);
  });

  it("stores the latest answer verbatim into the field that was just asked, then asks the next one", () => {
    const input: OnboardingChatInput = {
      messages: [
        { role: "assistant", content: "What's your company's name?" },
        { role: "user", content: "Acme Beauty" },
      ],
      profileSoFar: {},
    };
    const reply = rulesBasedOnboardingReply(input);
    expect(reply.fieldUpdates.company_name).toBe("Acme Beauty");
    expect(reply.assistantMessage).toMatch(/industry/i);
  });

  it("never asks cosmetics questions for a non-cosmetics industry", () => {
    const input: OnboardingChatInput = {
      messages: [
        { role: "assistant", content: "What industry are you in?" },
        { role: "user", content: "Logistics" },
      ],
      profileSoFar: { company_name: "Acme" },
    };
    const reply = rulesBasedOnboardingReply(input);
    expect(reply.fieldUpdates.is_cosmetics_industry).toBe(false);
    expect(reply.assistantMessage).not.toMatch(/NPRA|Halal|GMP/i);
  });

  it("asks the cosmetics-specific questions once industry is detected as cosmetics", () => {
    const input: OnboardingChatInput = {
      messages: [
        { role: "assistant", content: "What industry are you in?" },
        { role: "user", content: "Cosmetics" },
      ],
      profileSoFar: { company_name: "Acme" },
    };
    const reply = rulesBasedOnboardingReply(input);
    expect(reply.fieldUpdates.is_cosmetics_industry).toBe(true);
  });

  it("presents a summary and asks for confirmation once the profile is complete", () => {
    const completeProfile = {
      company_name: "Acme",
      industry: "Logistics",
      country_of_operation: "Malaysia",
      products_or_services: "Freight",
      company_size_employees: "11-50",
      annual_revenue_range: "1M-5M",
      current_markets_served: ["Malaysia"],
      export_experience: false,
      target_expansion_country: null,
      expansion_goals: "Grow",
      expansion_budget: null,
    };
    const input: OnboardingChatInput = {
      messages: [
        { role: "assistant", content: "Do you have a budget in mind?" },
        { role: "user", content: "none" },
      ],
      profileSoFar: completeProfile,
    };
    const reply = rulesBasedOnboardingReply(input);
    expect(reply.isReadyForConfirmation).toBe(true);
    expect(reply.isConfirmed).toBe(false);
    expect(reply.assistantMessage).toMatch(/Did I get that right/i);
  });

  it("confirms once the founder gives a clear affirmative after the summary", () => {
    const completeProfile = {
      company_name: "Acme",
      industry: "Logistics",
      country_of_operation: "Malaysia",
      products_or_services: "Freight",
      company_size_employees: "11-50",
      annual_revenue_range: "1M-5M",
      current_markets_served: ["Malaysia"],
      export_experience: false,
      target_expansion_country: null,
      expansion_goals: "Grow",
      expansion_budget: null,
    };
    const input: OnboardingChatInput = {
      messages: [
        { role: "assistant", content: "Here's what I've got... Did I get that right?" },
        { role: "user", content: "Yes, that's correct" },
      ],
      profileSoFar: completeProfile,
    };
    const reply = rulesBasedOnboardingReply(input);
    expect(reply.isConfirmed).toBe(true);
  });
});
