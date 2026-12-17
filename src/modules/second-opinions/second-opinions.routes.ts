import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createRequestSchema, updateStatusSchema, respondSchema } from './second-opinions.schema';
import { createRequestHandler, getMyRequestsHandler, getRequestByIdHandler, updateStatusHandler, respondToRequestHandler } from './second-opinions.controller';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: SecondOpinions
 *   description: Second opinion request management
 */

/**
 * @swagger
 * /api/v1/second-opinions:
 *   post:
 *     summary: Create a second opinion request (PATIENT only)
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201: { description: Request created }
 *       400: { description: Dentist not verified }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.post('/', authenticate, authorize('PATIENT'), validate(createRequestSchema), createRequestHandler);

/**
 * @swagger
 * /api/v1/second-opinions/my-requests:
 *   get:
 *     summary: Get current patient's requests
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Patient requests }
 *       401: { description: Not authenticated }
 */
router.get('/my-requests', authenticate, authorize('PATIENT'), getMyRequestsHandler);

/**
 * @swagger
 * /api/v1/second-opinions/{id}:
 *   get:
 *     summary: Get request by ID (patient, dentist, or admin)
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Request detail }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 *       404: { description: Not found }
 */
router.get('/:id', authenticate, authorize('PATIENT', 'DENTIST', 'ADMIN'), getRequestByIdHandler);

/**
 * @swagger
 * /api/v1/second-opinions/{id}/status:
 *   patch:
 *     summary: Update request status (dentist or admin)
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Status updated }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.patch('/:id/status', authenticate, authorize('DENTIST', 'ADMIN'), validate(updateStatusSchema), updateStatusHandler);

/**
 * @swagger
 * /api/v1/second-opinions/{id}/response:
 *   post:
 *     summary: Submit dentist response (assigned dentist only)
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Response submitted }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.post('/:id/response', authenticate, authorize('DENTIST'), validate(respondSchema), respondToRequestHandler);

export default router;
