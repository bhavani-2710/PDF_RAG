"use client";

import * as React from "react";
import ReactMarkdown from "react-markdown";

import { SendHorizonal, Loader2, FileText, Bot, User } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Doc {
  pageContent?: string;
  metadata?: {
    loc?: {
      pageNumber?: number;
    };
    source?: string;
  };
}

interface IMessage {
  role: "assistant" | "user";
  content?: string;
  documents?: Doc[];
}

const ChatComponent: React.FC = () => {
  const [message, setMessage] = React.useState("");
  const [messages, setMessages] = React.useState<IMessage[]>([]);
  const [loading, setLoading] = React.useState(false);

  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleSendChatMessage = async () => {
    if (!message.trim()) return;

    const currentMessage = message;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: currentMessage,
      },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const res = await fetch(
        `http://localhost:8000/chat?message=${encodeURIComponent(
          currentMessage,
        )}`,
      );

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data?.message,
          documents: data?.docs,
        },
      ]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#020617]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {messages.length === 0 && (
            <div className="h-[80vh] flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-white">
                  Chat with your PDFs
                </h1>

                <p className="text-slate-400 mt-4 text-lg">
                  Upload a PDF and ask questions using AI-powered retrieval.
                </p>
              </div>
            </div>
          )}

          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex gap-4 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* Assistant Avatar */}
              {msg.role === "assistant" && (
                <div className="h-10 w-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
                  <Bot size={18} className="text-slate-300" />
                </div>
              )}

              {/* Bubble */}
              <div
                className={`max-w-3xl rounded-2xl px-5 py-4 shadow-lg ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-800 text-slate-100 border border-slate-700"
                }`}
              >
                {/* Message */}
                <pre className="prose prose-invert max-w-none prose-p:leading-7 prose-pre:bg-slate-900 text-wrap">
                  <ReactMarkdown>{msg.content || ""}</ReactMarkdown>
                </pre>

                {/* Attachments */}
                {msg.documents && msg.documents.length > 0 && (
                  <div className="mt-6 border-t border-slate-700 pt-5">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-2 w-2 rounded-full bg-green-400" />

                      <p className="text-sm font-semibold text-slate-300">
                        PDF References
                      </p>
                    </div>

                    <div className="space-y-3">
                      {Array.from(
                        new Map(
                          msg.documents.map((doc) => [
                            doc.metadata?.source,
                            doc,
                          ]),
                        ).values(),
                      ).map((doc, i) => {
                        const rawSource = doc.metadata?.source || "";

                        const fileName =
                          rawSource.split("\\").pop() || "document.pdf";

                        return (
                          <div
                            key={i}
                            className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900 p-4"
                          >
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg bg-slate-800 flex items-center justify-center">
                                <FileText
                                  size={18}
                                  className="text-slate-300"
                                />
                              </div>

                              <div>
                                <p className="text-sm font-medium text-white">
                                  {fileName}
                                </p>

                                <p className="text-xs text-slate-400">
                                  Referenced PDF
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar */}
              {msg.role === "user" && (
                <div className="h-10 w-10 rounded-full bg-blue-700 flex items-center justify-center shrink-0">
                  <User size={18} className="text-white" />
                </div>
              )}
            </div>
          ))}

          {/* Loading */}
          {loading && (
            <div className="flex gap-4">
              <div className="h-10 w-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                <Bot size={18} className="text-slate-300" />
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 flex items-center gap-3">
                <Loader2 className="animate-spin" size={18} />

                <span className="text-slate-300">Thinking...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input */}
      <div className="border-t border-slate-800 bg-[#020617] p-5">
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <Input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask anything about your PDF..."
            className="h-12 bg-slate-900 border-slate-700 text-white"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSendChatMessage();
              }
            }}
          />

          <Button
            variant="ghost"
            onClick={handleSendChatMessage}
            disabled={!message.trim() || loading}
            className="h-12 px-5 border-slate-600"
          >
            <SendHorizonal size={18} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ChatComponent;
