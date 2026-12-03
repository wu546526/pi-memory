import { SHUTDOWN_QUEUE_FILE } from "../constants/memory.js";
import { serializeJsonlFrame } from "../utils/jsonl.js";
import { appendText, joinPath } from "../utils/fs.js";

import type { SessionShutdownEvent } from "@earendil-works/pi-coding-agent";

export { readParentSession } from "../utils/session/index.js";

export type ShutdownQueueEntry = {
  sessionFile: string;
  parentSession?: string;
  reason: SessionShutdownEvent["reason"];
  isSubagent: boolean;
  enqueuedAt: string;
};

export function shutdownQueuePath(agentDir: string): string {
  return joinPath(agentDir, SHUTDOWN_QUEUE_FILE);
}

export async function enqueueShutdownMetadata(
  agentDir: string,
  entry: ShutdownQueueEntry,
): Promise<void> {
  // 空 sessionFile 的条目永远不会被 drain 处理（readShutdownQueueEntries 已过滤），
  // 写入只会积累死行（2026-12-04 清点：历史死行 365 条）——源头拒绝。
  if (!entry.sessionFile?.trim()) return;
  await appendText(shutdownQueuePath(agentDir), serializeJsonlFrame(entry));
}
