import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/serverClient";
import {
  createOnboardingProfileForUser,
  getOnboardingProfileForUser,
  updateOnboardingProfileForUser,
  type OnboardingProfileRow,
} from "@/lib/db/onboardingProfiles";
import { createOnboardingMessageForUser, listOnboardingMessagesForUser } from "@/lib/db/onboardingMessages";
import { generateOnboardingChatReply } from "@/lib/reasoning/onboardingChatService";
import { extractFirstUrl, fetchWebsiteText } from "@/lib/onboarding/websiteFetch";
import type { OnboardingProfileFields } from "@/lib/onboarding/types";
import type { ChatMessage } from "@/lib/reasoning/types";

const TurnRequestSchema = z
  .object({
    onboardingProfileId: z.string().uuid().nullable(),
    message: z.string().min(1).max(2000).nullable(),
  })
  .refine((data) => data.onboardingProfileId === null || data.message !== null, {
    message: "message is required once an onboarding session has started",
    path: ["message"],
  });

const NON_FIELD_KEYS = new Set(["id", "user_id", "status", "source_url", "created_at", "updated_at"]);

function rowToProfileFields(row: OnboardingProfileRow): OnboardingProfileFields {
  const fields: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    if (!NON_FIELD_KEYS.has(key) && value !== null) fields[key] = value;
  }
  return fields as OnboardingProfileFields;
}

function mergeFieldUpdates(current: OnboardingProfileFields, updates: Partial<OnboardingProfileFields>): OnboardingProfileFields {
  const merged: Record<string, unknown> = { ...current };
  for (const [key, value] of Object.entries(updates)) {
    if (value !== undefined) merged[key] = value;
  }
  return merged as OnboardingProfileFields;
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const result = TurnRequestSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Invalid request", details: result.error.issues }, { status: 400 });
  }
  const { onboardingProfileId, message } = result.data;

  let profileRow: OnboardingProfileRow;
  let history: ChatMessage[];

  if (onboardingProfileId === null) {
    profileRow = await createOnboardingProfileForUser(user.id);
    history = [];
  } else {
    const existing = await getOnboardingProfileForUser(user.id, onboardingProfileId);
    if (!existing) {
      return NextResponse.json({ error: "Onboarding profile not found" }, { status: 404 });
    }
    profileRow = existing;
    const rows = await listOnboardingMessagesForUser(user.id, onboardingProfileId);
    history = rows.map((r) => ({ role: r.role, content: r.content }));
  }

  let websiteExtract: string | undefined;
  let websiteFetchFailureNote: string | undefined;
  let sourceUrl: string | undefined;

  if (message) {
    history = [...history, { role: "user", content: message }];
    await createOnboardingMessageForUser(user.id, profileRow.id, { role: "user", content: message });

    const url = extractFirstUrl(message);
    if (url) {
      const fetched = await fetchWebsiteText(url);
      if (fetched.ok) {
        websiteExtract = fetched.text;
        sourceUrl = fetched.finalUrl;
      } else {
        websiteFetchFailureNote = `The founder shared a link (${url}) but it couldn't be read (${fetched.reason}).`;
      }
    }
  }

  const profileSoFar = rowToProfileFields(profileRow);
  const reply = await generateOnboardingChatReply({ messages: history, profileSoFar, websiteExtract, websiteFetchFailureNote });

  const mergedFields = mergeFieldUpdates(profileSoFar, reply.fieldUpdates);
  const updatedRow = await updateOnboardingProfileForUser(user.id, profileRow.id, mergedFields, {
    isConfirmed: reply.isConfirmed,
    sourceUrl,
  });
  await createOnboardingMessageForUser(user.id, profileRow.id, { role: "assistant", content: reply.assistantMessage });

  return NextResponse.json({
    onboardingProfileId: profileRow.id,
    assistantMessage: reply.assistantMessage,
    profile: rowToProfileFields(updatedRow),
    isReadyForConfirmation: reply.isReadyForConfirmation,
    isConfirmed: reply.isConfirmed,
    source: reply.source,
  });
}
