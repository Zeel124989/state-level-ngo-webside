const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String }, // Cloudinary public ID
  type: { type: String, enum: ['image', 'poster'], default: 'image' },
  filename: { type: String },
});

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    location: {
      taluka: { type: String, required: true },
      district: { type: String, required: true },
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
    },
    platforms: [
      {
        type: String,
        enum: ['instagram', 'facebook', 'whatsapp'],
      },
    ],
    media: [mediaSchema],
    isHighlighted: {
      type: Boolean,
      default: false,
    },
    isUpcoming: {
      type: Boolean,
      default: false,
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    approvedAt: {
      type: Date,
    },
    views: {
      type: Number,
      default: 0,
    },
    tags: [String],
  },
  { timestamps: true }
);

// Index for search
eventSchema.index({ title: 'text', description: 'text' });
eventSchema.index({ 'location.district': 1, 'location.taluka': 1 });
eventSchema.index({ status: 1, date: -1 });

module.exports = mongoose.model('Event', eventSchema);
