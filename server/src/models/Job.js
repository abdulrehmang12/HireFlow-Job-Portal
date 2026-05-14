import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema(
  {
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    type: { type: String, enum: ['full-time', 'part-time', 'contract', 'remote'], required: true },
    experience: { type: String, enum: ['junior', 'mid', 'senior'], required: true },
    salaryMin: { type: Number, min: 0 },
    salaryMax: { type: Number, min: 0 },
    description: { type: String, required: true },
    requirements: [{ type: String, trim: true }],
    skills: [{ type: String, trim: true }],
    isActive: { type: Boolean, default: true },
    deadline: { type: Date },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

JobSchema.index({ title: 'text', description: 'text', skills: 'text', company: 'text' });

export default mongoose.model('Job', JobSchema);
