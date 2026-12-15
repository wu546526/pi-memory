import type { LlmClient, OpenAICompatLlmConfig } from "./types.js";
export declare function openaiCompatHealthCheck(baseUrl: string, apiKey?: string): Promise<boolean>;
export declare function createOpenAICompatLlmClient(cfg: OpenAICompatLlmConfig): LlmClient;
