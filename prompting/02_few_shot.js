import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

async function main(){
 const result = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [{ role: "user", content: `what is 2 + 2 equals?
      Examples : 
      - what is 5 + 4 ?
      Expected output : 9 (Nine)
      - what is 10 + 10 ?
      Expected output : 20 (Twenty)
      ` }]
  });
  console.log(`Answer from Grok: ${result.choices[0].message.content}`);
}

main();