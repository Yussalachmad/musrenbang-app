const api = '/api';
const form = document.getElementById('proposalForm');
const tbody = document.querySelector('#proposalsTable tbody');

async function fetchList(){
  const res = await fetch(api + '/proposals');
  const data = await res.json();
  renderList(data);
}

function renderList(list){
  tbody.innerHTML = '';
  list.forEach((p, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i+1}</td>
      <td>${p.rt}</td>
      <td>${p.rw}</td>
      <td>${p.namaKerjaan}</td>
      <td>${Number(p.anggaran).toLocaleString('id-ID')}</td>
      <td>${p.status}</td>
      <td class="actions">
        <button onclick="edit('${p._id}')">Edit</button>
        <button onclick="del('${p._id}')">Hapus</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

form.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const fd = new FormData(form);
  const body = {
    rt: fd.get('rt'),
    rw: fd.get('rw'),
    namaKerjaan: fd.get('namaKerjaan'),
    anggaran: Number(fd.get('anggaran'))
  };
  await fetch(api + '/proposals', {
    method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)
  });
  form.reset();
  fetchList();
});

window.edit = async (id) => {
  const newNama = prompt('Masukkan nama kerjaan baru:');
  if(!newNama) return;
  const newAnggaran = prompt('Masukkan anggaran baru:');
  if(!newAnggaran) return;
  await fetch(api + '/proposals/' + id, {
    method:'PUT', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ namaKerjaan: newNama, anggaran: Number(newAnggaran) })
  });
  fetchList();
};

window.del = async (id) => {
  if(!confirm('Yakin hapus usulan ini?')) return;
  await fetch(api + '/proposals/' + id, { method:'DELETE' });
  fetchList();
};

fetchList();
