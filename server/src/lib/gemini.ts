import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.warn("[WARNING] GEMINI_API_KEY is not set in environment variables. Fallback AI responses will be used if API key is absent.");
}

export const genAI = apiKey ? new GoogleGenAI({ apiKey }) : null;

export const GEMINI_TEXT_MODEL = "gemini-2.5-flash";
export const GEMINI_VISION_MODEL = "gemini-2.5-flash";
