import { Request, Response, NextFunction } from 'express';
import * as dentistsService from './dentists.service';

export async function getAllDentistsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const dentists = await dentistsService.getAllDentists(req.query as { clinicId?: string; specialization?: string });
    res.status(200).json({ success: true, data: dentists });
  } catch (err) { next(err); }
}

export async function getDentistByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const dentist = await dentistsService.getDentistById(req.params.id as string);
    res.status(200).json({ success: true, data: dentist });
  } catch (err) { next(err); }
}

export async function createDentistHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const dentist = await dentistsService.createDentist(req.user!.id, req.body);
    res.status(201).json({ success: true, data: dentist });
  } catch (err) { next(err); }
}

export async function updateDentistHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const dentist = await dentistsService.updateDentist(req.params.id as string, req.user!.id, req.body, req.user!.role);
    res.status(200).json({ success: true, data: dentist });
  } catch (err) { next(err); }
}

export async function deleteDentistHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await dentistsService.deleteDentist(req.params.id as string);
    res.status(200).json({ success: true, data: null, message: 'Dentist profile deleted' });
  } catch (err) { next(err); }
}
