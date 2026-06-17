# 🎓 EduLearn Backend API

**A robust TypeScript-based backend service for the EduLearn e-learning platform, providing RESTful APIs for user management, course content delivery, and learning analytics.**

---

## 📋 Overview

EduLearn Backend is the core server application powering the EduLearn learning management system. It handles:
- **User Authentication & Authorization** - Secure user management with JWT
- **Course Management** - Create, update, and manage learning content
- **Learning Progress Tracking** - Student enrollment and progress monitoring
- **Assessments & Quizzes** - Create and manage assessments
- **Analytics & Reporting** - Learning analytics and performance metrics

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- PostgreSQL 12+ (or supported database)
- Redis (for caching/sessions)

### Installation

```bash
# Clone repository
git clone https://github.com/Joychema/edulearn-backend.git
cd edulearn-backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
npm run migrate

# Start development server
npm run dev
```

---

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

### Core Endpoints

#### 🔐 Authentication
- `POST /auth/register` - Create new user account
- `POST /auth/login` - User login
- `POST /auth/logout` - User logout
- `POST /auth/refresh` - Refresh JWT token
- `POST /auth/forgot-password` - Password reset request
- `POST /auth/reset-password` - Reset password with token

#### 👥 Users
- `GET /users/profile` - Get current user profile
- `PUT /users/profile` - Update user profile
- `GET /users/:id` - Get user by ID (admin only)
- `DELETE /users/:id` - Delete user (admin only)

#### 📖 Courses
- `GET /courses` - List all courses
- `GET /courses/:id` - Get course details
- `POST /courses` - Create new course (admin/instructor)
- `PUT /courses/:id` - Update course (admin/instructor)
- `DELETE /courses/:id` - Delete course (admin)
- `GET /courses/:id/lessons` - Get course lessons

#### 📝 Lessons & Content
- `GET /lessons/:id` - Get lesson details
- `POST /lessons` - Create lesson (instructor)
- `PUT /lessons/:id` - Update lesson
- `DELETE /lessons/:id` - Delete lesson
- `POST /lessons/:id/materials` - Upload lesson materials

#### 📊 Assessments
- `GET /assessments` - List assessments
- `POST /assessments` - Create assessment (instructor)
- `GET /assessments/:id` - Get assessment details
- `POST /assessments/:id/submit` - Submit assessment response
- `GET /assessments/:id/results` - Get assessment results

#### 📈 Progress & Analytics
- `GET /progress` - Get student progress
- `GET /analytics/overview` - Dashboard analytics
- `GET /analytics/performance` - Performance metrics
- `GET /analytics/reports/:id` - Generate report

---

## 🏗️ Project Structure

