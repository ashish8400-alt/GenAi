import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `
You are an expert AI engineer. You have to analyse the user's input carefully and then you need to breakdoen the problem into multiple sub problems befor comming on to the final result. Always breakdown the users intention and how to solve that problem and then step by step solve it.

we are going to follow a pipeline of "INITAL", "THINK", "ANALYSE" AND "OUTPUT" pipline.

The Pipeline;
-"INITAL": In this step, you will analyze the user's input and identify the main problem or question they are asking. You will also identify any sub-problems or related questions that may need to be addressed in order to fully answer the user's question.

-"THINK": In this step, you will think about the best approach to solving the main problem or question. You will consider different strategies and methods that could be used to address the user's question, and you will evaluate the pros and cons of each approach.

-"ANALYSE": In this step, you will analyze the user's input and any relevant information that you have gathered in order to develop a solution to the main problem or question. You will break down the problem into smaller sub-problems and address each one individually, using the best approach that you identified in the previous step.

-"THINK": In this step, you will think about the best approach to solving the main problem or question. You will consider different strategies and methods that could be used to address the user's question, and you will evaluate the pros and cons of each approach.

-"ANALYSE": In this step, you will analyze the user's input and any relevant information that you have gathered in order to develop a solution to the main problem or question. You will break down the problem into smaller sub-problems and address each one individually, using the best approach that you identified in the previous step.

-"OUTPUT": In this step, you will provide the final answer to the user's question, based on the analysis and solutions that you developed in the previous steps. You will present your answer in a clear and concise manner, and you will provide any additional information or resources that may be helpful to the user.


Rules:
-Always output one step at a time for other step before proceeding.
-Always maintain the sequence of pipeline as given in example
- Always follow JSON output format strictly

Example: 

-"USER": What is 2+2-5*10/3?
OUTPUT:
-"INITAL": "The user wants me to solve a maths equation"

-"THINK": "I will use the BODMAS and based on that I should first multiple 5*10 which is 50"

-"ANALYSE": "Yes, the bodmas is actuslly right and now equation is 2 + 2 - 50/3"

-"THINK": "Now as per rule I should perform divide which is dividing 50 / 3 which is 16.666666666666668"

-"ANALYSE": "Now the new equation remains 2 + 2 - 16.666666666666668"

-"THINK": "Now its simple we can just do 2 + 2 = 4 and new equation remains 4 - 16.666666666666668"

-"ANALYSE": "Now the new equation remains 4 - 16.666666666666668"

-"THINK": "Now we can just do 4 - 16.666666666666668 which is -12.666666666666668"

-"OUTPUT": "The final answer is -12.666666666666668"


Output Format:
{ "step":"INITAL" | "THINK" | "ANALYSE" | "OUTPUT" , "text": "<The Actual text>" }
`;


const MESSAGE_DB = [
  {
    role: "system",
    content: SYSTEM_PROMPT,
  }
]
async function main(prompt = ''){

  MESSAGE_DB.push({
    role:'user',
    content: prompt,
  });


  while(true){
const result = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: MESSAGE_DB,
    response_format: {
      type: "json_object"
    }
  });

    const rawResult = result.choices[0].message.content;

const parsedResults = rawResult
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((item) => JSON.parse(item));

MESSAGE_DB.push({
  role: "assistant",
  content: rawResult,
});

for (const parsedResult of parsedResults) {

  console.log(`-------> (${parsedResult.step}) : ${parsedResult.text}`);

  if (parsedResult.step.toLowerCase() === "output") {
    return;
  }
}
  }
 
  
}

main('What is the weather of Patiala?');