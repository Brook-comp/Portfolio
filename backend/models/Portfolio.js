import mongoose from 'mongoose';

const portfolioSchema = new mongoose.Schema(
  {
    profile: { type: mongoose.Schema.Types.Mixed, required: true },
    skillGroups: { type: Array, default: [] },
  },
  { timestamps: false, _id: false }
);

portfolioSchema.statics.getSingle = async function () {
  return this.findOne({}).lean();
};

portfolioSchema.statics.setSingle = async function (data) {
  return this.findOneAndUpdate({}, data, { upsert: true, new: true }).lean();
};

const Portfolio = mongoose.model('Portfolio', portfolioSchema);

export default Portfolio;
