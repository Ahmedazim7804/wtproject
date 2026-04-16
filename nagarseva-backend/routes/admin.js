const express = require('express');
const router = express.Router();
const Issue = require('../models/Issue');
const Comment = require('../models/Comment');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { isNonEmptyString, isValidObjectId, normalize, validate } = require('../middleware/validate');

router.get('/issues', protect, adminOnly, async (req, res) => {
  try {
    const issues = await Issue.find()
      .sort({ createdAt: -1 })
      .populate('reportedBy', 'name email city')
      .populate('assignedMla', 'name party city area contactPhone contactEmail');
    res.json(issues);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.put('/issues/:id', protect, adminOnly, validate([
  (req) => ({ ok: isValidObjectId(req.params.id), message: 'Invalid issue id' }),
  (req) => ({
    ok: ['reported', 'inprogress', 'fixed', 'rejected'].includes(req.body?.status),
    message: 'Invalid status value'
  })
]), async (req, res) => {
  try {
    const status = req.body.status;
    const adminNote = normalize(req.body.adminNote || '');
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    const previousStatus = issue.status;
    issue.status = status;
    if (adminNote) issue.adminNote = adminNote;
    if (previousStatus !== status || adminNote) {
      issue.statusHistory.push({
        status,
        changedBy: req.user._id,
        note: adminNote || `Status changed from ${previousStatus} to ${status}`
      });
    }
    await issue.save();
    if (status === 'fixed' && previousStatus !== 'fixed') {
      await User.findByIdAndUpdate(issue.reportedBy, { $inc: { points: 50 } });
    }
    res.json(issue);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/users', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ points: -1 });
    res.json(users);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/comments', protect, adminOnly, async (req, res) => {
  try {
    const comments = await Comment.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email city')
      .populate('issue', 'title status');
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/comments/:id/hide', protect, adminOnly, validate([
  (req) => ({ ok: isValidObjectId(req.params.id), message: 'Invalid comment id' }),
  (req) => ({ ok: typeof req.body?.isHidden === 'boolean', message: 'isHidden must be boolean' }),
  (req) => ({
    ok: !req.body?.moderationReason || isNonEmptyString(req.body?.moderationReason, { min: 3, max: 300 }),
    message: 'Moderation reason must be 3-300 characters'
  })
]), async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    comment.isHidden = req.body.isHidden;
    comment.moderationReason = normalize(req.body.moderationReason || '');
    comment.moderatedBy = req.user._id;
    await comment.save();
    res.json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/comments/:id', protect, adminOnly, validate([
  (req) => ({ ok: isValidObjectId(req.params.id), message: 'Invalid comment id' })
]), async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
