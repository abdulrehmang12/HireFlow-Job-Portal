import express from 'express';
import User from '../models/User.js';
import Job from '../models/Job.js';
import { auth } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { parseList } from '../utils/parseList.js';
import { signToken } from '../utils/token.js';

const router = express.Router();

function authResponse(user) {
  return {
    user: user.toSafeObject ? user.toSafeObject() : user,
    token: signToken(user),
  };
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password, role, companyName, website, bio } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ error: 'Name, email, password, and role are required' });
    }

    const exists = await User.findOne({ email });
    if (exists) return res.status(409).json({ error: 'An account with this email already exists' });

    const user = await User.create({
      name,
      email,
      password,
      role,
      companyName: role === 'employer' ? companyName : undefined,
      website: role === 'employer' ? website : undefined,
      bio,
      skills: parseList(req.body.skills),
    });

    res.status(201).json(authResponse(user));
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    res.json(authResponse(user));
  })
);

router.get(
  '/me',
  auth,
  asyncHandler(async (req, res) => {
    res.json(req.user.toSafeObject());
  })
);

router.patch(
  '/me',
  auth,
  asyncHandler(async (req, res) => {
    const allowed = ['name', 'bio', 'companyName', 'companyLogo', 'website', 'resumeUrl'];

    for (const field of allowed) {
      if (req.body[field] !== undefined) req.user[field] = req.body[field];
    }

    if (req.body.skills !== undefined) req.user.skills = parseList(req.body.skills);

    await req.user.save();
    res.json(req.user.toSafeObject());
  })
);

router.get(
  '/saved-jobs',
  auth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).populate({
      path: 'savedJobs',
      match: { isActive: true },
      populate: { path: 'employer', select: 'companyName companyLogo' },
      options: { sort: { createdAt: -1 } },
    });

    res.json(user.savedJobs);
  })
);

router.post(
  '/saved-jobs/:jobId',
  auth,
  asyncHandler(async (req, res) => {
    const job = await Job.findById(req.params.jobId);
    if (!job || !job.isActive) return res.status(404).json({ error: 'Job not found' });

    const exists = req.user.savedJobs.some((id) => id.equals(job._id));
    if (exists) {
      req.user.savedJobs.pull(job._id);
    } else {
      req.user.savedJobs.addToSet(job._id);
    }

    await req.user.save();
    res.json({ saved: !exists, savedJobs: req.user.savedJobs });
  })
);

export default router;
