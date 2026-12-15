import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });


const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main(){
 const result = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [{ role: "user", content: "Tell me about the Narendra modi " }]
  });
  console.log(`Answer from Grok: ${result.choices[0].message.content}`);
}

main();