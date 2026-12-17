import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerSpec } from './config/swagger';
import { errorHandler } from './middleware/errorHandler';
import authRouter from './modules/auth/auth.routes';
import clinicsRouter from './modules/clinics/clinics.routes';
import dentistsRouter from './modules/dentists/dentists.routes';
import treatmentsRouter from './modules/treatments/treatments.routes';
import clinicServicesRouter from './modules/clinic-services/clinic-services.routes';
import secondOpinionsRouter from './modules/second-opinions/second-opinions.routes';
import educationResourcesRouter from './modules/education-resources/education-resources.routes';
import adminRouter from './modules/admin/admin.routes';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, error: 'Too many requests, please try again later.' },
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/v1/auth', authLimiter, authRouter);
app.use('/api/v1/clinics', clinicsRouter);
app.use('/api/v1/dentists', dentistsRouter);
app.use('/api/v1/treatments', treatmentsRouter);
app.use('/api/v1/clinic-services', clinicServicesRouter);
app.use('/api/v1/second-opinions', secondOpinionsRouter);
app.use('/api/v1/education-resources', educationResourcesRouter);
app.use('/api/v1/admin', adminRouter);

app.use((_req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use(errorHandler);

export default app;
