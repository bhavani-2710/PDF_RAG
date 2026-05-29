# PDF RAG Chat Application

A full-stack Retrieval-Augmented Generation (RAG) application that allows users to upload PDF files and ask AI-powered questions based on the uploaded documents.

## Features

* Upload PDF documents
* Extract and chunk PDF content
* Generate embeddings using Ollama
* Store vectors in Qdrant
* Semantic search and retrieval
* AI-powered chat interface
* Source-aware responses
* Modern chat UI

---

## Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui

### Backend

* Node.js
* Express.js
* Multer
* BullMQ
* Valkey

### AI / RAG

* LangChain
* Ollama
* Llama 3
* nomic-embed-text
* Qdrant Vector Database

---

## Installation

### 1. Clone Repository

```bash
git clone [https://github.com/bhavani-2710/PDF-RAG.git](https://github.com/bhavani-2710/PDF-RAG.git)
cd pdf-rag
```

---

### 2. Install Dependencies

Frontend:

```bash
cd client
npm install
```

Backend:

```bash
cd server
npm install
```

---

### 3. Start Valkey and Qdrant

```bash
docker run -p 6379:6379 valkey/valkey
docker run -p 6333:6333 qdrant/qdrant
```

---

### 4. Start Ollama

Install Ollama:

https://ollama.com/download

Pull required models:

```bash
ollama pull llama3
ollama pull nomic-embed-text
```

---

### 5. Run Backend

```bash
npm run dev
```

---

### 6. Run Worker

```bash
npm run dev:worker
```

---

### 7. Run Frontend

```bash
npm run dev
```

---

## Project Architecture

```text
PDF Upload
   ↓
Express + Multer
   ↓
BullMQ Queue
   ↓
Worker
   ↓
PDF Parsing
   ↓
Text Chunking
   ↓
Ollama Embeddings
   ↓
Qdrant Vector DB
   ↓
Retriever
   ↓
Llama 3
   ↓
AI Response
```


MIT
