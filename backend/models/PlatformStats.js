import { Schema, model } from 'mongoose';

const platformStatsSchema = new Schema({
  totalAlumni: {
    type: Number,
    default: 0,
  },
  totalCountries: {
    type: Number,
    default: 0,
  },
  totalEvents: {
    type: Number,
    default: 0,
  },
  totalJobs: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
});

export default model('PlatformStats', platformStatsSchema);