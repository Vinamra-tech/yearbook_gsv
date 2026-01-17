import { Schema, model } from 'mongoose';

const eventRSVPSchema = new Schema({
  eventId: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['attending', 'maybe', 'declined'],
    required: true,
  },
}, {
  timestamps: true,
});

eventRSVPSchema.index({ eventId: 1, userId: 1 }, { unique: true });

export default model('EventRSVP', eventRSVPSchema);