export type CliLogOptions = {
    verbose?: boolean;
    debug?: boolean;
};
export type CliLog = {
    info(message: string): void;
    success(message: string): void;
    warn(message: string): void;
    error(message: string): void;
    debug(message: string): void;
    line(label: string, value: string): void;
};
/** 本地时间戳（error 行专用）：让 err.log 可按时间窗口过滤。
 * 背景：observation-watch 等巡检对无时间戳日志只能全文件累计匹配，
 * 历史错误永久计入导致假阳性重复告警（2026-12-04 drain-shutdown-queue 案例）。 */
export declare function localTimestamp(): string;
export declare function createCliLog(opts?: CliLogOptions): CliLog;
