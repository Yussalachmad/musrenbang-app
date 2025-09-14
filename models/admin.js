const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true } // nanti bisa di-hash kalau mau lebih aman
});

module.exports = mongoose.models.Admin || mongoose.model('admin', adminSchema);
