import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { getDashboardHandler, getAllUsersHandler, updateUserStatusHandler, verifyClinicHandler, verifyDentistHandler } from './admin.controller';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin management endpoints
 */

/**
 * @swagger
 * /api/v1/admin/dashboard:
 *   get:
 *     summary: Get platform statistics dashboard
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Dashboard stats }
 *       401: { description: Not authenticated }
 *       403: { description: Forbidden }
 */
router.get('/dashboard', getDashboardHandler);

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all users (paginated)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema: { type: string }
 *       - in: query
 *         name: accountStatus
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Paginated user list }
 */
router.get('/users', getAllUsersHandler);

/**
 * @swagger
 * /api/v1/admin/users/{id}/status:
 *   patch:
 *     summary: Update user account status
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Status updated }
 *       404: { description: User not found }
 */
router.patch('/users/:id/status', updateUserStatusHandler);

/**
 * @swagger
 * /api/v1/admin/clinics/{id}/verify:
 *   patch:
 *     summary: Verify or reject a clinic
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Clinic verification updated }
 *       404: { description: Clinic not found }
 */
router.patch('/clinics/:id/verify', verifyClinicHandler);

/**
 * @swagger
 * /api/v1/admin/dentists/{id}/verify:
 *   patch:
 *     summary: Verify or reject a dentist
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Dentist verification updated }
 *       404: { description: Dentist not found }
 */
router.patch('/dentists/:id/verify', verifyDentistHandler);

export default router;
