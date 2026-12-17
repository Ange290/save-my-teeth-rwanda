import { Response } from 'express';

export function successResponse(res: Response, data: unknown, message?: string, statusCode = 200) {
  return res.status(statusCode).json({ success: true, data, message });
}

export function paginatedResponse(res: Response, data: unknown, meta: Record<string, unknown>) {
  return res.status(200).json({ success: true, data, meta });
}

export function errorResponse(res: Response, message: string, statusCode = 500, details?: unknown) {
  return res.status(statusCode).json({ success: false, error: message, ...(details ? { details } : {}) });
}
