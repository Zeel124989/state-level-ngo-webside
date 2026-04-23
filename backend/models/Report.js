const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    month: { type: Number, required: true }, // 1-12
    year: { type: Number, required: true },
    totalEvents: { type: Number, default: 0 },
    approvedEvents: { type: Number, default: 0 },
    pendingEvents: { type: Number, default: 0 },
    totalVolunteers: { type: Number, default: 0 },
    topVolunteers: [
      {
        volunteer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        name: String,
        eventCount: Number,
        districts: [String],
      },
    ],
    districtBreakdown: [
      {
        district: String,
        eventCount: Number,
      },
    ],
    highlightedEvents: [
      {
        event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
        title: String,
        mediaUrl: String,
      },
    ],
    generatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

reportSchema.index({ month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Report', reportSchema);
