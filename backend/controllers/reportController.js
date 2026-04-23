const Report = require('../models/Report');
const Event = require('../models/Event');
const User = require('../models/User');

// @desc    Generate monthly report
const generateMonthlyReport = async (month, year) => {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const events = await Event.find({
    status: 'approved',
    date: { $gte: startDate, $lte: endDate },
  }).populate('postedBy', 'name volunteerId district');

  // Top volunteers
  const volunteerMap = {};
  events.forEach((e) => {
    const id = e.postedBy?._id?.toString();
    if (!id) return;
    if (!volunteerMap[id]) {
      volunteerMap[id] = {
        volunteer: e.postedBy._id,
        name: e.postedBy.name,
        eventCount: 0,
        districts: new Set(),
      };
    }
    volunteerMap[id].eventCount += 1;
    volunteerMap[id].districts.add(e.location.district);
  });

  const topVolunteers = Object.values(volunteerMap)
    .sort((a, b) => b.eventCount - a.eventCount)
    .slice(0, 5)
    .map((v) => ({ ...v, districts: Array.from(v.districts) }));

  // District breakdown
  const districtMap = {};
  events.forEach((e) => {
    const d = e.location.district;
    districtMap[d] = (districtMap[d] || 0) + 1;
  });
  const districtBreakdown = Object.entries(districtMap).map(([district, eventCount]) => ({
    district,
    eventCount,
  }));

  // Highlighted events (events with media)
  const highlightedEvents = events
    .filter((e) => e.media.length > 0)
    .slice(0, 6)
    .map((e) => ({
      event: e._id,
      title: e.title,
      mediaUrl: e.media[0]?.url,
    }));

  // Mark highlighted
  const highlightedIds = events.filter((e) => e.media.length > 0).slice(0, 3).map((e) => e._id);
  if (highlightedIds.length > 0) {
    await Event.updateMany({ _id: { $in: highlightedIds } }, { isHighlighted: true });
  }

  const totalVolunteers = await User.countDocuments({ role: 'volunteer', isActive: true });

  const report = await Report.findOneAndUpdate(
    { month, year },
    {
      totalEvents: events.length,
      approvedEvents: events.length,
      pendingEvents: await Event.countDocuments({
        status: 'pending',
        date: { $gte: startDate, $lte: endDate },
      }),
      totalVolunteers,
      topVolunteers,
      districtBreakdown,
      highlightedEvents,
      generatedAt: new Date(),
    },
    { upsert: true, new: true }
  );

  return report;
};

// @desc    Get all reports
// @route   GET /api/reports
// @access  Admin
const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find().sort({ year: -1, month: -1 }).limit(12);
    res.json({ success: true, data: reports });
  } catch (err) {
    next(err);
  }
};

// @desc    Get specific report
// @route   GET /api/reports/:year/:month
// @access  Admin
const getReport = async (req, res, next) => {
  try {
    const { year, month } = req.params;
    let report = await Report.findOne({ year: Number(year), month: Number(month) });

    if (!report) {
      report = await generateMonthlyReport(Number(month), Number(year));
    }

    res.json({ success: true, data: report });
  } catch (err) {
    next(err);
  }
};

// @desc    Manually trigger report generation
// @route   POST /api/reports/generate
// @access  Admin
const triggerReport = async (req, res, next) => {
  try {
    const now = new Date();
    const month = req.body.month || now.getMonth() + 1;
    const year = req.body.year || now.getFullYear();

    const report = await generateMonthlyReport(Number(month), Number(year));
    res.json({ success: true, data: report, message: 'Report generated successfully' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getReports, getReport, triggerReport, generateMonthlyReport };
