# Smart Attendance Management System – Backend

A backend API for managing academic attendance using QR codes and facial verification. The system provides authentication, course and enrollment management, attendance session management, and integration with an independent facial recognition service.

## Overview

This project is the core backend of a smart attendance management system designed for academic environments.

It handles the application's business logic, manages users and their roles, controls course enrollment, and processes attendance records.

Facial recognition is delegated to a separate Python-based service. The Node.js backend communicates with that service when facial enrollment and verification is required and uses its response to determine the outcome of an attendance operation.

## Features

- **Authentication and Authorization:** User authentication using JWT and role-based access control.
- **Email Verification:** OTP-based email verification during account registration.
- **User Management:** Support for student, lecturer, and administrator roles.
- **Course Management:** Creation and management of academic courses, including course codes, levels, academic sessions, semesters, departments, and course units.
- **Course Enrollment:** Student enrollment and lecturer-course assignment.
- **Attendance Sessions:** Creation and management of attendance sessions associated with courses.
- **QR Code Generation:** Generation of QR codes for attendance sessions.
- **Facial Verification Integration:** Communication with an independent facial recognition API.
- **Attendance Processing:** Validation and processing of attendance submissions based on session and facial verification results.
- **Facial Embedding Management:** Secure storage and comparison of encrypted facial embeddings.

## Architecture

The backend follows a modular architecture with a separate facial recognition service.

```text
          Node.js / Express Backend
                     |
       +-------------+-------------+
       |             |             |
       v             v             v
 Authentication   Courses      Attendance
       |             |             |
       +-------------+-------------+
                     |
                     v
          Facial Recognition API
              (Separate Repo)
                     |
                     v
             Python / FastAPI
                     |
                     v
              OpenCV / YuNet
                  / SFace
```

### Main Backend Responsibilities

The Node.js backend is responsible for:

- Application business logic.
- Authentication and authorization.
- User, course, and enrollment management.
- Attendance session management.
- QR-code generation, rotation and validation.
- Attendance processing and record management.
- Communication with the facial recognition service.
- Facial embedding storage and similarity comparison.

### Facial Recognition Service

Facial recognition is handled by an independent Python service maintained in a separate repository.

The service is responsible for facial image processing, face detection, feature extraction and embedding as well as recognition-related operations.

It does not manage users, courses, attendance sessions, or attendance records. These responsibilities remain within the Node.js backend.

This separation keeps facial recognition functionality independent of the application's core business logic.

## Technology Stack

| Category | Technologies |
|---|---|
| Runtime | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| Authentication | JSON Web Tokens (JWT) |
| API Communication | Axios |
| Facial Data Encryption | AES-GCM |
| QR Code Generation | QR Code library |
| Facial Recognition Service | Python, FastAPI |
| Face Detection | OpenCV, YuNet |
| Face Recognition | SFace |

## Security

Security considerations implemented in the backend include:

- JWT-based authentication.
- Role-based access control.
- OTP-based email verification.
- Protected routes and request validation.
- Encryption of facial embeddings using AES-GCM.
- Backend-controlled communication with the facial recognition service.

## Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB
- Access to a running instance of the facial recognition service

### Installation

Clone the repository:

```bash
git clone <repository-url>
cd <repository-folder>
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root and configure the required environment variables.

Refer to `.env.example` for the complete list of required configuration values.

Typical configuration includes:

- Database connection string.
- JWT secret.
- Email service credentials.
- OTP configuration.
- Facial recognition service base URL.
- Encryption key.
- Application port.

**Important:** Never commit your `.env` file or expose application secrets in version control.

### Running the Server

Start the development server using the configured npm script:

```bash
npm run dev
```

For production:

```bash
npm start
```

The facial recognition service must be running and accessible at the configured service URL for facial enrollment and verification operations to work.


## Author

**Jephthah Jolaoso**

GitHub: [@Doublejay0639](https://github.com/Doublejay0639)
