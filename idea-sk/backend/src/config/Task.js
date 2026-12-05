import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema({
  ownerUid: { type: String, required: true },
  title: { type: String, required: true, maxLength: 200 },
  dueDate: { type: Date },
  priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  linkedIdeaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Idea' },
  done: { type: Boolean, default: false },
}, { timestamps: true });

TaskSchema.method('toJSON', function() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
});

export const Task = mongoose.model('Task', TaskSchema);