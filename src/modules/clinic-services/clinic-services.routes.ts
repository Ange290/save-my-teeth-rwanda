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
 *         description: Filter by treatment
 *       - in: query
 *         name: district
 *         schema: { type: string }
 *         description: Filter by clinic district
 *       - in: query
 *         name: clinicId
 *         schema: { type: string }
 *         description: Filter by clinic
 *     responses:
 *       200:
 *         description: List of clinic services. Note that estimatedPriceRwf values are estimates and may change after professional examination.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/ClinicServiceResponse' }
 *                 meta:
 *                   type: object
 *                   properties:
 *                     priceDisclaimer: { type: string }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/', getAllClinicServicesHandler);

/**
 * @swagger
 * /api/v1/clinic-services/{id}:
 *   get:
 *     summary: Get clinic service by ID
 *     tags: [ClinicServices]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Clinic service UUID
 *     responses:
 *       200:
 *         description: Clinic service detail
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/ClinicServiceResponse' }
 *       404:
 *         description: Clinic service not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clinicId, treatmentId, estimatedPriceRwf]
 *             properties:
 *               clinicId: { type: string, format: uuid }
 *               treatmentId: { type: string, format: uuid }
 *               estimatedPriceRwf: { type: integer, description: Estimated price in RWF }
 *               availability: { type: boolean }
 *     responses:
 *       201:
 *         description: Clinic service created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/ClinicServiceResponse' }
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Forbidden — user does not own the specified clinic
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       409:
 *         description: Duplicate service for this clinic and treatment
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post('/', authenticate, authorize('CLINIC'), validate(createClinicServiceSchema), createClinicServiceHandler);

/**
 * @swagger
 * /api/v1/clinic-services/{id}:
 *   patch:
 *     summary: Update clinic service (owner or admin)
 *     tags: [ClinicServices]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Clinic service UUID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               estimatedPriceRwf: { type: integer }
 *               availability: { type: boolean }
 *     responses:
 *       200:
 *         description: Clinic service updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/ClinicServiceResponse' }
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Forbidden
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Clinic service not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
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
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Clinic service UUID
 *     responses:
 *       200:
 *         description: Clinic service deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 message: { type: string }
 *       401:
 *         description: Not authenticated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       403:
 *         description: Forbidden
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Clinic service not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete('/:id', authenticate, authorize('CLINIC', 'ADMIN'), deleteClinicServiceHandler);

export default router;
