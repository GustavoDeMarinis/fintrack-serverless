import { APIGatewayProxyEventV2, APIGatewayProxyStructuredResultV2 } from "aws-lambda";
import { logInfo } from "@fintrack/shared";

const subService = "accounts-hello";

// Typed as the structured result, not the broader APIGatewayProxyResultV2
// (which also allows a bare string body) — this handler always returns the
// full object, and the narrower type keeps `.statusCode`/`.body` accessible
// without a cast wherever the result is consumed (e.g. in tests).
export const hello = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyStructuredResultV2> => {
  logInfo({
    subService,
    message: "GET /hello",
    details: { requestId: event.requestContext.requestId },
  });

  return {
    statusCode: 200,
    body: JSON.stringify({ message: "hello from fintrack" }),
  };
};
