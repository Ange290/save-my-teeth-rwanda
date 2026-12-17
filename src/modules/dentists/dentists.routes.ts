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
 *         description: Filter by clinic
 *       - in: query
 *         name: specialization
 *         schema: { type: string }
 *         description: Filter by specialization
 *     responses:
 *       200:
 *         description: List of verified dentists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/DentistResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/', getAllDentistsHandler);

/**
 * @swagger
 * /api/v1/dentists/{id}:
 *   get:
 *     summary: Get verified dentist by ID
 *     tags: [Dentists]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Dentist UUID
 *     responses:
 *       200:
 *         description: Dentist detail
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/DentistResponse' }
 *       404:
 *         description: Dentist not found or not verified
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [licenseNumber, specialization]
 *             properties:
 *               clinicId: { type: string, format: uuid }
 *               licenseNumber: { type: string }
 *               specialization: { type: string }
 *               professionalBiography: { type: string }
 *     responses:
 *       201:
 *         description: Dentist profile created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/DentistResponse' }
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
 *       409:
 *         description: Dentist profile already exists
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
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
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Dentist UUID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               clinicId: { type: string, format: uuid }
 *               licenseNumber: { type: string }
 *               specialization: { type: string }
 *               professionalBiography: { type: string }
 *     responses:
 *       200:
 *         description: Dentist profile updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/DentistResponse' }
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
 *         description: Dentist not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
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
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Dentist UUID
 *     responses:
 *       200:
 *         description: Dentist profile deleted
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
 *         description: Dentist not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteDentistHandler);

export default router;
