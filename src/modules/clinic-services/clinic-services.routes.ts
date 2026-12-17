import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createClinicServiceSchema, updateClinicServiceSchema } from './clinic-services.schema';
import { getAllClinicServicesHandler, getClinicServiceByIdHandler, createClinicServiceHandler, updateClinicServiceHandler, deleteClinicServiceHandler } from './clinic-services.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: ClinicServices
 *   description: Clinic service management
 */

/**
 * @swagger
 * /api/v1/clinic-services:
 *   get:
 *     summary: Get all clinic services from verified clinics
 *     tags: [ClinicServices]
 *     parameters:
 *       - in: query
 *         name: treatmentId
 *         schema: { type: string }
 *       - in: query
 *         name: district
 *         schema: { type: string }
 *       - in: query
 *         name: clinicId
 *         schema: { type: string }
 *     responses:
 *       200: { description: List of services }
 */
router.get('/', getAllClinicServicesHandler);

/**
 * @swagger
 * /api/v1/clinic-services/{id}:
 *   get:
 *     summary: Get clinic service by ID
 *     tags: [ClinicServices]
 *     responses:
 *       200: { description: Service detail }
 *       404: { description: Not found }
 */
router.get('/:id', getClinicServiceByIdHandler);

/**
 * @swagger
 * /api/v1/clinic-services:
 *   post:
 *     summary: Create clinic service (clinic owner only)
 *     tags: [ClinicServices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201: { description: Service created }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 *       409: { description: Duplicate service }
 */
router.post('/', authenticate, authorize('CLINIC'), validate(createClinicServiceSchema), createClinicServiceHandler);

/**
 * @swagger
 * /api/v1/clinic-services/{id}:
 *   patch:
 *     summary: Update clinic service (owner only)
 *     tags: [ClinicServices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Service updated }
 *       403: { description: Forbidden }
 */
router.patch('/:id', authenticate, authorize('CLINIC', 'ADMIN'), validate(updateClinicServiceSchema), updateClinicServiceHandler);

/**
 * @swagger
 * /api/v1/clinic-services/{id}:
 *   delete:
 *     summary: Delete clinic service (owner or admin)
 *     tags: [ClinicServices]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Service deleted }
 *       403: { description: Forbidden }
 */
router.delete('/:id', authenticate, authorize('CLINIC', 'ADMIN'), deleteClinicServiceHandler);

export default router;
