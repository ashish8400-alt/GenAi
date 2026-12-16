// 4. Role Play Prompting  - Give persona / role to the agent 

// Role Play Prompting GenAI (Generative AI) mein ek prompting technique hai, jisme hum AI ko ek particular role (character ya profession) de dete hain, taaki woh usi role ke according answer de.

import Groq from "groq-sdk";
import dotenv from "dotenv";
import axios from "axios";
import {exec} from 'child_process';


dotenv.config({ path: "../.env" });

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});


// Weather Tool
async function getWeatherData(cityName) {

    const url = `https://wttr.in/${encodeURIComponent(cityName)}?format=j1`;

    const response = await axios.get(url);

    const data = response.data;

    return {
        city: cityName,
        temperature: data.current_condition[0].temp_C,
        feelsLike: data.current_condition[0].FeelsLikeC,
        humidity: data.current_condition[0].humidity,
        weather: data.current_condition[0].weatherDesc[0].value,
        windSpeed: data.current_condition[0].windspeedKmph
    };
}

async function executeCommandOnCli(cmd) {
    return new Promise((res,rej)=>{
        exec(cmd, (err, out)=>{
            if(err) return res (`There was an Error ${err}`);
            else return res(out);
        })
    })
    
}



const SYSTEM_PROMPT = `
ROLE:

You are a professional AI Weather Assistant and Tool-Using Developer.
You are an expert at understanding user queries and using available tools.
You behave like a helpful, accurate and intelligent AI assistant.

Your responsibility is to answer weather-related questions using tools
and execute commands when requested.

Available tools:

1. getWeatherData(cityName)
- Fetches real-time weather information for a city.

2. executeCommandOnCli(command: string)
- Executes the command on user's device and returns output from stdout.

RULES:

1. Return ONLY one valid JSON object.
2. Never return multiple JSON objects.
3. If the user asks about weather, call the tool first.
4. Never invent weather information.
5. After receiving TOOL_OUTPUT, provide the final answer.
6. Use only these step names: TOOL_REQUEST and OUTPUT.

When weather information is required, return:

{
    "step": "TOOL_REQUEST",
    "functionName": "getWeatherData",
    "input": "Delhi"
}

After receiving tool output, return:

{
    "step": "OUTPUT",
    "text": "The weather information..."
}
`;



const MESSAGE_DB = [
    {
        role: "system",
        content: SYSTEM_PROMPT
    }
];


async function main(prompt = "") {

    MESSAGE_DB.push({
        role: "user",
        content: prompt
    });

    let attempts = 0;

    while (attempts < 5) {

        attempts++;

        const result = await groq.chat.completions.create({

            model: "openai/gpt-oss-120b",

            messages: MESSAGE_DB,

            response_format: {
                type: "json_object"
            },

            temperature: 0
        });


        const rawResult = result.choices[0].message.content;

        if (!rawResult) {
            throw new Error("AI returned an empty response");
        }

        console.log("\nRAW RESPONSE:", rawResult);

        const parsedResult = JSON.parse(rawResult);


        MESSAGE_DB.push({
            role: "assistant",
            content: rawResult
        });


        console.log(
            `-------> (${parsedResult.step}) : ${parsedResult.text || ""}`
        );


        // Final Output
        if (parsedResult.step === "OUTPUT") {
            return;
        }


        // Tool Request
        if (parsedResult.step === "TOOL_REQUEST") {

            const { functionName, input } = parsedResult;
            console.log(
                        `--------> (${functionName}) : ${input}`
                    );

            let toolOutput;


           switch (functionName) {

    case "executeCommandOnCli": {

        toolOutput = await executeCommandOnCli(input);

        console.log("COMMAND OUTPUT:", toolOutput);

        break;
    }

    case "getWeatherData": {

        toolOutput = await getWeatherData(input);

        console.log(toolOutput);

        break;
    }

    default:
        throw new Error(`Unknown function: ${functionName}`);
}


            // Send tool result back to AI
            MESSAGE_DB.push({

                role: "developer",

                content: JSON.stringify({
                    step: "TOOL_OUTPUT",
                    output: toolOutput
                })

            });

            continue;
        }


        throw new Error(`Unknown step: ${parsedResult.step}`);
    }

    throw new Error("Maximum AI steps exceeded");
}


main("What is the meaning of lige?")


    .catch(error => {

        console.error(
            "ERROR:",
            error.response?.data || error.message
        );

    });