const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const apiRoutes = require('./routes/api');
const authRoutes = require('./routes/auth');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

// ====== SESSION ======
app.use(session({
  secret: 'rahasia-aman', // ubah ke string random
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'public')));

// API
app.use('/api', apiRoutes);
app.use('/auth', authRoutes);

// ====== ADMIN MODEL ======
const AdminSchema = new mongoose.Schema({
  username: String,
  password: String // disimpan hash
});
const Admin = mongoose.model("Admin", AdminSchema);

// ====== REGISTER ADMIN DEFAULT ======
app.get("/seed-admin", async (req, res) => {
  const existing = await Admin.findOne({ username: "admin" });
  if (existing) {
    return res.send("Admin default sudah ada!");
  }

  const hashed = await bcrypt.hash("12345", 10);
  await Admin.create({ username: "admin", password: hashed });
  res.send("Admin default dibuat!");
});

// ====== LOGIN ======
app.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const admin = await Admin.findOne({ username });

  if (!admin) return res.json({ success: false, message: "User tidak ditemukan" });

  const isMatch = await bcrypt.compare(password, admin.password);
  if (!isMatch) return res.json({ success: false, message: "Password salah" });

  req.session.admin = admin.username; // simpan session
  res.json({ success: true, message: "Login berhasil" });
});

// ====== LOGOUT ======
app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login.html");
  });
});

// ====== CEK LOGIN MIDDLEWARE ======
function checkLogin(req, res, next) {
  if (req.session && req.session.admin) {
    next();
  } else {
    res.redirect('/login.html');
  }
}

// ====== PROTEKSI HALAMAN ADMIN ======
app.get("/admin.html", checkLogin, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Fallback ke index (opsional kalau pakai SPA)
app.get('*', (req,res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI ;

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> {
    console.log('MongoDB Atlas connected');
    app.listen(PORT, ()=> console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
