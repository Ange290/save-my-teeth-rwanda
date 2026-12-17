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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [dentistId, description, previousRecommendation]
 *             properties:
 *               dentistId: { type: string, format: uuid }
 *               description: { type: string, minLength: 20 }
 *               previousRecommendation: { type: string, minLength: 10 }
 *               attachmentUrl: { type: string, format: uri }
 *     responses:
 *       201:
 *         description: Second opinion request created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/SecondOpinionRequestResponse' }
 *       400:
 *         description: Validation error or dentist not verified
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
router.post('/', authenticate, authorize('PATIENT'), validate(createRequestSchema), createRequestHandler);

/**
 * @swagger
 * /api/v1/second-opinions/my-requests:
 *   get:
 *     summary: Get current patient's second opinion requests
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of patient's requests
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/SecondOpinionRequestResponse' }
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
router.get('/my-requests', authenticate, authorize('PATIENT'), getMyRequestsHandler);

/**
 * @swagger
 * /api/v1/second-opinions/{id}:
 *   get:
 *     summary: Get second opinion request by ID (patient, dentist, or admin)
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Request UUID
 *     responses:
 *       200:
 *         description: Request detail
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/SecondOpinionRequestResponse' }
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
 *         description: Request not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.get('/:id', authenticate, authorize('PATIENT', 'DENTIST', 'ADMIN'), getRequestByIdHandler);

/**
 * @swagger
 * /api/v1/second-opinions/{id}/status:
 *   patch:
 *     summary: Update second opinion request status (assigned dentist or admin)
 *     description: >
 *       Dentists may only set status to IN_REVIEW or RESPONDED. Admins may additionally set CLOSED.
 *       A dentist must be the assigned dentist on the request; otherwise 403 is returned.
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Request UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [IN_REVIEW, RESPONDED, CLOSED] }
 *     responses:
 *       200:
 *         description: Status updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/SecondOpinionRequestResponse' }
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
 *         description: Forbidden — dentist is not assigned to this request
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Request not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.patch('/:id/status', authenticate, authorize('DENTIST', 'ADMIN'), validate(updateStatusSchema), updateStatusHandler);

/**
 * @swagger
 * /api/v1/second-opinions/{id}/response:
 *   post:
 *     summary: Submit dentist response to a second opinion request (assigned dentist only)
 *     tags: [SecondOpinions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *         description: Request UUID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [dentistResponse]
 *             properties:
 *               dentistResponse: { type: string, minLength: 20 }
 *     responses:
 *       200:
 *         description: Response submitted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/SecondOpinionRequestResponse' }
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
 *         description: Forbidden — dentist is not assigned to this request
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       404:
 *         description: Request not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 *       500:
 *         description: Internal server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ErrorResponse' }
 */
router.post('/:id/response', authenticate, authorize('DENTIST'), validate(respondSchema), respondToRequestHandler);

export default router;
