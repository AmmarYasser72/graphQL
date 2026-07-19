import { unwrapResolverError } from "@apollo/server/errors";
import { type GraphQLFormattedError } from "graphql";

import { AppError } from "../../utils";

const statusCodeToGraphqlCode = (statusCode?: number): string => {
    switch (statusCode) {
        case 400:
            return "BAD_REQUEST";
        case 401:
            return "UNAUTHENTICATED";
        case 403:
            return "FORBIDDEN";
        case 404:
            return "NOT_FOUND";
        case 409:
            return "CONFLICT";
        case 422:
            return "VALIDATION_ERROR";
        default:
            return "INTERNAL_SERVER_ERROR";
    }
};

export const formatGraphqlError = (formattedError: GraphQLFormattedError, error: unknown): GraphQLFormattedError => {
    const originalError = unwrapResolverError(error);

    if (originalError instanceof AppError) {
        return {
            message: originalError.message,
            extensions: {
                code: statusCodeToGraphqlCode(originalError.statusCode),
                statusCode: originalError.statusCode ?? 500,
                details: originalError.details,
            },
        };
    }

    return formattedError;
};
