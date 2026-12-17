// Ek important baat
// SDK koi AI model nahi hai.

// SDK khud answer generate nahi karta.

// Uska kaam developer ka code easy banana hai. Actual answer Groq ke server par running AI model generate karta hai.



import Groq from "groq-sdk";
import dotenv from "dotenv";
// import { z } from "zod";


dotenv.config({ path: "../.env" });

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});


// 1. Schema create karo
// const userSchema = z.object({
//     name: z.string(),
//     age: z.number(),
//     isStudent: z.boolean()
// });


async function main() {

    const response = await groq.chat.completions.create({
       model: "openai/gpt-oss-20b",
        messages: [
            {
                role: "user",
                content: `Extract the risks from the following document
                Document:
                # Artificial Intelligence

Artificial Intelligence (AI) is a technology that enables machines to perform tasks that normally require human intelligence.

AI is used in healthcare, education, banking, and software development.

Examples of AI:
1. ChatGPT
2. Google Gemini
3. Self-driving cars
4. Voice assistants

AI makes work faster, easier, and more efficient.
                `
            }
        ],
        
       stream:true
    });

    for await (const chunk of response) {
    process.stdout.write(
        chunk.choices[0]?.delta?.content || ""
    );
}

    // console.log(response.choices[0].message.content);
}

main();