```
edulearn-backend/
├── src/
│   ├── config/              # Configuration files
│   │   ├── database.ts
│   │   ├── env.ts
│   │   └── constants.ts
│   ├── controllers/         # Route handlers
│   │   ├── authController.ts
│   │   ├── userController.ts
│   │   ├── courseController.ts
│   │   └── ...
│   ├── services/            # Business logic
│   │   ├── authService.ts
│   │   ├── courseService.ts
│   │   ├── progressService.ts
│   │   └── ...
│   ├── models/              # Data models
│   │   ├── User.ts
│   │   ├── Course.ts
│   │   ├── Enrollment.ts
│   │   └── ...
│   ├── middleware/          # Express middleware
│   │   ├── auth.ts
│   │   ├── errorHandler.ts
│   │   └── validation.ts
│   ├── routes/              # API routes
│   │   ├── authRoutes.ts
│   │   ├── courseRoutes.ts
│   │   └── ...
│   ├── utils/               # Utility functions
│   │   ├── logger.ts
│   │   ├── validators.ts
│   │   └── helpers.ts
│   ├── migrations/          # Database migrations
│   └── app.ts               # Express app setup
├── tests/                   # Unit & integration tests
├── .env.example
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Language** | TypeScript |
| **Runtime** | Node.js |
| **Framework** | Express.js |
| **Database** | PostgreSQL + Sequelize/TypeORM |
| **Authentication** | JWT (jsonwebtoken) |
| **Validation** | Joi / Class Validator |
| **Testing** | Jest, Supertest |
| **Logging** | Winston / Pino |
| **Caching** | Redis |
| **API Documentation** | Swagger/OpenAPI |

---

## 📦 Dependencies

Key packages:
```json
{
  "express": "^4.18.0",
  "typescript": "^5.0.0",
  "sequelize": "^6.0.0",
  "pg": "^8.0.0",
  "jsonwebtoken": "^9.0.0",
  "bcryptjs": "^2.4.0",
  "joi": "^17.0.0",
  "dotenv": "^16.0.0",
  "cors": "^2.8.0",
  "helmet": "^7.0.0",
  "morgan": "^1.10.0"
}
```

---

## 🔐 Authentication & Security

### JWT Implementation
- **Algorithm:** HS256
- **Token Expiry:** 24 hours
- **Refresh Token:** 7 days
- **Password Hashing:** bcryptjs (12 rounds)

### Security Headers
- CORS enabled for frontend domains
- Helmet for HTTP headers
- Rate limiting on auth endpoints
- Input validation on all routes
- SQL injection prevention via parameterized queries

---

## 🧪 Testing

Run tests:
```bash
# Unit tests
npm run test

# Integration tests
npm run test:integration

# Coverage report
npm run test:coverage

# Watch mode
npm run test:watch
```

Test structure:
```
tests/
├── unit/
│   ├── controllers/
│   ├── services/
│   └── utils/
└── integration/
    ├── auth.test.ts
    ├── courses.test.ts
    └── ...
```

---

## 🚀 Deployment

### Environment Setup
```bash
# Create .env file with required variables
NODE_ENV=production
PORT=3000
DATABASE_URL=postgresql://...
JWT_SECRET=your_secret_key
REDIS_URL=redis://...
```

### Build & Run
```bash
# Build TypeScript
npm run build

# Run production server
npm run start

# With PM2
pm2 start dist/app.js --name "edulearn-api"
```

### Docker Support
```bash
# Build image
docker build -t edulearn-backend .

# Run container
docker run -p 3000:3000 --env-file .env edulearn-backend
```

---

## 📊 Database Schema

### Core Tables
- **users** - User accounts and profiles
- **courses** - Course information
- **enrollments** - Student-course relationships
- **lessons** - Course lessons
- **assessments** - Quizzes and tests
- **submissions** - Student submissions
- **progress** - Learning progress tracking

### Relationships
```
User 1---* Enrollment *---1 Course
User 1---* Submission *---1 Assessment
Course 1---* Lesson 1---* Assessment
```

---

## 📈 Performance Optimization

- **Database Indexing:** Indexes on frequently queried columns
- **Caching:** Redis for session and data caching
- **Pagination:** Implemented on all list endpoints
- **Query Optimization:** Eager loading, query result limiting
- **Compression:** gzip compression on responses

---

## 🔍 Logging & Monitoring

- **Logs:** Centralized logging with Winston/Pino
- **Monitoring:** Error tracking with Sentry
- **Metrics:** Performance metrics collection
- **Health Checks:** `/health` endpoint for monitoring

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

---

## 👤 Author

**Joy Kosgei** | Full-Stack Developer  
[LinkedIn](https://www.linkedin.com/in/joy-kosgei) | [GitHub](https://github.com/Joychema)

---

## 📞 Support

- **Email:** joymelanin19@gmail.com
- **Issues:** [GitHub Issues](https://github.com/Joychema/edulearn-backend/issues)
- **Documentation:** [Full API Docs](./API_DOCS.md)

---

<div align="center">

**Building the backend for collaborative learning** 🎓

</div>
