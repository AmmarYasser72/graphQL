import { type NextFunction, type Request, type Response } from 'express';
import { StatusCodes } from 'http-status-codes';

import { AppError } from '../common/exception';

export const notFoundMiddleware = (
  request: Request,
  _response: Response,
  next: NextFunction
): void => {
  next(
    new AppError(
      `Route ${request.method} ${request.originalUrl} not found`,
      StatusCodes.NOT_FOUND,
      'NOT_FOUND'
    )
  );
};
