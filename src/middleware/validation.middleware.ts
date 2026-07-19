import { type NextFunction, type Request, type Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { type ZodSchema } from 'zod';

import { AppError } from '../common/exception';

export const validationMiddleware =
  <T>(schema: ZodSchema<T>) =>
  (request: Request, _response: Response, next: NextFunction): void => {
    const result = schema.safeParse(request.body);

    if (!result.success) {
      next(
        new AppError(
          result.error.issues.map((issue) => issue.message).join(', '),
          StatusCodes.BAD_REQUEST,
          'VALIDATION_ERROR'
        )
      );
      return;
    }

    request.body = result.data;
    next();
  };
