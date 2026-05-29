"use client";

import ChatComponent from "./components/chat";
import FileUploadComponent from "./components/file-upload";

export default function Home() {
  return (
    <main className="h-screen w-screen bg-[#0f172a] text-white flex overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[320px] border-r border-slate-800 bg-[#111827] p-6 flex flex-col justify-around">
        <h1 className="text-2xl font-bold mb-8">PDF RAG</h1>

        <FileUploadComponent />

        <div className="mt-10 text-sm text-slate-400">
          Upload PDFs and ask questions about the content using AI-powered
          semantic search.
        </div>
      </aside>

      {/* Chat */}
      <section className="flex-1 flex flex-col">
        <ChatComponent />
      </section>
    </main>
  );
}
