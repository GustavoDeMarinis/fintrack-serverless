import { ErrorCode, errorResultToApiResponse, isErrorResult } from "../src/errors";

describe("isErrorResult", () => {
  it("returns true for a valid ErrorResult", () => {
    expect(isErrorResult({ code: ErrorCode.NotFound, message: "not found" })).toBe(true);
  });

  it("returns false for a plain domain object", () => {
    expect(isErrorResult({ id: "abc", name: "test" })).toBe(false);
  });

  it("returns false for null and primitives", () => {
    expect(isErrorResult(null)).toBe(false);
    expect(isErrorResult("oops")).toBe(false);
    expect(isErrorResult(42)).toBe(false);
  });
});

describe("errorResultToApiResponse", () => {
  it.each([
    [ErrorCode.BadRequest, 400],
    [ErrorCode.Unauthorized, 401],
    [ErrorCode.Forbidden, 403],
    [ErrorCode.NotFound, 404],
    [ErrorCode.DataConflict, 409],
    [ErrorCode.Unknown, 500],
  ])("maps error code %s to status %i", (code, statusCode) => {
    const response = errorResultToApiResponse({ code, message: "x" });

    expect(response.statusCode).toBe(statusCode);
  });

  it("serializes the message into the response body", () => {
    const response = errorResultToApiResponse({
      code: ErrorCode.Unauthorized,
      message: "Unauthorized",
    });

    expect(JSON.parse(response.body)).toEqual({ message: "Unauthorized" });
  });
});
