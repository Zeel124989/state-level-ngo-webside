const User = require('../models/User');
const Event = require('../models/Event');

// @desc    Get all volunteers
// @route   GET /api/users
// @access  Admin
const getVolunteers = async (req, res, next) => {
  try {
    const { district, taluka, search, page = 1, limit = 10 } = req.query;

    const query = { role: 'volunteer' };
    if (district) query.district = district;
    if (taluka) query.taluka = taluka;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { volunteerId: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [volunteers, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: volunteers,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single volunteer with event stats
// @route   GET /api/users/:id
// @access  Admin
const getVolunteer = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const [events, stats] = await Promise.all([
      Event.find({ postedBy: user._id }).sort({ date: -1 }).limit(10),
      Event.aggregate([
        { $match: { postedBy: user._id } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const eventStats = { total: 0, approved: 0, pending: 0, rejected: 0 };
    stats.forEach((s) => {
      eventStats[s._id] = s.count;
      eventStats.total += s.count;
    });

    res.json({ success: true, data: { user, events, eventStats } });
  } catch (err) {
    next(err);
  }
};

// @desc    Create volunteer
// @route   POST /api/users
// @access  Admin
const createVolunteer = async (req, res, next) => {
  try {
    const { name, email, phone, password, taluka, district, role } = req.body;

    const user = await User.create({
      name,
      email,
      phone,
      password,
      taluka,
      district,
      role: role || 'volunteer',
    });

    res.status(201).json({
      success: true,
      data: user,
      message: 'Volunteer created successfully',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update volunteer
// @route   PUT /api/users/:id
// @access  Admin
const updateVolunteer = async (req, res, next) => {
  try {
    const { name, email, phone, taluka, district, isActive, password } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (taluka) user.taluka = taluka;
    if (district) user.district = district;
    if (isActive !== undefined) user.isActive = isActive;
    if (password) user.password = password;

    await user.save();

    res.json({ success: true, data: user, message: 'Volunteer updated' });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete volunteer
// @route   DELETE /api/users/:id
// @access  Admin
const deleteVolunteer = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete admin user' });
    }
    await user.deleteOne();
    res.json({ success: true, message: 'Volunteer deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc    Update own profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, taluka, district } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, taluka, district },
      { new: true, runValidators: true }
    );
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getVolunteers, getVolunteer, createVolunteer, updateVolunteer, deleteVolunteer, updateProfile };
