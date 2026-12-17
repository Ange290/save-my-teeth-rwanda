import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createTreatmentSchema, updateTreatmentSchema } from './treatments.schema';
import { getAllTreatmentsHandler, getTreatmentByIdHandler, createTreatmentHandler, updateTreatmentHandler, deleteTreatmentHandler } from './treatments.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Treatments
 *   description: Dental treatment catalog
 */

/**
 * @swagger
 * /api/v1/treatments:
 *   get:
 *     summary: Get all published treatments
 *     tags: [Treatments]
 *     responses:
 *       200: { description: List of treatments }
 */
router.get('/', getAllTreatmentsHandler);

/**
 * @swagger
 * /api/v1/treatments/{id}:
 *   get:
 *     summary: Get treatment by ID or slug
 *     tags: [Treatments]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Treatment detail }
 *       404: { description: Not found }
 */
router.get('/:id', getTreatmentByIdHandler);

/**
 * @swagger
 * /api/v1/treatments:
 *   post:
 *     summary: Create treatment (admin only)
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201: { description: Treatment created }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.post('/', authenticate, authorize('ADMIN'), validate(createTreatmentSchema), createTreatmentHandler);

/**
 * @swagger
 * /api/v1/treatments/{id}:
 *   patch:
 *     summary: Update treatment (admin only)
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Treatment updated }
 *       403: { description: Forbidden }
 */
router.patch('/:id', authenticate, authorize('ADMIN'), validate(updateTreatmentSchema), updateTreatmentHandler);

/**
 * @swagger
 * /api/v1/treatments/{id}:
 *   delete:
 *     summary: Delete treatment (admin only)
 *     tags: [Treatments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Treatment deleted }
 *       403: { description: Forbidden }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteTreatmentHandler);

export default router;
