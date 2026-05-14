export const isEmployer = (req, res, next) => {
  if (req.user?.role !== 'employer') {
    return res.status(403).json({ error: 'Employers only' });
  }
  next();
};

export const isSeeker = (req, res, next) => {
  if (req.user?.role !== 'seeker') {
    return res.status(403).json({ error: 'Job seekers only' });
  }
  next();
};
