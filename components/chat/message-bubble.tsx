import type { UIMessage } from "ai";
import { User, Bot } from "lucide-react";
import { ToolInvocation } from "./tool-invocation";

interface MessageBubbleProps {
  message: UIMessage;
}

/** Render basic markdown: **bold**, *italic*, and newlines */
function renderMarkdown(text: string) {
  // Split into segments for bold, italic, and plain text
  const parts: React.ReactNode[] = [];
  // Process line by line to handle newlines
  const lines = text.split("\n");

  lines.forEach((line, lineIdx) => {
    if (lineIdx > 0) {
      parts.push(<br key={`br-${lineIdx}`} />);
    }

    // Match **bold** and *italic*
    const regex = /(\*\*(.+?)\*\*|\*(.+?)\*)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
      // Text before the match
      if (match.index > lastIndex) {
        parts.push(line.slice(lastIndex, match.index));
      }

      if (match[2]) {
        // Bold
        parts.push(
          <strong key={`b-${lineIdx}-${match.index}`} className="font-semibold">
            {match[2]}
          </strong>
        );
      } else if (match[3]) {
        // Italic
        parts.push(
          <em key={`i-${lineIdx}-${match.index}`}>{match[3]}</em>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    // Remaining text after last match
    if (lastIndex < line.length) {
      parts.push(line.slice(lastIndex));
    }
  });

  return parts;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  // Extract text parts and tool parts from the message
  const textParts = message.parts.filter((p) => p.type === "text");
  const toolParts = message.parts.filter(
    (p) => p.type === "dynamic-tool" || p.type.startsWith("tool-")
  );

  return (
    <div
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"}`}
    >
      {/* Avatar */}
      <div
        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-blue-600" : "bg-white/10"
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-white" />
        ) : (
          <Bot className="h-4 w-4 text-gray-300" />
        )}
      </div>

      {/* Content */}
      <div
        className={`flex max-w-[80%] flex-col gap-2 ${
          isUser ? "items-end" : "items-start"
        }`}
      >
        {/* Text content */}
        {textParts.map((part, idx) => {
          if (part.type !== "text" || !part.text) return null;
          return (
            <div
              key={idx}
              className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                isUser
                  ? "bg-blue-600 text-white"
                  : "bg-[#1a1a1a] text-gray-200 border border-white/5"
              }`}
            >
              {renderMarkdown(part.text)}
            </div>
          );
        })}

        {/* Tool invocations */}
        {toolParts.map((part) => {
          // Handle both typed tool parts and dynamic tool parts
          const toolName =
            part.type === "dynamic-tool"
              ? (part as any).toolName
              : part.type.replace("tool-", "");
          const toolCallId =
            (part as any).toolCallId ?? `tool-${toolName}`;
          const state = (part as any).state ?? "input-available";
          const args = (part as any).input;
          const result = (part as any).output;

          return (
            <ToolInvocation
              key={toolCallId}
              toolName={toolName}
              toolCallId={toolCallId}
              state={state}
              args={args}
              result={result}
            />
          );
        })}
      </div>
    </div>
  );
}
