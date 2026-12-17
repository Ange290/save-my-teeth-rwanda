import { Request, Response, NextFunction } from 'express';
import * as adminService from './admin.service';
import { AccountStatus, VerificationStatus } from '@prisma/client';

export async function getDashboardHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await adminService.getDashboard();
    res.status(200).json({ success: true, data });
  } catch (err) { next(err); }
}

export async function getAllUsersHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await adminService.getAllUsers(req.query as { role?: string; accountStatus?: string; page?: string; limit?: string });
    res.status(200).json({ success: true, data: result.users, meta: result.meta });
  } catch (err) { next(err); }
}

export async function updateUserStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await adminService.updateUserStatus(req.params.id as string, req.body.accountStatus as AccountStatus);
    res.status(200).json({ success: true, data: user });
  } catch (err) { next(err); }
}

export async function verifyClinicHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const clinic = await adminService.verifyClinic(req.params.id as string, req.body.verificationStatus as VerificationStatus);
    res.status(200).json({ success: true, data: clinic });
  } catch (err) { next(err); }
}

export async function verifyDentistHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const dentist = await adminService.verifyDentist(req.params.id as string, req.body.verificationStatus as VerificationStatus);
    res.status(200).json({ success: true, data: dentist });
  } catch (err) { next(err); }
}
