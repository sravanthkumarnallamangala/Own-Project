import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, maxlength: 100 },
  problemStatement: { type: String, maxlength: 2000 },
  description: { type: String, maxlength: 5000 },
  deadline: { type: Date },
  languages: [{ type: String }],
  authorUid: { type: String, required: true },
  authorEmail: { type: String },
  files: [{
    name: { type: String, required: true },
    path: { type: String, required: true },
    size: { type: Number },
    mimeType: { type: String },
    uploadDate: { type: Date, default: Date.now }
  }],
  status: { type: String, enum: ['draft', 'active', 'completed'], default: 'draft' }
}, { timestamps: true });

const Project = mongoose.model('Project', projectSchema);
export default Project;
