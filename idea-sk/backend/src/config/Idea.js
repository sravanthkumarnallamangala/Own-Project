import mongoose from 'mongoose';

const IdeaSchema = new mongoose.Schema({
  title: { type: String, required: true, maxLength: 120 },
  description: { type: String, maxLength: 1000 },
  tags: [String],
  authorUid: { type: String, required: true },
  authorEmail: { type: String, default: 'anonymous' },
  status: { type: String, enum: ['open', 'closed', 'in-progress'], default: 'open' },
  votes: { type: Number, default: 0 },
}, { timestamps: true });

// Transform _id to id for frontend compatibility
IdeaSchema.method('toJSON', function() {
  const { __v, _id, ...object } = this.toObject();
  object.id = _id;
  return object;
});

export const Idea = mongoose.model('Idea', IdeaSchema);