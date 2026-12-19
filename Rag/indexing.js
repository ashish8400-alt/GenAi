// indexing.js: PDF ko read karke Qdrant database mein store karta hai.


import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { HuggingFaceTransformersEmbeddings } from "@langchain/community/embeddings/huggingface_transformers";
import { QdrantVectorStore } from "@langchain/qdrant";
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });


async function generateVectorEmbeddingsForFile(filepath) {

    // Load the PDF content as document
    const loader = new PDFLoader(filepath);
    const document = await loader.load();


    // Initialize the embedding model

//     const embeddings = new ChatGroq({
//     model: 'text-embedding-3-small',
//     apiKey: process.env.GROQ_API_KEY
// });

    const embeddings = new HuggingFaceTransformersEmbeddings({
        model: "Xenova/all-MiniLM-L6-v2"
    });


    // The vector store

    // QdrantVectorStore.fromExistingCollection()
    const vectorStore = await QdrantVectorStore.fromDocuments(
    document,
    embeddings,
    {
        url: 'http://localhost:6333',
        collectionName: 'chaicode-docs'
    }
);


    await vectorStore.addDocuments(document);

    console.log(`All the documents are indexed.........`);
}


generateVectorEmbeddingsForFile('./software.pdf');