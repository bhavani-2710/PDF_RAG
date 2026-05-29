import express from "express";
import cors from "cors";
import multer from "multer";
import { Queue } from "bullmq";
import { ChatOllama, OllamaEmbeddings } from "@langchain/ollama";
import { QdrantVectorStore } from "@langchain/qdrant";

const queue = new Queue("file-upload-queue", {
  connection: {
    host: "localhost",
    port: "6379",
  },
});

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({ storage: storage });

const app = express();
const PORT = 8000;

app.use(cors());

app.get("/", (req, res) => {
  return res.json({ status: "All Good!" });
});

app.post("/upload/pdf", upload.single("pdf"), async (req, res) => {
  await queue.add(
    "file-ready",
    JSON.stringify({
      filename: req.file.originalname,
      destination: req.file.destination,
      path: req.file.path,
    }),
  );
  return res.json({ message: "Uploaded Successfully!" });
});

app.get("/chat", async (req, res) => {
  try {
    const userQuery = req.query.message || "What are temporary commits?";

    // Embeddings
    const embeddings = new OllamaEmbeddings({
      model: "nomic-embed-text",
      baseUrl: "http://127.0.0.1:11434",
    });

    // Vector DB
    const vectorStore = await QdrantVectorStore.fromExistingCollection(
      embeddings,
      {
        url: "http://localhost:6333",
        collectionName: "pdf-docs",
      },
    );

    // Retriever
    const retriever = vectorStore.asRetriever({
      k: 3,
    });

    // Relevant chunks
    const result = await retriever.invoke(userQuery);

    // Convert docs to context
    const context = result.map((doc) => doc.pageContent).join("\n\n");

    // LLM
    const llm = new ChatOllama({
      model: "llama3",
      baseUrl: "http://127.0.0.1:11434",
    });

    // Prompt
    const prompt = `
You are a helpful AI assistant.

Answer ONLY from the provided context.

If the answer is not present in the context, say:
"I could not find the answer in the uploaded PDF."

Context:
${context}

Question:
${userQuery}
`;

    // Generate answer
    const response = await llm.invoke(prompt);

    return res.json({
      message: response.content,
      docs: result,
    });
  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: "Something went wrong",
    });
  }
});

app.listen(PORT, () => console.log(`Server started on PORT ${PORT}! 🚀`));
