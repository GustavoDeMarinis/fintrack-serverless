jest.mock("winston", () => {
  const log = jest.fn();
  return {
    createLogger: jest.fn(() => ({ log })),
    format: {
      combine: jest.fn(),
      timestamp: jest.fn(),
      json: jest.fn(),
    },
    transports: {
      Console: jest.fn(),
    },
  };
});

import winston from "winston";
import { logDebug, logError, logInfo, logWarning } from "../src/logger";

describe("logger", () => {
  const mockLog = (winston.createLogger as jest.Mock).mock.results[0].value.log as jest.Mock;

  beforeEach(() => {
    mockLog.mockClear();
  });

  it("logs at debug level with subService/message/details", () => {
    logDebug({ subService: "test", message: "hello", details: { a: 1 } });

    expect(mockLog).toHaveBeenCalledWith("debug", "hello", {
      subService: "test",
      details: { a: 1 },
    });
  });

  it("logs at info level", () => {
    logInfo({ subService: "test", message: "hello" });

    expect(mockLog).toHaveBeenCalledWith("info", "hello", {
      subService: "test",
      details: undefined,
    });
  });

  it("logs at warning level", () => {
    logWarning({ subService: "test", message: "careful" });

    expect(mockLog).toHaveBeenCalledWith("warn", "careful", {
      subService: "test",
      details: undefined,
    });
  });

  it("logs at error level", () => {
    logError({ subService: "test", message: "boom" });

    expect(mockLog).toHaveBeenCalledWith("error", "boom", {
      subService: "test",
      details: undefined,
    });
  });
});
