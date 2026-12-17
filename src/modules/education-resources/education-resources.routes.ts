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
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *     responses:
 *       200: { description: List of resources }
 */
router.get('/', getAllResourcesHandler);

/**
 * @swagger
 * /api/v1/education-resources/{id}:
 *   get:
 *     summary: Get resource by ID
 *     tags: [EducationResources]
 *     responses:
 *       200: { description: Resource detail }
 *       404: { description: Not found }
 */
router.get('/:id', getResourceByIdHandler);

/**
 * @swagger
 * /api/v1/education-resources:
 *   post:
 *     summary: Create resource (admin only)
 *     tags: [EducationResources]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201: { description: Resource created }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.post('/', authenticate, authorize('ADMIN'), validate(createResourceSchema), createResourceHandler);

/**
 * @swagger
 * /api/v1/education-resources/{id}:
 *   patch:
 *     summary: Update resource (admin only)
 *     tags: [EducationResources]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Resource updated }
 *       403: { description: Forbidden }
 */
router.patch('/:id', authenticate, authorize('ADMIN'), validate(updateResourceSchema), updateResourceHandler);

/**
 * @swagger
 * /api/v1/education-resources/{id}:
 *   delete:
 *     summary: Delete resource (admin only)
 *     tags: [EducationResources]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Resource deleted }
 *       403: { description: Forbidden }
 */
router.delete('/:id', authenticate, authorize('ADMIN'), deleteResourceHandler);

export default router;
