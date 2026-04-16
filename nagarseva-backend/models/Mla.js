const mongoose = require("mongoose");

const mlaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    party: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    area: { type: String, required: true, trim: true },
    areaSlug: { type: String, required: true, trim: true, index: true },
    contactPhone: { type: String, default: "" },
    contactEmail: { type: String, default: "" },
    officeAddress: { type: String, default: "" },
  },
  { timestamps: true },
);

mlaSchema.index({ city: 1, areaSlug: 1 }, { unique: true });

module.exports = mongoose.model("Mla", mlaSchema);
