import Application from './models/Application.js';
import Job from './models/Job.js';
import User from './models/User.js';

const employers = [
  {
    name: 'Ayesha Rahman',
    email: 'employer@hireflow.dev',
    password: 'password123',
    role: 'employer',
    companyName: 'Northstar Labs',
    website: 'https://northstarlabs.example',
    bio: 'Product engineering studio building hiring, analytics, and collaboration tools.',
  },
  {
    name: 'Daniel Mercer',
    email: 'talent@orbitpay.dev',
    password: 'password123',
    role: 'employer',
    companyName: 'OrbitPay',
    website: 'https://orbitpay.example',
    bio: 'Fintech company scaling payment infrastructure for modern marketplaces.',
  },
];

const seekers = [
  {
    name: 'Sara Khan',
    email: 'seeker@hireflow.dev',
    password: 'password123',
    role: 'seeker',
    skills: ['React', 'Node.js', 'MongoDB', 'UI Systems'],
    bio: 'Full-stack developer focused on polished product experiences and reliable APIs.',
    resumeUrl: '/uploads/resumes/sample-resume.pdf',
  },
  {
    name: 'Hamza Ali',
    email: 'hamza@example.dev',
    password: 'password123',
    role: 'seeker',
    skills: ['Express', 'Testing', 'PostgreSQL', 'AWS'],
    bio: 'Backend engineer with a taste for clean systems and measurable performance.',
    resumeUrl: '/uploads/resumes/sample-resume.pdf',
  },
];

const jobTemplates = [
  {
    title: 'Frontend Engineer',
    company: 'Northstar Labs',
    location: 'Remote',
    type: 'remote',
    experience: 'mid',
    salaryMin: 75000,
    salaryMax: 115000,
    description:
      'Build polished React interfaces for hiring teams, with an emphasis on accessibility, state management, and thoughtful product details.',
    requirements: ['3+ years with React', 'Strong CSS fundamentals', 'Experience with API-driven dashboards'],
    skills: ['React', 'Design Systems', 'Accessibility', 'React Query'],
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
  },
  {
    title: 'Backend API Engineer',
    company: 'Northstar Labs',
    location: 'Lahore, PK',
    type: 'full-time',
    experience: 'senior',
    salaryMin: 90000,
    salaryMax: 145000,
    description:
      'Own Express and MongoDB services that power job matching, applicant tracking, notifications, and employer analytics.',
    requirements: ['5+ years backend experience', 'MongoDB schema design', 'Production API security experience'],
    skills: ['Node.js', 'Express', 'MongoDB', 'JWT'],
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 21),
  },
  {
    title: 'Product Designer',
    company: 'OrbitPay',
    location: 'Karachi, PK',
    type: 'contract',
    experience: 'mid',
    salaryMin: 60000,
    salaryMax: 95000,
    description:
      'Design dense operational workflows for finance teams, from onboarding to risk review and reporting.',
    requirements: ['Portfolio with SaaS product work', 'Comfort designing data-heavy screens', 'Figma component systems'],
    skills: ['Figma', 'UX Research', 'Product Strategy'],
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 40),
  },
  {
    title: 'Junior QA Analyst',
    company: 'OrbitPay',
    location: 'Hybrid',
    type: 'part-time',
    experience: 'junior',
    salaryMin: 25000,
    salaryMax: 42000,
    description:
      'Help test payment workflows, document bugs clearly, and support release readiness across web and API surfaces.',
    requirements: ['Basic API testing knowledge', 'Excellent written communication', 'Attention to edge cases'],
    skills: ['QA', 'Postman', 'Regression Testing'],
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24 * 18),
  },
];

export async function seedDatabase() {
  await Promise.all([User.deleteMany({}), Job.deleteMany({}), Application.deleteMany({})]);

  const createdEmployers = await User.create(employers);
  const createdSeekers = await User.create(seekers);

  const jobs = await Job.create(
    jobTemplates.map((job, index) => ({
      ...job,
      employer: createdEmployers[index < 2 ? 0 : 1]._id,
      views: 24 + index * 17,
    }))
  );

  await Application.create([
    {
      job: jobs[0]._id,
      applicant: createdSeekers[0]._id,
      resumeUrl: '/uploads/resumes/sample-resume.pdf',
      coverLetter: 'I would love to bring my product UI and React experience to this role.',
      status: 'shortlisted',
      employerNotes: 'Strong UI background.',
    },
    {
      job: jobs[1]._id,
      applicant: createdSeekers[1]._id,
      resumeUrl: '/uploads/resumes/sample-resume.pdf',
      coverLetter: 'My backend experience matches the API and security needs of this position.',
      status: 'interviewed',
      employerNotes: 'Schedule second round.',
    },
  ]);
}
