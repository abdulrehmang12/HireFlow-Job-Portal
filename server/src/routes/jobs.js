import express from 'express';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { auth } from '../middleware/auth.js';
import { isEmployer } from '../middleware/roles.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { parseList } from '../utils/parseList.js';

const router = express.Router();

function jobPayload(body, employer) {
  return {
    title: body.title,
    company: body.company || employer.companyName || body.company,
    location: body.location,
    type: body.type,
    experience: body.experience,
    salaryMin: body.salaryMin === '' || body.salaryMin === undefined ? undefined : Number(body.salaryMin),
    salaryMax: body.salaryMax === '' || body.salaryMax === undefined ? undefined : Number(body.salaryMax),
    description: body.description,
    requirements: parseList(body.requirements),
    skills: parseList(body.skills),
    isActive: body.isActive === undefined ? undefined : Boolean(body.isActive),
    deadline: body.deadline || undefined,
  };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const {
      search,
      type,
      experience,
      location,
      minSalary,
      maxSalary,
      page = 1,
      limit = 9,
      sort = 'newest',
    } = req.query;

    const query = { isActive: true };
    if (search) query.$text = { $search: search };
    if (type) query.type = type;
    if (experience) query.experience = experience;
    if (location) query.location = new RegExp(location, 'i');
    if (minSalary) query.salaryMax = { $gte: Number(minSalary) };
    if (maxSalary) query.salaryMin = { ...(query.salaryMin || {}), $lte: Number(maxSalary) };

    const sortMap = {
      newest: { createdAt: -1 },
      salary: { salaryMax: -1, createdAt: -1 },
      deadline: { deadline: 1, createdAt: -1 },
    };

    const safeLimit = Math.min(Number(limit) || 9, 24);
    const safePage = Math.max(Number(page) || 1, 1);

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('employer', 'companyName companyLogo website')
        .sort(search ? { score: { $meta: 'textScore' } } : sortMap[sort] || sortMap.newest)
        .skip((safePage - 1) * safeLimit)
        .limit(safeLimit),
      Job.countDocuments(query),
    ]);

    res.json({ jobs, total, page: safePage, pages: Math.ceil(total / safeLimit) || 1 });
  })
);

router.get(
  '/employer/mine',
  auth,
  isEmployer,
  asyncHandler(async (req, res) => {
    const jobs = await Job.find({ employer: req.user.id }).sort({ createdAt: -1 });
    const counts = await Application.aggregate([
      { $match: { job: { $in: jobs.map((job) => job._id) } } },
      { $group: { _id: { job: '$job', status: '$status' }, count: { $sum: 1 } } },
    ]);

    const statsByJob = counts.reduce((acc, item) => {
      const id = String(item._id.job);
      acc[id] ||= { total: 0, byStatus: {} };
      acc[id].total += item.count;
      acc[id].byStatus[item._id.status] = item.count;
      return acc;
    }, {});

    res.json(
      jobs.map((job) => ({
        ...job.toObject(),
        applications: statsByJob[String(job._id)] || { total: 0, byStatus: {} },
      }))
    );
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    ).populate('employer', 'companyName companyLogo website');

    if (!job || !job.isActive) return res.status(404).json({ error: 'Job not found' });

    res.json(job);
  })
);

router.post(
  '/',
  auth,
  isEmployer,
  asyncHandler(async (req, res) => {
    const payload = jobPayload(req.body, req.user);
    const job = await Job.create({ ...payload, employer: req.user.id, isActive: true });
    res.status(201).json(job);
  })
);

router.patch(
  '/:id',
  auth,
  isEmployer,
  asyncHandler(async (req, res) => {
    const payload = jobPayload(req.body, req.user);
    Object.keys(payload).forEach((key) => payload[key] === undefined && delete payload[key]);

    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, employer: req.user.id },
      payload,
      { new: true, runValidators: true }
    );

    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  })
);

router.delete(
  '/:id',
  auth,
  isEmployer,
  asyncHandler(async (req, res) => {
    const job = await Job.findOneAndDelete({ _id: req.params.id, employer: req.user.id });
    if (!job) return res.status(404).json({ error: 'Job not found' });

    await Application.deleteMany({ job: req.params.id });
    res.json({ message: 'Job deleted' });
  })
);

export default router;
