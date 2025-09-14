const apiRoot = '/api';
const tbodyAdmin = document.querySelector('#adminTable tbody');

async function fetchAdminList(){
  const res = await fetch(apiRoot + '/proposals');
  const list = await res.json();
  renderAdmin(list);
}

function renderAdmin(list){
  tbodyAdmin.innerHTML = '';
  list.forEach((p,i)=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${i+1}</td>
      <td>${p.rt}</td>
      <td>${p.rw}</td>
      <td>${p.namaKerjaan}</td>
      <td>${Number(p.anggaran).toLocaleString('id-ID')}</td>
      <td>${p.status}</td>
      <td>
        <select onchange="setStatus('${p._id}', this.value)">
          <option value="">--Ubah Status--</option>
          <option value="Under Review">Under Review</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button onclick="remove('${p._id}')">Hapus</button>
      </td>
    `;
    tbodyAdmin.appendChild(tr);
  });
}

window.setStatus = async (id, status) => {
  if(!status) return;
  await fetch(apiRoot + '/proposals/' + id + '/status', {
    method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ status })
  });
  fetchAdminList();
};

window.remove = async (id) => {
  if(!confirm('Hapus usulan?')) return;
  await fetch(apiRoot + '/proposals/' + id, { method:'DELETE' });
  fetchAdminList();
};

document.getElementById('exportCsv').addEventListener('click', ()=> {
  window.location.href = apiRoot + '/export?format=csv';
});
document.getElementById('exportHtml').addEventListener('click', ()=> {
  window.open(apiRoot + '/export?format=html', '_blank');
});

fetchAdminList();
