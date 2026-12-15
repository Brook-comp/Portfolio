import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Full-Stack' },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    tech: [String],
    highlights: [String],
    projectUrl: { type: String, default: '' },
    liveUrl: { type: String, default: '' },
    githubUrl: { type: String, default: '' },
    repoUrl: { type: String, default: '' },
    image: { type: String, default: '' },
    featured: { type: Boolean, default: false },
  },
  { timestamps: false }
);

const Project = mongoose.model('Project', projectSchema);

export default Project;
