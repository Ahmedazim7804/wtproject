const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const Issue = require('../models/Issue');
const Comment = require('../models/Comment');

router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    const myIssues = await Issue.find({ reportedBy: user._id })
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('reportedBy', 'name city');

    const [totalReports, fixedReports, upvotedCount, commentsCount] = await Promise.all([
      Issue.countDocuments({ reportedBy: user._id }),
      Issue.countDocuments({ reportedBy: user._id, status: 'fixed' }),
      Issue.countDocuments({ upvotes: user._id }),
      Comment.countDocuments({ user: user._id, isHidden: false })
    ]);

    const leaderboardCount = await User.countDocuments({ points: { $gt: user.points } });
    const rank = leaderboardCount + 1;

    res.json({
      user,
      stats: {
        totalReports,
        fixedReports,
        upvotedCount,
        commentsCount,
        rank
      },
      myIssues
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/leaderboard', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const users = await User.find()
      .select('name city area points trustScore')
      .sort({ points: -1, trustScore: -1, createdAt: 1 })
      .limit(limit);

    const ranked = users.map((user, index) => ({
      rank: index + 1,
      ...user.toObject()
    }));

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/shameboard', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const rows = await Issue.aggregate([
      { $match: { assignedMla: { $ne: null } } },
      {
        $group: {
          _id: '$assignedMla',
          issueCount: { $sum: 1 },
          unresolvedCount: {
            $sum: {
              $cond: [{ $in: ['$status', ['reported', 'inprogress']] }, 1, 0]
            }
          },
          fixedCount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'fixed'] }, 1, 0]
            }
          }
        }
      },
      {
        $lookup: {
          from: 'mlas',
          localField: '_id',
          foreignField: '_id',
          as: 'mla'
        }
      },
      { $unwind: '$mla' },
      { $sort: { issueCount: -1, unresolvedCount: -1 } },
      { $limit: limit },
      {
        $project: {
          _id: '$mla._id',
          mlaName: '$mla.name',
          party: '$mla.party',
          city: '$mla.city',
          area: '$mla.area',
          issueCount: 1,
          unresolvedCount: 1,
          fixedCount: 1
        }
      }
    ]);

    const ranked = rows.map((row, index) => ({
      rank: index + 1,
      ...row
    }));

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
