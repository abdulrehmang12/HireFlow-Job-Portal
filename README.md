# HireFlow Job Portal

HireFlow is a full-stack MERN job portal and applicant tracking app. Job seekers can discover roles, save jobs, apply with a PDF resume, and track their applications. Employers can publish roles, review applicants, and move candidates through a hiring pipeline.

## Features

- Role-based authentication for job seekers and employers with JWT.
- Public job board with keyword search, location/type filters, pagination, salary details, and job view tracking.
- Job seeker dashboard for saved jobs and submitted applications.
- PDF resume upload with server-side validation and static resume access for employers.
- Employer dashboard with posted jobs, application counts, view counts, and job management actions.
- Applicant pipeline statuses: applied, shortlisted, interviewed, offered, and rejected.
- Employer-only job posting and applicant review pages.
- Email notification hooks through Nodemailer, with safe local logging when SMTP is not configured.
- Daily automatic deadline checks with `node-cron` to close expired jobs.
- Responsive React interface built with Vite, React Router, TanStack Query, Zustand, Axios, and Lucide icons.

## Tech Stack

**Frontend:** React, Vite, React Router, TanStack Query, Zustand, Axios, Lucide React

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, Multer, Nodemailer, node-cron

## Prerequisites

- Node.js and npm
- MongoDB running locally, or use the included in-memory MongoDB option for local demos

## Environment Setup

Create local environment files from the examples:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

For Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Update `server/.env` with your own values:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hireflow
JWT_SECRET=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173
USE_MEMORY_DB=false
AUTO_SEED=false
```

To run without a local MongoDB install, set:

```env
USE_MEMORY_DB=true
AUTO_SEED=true
```

Email settings are optional. If SMTP values are not provided, notification emails are logged during development instead of being sent.

## How To Run

Install all dependencies:

```bash
npm run install:all
```

Seed demo data:

```bash
npm run seed
```

Start the client and server together:

```bash
npm run dev
```

Open the app:

- Client: `http://localhost:5173`
- Server API: `http://localhost:5000/api`

## Demo Accounts

After seeding, use these accounts:

- Employer: `employer@hireflow.dev` / `password123`
- Seeker: `seeker@hireflow.dev` / `password123`

## Useful Scripts

- `npm run dev` - run client and server in development mode.
- `npm run build` - build the React client for production.
- `npm run start` - start the Express server.
- `npm run seed` - seed demo users, jobs, and applications.
- `npm run install:all` - install root, server, and client dependencies.

## Project Structure

```text
client/
  src/
    api/
    components/
    pages/
    store/
server/
  src/
    middleware/
    models/
    routes/
    utils/
  uploads/
```

## Git And Secret Safety

The repository intentionally tracks only example environment files. Do not commit real `.env` files, SMTP credentials, database credentials, JWT secrets, logs, `node_modules`, build output, or uploaded user resumes.

The upload folders keep `.gitkeep` placeholders so the directory structure exists, but uploaded resume files are ignored.
