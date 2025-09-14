const express = require('express');
const router = express.Router();
const Proposal = require('../models/Proposal');
const { Parser } = require('json2csv');

// Get all proposals
router.get('/proposals', async (req,res)=>{
  try{
    const proposals = await Proposal.find().sort({createdAt:-1});
    res.json(proposals);
  }catch(err){ res.status(500).json({error: err.message}); }
});

// Create proposal
router.post('/proposals', async (req,res)=>{
  try{
    const { rt, rw, namaKerjaan, anggaran } = req.body;
    const p = new Proposal({ rt, rw, namaKerjaan, anggaran });
    await p.save();
    res.status(201).json(p);
  }catch(err){ res.status(400).json({ error: err.message }); }
});

// Edit / update
router.put('/proposals/:id', async (req,res)=>{
  try{
    const updated = await Proposal.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  }catch(err){ res.status(400).json({ error: err.message }); }
});

// Delete
router.delete('/proposals/:id', async (req,res)=>{
  try{
    await Proposal.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  }catch(err){ res.status(400).json({ error: err.message }); }
});

// Admin: change status
router.put('/proposals/:id/status', async (req,res)=>{
  try{
    const { status } = req.body;
    const updated = await Proposal.findByIdAndUpdate(req.params.id, { status, updatedAt: Date.now() }, { new: true });
    res.json(updated);
  }catch(err){ res.status(400).json({ error: err.message }); }
});

// Export CSV or HTML (format=csv|html)
router.get('/export', async (req,res)=>{
  try{
    const { format } = req.query;
    const list = await Proposal.find().sort({createdAt: -1});
    const fields = ['_id','rt','rw','namaKerjaan','anggaran','status','createdAt','updatedAt'];

    if((format || '').toLowerCase() === 'csv'){
      const parser = new Parser({ fields });
      const csv = parser.parse(list.map(p => p.toObject()));
      res.header('Content-Type','text/csv');
      res.attachment('laporan_proposals.csv');
      return res.send(csv);
    } else {
      // Pretty HTML export
      let html = `
      <html>
      <head>
        <meta charset="utf-8"/>
        <title>Laporan Usulan - Kelurahan Manisrejo</title>
        <style>
          body{font-family: Arial, sans-serif;padding:20px}
          table{border-collapse:collapse;width:100%}
          th,td{border:1px solid #ccc;padding:8px;text-align:left}
          th{background:#f2f2f2}
          h1{margin-bottom:8px}
        </style>
      </head>
      <body>
        <h1>Laporan Usulan - Kelurahan Manisrejo</h1>
        <table>
          <thead>
            <tr>
              <th>No</th><th>RT</th><th>RW</th><th>Nama Kerjaan</th><th>Anggaran</th><th>Status</th><th>Dibuat</th>
            </tr>
          </thead>
          <tbody>
      `;
      list.forEach((p,i)=>{
        html += `<tr>
          <td>${i+1}</td>
          <td>${p.rt}</td>
          <td>${p.rw}</td>
          <td>${p.namaKerjaan}</td>
          <td>${p.anggaran.toLocaleString('id-ID')}</td>
          <td>${p.status}</td>
          <td>${new Date(p.createdAt).toLocaleString('id-ID')}</td>
        </tr>`;
      });
      html += `</tbody></table></body></html>`;
      res.header('Content-Type','text/html');
      res.send(html);
    }
  }catch(err){ res.status(500).json({ error: err.message }); }
});

module.exports = router;
