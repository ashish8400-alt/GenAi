// query.js: User ke question ke according Qdrant se relevant information nikalta hai.


import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { QdrantVectorStore } from "@langchain/qdrant";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const groq = new Groq(
  { 
    apiKey: process.env.GROQ_API_KEY 
  }


)


async function query(userQuery) {



  //Convert user query to vector embeddings?
//Initalize the embedding model
  const embeddings = new HuggingFaceTransformersEmbeddings({
        model: "Xenova/all-MiniLM-L6-v2"
    });




      // Search the vectors in the qdrant
   const vectorStore = await QdrantVectorStore.fromExistingCollection(
    
    embeddings,
    {
        url: 'http://localhost:6333',
        collectionName: 'chaicode-docs'
    }
);




  //get similar vectors and chunks ?
  const vectorRetriver = vectorStore.asRetriever({k: 5});
  const results = await vectorRetriver.invoke(userQuery);




  //feed those chunks to llm model and do a simple chat with {userQuery}
  const SYSTEM_PROMPT = `You are an expert in answering user query based on the provided context about document.
  Do not answere anything beyond what is not provided.

  Always also answer the user in short and tell on which page number that content is avaolable.
  
  User Documents:
  ${results.map(e => JSON.stringify({pageContent: e.pageContent, pageNumber: e.metadata.loc.pageNumber})).join('\n\n')}
  `;

  // console.log(SYSTEM_PROMPT);
   const llmResponse = await groq.chat.completions.create({
            model: "openai/gpt-oss-120b",
messages:[
  {role: 'system', content:SYSTEM_PROMPT},
  {role: 'user', content: userQuery}
]
        });
        console.log(`LLM Response`, llmResponse.choices[0].message.content);
}

query('What is AI')