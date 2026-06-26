# Vendor AI Matching Engine

A full-stack application with React frontend and Node.js/Express backend featuring JWT authentication, password hashing, and a modern dashboard UI.

## Tech Stack

### Frontend
- React 18 with Vite
- Material UI (MUI)
- MUI Toolpad for dashboard layout
- React Hook Form for form validation
- Redux Toolkit for state management
- React Context API for authentication
- React Router for navigation
- Axios for API calls

### Backend
- Node.js with Express
- Prisma ORM
- PostgreSQL database
- JWT for authentication
- bcrypt for password hashing
- Zod for validation

## Project Structure

```
Vendor AI Engine/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── controllers/
│   │   │   └── eventRequirementController.js
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   ├── routes/
│   │   │   └── eventRequirementRoutes.js
│   │   └── server.js
│   ├── .env
│   └── package.json
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── EventRequirement.jsx
    │   │   └── Profile.jsx
    │   ├── layouts/
    │   │   └── DashboardLayout.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── store/
    │   │   ├── index.js
    │   │   └── slices/
    │   │       └── authSlice.js
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

## Setup Instructions

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```env
# Replace YOUR_USERNAME and YOUR_PASSWORD with your PostgreSQL credentials
# Example: postgresql://postgres:admin123@localhost:5432/vendor_ai_engine?schema=public
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/vendor_ai_engine?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-12345"
PORT=5000
NODE_ENV=development
```

4. Set up PostgreSQL database:
   - Install PostgreSQL if not already installed
   - Open PostgreSQL command line (psql) or pgAdmin
   - Create a database named `vendor_ai_engine`:
     ```sql
     CREATE DATABASE vendor_ai_engine;
     ```
   - Note your PostgreSQL username and password (default is usually `postgres`/`postgres` or `postgres`/`admin`)
   - Update the DATABASE_URL in `.env` with your actual credentials:
     - Format: `postgresql://username:password@localhost:5432/database_name`
     - Example: `postgresql://postgres:mypassword@localhost:5432/vendor_ai_engine?schema=public`

5. Generate Prisma client and run migrations:
```bash
npx prisma generate
npx prisma migrate dev
```

6. (Optional) Seed the database with a test user:
```bash
# You can create a test user using the register endpoint or directly via Prisma Studio
npx prisma studio
```

7. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires authentication)

### Event Requirements

- `GET /api/event-requirements` - Get all event requirements (with pagination)
- `GET /api/event-requirements/:id` - Get single event requirement
- `POST /api/event-requirements` - Create new event requirement
- `PUT /api/event-requirements/:id` - Update event requirement
- `DELETE /api/event-requirements/:id` - Delete event requirement

### Seed Admin

- `POST /api/seed/admin` - Create admin account

### Health Check

- `GET /api/health` - API health status

## Features

### Backend Features
- JWT-based authentication
- Password hashing with bcrypt
- Request validation with Zod
- Protected routes with authentication middleware
- PostgreSQL database with Prisma ORM
- Controller-Service-Routes architecture
- CRUD operations for Event Requirements

### Frontend Features
- Modern login page with form validation
- Dashboard with MUI Toolpad layout
- Responsive sidebar navigation with 5 menu items:
  1. Dashboard
  2. Event Requirement
  3. Invite Responses
  4. Event Request
  5. Master (Event Name, Theme)
- Event Requirement module with:
  - Table view with event name and created date
  - Click on row to view full details
  - Create/Edit form with all fields
  - Status tracking (PENDING, APPROVED, REJECTED)
- User profile page
- Protected routes
- Redux state management
- Context API for auth state
- Loading states and error handling
- Password visibility toggle
- Beautiful gradient UI design

## User Roles

The system supports the following user roles:
- `SUPER_ADMIN` - Full access to all features
- `ADMIN` - Access to most features
- `USER` - Basic access

## Default Credentials

After setting up the database, you can create an admin account:

**Method 1: Using the seed endpoint**
```bash
curl -X POST http://localhost:5000/api/seed/admin
```

**Method 2: Using Prisma Studio**
```bash
npx prisma studio
```
Then manually create a user with role `SUPER_ADMIN`

**Default Admin Credentials:**
- **Email:** admin@vendorai.com
- **Password:** Admin123!
- **Role:** SUPER_ADMIN

## Development

### Run Both Frontend and Backend (Recommended)

From the root directory, run:
```bash
npm run dev
```

This will start both the backend (port 5000) and frontend (port 3000) simultaneously.

### Individual Development

**Backend only:**
```bash
npm run dev:backend
```

**Frontend only:**
```bash
npm run dev:frontend
```

## Database Migrations

When you update the Prisma schema, run:
```bash
npx prisma migrate dev --name your_migration_name
```

## Building for Production

### Frontend Build
```bash
cd frontend
npm run build
```

The built files will be in the `dist` directory.

## Security Notes

- Change the JWT_SECRET in production
- Use environment variables for sensitive data
- Enable HTTPS in production
- Implement rate limiting for production
- Add CORS configuration for specific domains in production

## Troubleshooting

1. **Database connection issues**: Ensure PostgreSQL is running and the DATABASE_URL is correct
2. **Port conflicts**: Change the PORT in backend `.env` if 5000 is already in use
3. **Module not found errors**: Run `npm install` in both backend and frontend directories
4. **Prisma errors**: Run `npx prisma generate` to regenerate the client

## License

MIT