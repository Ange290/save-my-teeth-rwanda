import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createResourceSchema, updateResourceSchema } from './education-resources.schema';
import { getAllResourcesHandler, getResourceByIdHandler, createResourceHandler, updateResourceHandler, deleteResourceHandler } from './education-resources.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: EducationResources
 *   description: Dental education content
 */

/**
 * @swagger
 * /api/v1/education-resources:
 *   get:
 *     summary: Get all published education resources
 *     tags: [EducationResources]
 *     parameters:
 *       - in: query
 *         name: language
 *         schema: { type: string, enum: [ENGLISH, KINYARWANDA] }
 *         description: Filter by language
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         description: Filter by category
 *     responses:
 *       200:
 *         description: List of published education resources
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/EducationResourceResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/', getAllResourcesHandler);

/**
 * @swagger
 * /api/v1/education-resources/{id}:
 *   get:
 *     summary: Get education resource by ID
 *     tags: [EducationResources]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Resource UUID
 *     responses:
 *       200:
 *         description: Education resource detail
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/EducationResourceResponse' }
 *       404:
 *         description: Resource not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/:id', getResourceByIdHandler);

/**
 * @swagger
 * /api/v1/education-resources:
 *   post:
 *     summary: Create education resource (admin only)
 *     tags: [EducationResources]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, content, language, category]
 *             properties:
 *               title: { type: string }
 *               content: { type: string }
 *               language: { type: string, enum: [ENGLISH, KINYARWANDA] }
 *               category: { type: string }
 *     responses:
 *       201:
 *         description: Education resource created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/EducationResourceResponse' }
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
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post('/', authenticate, authorize('ADMIN'), validate(createResourceSchema), createResourceHandler);

/**
 * @swagger
 * /api/v1/education-resources/{id}:
 *   patch:
 *     summary: Update education resource (admin only)
 *     tags: [EducationResources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Resource UUID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               content: { type: string }
 *               language: { type: string, enum: [ENGLISH, KINYARWANDA] }
 *               category: { type: string }
 *               published: { type: boolean }
 *     responses:
 *       200:
 *         description: Education resource updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/EducationResourceResponse' }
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
 *         description: Resource not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.patch('/:id', authenticate, authorize('ADMIN'), validate(updateResourceSchema), updateResourceHandler);

/**
 * @swagger
 * /api/v1/education-resources/{id}:
 *   delete:
 *     summary: Delete education resource (admin only)
 *     tags: [EducationResources]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Resource UUID
 *     responses:
 *       200:
 *         description: Education resource deleted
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
 *         description: Resource not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteResourceHandler);

export default router;
