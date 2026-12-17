import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createClinicSchema, updateClinicSchema } from './clinics.schema';
import { getAllClinicsHandler, getClinicByIdHandler, createClinicHandler, updateClinicHandler, deleteClinicHandler } from './clinics.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Clinics
 *   description: Clinic management
 */

/**
 * @swagger
 * /api/v1/clinics:
 *   get:
 *     summary: Get all verified clinics
 *     tags: [Clinics]
 *     parameters:
 *       - in: query
 *         name: district
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: treatmentId
 *         schema: { type: string }
 *     responses:
 *       200: { description: List of clinics }
 */
router.get('/', getAllClinicsHandler);

/**
 * @swagger
 * /api/v1/clinics/{id}:
 *   get:
 *     summary: Get clinic by ID
 *     tags: [Clinics]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Clinic detail }
 *       404: { description: Not found }
 */
router.get('/:id', getClinicByIdHandler);

/**
 * @swagger
 * /api/v1/clinics:
 *   post:
 *     summary: Create a clinic (CLINIC role only)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201: { description: Clinic created }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 *       409: { description: Already owns a clinic }
 */
router.post('/', authenticate, authorize('CLINIC'), validate(createClinicSchema), createClinicHandler);

/**
 * @swagger
 * /api/v1/clinics/{id}:
 *   patch:
 *     summary: Update clinic (owner only)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Clinic updated }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.patch('/:id', authenticate, authorize('CLINIC', 'ADMIN'), validate(updateClinicSchema), updateClinicHandler);

/**
 * @swagger
 * /api/v1/clinics/{id}:
 *   delete:
 *     summary: Delete clinic (admin only)
 *     tags: [Clinics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Clinic deleted }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteClinicHandler);

export default router;
