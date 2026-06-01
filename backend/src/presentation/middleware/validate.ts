import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';

type RequestPart = 'body' | 'query' | 'params';

function applyParsed(req: Request, part: RequestPart, parsed: Record<string, unknown>): void {
  if (part === 'body') {
    req.body = parsed;
    return;
  }
  if (part === 'params') {
    Object.assign(req.params as Record<string, unknown>, parsed);
    return;
  }
  // Express 5: req.query is read-only — merge coerced values in place
  const query = req.query as Record<string, unknown>;
  for (const [key, value] of Object.entries(parsed)) {
    query[key] = value;
  }
}

export function validate(schema: AnyZodObject, part: RequestPart = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[part]) as Record<string, unknown>;
      applyParsed(req, part, parsed);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Validation failed',
            details: error.flatten().fieldErrors,
          },
        });
        return;
      }
      next(error);
    }
  };
}
