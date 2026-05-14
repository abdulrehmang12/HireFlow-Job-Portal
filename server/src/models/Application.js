import mongoose from 'mongoose';

const ApplicationSchema = new mongoose.Schema(
  {
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resumeUrl: { type: String, required: true },
    coverLetter: { type: String, maxlength: 2000 },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interviewed', 'offered', 'rejected'],
      default: 'applied',
    },
    employerNotes: { type: String, maxlength: 1000 },
  },
  { timestamps: true }
);

ApplicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

export default mongoose.model('Application', ApplicationSchema);
