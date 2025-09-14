const mongoose = require('mongoose');

const ProposalSchema = new mongoose.Schema({
  rt: { type: String, required: true },
  rw: { type: String, required: true },
  namaKerjaan: { type: String, required: true },
  anggaran: { type: Number, required: true },
  status: { type: String, enum: ['Proposed','Under Review','Approved','Rejected'], default: 'Proposed' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

ProposalSchema.pre('save', function(next){
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Proposal', ProposalSchema);
