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
