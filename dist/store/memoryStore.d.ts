import { type TimeInput } from "../utils/time.js";
import type { ConsolidateStoreAccess } from "./consolidatePort.js";
import type { IndexDocument, IntegrityReport, MemoryStats, MemoryStoreOptions, ParsedEntry, ResolvedMemory, StoreMemoryEntry } from "./types.js";
export declare class MemoryStore implements ConsolidateStoreAccess {
    private readonly paths;
    private readonly backend;
    private readonly maxLines;
    private readonly fallbackMaxChars;
    private readonly listeners;
    private consolidating;
    constructor(opts: MemoryStoreOptions);
    private collectResolvedOpts;
    private writePathDeps;
    get agentDir(): string;
    ensureInitialized(): Promise<void>;
    isEmpty(): Promise<boolean>;
    getStats(): Promise<MemoryStats>;
    readRaw(): Promise<string>;
    listEntries(): Promise<ParsedEntry[]>;
    readResolved(): Promise<ResolvedMemory>;
    readForFallback(maxChars?: number): Promise<string>;
    exportForIndex(): Promise<IndexDocument[]>;
    append(entry: StoreMemoryEntry): Promise<void>;
    appendUser(entry: Omit<StoreMemoryEntry, "userAuthored">): Promise<void>;
    appendMany(entries: StoreMemoryEntry[], opts?: {
        mode?: "ifAbsent";
    }): Promise<number>;
    appendIfAbsent(entry: StoreMemoryEntry): Promise<boolean>;
    appendFromCompaction(opts: {
        compactionId: string;
        summary: string;
        subagent?: boolean;
        onComplete?: () => void | Promise<void>;
    }): void;
    private ingestCompactionSummary;
    updateEntry(id: string, patch: Partial<StoreMemoryEntry>): Promise<void>;
    removeEntry(id: string, opts?: {
        force?: boolean;
    }): Promise<void>;
    rewrite(content: string): Promise<void>;
    shouldConsolidate(at?: TimeInput, cronFired?: boolean): Promise<boolean>;
    isConsolidating(): boolean;
    rewriteMemoryUnderLock(updateEntries: (entries: ParsedEntry[]) => Promise<ParsedEntry[]>): Promise<void>;
    hasProcessedCompaction(compactionId: string): Promise<boolean>;
    markCompactionProcessed(compactionId: string): Promise<void>;
    verifyIntegrity(): Promise<IntegrityReport>;
    onSyncToSidecar(listener: () => void): () => void;
    onConsolidateCheck(listener: () => void): () => void;
    private readResolvedUnlocked;
    /**
     * D 瘦身（2026-12-15）：id 压缩为 {yyMMDD}{seq2}（10 字符，原 12 hex）。
     * 同日序号超 99 回退 randomBytes hex，保证唯一性。seq 由当日已存 id 推导。
     */
    private shortIdSeq;
    private newEntryId;
    private newAutoFilePath;
    private readGcTimestamp;
    private readCompactionState;
}
export declare function createMemoryStore(opts: MemoryStoreOptions): MemoryStore;
