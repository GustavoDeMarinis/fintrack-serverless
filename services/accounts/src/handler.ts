import { APIGatewayProxyEventV2, APIGatewayProxyResultV2 } from "aws-lambda";
import { logInfo } from "@fintrack/shared";

const subService = "accounts-hello";

export const hello = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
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
