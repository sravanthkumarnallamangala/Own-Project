import mongoose from 'mongoose';

const ideaSchema = new mongoose.Schema({
  title:       { type: String, required: true, maxlength: 120 },
  description: { type: String, maxlength: 1000 },
  tags:        [{ type: String }],
  authorUid:   { type: String, required: true, index: true },
  authorEmail: { type: String, default: 'anonymous' },
  status:      { type: String, enum: ['open', 'in-progress', 'closed'], default: 'open' },
  votes:       { type: Number, default: 0 },
}, { 
  timestamps: true 
});

const Idea = mongoose.model('Idea', ideaSchema);
export default Idea;
