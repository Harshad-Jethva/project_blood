import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.REACT_APP_GEMINI_API_KEY) {
  throw new Error('Gemini API key is not configured');
}

const genAI = new GoogleGenerativeAI(process.env.REACT_APP_GEMINI_API_KEY);
export const geminiModel = genAI.getGenerativeModel({ model: "gemini-pro" });