import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";
import type { CompatibilityInsight, VibeProfile } from "@vibe/shared";

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
const gemini = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

async function complete(prompt: string, fallback: string) {
  try {
    if (openai) {
      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL ?? "gpt-4.1-mini",
        messages: [
          {
            role: "system",
            content:
              "You are Vibe's emotionally intelligent matching and conversation assistant. Be specific, safe, concise, and never manipulative."
          },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      });

      return response.choices[0]?.message.content?.trim() || fallback;
    }

    if (gemini) {
      const response = await gemini.models.generateContent({
        model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
        contents: prompt
      });
      return response.text?.trim() || fallback;
    }
  } catch (error) {
    console.warn("AI provider failed, using deterministic fallback", error);
  }

  return fallback;
}

export async function generateMatchExplanation(
  viewer: VibeProfile,
  candidate: VibeProfile,
  insight: CompatibilityInsight
) {
  return complete(
    `Explain why ${viewer.name} and ${candidate.name} match. Score: ${insight.score}. Reasons: ${insight.reasons.join(
      "; "
    )}. Return three concise bullets.`,
    insight.reasons.map((reason) => `- ${reason}`).join("\n")
  );
}

export async function generateIcebreakers(profile: VibeProfile, match: VibeProfile) {
  const fallback = [
    `Ask ${match.name} what a perfect ${match.interests[0] ?? "weekend"} day looks like.`,
    `Mention the ${profile.interests.find((interest) => match.interests.includes(interest)) ?? "shared curiosity"} overlap.`,
    `Try: "Your bio has range. What part should I ask about first?"`
  ];

  const text = await complete(
    `Generate five non-cheesy dating app icebreakers from this profile:
Viewer: ${profile.bio}; interests ${profile.interests.join(", ")}.
Match: ${match.bio}; interests ${match.interests.join(", ")}.`,
    fallback.map((item) => `- ${item}`).join("\n")
  );

  return text
    .split("\n")
    .map((line) => line.replace(/^[-*\d. ]+/, "").trim())
    .filter(Boolean)
    .slice(0, 5);
}

export async function improveMessage(message: string, tone = "warm") {
  return complete(
    `Improve this dating app message so it feels ${tone}, specific, respectful, and conversational. Keep it under 40 words: "${message}"`,
    message.length < 12 ? `${message} Also, what made you smile today?` : message
  );
}

export async function detectConversationHealth(messages: string[]) {
  const latest = messages.slice(-8).join("\n");
  return complete(
    `Assess this conversation for dryness and suggest two engaging topics. Return JSON with health, reason, topics. Conversation:\n${latest}`,
    JSON.stringify({
      health: messages.length < 4 ? "warming_up" : "needs_texture",
      reason: "Short messages need a more specific prompt.",
      topics: ["Ask about a recent obsession", "Invite a story tied to a shared interest"]
    })
  );
}

export async function moderateText(text: string) {
  const lower = text.toLowerCase();
  const unsafe = ["scam", "wire money", "hate", "threat"].some((term) => lower.includes(term));
  if (unsafe) {
    return { status: "FLAGGED", confidence: 86, reason: "Matched high-risk moderation keywords" };
  }

  const result = await complete(
    `Classify this dating/social content as CLEAN, REVIEW, or BLOCKED. Return one short reason. Text: "${text}"`,
    "CLEAN: no obvious safety issue"
  );

  return {
    status: result.includes("BLOCKED") ? "BLOCKED" : result.includes("REVIEW") ? "REVIEW" : "CLEAN",
    confidence: result.includes("CLEAN") ? 72 : 88,
    reason: result
  };
}
