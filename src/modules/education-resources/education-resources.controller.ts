import { Request, Response, NextFunction } from 'express';
import * as service from './education-resources.service';

export async function getAllResourcesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const resources = await service.getAllResources(req.query as { language?: string; category?: string });
    res.status(200).json({ success: true, data: resources });
  } catch (err) { next(err); }
}

export async function getResourceByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const resource = await service.getResourceById(req.params.id as string);
    res.status(200).json({ success: true, data: resource });
  } catch (err) { next(err); }
}

export async function createResourceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const resource = await service.createResource(req.user!.id, req.body);
    res.status(201).json({ success: true, data: resource });
  } catch (err) { next(err); }
}

export async function updateResourceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const resource = await service.updateResource(req.params.id as string, req.body);
    res.status(200).json({ success: true, data: resource });
  } catch (err) { next(err); }
}

export async function deleteResourceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await service.deleteResource(req.params.id as string);
    res.status(200).json({ success: true, data: null, message: 'Resource deleted' });
  } catch (err) { next(err); }
}
