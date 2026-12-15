import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });



groq.chat.completions.create({
  model: "openai/gpt-oss-120b",
  messages: [
    {
      role: "user",
      content: "Hello, How are you?"
    }
  ],
}).then((response) => {
  console.log(response.choices[0].message.content);
});