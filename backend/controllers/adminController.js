const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const STATUSES = ['pending', 'approved', 'rejected'];

// GET /api/admin/farmers?status=pending|approved|rejected|all
const listFarmers = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { role: 'farmer' };

  if (status && status !== 'all') {
    if (!STATUSES.includes(status)) {
      res.status(400);
      throw new Error('Invalid status');
    }
    filter.verificationStatus = status;
  }

  const farmers = await User.find(filter).sort({ createdAt: -1 });

  // Numbers for the tabs
  const grouped = await User.aggregate([
    { $match: { role: 'farmer' } },
    { $group: { _id: '$verificationStatus', count: { $sum: 1 } } },
  ]);
  const counts = { pending: 0, approved: 0, rejected: 0, all: 0 };
  grouped.forEach((g) => {
    if (counts[g._id] !== undefined) counts[g._id] = g.count;
    counts.all += g.count;
  });

  res.json({ success: true, counts, farmers });
});

const findFarmer = async (id, res) => {
  const farmer = await User.findById(id);
  if (!farmer || farmer.role !== 'farmer') {
    res.status(404);
    throw new Error('Farmer not found');
  }
  return farmer;
};

// PATCH /api/admin/farmers/:id/verify
const verifyFarmer = asyncHandler(async (req, res) => {
  const farmer = await findFarmer(req.params.id, res);

  farmer.isVerified = true;
  farmer.verificationStatus = 'approved';
  farmer.reviewedAt = new Date();
  farmer.reviewedBy = req.user._id;
  farmer.rejectionReason = undefined;
  await farmer.save();

  res.json({ success: true, message: `${farmer.name} is now verified`, farmer });
});

// PATCH /api/admin/farmers/:id/reject   body: { reason }
const rejectFarmer = asyncHandler(async (req, res) => {
  const reason = (req.body.reason || '').trim();
  if (!reason) {
    res.status(400);
    throw new Error('Please give a reason for rejecting');
  }

  const farmer = await findFarmer(req.params.id, res);

  farmer.isVerified = false;
  farmer.verificationStatus = 'rejected';
  farmer.reviewedAt = new Date();
  farmer.reviewedBy = req.user._id;
  farmer.rejectionReason = reason;
  await farmer.save();

  res.json({ success: true, message: `${farmer.name} was rejected`, farmer });
});

module.exports = { listFarmers, verifyFarmer, rejectFarmer };