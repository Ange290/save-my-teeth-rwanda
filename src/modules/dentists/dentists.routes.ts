import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createDentistSchema, updateDentistSchema } from './dentists.schema';
import { getAllDentistsHandler, getDentistByIdHandler, createDentistHandler, updateDentistHandler, deleteDentistHandler } from './dentists.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Dentists
 *   description: Dentist profile management
 */

/**
 * @swagger
 * /api/v1/dentists:
 *   get:
 *     summary: Get all verified dentists
 *     tags: [Dentists]
 *     parameters:
 *       - in: query
 *         name: clinicId
 *         schema: { type: string }
 *       - in: query
 *         name: specialization
 *         schema: { type: string }
 *     responses:
 *       200: { description: List of dentists }
 */
router.get('/', getAllDentistsHandler);

/**
 * @swagger
 * /api/v1/dentists/{id}:
 *   get:
 *     summary: Get dentist by ID
 *     tags: [Dentists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Dentist detail }
 *       404: { description: Not found }
 */
router.get('/:id', getDentistByIdHandler);

/**
 * @swagger
 * /api/v1/dentists:
 *   post:
 *     summary: Create dentist profile (DENTIST role only)
 *     tags: [Dentists]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201: { description: Profile created }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 *       409: { description: Profile already exists }
 */
router.post('/', authenticate, authorize('DENTIST'), validate(createDentistSchema), createDentistHandler);

/**
 * @swagger
 * /api/v1/dentists/{id}:
 *   patch:
 *     summary: Update dentist profile (owner or admin)
 *     tags: [Dentists]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Profile updated }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.patch('/:id', authenticate, authorize('DENTIST', 'ADMIN'), validate(updateDentistSchema), updateDentistHandler);

/**
 * @swagger
 * /api/v1/dentists/{id}:
 *   delete:
 *     summary: Delete dentist profile (admin only)
 *     tags: [Dentists]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Profile deleted }
 *       403: { description: Forbidden }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteDentistHandler);

export default router;
