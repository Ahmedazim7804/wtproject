const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const Issue = require('../models/Issue');
const Mla = require('../models/Mla');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { isNonEmptyString, isValidObjectId, normalize, validate } = require('../middleware/validate');

const toSlug = (value = '') =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${path.extname(file.originalname).toLowerCase()}`)
});
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error('Only JPG, PNG, and WEBP images are allowed'));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.city)     filter.city     = req.query.city;
    if (req.query.status)   filter.status   = req.query.status;
    if (req.query.q) {
      const q = req.query.q.trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { area: { $regex: q, $options: 'i' } },
        { city: { $regex: q, $options: 'i' } }
      ];
    }

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
    const skip = (page - 1) * limit;
    const sort = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const [issues, total] = await Promise.all([
      Issue.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('reportedBy', 'name city')
        .populate('assignedMla', 'name party city area contactPhone contactEmail'),
      Issue.countDocuments(filter)
    ]);
    if (req.query.includeMeta === '1') {
      return res.json({
        data: issues,
        meta: { page, limit, total, hasNextPage: skip + issues.length < total }
      });
    }
    res.json(issues);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get('/:id', validate([
  (req) => ({ ok: isValidObjectId(req.params.id), message: 'Invalid issue id' })
]), async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reportedBy', 'name city points')
      .populate('assignedMla', 'name party city area contactPhone contactEmail officeAddress')
      .populate('statusHistory.changedBy', 'name role');
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    res.json(issue);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post(
  '/',
  protect,
  upload.single('photo'),
  validate([
    (req) => ({ ok: isNonEmptyString(req.body?.title, { min: 5, max: 120 }), message: 'Title must be 5-120 characters' }),
    (req) => ({ ok: isNonEmptyString(req.body?.description, { min: 10, max: 2000 }), message: 'Description must be 10-2000 characters' }),
    (req) => ({ ok: isNonEmptyString(req.body?.category, { min: 2, max: 40 }), message: 'Category is required' }),
    (req) => ({ ok: isNonEmptyString(req.body?.area, { min: 2, max: 120 }), message: 'Area is required' }),
    (req) => ({ ok: isNonEmptyString(req.body?.city, { min: 2, max: 80 }), message: 'City is required' })
  ]),
  async (req, res) => {
  try {
    const title = normalize(req.body.title);
    const description = normalize(req.body.description);
    const category = normalize(req.body.category);
    const urgency = normalize(req.body.urgency);
    const area = normalize(req.body.area);
    const city = normalize(req.body.city);
    if (!req.file) return res.status(400).json({ message: 'Photo is required' });
    const lat = req.body.lat ? Number(req.body.lat) : null;
    const lng = req.body.lng ? Number(req.body.lng) : null;
    const hasValidCoordinates =
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180;
    const issue = await Issue.create({
      title,
      description,
      category,
      urgency,
      area,
      city,
      photo: req.file.filename,
      reportedBy: req.user._id,
      location: hasValidCoordinates ? { lat, lng } : { lat: null, lng: null },
    });

    const matchedMla = await Mla.findOne({
      city: new RegExp(`^${city}$`, 'i'),
      areaSlug: toSlug(area)
    });
    if (matchedMla) {
      issue.assignedMla = matchedMla._id;
      issue.assignmentSource = 'auto_area_mapping';
      await issue.save();
    }
    await User.findByIdAndUpdate(req.user._id, { $inc: { points: 10 } });
    res.status(201).json(issue);
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.put('/:id/upvote', protect, validate([
  (req) => ({ ok: isValidObjectId(req.params.id), message: 'Invalid issue id' })
]), async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    const userId = req.user._id.toString();
    const alreadyUpvoted = issue.upvotes.some((id) => id.toString() === userId);
    if (alreadyUpvoted) {
      issue.upvotes = issue.upvotes.filter((id) => id.toString() !== userId);
    } else {
      issue.upvotes.push(req.user._id);
      await User.findByIdAndUpdate(issue.reportedBy, { $inc: { points: 2 } });
    }
    await issue.save();
    res.json({ upvotes: issue.upvotes.length, upvoted: !alreadyUpvoted });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.put('/:id/flag', protect, validate([
  (req) => ({ ok: isValidObjectId(req.params.id), message: 'Invalid issue id' })
]), async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    const userId = req.user._id.toString();
    const alreadyFlagged = issue.flags.some((id) => id.toString() === userId);
    if (!alreadyFlagged) issue.flags.push(req.user._id);
    if (issue.flags.length >= 3 && !issue.flagPenaltyApplied) {
      issue.status = 'rejected';
      issue.adminNote = 'Auto-rejected: flagged by 3+ users as fake';
      issue.flagPenaltyApplied = true;
      await User.findByIdAndUpdate(issue.reportedBy, { $inc: { points: -30 } });
    }
    await issue.save();
    res.json({ flags: issue.flags.length, status: issue.status });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

module.exports = router;
