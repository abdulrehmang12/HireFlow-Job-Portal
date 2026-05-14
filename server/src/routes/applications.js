import express from 'express';
import fs from 'fs';
import multer from 'multer';
import path from 'path';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { auth } from '../middleware/auth.js';
import { isEmployer, isSeeker } from '../middleware/roles.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { sendNewApplicationEmail, sendStatusUpdateEmail } from '../utils/email.js';

const router = express.Router();
const resumeDir = path.join(process.cwd(), 'uploads', 'resumes');
fs.mkdirSync(resumeDir, { recursive: true });

const storage = multer.diskStorage({
  destination: resumeDir,
  filename: (req, file, cb) => {
    cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname) || '.pdf'}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF resumes are allowed'));
    }
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

const stages = ['applied', 'shortlisted', 'interviewed', 'offered', 'rejected'];

router.get(
  '/mine',
  auth,
  isSeeker,
  asyncHandler(async (req, res) => {
    const applications = await Application.find({ applicant: req.user.id })
      .populate('job', 'title company location type experience salaryMin salaryMax deadline isActive')
      .sort({ createdAt: -1 });

    res.json(applications);
  })
);

router.get(
  '/job/:jobId',
  auth,
  isEmployer,
  asyncHandler(async (req, res) => {
    const job = await Job.findOne({ _id: req.params.jobId, employer: req.user.id });
    if (!job) return res.status(403).json({ error: 'Forbidden' });

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email skills bio resumeUrl')
      .populate('job', 'title company')
      .sort({ createdAt: -1 });

    res.json(applications);
  })
);

router.post(
  '/:jobId',
  auth,
  isSeeker,
  upload.single('resume'),
  asyncHandler(async (req, res) => {
    const job = await Job.findOne({ _id: req.params.jobId, isActive: true }).populate(
      'employer',
      'email companyName'
    );

    if (!job) return res.status(404).json({ error: 'Job not found' });
    if (!req.file) return res.status(400).json({ error: 'A PDF resume is required' });

    try {
      const application = await Application.create({
        job: job._id,
        applicant: req.user.id,
        resumeUrl: `/uploads/resumes/${req.file.filename}`,
        coverLetter: req.body.coverLetter,
      });

      await sendNewApplicationEmail(job.employer.email, job.title, req.user.name);
      res.status(201).json(application);
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ error: 'You already applied to this job' });
      }
      throw error;
    }
  })
);

router.patch(
  '/:id/status',
  auth,
  isEmployer,
  asyncHandler(async (req, res) => {
    const { status, notes } = req.body;
    if (!stages.includes(status)) return res.status(400).json({ error: 'Invalid status' });

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) return res.status(404).json({ error: 'Application not found' });
    if (!application.job.employer.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    application.status = status;
    if (notes !== undefined) application.employerNotes = notes;
    await application.save();

    await application.populate('applicant', 'name email');
    await sendStatusUpdateEmail(
      application.applicant.email,
      application.applicant.name,
      application.job.title,
      status
    );

    res.json(application);
  })
);

export default router;
