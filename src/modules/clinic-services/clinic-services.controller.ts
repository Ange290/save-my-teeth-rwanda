import { Request, Response, NextFunction } from 'express';
import * as clinicServicesService from './clinic-services.service';
import { PRICE_DISCLAIMER } from './clinic-services.service';

export async function getAllClinicServicesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const services = await clinicServicesService.getAllClinicServices(req.query as { treatmentId?: string; district?: string; clinicId?: string });
    res.status(200).json({ success: true, data: services, meta: { priceDisclaimer: PRICE_DISCLAIMER } });
  } catch (err) { next(err); }
}

export async function getClinicServiceByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const service = await clinicServicesService.getClinicServiceById(req.params.id as string);
    res.status(200).json({ success: true, data: service, meta: { priceDisclaimer: PRICE_DISCLAIMER } });
  } catch (err) { next(err); }
}

export async function createClinicServiceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const service = await clinicServicesService.createClinicService(req.user!.id, req.body, req.user!.role);
    res.status(201).json({ success: true, data: service, meta: { priceDisclaimer: PRICE_DISCLAIMER } });
  } catch (err) { next(err); }
}

export async function updateClinicServiceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const service = await clinicServicesService.updateClinicService(req.params.id as string, req.user!.id, req.body, req.user!.role);
    res.status(200).json({ success: true, data: service, meta: { priceDisclaimer: PRICE_DISCLAIMER } });
  } catch (err) { next(err); }
}

export async function deleteClinicServiceHandler(req: Request, res: Response, next: NextFunction) {
  try {
    await clinicServicesService.deleteClinicService(req.params.id as string, req.user!.id, req.user!.role);
    res.status(200).json({ success: true, data: null, message: 'Service deleted' });
  } catch (err) { next(err); }
}
