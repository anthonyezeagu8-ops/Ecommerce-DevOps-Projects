const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subtitle: String,
    image: {
      url: { type: String, required: true },
      publicId: String,
    },
    linkUrl: String,
    position: { type: Number, default: 0 },
    startsAt: Date,
    endsAt: Date,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

bannerSchema.statics.getActive = function getActive() {
  const now = new Date();
  return this.find({
    isActive: true,
    $and: [
      { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
      { $or: [{ endsAt: null }, { endsAt: { $gte: now } }] },
    ],
  }).sort('position');
};

module.exports = mongoose.model('Banner', bannerSchema);
