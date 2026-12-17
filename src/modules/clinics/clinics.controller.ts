import { Request, Response, NextFunction } from 'express';
import * as clinicsService from './clinics.service';

export async function getAllClinicsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const clinics = await clinicsService.getAllClinics(req.query as { district?: string; search?: string; treatmentId?: string });
    res.status(200).json({ success: true, data: clinics });
  } catch (err) { next(err); }
}

export async function getClinicByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const clinic = await clinicsService.getClinicById(req.params.id as string);
    res.status(200).json({ success: true, data: clinic });
  } catch (err) { next(err); }
}

export async function createClinicHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const clinic = await clinicsService.createClinic(req.user!.id, req.body);
    res.status(201).json({ success: true, data: clinic });
  } catch (err) { next(err); }
}

export async function updateClinicHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const clinic = await clinicsService.updateClinic(req.params.id as string, req.user!.id, req.body, req.user!.role);
    res.status(200).json({ success: true, data: clinic });
  } catch (err) { next(err); }
}

export async function deleteClinicHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await clinicsService.deleteClinic(req.params.id as string);
    res.status(200).json({ success: true, data: null, message: 'Clinic deleted' });
  } catch (err) { next(err); }
}
