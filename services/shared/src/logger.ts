import winston from "winston";

export enum LogLevel {
  Error = "error",
  Warning = "warn",
  Info = "info",
  Debug = "debug",
}

export type LogInput = {
  subService: string;
  message: string;
  details?: Record<string, unknown>;
};

// Console transport only: Lambda's filesystem is ephemeral/read-only outside
// /tmp, and CloudWatch Logs already captures stdout — file transports would
// just be silently discarded on every cold start.
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL ?? "info",
  format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
  transports: [new winston.transports.Console()],
});

const log = (level: LogLevel, { subService, message, details }: LogInput): void => {
  logger.log(level, message, { subService, details });
};

export const logError = (input: LogInput): void => log(LogLevel.Error, input);
export const logWarning = (input: LogInput): void => log(LogLevel.Warning, input);
export const logInfo = (input: LogInput): void => log(LogLevel.Info, input);
export const logDebug = (input: LogInput): void => log(LogLevel.Debug, input);
