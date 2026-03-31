"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useRef } from "react";
import { Car, Wrench, ShieldAlert } from "lucide-react";
import { MessageList } from "./message-list";
import { ChatInput } from "./chat-input";

const SUGGESTED_PROMPTS = [
  {
    icon: Car,
    label: "Decode VIN 1HGCM82633A004352",
  },
  {
    icon: Wrench,
    label: "What does code P0420 mean?",
  },
  {
    icon: ShieldAlert,
    label: "Any recalls on a 2020 Toyota Camry?",
  },
];

export function ChatContainer() {
  const { messages, sendMessage, status } = useChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  const isLoading = status === "streaming" || status === "submitted";

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (text: string) => {
    sendMessage({ text });
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-white/10 bg-[#0f0f0f] px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600">
            <Car className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">AutoShop AI</h1>
            <p className="text-xs text-gray-400">
              VIN decoder &middot; DTC lookup &middot; Recall search
            </p>
          </div>
        </div>
      </header>

      {/* Messages area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6"
      >
        <div className="mx-auto max-w-3xl">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[60vh] flex-col items-center justify-center gap-8">
              <div className="text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600/20">
                  <Car className="h-8 w-8 text-blue-400" />
                </div>
                <h2 className="text-2xl font-semibold text-white">
                  Welcome to AutoShop AI
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                  Your AI-powered automotive assistant. Ask about VINs,
                  diagnostic codes, or vehicle recalls.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt.label}
                    onClick={() => handleSend(prompt.label)}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-gray-300 transition-colors hover:border-blue-500/40 hover:bg-white/10"
                  >
                    <prompt.icon className="h-4 w-4 flex-shrink-0 text-blue-400" />
                    <span>{prompt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <MessageList messages={messages} />
          )}
        </div>
      </div>

      {/* Input area */}
      <div className="flex-shrink-0 border-t border-white/10 bg-[#0f0f0f] px-4 py-4">
        <div className="mx-auto max-w-3xl">
          <ChatInput onSend={handleSend} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
