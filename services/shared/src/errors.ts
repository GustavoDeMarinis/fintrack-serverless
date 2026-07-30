export enum ErrorCode {
  BadRequest,
  Unauthorized,
  Forbidden,
  NotFound,
  DataConflict,
  Unknown,
}

export type ErrorResult = {
  code: ErrorCode;
  message: string;
  details?: Record<string, unknown>;
};

export type Result<T> = T | ErrorResult;

export const isErrorResult = (result: unknown): result is ErrorResult => {
  return (
    typeof result === "object" &&
    result !== null &&
    "code" in result &&
    "message" in result &&
    Object.values(ErrorCode).includes((result as ErrorResult).code)
  );
};

const STATUS_CODE_BY_ERROR_CODE: Record<ErrorCode, number> = {
  [ErrorCode.BadRequest]: 400,
  [ErrorCode.Unauthorized]: 401,
  [ErrorCode.Forbidden]: 403,
  [ErrorCode.NotFound]: 404,
  [ErrorCode.DataConflict]: 409,
  [ErrorCode.Unknown]: 500,
};

export const errorResultToApiResponse = (
  result: ErrorResult
): { statusCode: number; body: string } => ({
  statusCode: STATUS_CODE_BY_ERROR_CODE[result.code],
  body: JSON.stringify({ message: result.message }),
});
