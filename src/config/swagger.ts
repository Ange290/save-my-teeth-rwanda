import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SaveMyTeeth Rwanda API',
      version: '1.0.0',
      description:
        'A REST API platform connecting patients with dental clinics and dentists in Rwanda. Supports appointment guidance, second opinions, and dental education.',
    },
    servers: [
      {
        url: process.env.NODE_ENV === 'production'
          ? 'https://pretty-determination-production-8b304846.up.railway.app'
          : 'http://localhost:5000',
        description: process.env.NODE_ENV === 'production' ? 'Production server' : 'Local development',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        UserResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            fullName: { type: 'string' },
            email: { type: 'string', format: 'email' },
            phoneNumber: { type: 'string', nullable: true },
            role: { type: 'string', enum: ['PATIENT', 'DENTIST', 'CLINIC', 'ADMIN'] },
            accountStatus: { type: 'string', enum: ['ACTIVE', 'SUSPENDED', 'DEACTIVATED'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        ClinicResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            description: { type: 'string', nullable: true },
            address: { type: 'string' },
            district: { type: 'string' },
            sector: { type: 'string', nullable: true },
            phoneNumber: { type: 'string', nullable: true },
            email: { type: 'string', nullable: true },
            verificationStatus: { type: 'string', enum: ['PENDING', 'VERIFIED', 'REJECTED'] },
            ownerId: { type: 'string', format: 'uuid' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        DentistResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            clinicId: { type: 'string', format: 'uuid', nullable: true },
            licenseNumber: { type: 'string' },
            specialization: { type: 'string' },
            professionalBiography: { type: 'string', nullable: true },
            verificationStatus: { type: 'string', enum: ['PENDING', 'VERIFIED', 'REJECTED'] },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        TreatmentResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            slug: { type: 'string' },
            description: { type: 'string' },
            purpose: { type: 'string', nullable: true },
            benefits: { type: 'string', nullable: true },
            limitations: { type: 'string', nullable: true },
            toothPreservationPotential: { type: 'boolean' },
            published: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        ClinicServiceResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            clinicId: { type: 'string', format: 'uuid' },
            treatmentId: { type: 'string', format: 'uuid' },
            estimatedPriceRwf: {
              type: 'integer',
              description:
                'Estimated price in RWF. Prices are estimates and may change after professional examination.',
            },
            availability: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        SecondOpinionRequestResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            patientId: { type: 'string', format: 'uuid' },
            dentistId: { type: 'string', format: 'uuid' },
            description: { type: 'string' },
            previousRecommendation: { type: 'string' },
            attachmentUrl: { type: 'string', nullable: true },
            status: { type: 'string', enum: ['PENDING', 'IN_REVIEW', 'RESPONDED', 'CLOSED'] },
            dentistResponse: { type: 'string', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        EducationResourceResponse: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            content: { type: 'string' },
            language: { type: 'string', enum: ['ENGLISH', 'KINYARWANDA'] },
            category: { type: 'string' },
            published: { type: 'boolean' },
            authorId: { type: 'string', format: 'uuid' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        ErrorResponse: {
          type: 'object',
          required: ['success', 'error'],
          properties: {
            success: { type: 'boolean', example: false },
            error: { type: 'string', example: 'Error message' },
          },
        },
        PaginatedMeta: {
          type: 'object',
          required: ['total', 'page', 'limit', 'totalPages'],
          properties: {
            total: { type: 'integer' },
            page: { type: 'integer' },
            limit: { type: 'integer' },
            totalPages: { type: 'integer' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/modules/**/*.routes.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
