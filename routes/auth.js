const express = require('express');

const router = express.Router();
const Admin = require('../models/Admin');

// API login admin
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    const admin = await Admin.findOne({ username, password });
    if (!admin) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    // Simpel (tanpa JWT dulu)
    res.json({ success: true, message: 'Login berhasil' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
