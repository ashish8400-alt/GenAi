//Its all about SDK


import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

async function main() {

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
      contents: "What is Artificial Intelligence? Answer in only 3-4 lines."
    });

    console.log(response.text);
}

main();