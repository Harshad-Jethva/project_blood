
const mongoose = require('mongoose');

const campSchema = new mongoose.Schema({
  name: { type: String, required: true },
  organization: { type: String, required: true },
  location: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  date: { type: Date, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  description: { type: String },
  bloodGroups: [{ type: String }],
  registeredDonors: { type: Number, default: 0 },
  targetDonors: { type: Number, default: 100 },
  isUrgent: { type: Boolean, default: false },
  address: { type: String },
  contactNumber: { type: String },
  contactEmail: { type: String },
});

const Camp = mongoose.model('Camp', campSchema);

module.exports = Camp;
