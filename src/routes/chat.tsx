import { useChat } from "@ai-sdk/react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport, type UIMessage } from "ai";
import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { Conversation, ConversationContent, ConversationScrollButton } from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput, type ToolPart } from "@/components/ai-elements/tool";
import { BrandMark } from "@/components/app/BrandMark";
import { BackButton } from "@/components/app/TopBar";
import { ChatCartResult, ChatOrderCard, ChatProductCards } from "@/components/chat/ChatCards";
import { PRODUCTS } from "@/lib/catalog";
import type { AddToCartOutput, ShopContext, ShowOrderOutput, ShowProductsOutput } from "@/lib/chat-context";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "Ask Coco — OH! COCO chocolate concierge" },
      {
        name: "description",
        content: "Chat with Coco for flavour picks, prices, stock, your cart and your OH! COCO orders.",
      },
      { property: "og:title", content: "Ask Coco — OH! COCO chocolate concierge" },
      { property: "og:description", content: "Flavour picks, prices and order help from OH! COCO's chat helper." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

const CHAT_KEY = "ohcoco-chat-v1";

type SavedChat = { messages: UIMessage[]; applied: string[] };

function loadChat(): SavedChat {
  try {
    const raw = window.localStorage.getItem(CHAT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedChat>;
      return { messages: parsed.messages ?? [], applied: parsed.applied ?? [] };
    }
  } catch {
    // ignore corrupt storage
  }
  return { messages: [], applied: [] };
}

const SUGGESTIONS = [
  "I'm craving something nutty",
  "What's in stock today?",
  "Which combo is the best value?",
  "Where's my last order?",
];

const TOOL_TITLES: Record<string, string> = {
  "tool-show_products": "Menu checked",
  "tool-add_to_cart": "Cart updated",
  "tool-show_order": "Order checked",
};

function ChatPage() {
  return (
    <div className="flex h-dvh justify-center bg-stage">
      <div className="relative flex h-dvh w-full max-w-[440px] flex-col overflow-hidden bg-background shadow-phone">
        <header className="flex items-center gap-3 border-b border-border/60 px-5 pb-3 pt-5">
          <BackButton />
          <div className="flex flex-1 items-center gap-3">
            <BrandMark framed className="px-2.5 py-1.5" />
            <div className="leading-tight">
              <h1 className="font-display text-lg font-semibold">Ask Coco</h1>
              <p className="text-xs text-muted-foreground">Your chocolate concierge</p>
            </div>
          </div>
          <ClientOnly fallback={<div className="size-11" />}>
            <NewChatButton />
          </ClientOnly>
        </header>
        <ClientOnly fallback={<div className="flex-1" />}>
          <ChatWindow />
        </ClientOnly>
      </div>
    </div>
  );
}

/** Lets the header clear the chat; the window listens for this event. */
function NewChatButton() {
  return (
    <button
      type="button"
      aria-label="Start a new chat"
      onClick={() => window.dispatchEvent(new Event("ohcoco-chat-reset"))}
      className="press grid size-11 place-items-center rounded-full bg-card text-foreground shadow-card"
    >
      <RotateCcw className="size-4.5" />
    </button>
  );
}

function ChatWindow() {
  const store = useStore();
  const [saved] = useState(loadChat);
  const applied = useRef(new Set(saved.applied));
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { messages, sendMessage, setMessages, status, stop, error, clearError } = useChat({
    id: "ohcoco-chat",
    messages: saved.messages,
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    onError: (err) => toast.error(err.message || "Couldn't reach Coco. Check your connection."),
  });

  const busy = status === "submitted" || status === "streaming";

  const shopSnapshot = useCallback((): ShopContext => {
    return {
      products: PRODUCTS.map((p) => ({
        id: p.id,
        name: p.name,
        kind: p.kind,
        description: p.description,
        notes: p.notes,
        contents: p.contents ?? [],
        price: store.priceOf(p.id),
        available: store.isAvailable(p.id),
      })),
      cart: store.cart.map((l) => ({ id: l.id, qty: l.qty })),
      orders: store.orders.slice(0, 10).map((o) => ({
        id: o.id,
        createdAt: o.createdAt,
        lines: o.lines.map((l) => ({ name: l.name, qty: l.qty, price: l.price })),
        total: o.total,
        payment: o.details.payment,
        address: o.details.address.slice(0, 300),
      })),
    };
  }, [store]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    clearError();
    void sendMessage({ text: trimmed }, { body: { shop: shopSnapshot() } });
  };

  // Apply cart additions the assistant made, exactly once per tool call.
  const { add } = store;
  useEffect(() => {
    for (const message of messages) {
      if (message.role !== "assistant") continue;
      for (const part of message.parts) {
        if (part.type !== "tool-add_to_cart" || part.state !== "output-available") continue;
        if (applied.current.has(part.toolCallId)) continue;
        applied.current.add(part.toolCallId);
        const output = part.output as AddToCartOutput;
        if (output.ok && !add(output.productId, output.quantity)) {
          toast.error(`${output.name} just sold out`);
        }
      }
    }
  }, [messages, add]);

  // Remember the conversation on this phone once each reply finishes.
  useEffect(() => {
    if (busy) return;
    window.localStorage.setItem(CHAT_KEY, JSON.stringify({ messages, applied: [...applied.current] }));
  }, [messages, busy]);

  useEffect(() => {
    if (!busy) textareaRef.current?.focus();
  }, [busy]);

  useEffect(() => {
    const reset = () => {
      stop();
      setMessages([]);
      clearError();
      applied.current = new Set();
      window.localStorage.removeItem(CHAT_KEY);
      textareaRef.current?.focus();
    };
    window.addEventListener("ohcoco-chat-reset", reset);
    return () => window.removeEventListener("ohcoco-chat-reset", reset);
  }, [stop, setMessages, clearError]);

  const last = messages.at(-1);
  const waiting =
    busy &&
    (last?.role === "user" || !last?.parts.some((p) => (p.type === "text" && p.text.length > 0) || p.type.startsWith("tool-")));

  return (
    <>
      <Conversation className="min-h-0">
        <ConversationContent className="gap-6 px-4 py-6">
          {messages.length === 0 && <EmptyState onPick={send} />}
          {messages.map((message) => (
            <Message key={message.id} from={message.role}>
              <MessageContent className="gap-3 text-[0.95rem] leading-relaxed group-[.is-user]:rounded-3xl group-[.is-user]:rounded-br-lg group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground">
                {message.parts.map((part, i) => {
                  const key = `${message.id}-${i}`;
                  if (part.type === "text") {
                    return message.role === "assistant" ? (
                      <MessageResponse key={key}>{part.text}</MessageResponse>
                    ) : (
                      <p key={key} className="whitespace-pre-wrap">
                        {part.text}
                      </p>
                    );
                  }
                  if (part.type.startsWith("tool-")) {
                    return <ToolBlock key={key} part={part as ToolPart} />;
                  }
                  return null;
                })}
              </MessageContent>
            </Message>
          ))}
          {waiting && (
            <Message from="assistant">
              <MessageContent>
                <Shimmer className="text-sm">Coco is thinking…</Shimmer>
              </MessageContent>
            </Message>
          )}
          {error && !busy && (
            <p className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error.message || "Something went wrong. Please try again."}
            </p>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="border-t border-border/60 bg-background px-4 pb-safe pt-3">
        <PromptInput
          onSubmit={(msg: PromptInputMessage) => send(msg.text)}
          className="mb-3 rounded-3xl bg-card shadow-card"
        >
          <PromptInputTextarea
            ref={textareaRef}
            autoFocus
            placeholder="Ask about flavours, prices or your order…"
            className="min-h-12 text-[0.95rem]"
          />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit status={status} onStop={stop} className="rounded-full" />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </>
  );
}

function EmptyState({ onPick }: { onPick: (text: string) => void }) {
  return (
    <div className="animate-fade-up flex flex-col items-center gap-5 pt-6 text-center">
      <div className="grid size-24 place-items-center rounded-full bg-gradient-chocolate shadow-float ring-4 ring-gold/40">
        <BrandMark className="w-16" />
      </div>
      <div>
        <h2 className="font-display text-2xl font-semibold">Hello, chocolate lover</h2>
        <p className="mx-auto mt-1.5 max-w-64 text-sm text-muted-foreground">
          I can pick a flavour for your mood, add cups to your cart, or look up your orders.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onPick(s)}
            className="press rounded-full border border-border bg-card px-4 py-2 text-sm font-medium shadow-card"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function ToolBlock({ part }: { part: ToolPart }) {
  const done = part.state === "output-available";
  let card = null;
  if (done && part.type === "tool-show_products") {
    card = <ChatProductCards productIds={(part.output as ShowProductsOutput).productIds} />;
  } else if (done && part.type === "tool-add_to_cart") {
    card = <ChatCartResult output={part.output as AddToCartOutput} />;
  } else if (done && part.type === "tool-show_order") {
    card = <ChatOrderCard orderId={(part.output as ShowOrderOutput).orderId} />;
  }
  return (
    <div className="flex flex-col gap-2">
      {card}
      {part.type !== "dynamic-tool" && (
        <Tool defaultOpen={false} className="mb-0 rounded-2xl border-border/70 bg-card/60">
          <ToolHeader
            type={part.type}
            state={part.state}
            title={TOOL_TITLES[part.type] ?? "Working on it"}
            className="p-2.5 text-xs"
          />
          <ToolContent>
            <ToolInput input={part.input} />
            <ToolOutput output={part.output} errorText={part.errorText} />
          </ToolContent>
        </Tool>
      )}
    </div>
  );
}
