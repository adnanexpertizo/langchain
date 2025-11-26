import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import dotenv from "dotenv";

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is not set in .env");
  process.exit(1);
}

const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",  // Updated to stable 2.5 Flash model
  apiKey: process.env.GEMINI_API_KEY,
  temperature: 0.7,  // Optional: Adjust for consistency
  maxOutputTokens: 2048,  // Optional: Limit response length
});

export default model;