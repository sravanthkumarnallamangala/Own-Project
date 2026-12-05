import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  userId:       { type: String, required: true, index: true },
  title:        { type: String, required: true, maxlength: 200 },
  dueDate:      { type: Date },
  priority:     { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  linkedIdeaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Idea' },
  done:         { type: Boolean, default: false },
}, { 
  timestamps: true 
});

const Task = mongoose.model('Task', taskSchema);
export default Task;
