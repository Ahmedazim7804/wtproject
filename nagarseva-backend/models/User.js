const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  name:       { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true },
  password:   { type: String, required: true },
  city:       { type: String, required: true },
  area:       { type: String, default: '' },
  points:     { type: Number, default: 0 },
  trustScore: { type: Number, default: 50 },
  role:       { type: String, enum: ['citizen', 'admin'], default: 'citizen' }
}, { timestamps: true });
module.exports = mongoose.model('User', userSchema);
