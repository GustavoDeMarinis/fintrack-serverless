jest.mock("@fintrack/shared", () => ({
  logInfo: jest.fn(),
}));

import type { APIGatewayProxyEventV2 } from "aws-lambda";
import { hello } from "../src/handler";

const buildEvent = (): APIGatewayProxyEventV2 =>
  ({
    requestContext: { requestId: "test-request-id" },
  }) as APIGatewayProxyEventV2;

describe("hello handler", () => {
  it("returns 200 with the stub message", async () => {
    const result = await hello(buildEvent());

    expect(result.statusCode).toBe(200);
    expect(JSON.parse(result.body as string)).toEqual({
      message: "hello from fintrack",
    });
  });
});
