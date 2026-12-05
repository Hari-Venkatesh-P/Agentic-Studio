/* eslint-disable no-undef */
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { flightExtractionPrompt, flightUiPrompt } from "./prompts.js";

dotenv.config();

const ai = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY, apiVersion: "v1beta" })
  : null;

const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

async function generate(contents, systemInstruction, temperature = 0.1) {
  if (!ai) throw new Error("GEMINI_API_KEY is not configured");
  let result;
  try {
    result = await ai.models.generateContent({
      model,
      contents,
      config: { systemInstruction, temperature },
    });
  } catch (error) {
    console.error("[Gemini API] generateContent failed:", {
      message: error instanceof Error ? error.message : String(error),
      name: error?.name,
      status: error?.status,
      statusCode: error?.statusCode,
    });
    throw error;
  }
  return result.text?.trim() || "";
}

export async function generateUi(query, systemInstruction) {
  return generate(query, systemInstruction, 0.1);
}

export async function generateFlightUi(intent, entityData) {
  const text = await generate(
    JSON.stringify({ intent, entityData }),
    flightUiPrompt(),
    0.1,
  );

  if (!text) throw new Error("Gemini returned an empty UI response");

  const cleaned = text.replace(/^```(?:json|openui)?\s*/i, "").replace(/\s*```$/, "").trim();

  if (!cleaned.includes("root = AgentFlightUI(")) {
    throw new Error("Gemini returned invalid OpenUI Lang");
  }

  if (intent === "FLIGHT_BOOKING_CONFIRMATION") {
    if (!cleaned.includes('Mutation("confirmBooking"') ||
        !cleaned.includes("Action([@Run(confirmBooking)])") ||
        /confirmBooking\s*\(/.test(cleaned) && !cleaned.includes('Mutation("confirmBooking"')) {
      throw new Error("Gemini returned an invalid confirmation Mutation action");
    }
  }

  return cleaned;
}

export async function extractFlightSearch(query) {
  const now = new Date();
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const currentDate = `${dateParts.find((part) => part.type === "year").value}-${dateParts.find((part) => part.type === "month").value}-${dateParts.find((part) => part.type === "day").value}`;

  const text = await generate(query, flightExtractionPrompt(currentDate), 0);
  if (!text) throw new Error("Gemini returned an empty flight extraction response");

  try {
    return JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
  } catch {
    throw new Error("Gemini returned invalid flight extraction JSON");
  }
}
