import { Request, Response, NextFunction } from 'express';
import * as treatmentsService from './treatments.service';

export async function getAllTreatmentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const treatments = await treatmentsService.getAllTreatments();
    res.status(200).json({ success: true, data: treatments });
  } catch (err) { next(err); }
}

export async function getTreatmentByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const treatment = await treatmentsService.getTreatmentById(req.params.id as string);
    res.status(200).json({ success: true, data: treatment });
  } catch (err) { next(err); }
}

export async function createTreatmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const treatment = await treatmentsService.createTreatment(req.body);
    res.status(201).json({ success: true, data: treatment });
  } catch (err) { next(err); }
}

export async function updateTreatmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const treatment = await treatmentsService.updateTreatment(req.params.id as string, req.body);
    res.status(200).json({ success: true, data: treatment });
  } catch (err) { next(err); }
}

export async function deleteTreatmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await treatmentsService.deleteTreatment(req.params.id as string);
    res.status(200).json({ success: true, data: null, message: 'Treatment deleted' });
  } catch (err) { next(err); }
}
