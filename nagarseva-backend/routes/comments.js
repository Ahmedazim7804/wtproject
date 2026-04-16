const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Issue = require('../models/Issue');
const { protect } = require('../middleware/auth');
const { isNonEmptyString, isValidObjectId, normalize, validate } = require('../middleware/validate');

router.get('/:issueId', validate([
  (req) => ({ ok: isValidObjectId(req.params.issueId), message: 'Invalid issue id' })
]), async (req, res) => {
  try {
    const comments = await Comment.find({ issue: req.params.issueId, isHidden: false }).sort({ createdAt: 1 }).populate('user', 'name city');
    res.json(comments);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post('/:issueId', protect, validate([
  (req) => ({ ok: isValidObjectId(req.params.issueId), message: 'Invalid issue id' }),
  (req) => ({ ok: isNonEmptyString(req.body?.text, { min: 1, max: 1000 }), message: 'Comment text is required (max 1000 chars)' })
]), async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.issueId).select('_id status');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (issue.status === 'rejected') {
      return res.status(400).json({ message: 'Cannot comment on rejected issues' });
    }
    const comment = await Comment.create({ issue: req.params.issueId, user: req.user._id, text: normalize(req.body.text) });
    await comment.populate('user', 'name city');
    res.status(201).json(comment);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;
