const mongoose = require('mongoose');
const issueSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category:    { type: String, required: true, enum: ['pothole','streetlight','garbage','water','tree','road','nowater','other'] },
  urgency:     { type: String, enum: ['normal','urgent','low'], default: 'normal' },
  photo:       { type: String, required: true },
  area:        { type: String, required: true },
  city:        { type: String, required: true },
  location: {
    lat: { type: Number, default: null },
    lng: { type: Number, default: null }
  },
  status:      { type: String, enum: ['reported','inprogress','fixed','rejected'], default: 'reported' },
  reportedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedMla: { type: mongoose.Schema.Types.ObjectId, ref: 'Mla', default: null },
  assignmentSource: { type: String, default: '' },
  upvotes:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  flags:       [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  flagPenaltyApplied: { type: Boolean, default: false },
  adminNote:   { type: String, default: '' },
  statusHistory: [{
    status: { type: String, enum: ['reported', 'inprogress', 'fixed', 'rejected'], required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

issueSchema.pre('save', function initStatusHistory(next) {
  if (this.isNew && (!this.statusHistory || this.statusHistory.length === 0)) {
    this.statusHistory = [{
      status: this.status,
      changedBy: this.reportedBy || null,
      note: 'Issue created'
    }];
  }
  next();
});
module.exports = mongoose.model('Issue', issueSchema);
