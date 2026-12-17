import { Request, Response, NextFunction } from 'express';
import * as service from './second-opinions.service';
import { Role } from '@prisma/client';

export async function createRequestHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.createRequest(req.user!.id, req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) { next(err); }
}

export async function getMyRequestsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const results = await service.getMyRequests(req.user!.id);
    res.status(200).json({ success: true, data: results });
  } catch (err) { next(err); }
}

export async function getRequestByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.getRequestById(req.params.id as string, req.user!.id, req.user!.role as Role);
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
}

export async function updateStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.updateStatus(req.params.id as string, req.user!.id, req.user!.role as Role, req.body);
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
}

export async function respondToRequestHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await service.respondToRequest(req.params.id as string, req.user!.id, req.body);
    res.status(200).json({ success: true, data: result });
  } catch (err) { next(err); }
}
