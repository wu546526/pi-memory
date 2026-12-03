import { theme } from "./theme.js";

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

function prefix(): string {
  return `${theme.prefix()} `;
}

/** 本地时间戳（error 行专用）：让 err.log 可按时间窗口过滤。
 * 背景：observation-watch 等巡检对无时间戳日志只能全文件累计匹配，
 * 历史错误永久计入导致假阳性重复告警（2026-12-04 drain-shutdown-queue 案例）。 */
export function localTimestamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ` +
    `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
  );
}

export function createCliLog(opts: CliLogOptions = {}): CliLog {
  const debugOn = opts.debug ?? process.env.PI_MEMORY_DEBUG === "1";

  return {
    info(message) {
      if (!opts.verbose) return;
      console.error(prefix() + theme.info(message));
    },
    success(message) {
      console.error(prefix() + theme.success(message));
    },
    warn(message) {
      console.error(prefix() + theme.warn(message));
    },
    error(message) {
      console.error(prefix() + theme.error(`[${localTimestamp()}] ${message}`));
    },
    debug(message) {
      if (!debugOn && !opts.verbose) return;
      console.error(prefix() + theme.dim(message));
    },
    line(label, value) {
      console.error(`${prefix()}${theme.label(`${label}`.padEnd(16))} ${theme.value(value)}`);
    },
  };
}
