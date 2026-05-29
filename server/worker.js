import { Worker } from "bullmq";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OllamaEmbeddings } from "@langchain/ollama";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const worker = new Worker(
  "file-upload-queue", // specify queue name
  async (job) => {
    console.log(`Job: ${job.data}`);
    const data = JSON.parse(job.data);

    /*
    Path: data.path
    read the pdf from path,
    chunk the pdf,
    call the openai embedding model for every chunk,
    store the chunk in qdrant db
    */

    // Load the pdf
    const loader = new PDFLoader(data.path);
    const docs = await loader.load();

    // Split into chunks
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 1000,
      chunkOverlap: 200,
    });
    const splitDocs = await splitter.splitDocuments(docs);
    console.log("Split docs:", splitDocs.length);

    // Embeddings
    console.log("Creating embeddings model...");
    const embeddings = new OllamaEmbeddings({
      model: "nomic-embed-text",
      baseUrl: "http://127.0.0.1:11434",
    });

    console.log("Testing embedding generation...");

    const testEmbedding = await embeddings.embedQuery("Hello world");

    console.log("Embedding generated!");
    console.log("Vector size:", testEmbedding.length);

    console.log("Connecting Qdrant...");

    // Qdrant
    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embeddings,
      {
        // url: process.env.QDRANT_URL,
        // apiKey: process.env.QDRANT_API_KEY,
        url: "http://localhost:6333",
        collectionName: "pdf-docs",
      },
    );

    // Store vectors
    await vectorStore.addDocuments(splitDocs);
    console.log(`All docs are added to vector store successfully!`);
  },
  {
    concurrency: 5,
    connection: {
      host: "localhost",
      port: "6379",
    },
  },
);
