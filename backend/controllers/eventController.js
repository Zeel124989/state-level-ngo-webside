const Event = require('../models/Event');
const path = require('path');

// Helper: get image URL
const getMediaUrl = (req, filename) => {
  if (process.env.STORAGE_MODE === 'cloudinary') return filename; // Cloudinary returns full URL
  return `${req.protocol}://${req.get('host')}/uploads/${filename}`;
};

// @desc    Get public events (approved, for homepage)
// @route   GET /api/events/public
// @access  Public
const getPublicEvents = async (req, res, next) => {
  try {
    const [highlighted, upcoming, gallery] = await Promise.all([
      Event.find({ status: 'approved', isHighlighted: true })
        .sort({ date: -1 })
        .limit(6)
        .populate('postedBy', 'name volunteerId'),

      Event.find({ status: 'approved', isUpcoming: true, date: { $gte: new Date() } })
        .sort({ date: 1 })
        .limit(6)
        .populate('postedBy', 'name volunteerId'),

      Event.find({ status: 'approved', 'media.0': { $exists: true } })
        .sort({ date: -1 })
        .limit(12)
        .select('title media date location'),
    ]);

    res.json({ success: true, data: { highlighted, upcoming, gallery } });
  } catch (err) {
    next(err);
  }
};

// @desc    Get all events (admin) with filters
// @route   GET /api/events
// @access  Admin
const getAllEvents = async (req, res, next) => {
  try {
    const { status, district, taluka, volunteer, search, page = 1, limit = 10 } = req.query;

    const query = {};
    if (status) query.status = status;
    if (district) query['location.district'] = district;
    if (taluka) query['location.taluka'] = taluka;
    if (volunteer) query.postedBy = volunteer;
    if (search) query.$text = { $search: search };

    const skip = (page - 1) * limit;
    const [events, total] = await Promise.all([
      Event.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .populate('postedBy', 'name volunteerId taluka district')
        .populate('approvedBy', 'name'),
      Event.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: events,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get volunteer's own events
// @route   GET /api/events/my-events
// @access  Volunteer
const getMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ postedBy: req.user._id })
      .sort({ createdAt: -1 })
      .populate('approvedBy', 'name');
    res.json({ success: true, data: events });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Private
const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('postedBy', 'name volunteerId taluka district')
      .populate('approvedBy', 'name');

    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    // Volunteers can only view their own events
    if (req.user.role === 'volunteer' && event.postedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    event.views += 1;
    await event.save({ validateBeforeSave: false });

    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Volunteer/Admin
const createEvent = async (req, res, next) => {
  try {
    const { title, description, taluka, district, date, platforms, isUpcoming } = req.body;

    const media = (req.files || []).map((file) => ({
      url: process.env.STORAGE_MODE === 'cloudinary' ? file.path : getMediaUrl(req, file.filename),
      publicId: file.filename,
      filename: file.originalname,
      type: 'image',
    }));

    const event = await Event.create({
      title,
      description,
      location: { taluka, district },
      date,
      postedBy: req.user._id,
      platforms: platforms ? JSON.parse(platforms) : [],
      isUpcoming: isUpcoming === 'true',
      media,
      status: 'pending',
    });

    await event.populate('postedBy', 'name volunteerId');

    res.status(201).json({ success: true, data: event, message: 'Event submitted for approval' });
  } catch (err) {
    next(err);
  }
};

// @desc    Update event (volunteer can update own pending events)
// @route   PUT /api/events/:id
// @access  Private
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (req.user.role === 'volunteer') {
      if (event.postedBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: 'Not authorized' });
      }
      if (event.status !== 'pending') {
        return res.status(400).json({ success: false, message: 'Cannot edit approved/rejected event' });
      }
    }

    const { title, description, taluka, district, date, platforms, isUpcoming } = req.body;

    const newMedia = (req.files || []).map((file) => ({
      url: process.env.STORAGE_MODE === 'cloudinary' ? file.path : getMediaUrl(req, file.filename),
      publicId: file.filename,
      filename: file.originalname,
      type: 'image',
    }));

    const updated = await Event.findByIdAndUpdate(
      req.params.id,
      {
        title,
        description,
        location: { taluka, district },
        date,
        platforms: platforms ? JSON.parse(platforms) : event.platforms,
        isUpcoming: isUpcoming !== undefined ? isUpcoming === 'true' : event.isUpcoming,
        ...(newMedia.length > 0 && { media: [...event.media, ...newMedia] }),
      },
      { new: true, runValidators: true }
    ).populate('postedBy', 'name volunteerId');

    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc    Approve/Reject event
// @route   PATCH /api/events/:id/review
// @access  Admin
const reviewEvent = async (req, res, next) => {
  try {
    const { action, rejectionReason, isHighlighted } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Action must be approve or reject' });
    }

    const update = {
      status: action === 'approve' ? 'approved' : 'rejected',
      ...(action === 'approve' && {
        approvedBy: req.user._id,
        approvedAt: new Date(),
        isHighlighted: isHighlighted === true,
      }),
      ...(action === 'reject' && { rejectionReason }),
    };

    const event = await Event.findByIdAndUpdate(req.params.id, update, { new: true })
      .populate('postedBy', 'name volunteerId email phone')
      .populate('approvedBy', 'name');

    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    res.json({ success: true, data: event, message: `Event ${update.status} successfully` });
  } catch (err) {
    next(err);
  }
};

// @desc    Toggle highlight
// @route   PATCH /api/events/:id/highlight
// @access  Admin
const toggleHighlight = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.status !== 'approved') {
      return res.status(400).json({ success: false, message: 'Only approved events can be highlighted' });
    }
    event.isHighlighted = !event.isHighlighted;
    await event.save();
    res.json({ success: true, data: event });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Admin
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/events/stats
// @access  Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [total, pending, approved, thisMonth, byDistrict] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ status: 'pending' }),
      Event.countDocuments({ status: 'approved' }),
      Event.countDocuments({ createdAt: { $gte: startOfMonth } }),
      Event.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: '$location.district', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

    res.json({ success: true, data: { total, pending, approved, thisMonth, byDistrict } });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPublicEvents,
  getAllEvents,
  getMyEvents,
  getEvent,
  createEvent,
  updateEvent,
  reviewEvent,
  toggleHighlight,
  deleteEvent,
  getDashboardStats,
};
