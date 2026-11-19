import { createOpenAI } from "@ai-sdk/openai";
import { stepCountIs, streamText, type ModelMessage, type ToolSet, type UIMessage } from "ai";

import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "./run-id.ts";

export function createResponsesCall(
  request: Request,
  config: { baseURL: string; apiKey: string; model: string },
  messages: ModelMessage[],
  options: { instructions: string; tools: ToolSet; originalMessages: UIMessage[] },
) {
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: `${config.baseURL.replace(/\/+$/, "").replace(/\/v1$/, "")}/v1`,
    apiKey: config.apiKey,
    headers: { "Lovable-API-Key": config.apiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: runIdFetch.fetch,
  });
  const result = streamText({
    model: provider.responses(config.model),
    instructions: options.instructions,
    messages,
    tools: options.tools,
    stopWhen: stepCountIs(20),
    abortSignal: request.signal,
    providerOptions: {
      openai: {
        forceReasoning: true,
        reasoningEffort: "low",
        reasoningSummary: "auto",
        store: false,
        include: ["reasoning.encrypted_content"],
      },
    },
  });
  return withLovableAiGatewayRunIdHeader(
    result.toUIMessageStreamResponse({
      originalMessages: options.originalMessages,
      sendReasoning: true,
      onError: friendlyError,
    }),
    runIdFetch,
  );
}

function friendlyError(error: unknown): string {
  const status =
    typeof error === "object" && error && "statusCode" in error
      ? Number((error as { statusCode?: number }).statusCode)
      : undefined;
  if (status === 429) return "Coco is a little busy right now. Please try again in a moment.";
  if (status === 402)
    return "The chat helper has run out of AI credits. The shop owner needs to add more in their Lovable workspace.";
  if (status === 403) return "The chat helper isn't allowed to answer that right now.";
  console.error("chat error", error);
  return "Sorry, something went wrong. Please try again.";
}
