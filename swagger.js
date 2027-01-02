import swaggerUi from 'swagger-ui-express';

export const swaggerDocument = {
  openapi: '3.0.3',
  info: {
    title: 'Attendance API',
    version: '1.0.0',
  },
  servers: [{ url: 'http://localhost:5000' }],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    '/api/health': {
      get: {
        tags: ['Health'],
        security: [],
        responses: {
          200: { description: 'Server and database status' },
        },
      },
    },
    '/api/auth/register/student': {
      post: {
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'matricNo', 'level'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  department: { type: 'string' },
                  matricNo: { type: 'string' },
                  level: { type: 'integer', enum: [300, 400] },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Student registered' } },
      },
    },
    '/api/auth/register/lecturer': {
      post: {
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'staffNo'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  department: { type: 'string' },
                  staffNo: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Lecturer registered' } },
      },
    },
    '/api/auth/verify-email': {
      post: {
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'otp'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  otp: { type: 'string', pattern: '^\\d{6}$' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Email verified and JWT returned' } },
      },
    },
    '/api/auth/resend-otp': {
      post: {
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email'],
                properties: { email: { type: 'string', format: 'email' } },
              },
            },
          },
        },
        responses: { 200: { description: 'OTP resend response' } },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Login successful with JWT' } },
      },
    },
    '/api/sessions': {
      post: {
        tags: ['Sessions'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['courseId', 'location', 'duration', 'attendanceWindowMinutes'],
                properties: {
                  courseId: { type: 'string' },
                  location: { type: 'string' },
                  duration: { type: 'integer', minimum: 1, maximum: 360 },
                  attendanceWindowMinutes: { type: 'integer', minimum: 1, maximum: 60 },
                  requireFaceVerification: { type: 'boolean', default: true },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Session created' } },
      },
    },
    '/api/sessions/{sessionId}/qr': {
      post: {
        tags: ['Sessions'],
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Generated QR image and expiry details' } },
      },
    },
    '/api/attendance/scan': {
      post: {
        tags: ['Attendance'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['sessionId', 'token'],
                properties: {
                  sessionId: { type: 'string' },
                  token: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Attendance attempt recorded' } },
      },
    },
    '/api/attendance/{attendanceId}/verify': {
      post: {
        tags: ['Attendance'],
        parameters: [{ name: 'attendanceId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: { image: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
        responses: { 200: { description: 'Face verified' } },
      },
    },
    '/api/attendance/{sessionId}/records': {
      get: {
        tags: ['Attendance'],
        parameters: [{ name: 'sessionId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Attendance records returned' } },
      },
    },
    '/api/facial/enroll': {
      post: {
        tags: ['Face'],
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['image'],
                properties: { image: { type: 'string', format: 'binary' } },
              },
            },
          },
        },
        responses: { 201: { description: 'Face enrolled' } },
      },
    },
    '/api/courses/add': {
      post: {
        tags: ['Courses'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['level', 'lecturers', 'courseTitle', 'courseCode', 'semester', 'units'],
                properties: {
                  level: { type: 'integer', enum: [300, 400] },
                  lecturers: { type: 'array', items: { type: 'string' }, minItems: 1, maxItems: 3 },
                  courseTitle: { type: 'string' },
                  courseCode: { type: 'string' },
                  semester: { type: 'string', enum: ['First', 'Second'] },
                  units: { type: 'integer', minimum: 1, maximum: 4 },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Course created' } },
      },
    },
    '/api/courses/level/{level}': {
      get: {
        tags: ['Courses'],
        parameters: [
          { name: 'level', in: 'path', required: true, schema: { type: 'integer', enum: [300, 400] } },
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'Courses for level returned' } },
      },
    },
    '/api/courses/lecturer/{lecturerId}': {
      get: {
        tags: ['Courses'],
        parameters: [{ name: 'lecturerId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Lecturer courses returned' } },
      },
    },
    '/api/courses/fetch': {
      get: {
        tags: ['Courses'],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer' } },
          { name: 'limit', in: 'query', schema: { type: 'integer' } },
        ],
        responses: { 200: { description: 'All courses returned' } },
      },
    },
    '/api/courses/{courseId}/remove': {
      delete: {
        tags: ['Courses'],
        parameters: [{ name: 'courseId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 204: { description: 'Course removed' } },
      },
    },
    '/api/enrollment/course/enroll': {
      post: {
        tags: ['Enrollment'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['courseId'],
                properties: { courseId: { type: 'string' } },
              },
            },
          },
        },
        responses: { 201: { description: 'Student enrolled' } },
      },
    },
    '/api/enrollment/course/{courseId}': {
      get: {
        tags: ['Enrollment'],
        parameters: [{ name: 'courseId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Course enrollment records returned' } },
      },
    },
    '/api/enrollment/student/course': {
      get: {
        tags: ['Enrollment'],
        responses: { 200: { description: 'Student enrollment records returned' } },
      },
    },
  },
};

export { swaggerUi };