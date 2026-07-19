import { type Request, type Response } from 'express';

export interface RequestContext {
  request: Request;
  response: Response;
}
