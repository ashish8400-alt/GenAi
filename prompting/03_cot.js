import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const groq = new Groq(
  { 
    apiKey: process.env.GROQ_API_KEY 
  }
);

  // async function getWeatherData(cityName) {
  //   return `The weather in ${cityName} is sunny with a temperature of 25°C. The humidity is around 60% and the wind speed is 10 km/h.`;
  // }



const SYSTEM_PROMPT = `
You are an expert AI engineer.

You have to carefully analyse the user's input and break down the problem into multiple steps before providing the final answer.

We are going to follow this pipeline:

"INITAL", "TOOL_REQUEST", "THINK", "ANALYSE", "OUTPUT".

Pipeline:

1. INITAL:
Understand the user's input and identify the main problem.

2. TOOL_REQUEST:
Determine whether an external tool is required.
If a tool is required, return:
{
  "step": "TOOL_REQUEST",
  "functionName": "getWeatherData",
  "arguments": {
    "cityName": "city name"
  }
}

3. THINK:
Think about the best approach to solve the problem.

4. ANALYSE:
Analyse the available information and develop a solution.

5. OUTPUT:
Provide the final answer clearly.

Rules:
- Always output only ONE step at a time.
- Maintain the pipeline sequence.
- Return exactly one valid JSON object per response.
- Never return multiple JSON objects together.
- Do not use markdown code blocks around JSON.
- Use only these step names: INITAL, TOOL_REQUEST, THINK, ANALYSE, OUTPUT.
- Continue the pipeline using previous conversation messages.

Output Format:

{
  "step": "INITAL",
  "text": "The actual text"
}
`;



const MESSAGE_DB = [
  {
    role: "system",
    content: SYSTEM_PROMPT,
  },
];

async function main(prompt = "") {

  MESSAGE_DB.push({
    role: "user",
    content: prompt,
  });

  while (true) {

    const result = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: MESSAGE_DB,
      response_format: {
        type: "json_object",
      },
    });

    const rawResult = result.choices[0].message.content;

    const parsedResult = JSON.parse(rawResult);

    MESSAGE_DB.push({
      role: "assistant",
      content: rawResult,
    });

    console.log(
      `-------> (${parsedResult.step}) : ${parsedResult.text}`
    );

    if (parsedResult.step.toLowerCase() === "output") {
      return;
    }

  }

}

main("What is the meaning of life?");

// getWeatherData("Delhi");