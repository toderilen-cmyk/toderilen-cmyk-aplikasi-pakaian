document.addEventListener("DOMContentLoaded", () => {
    renderSemuaTabel();
});

function renderSemuaTabel() {
    renderTabelPakaian('kemeja', 'tabelKemeja');
    renderTabelPakaian('celana', 'tabelCelana');
    renderTabelPakaian('jaket', 'tabelJaket');
    renderPelanggan();
    renderTransaksi();
}

function renderTabelPakaian(kategori, elementId) {
    const tbody = document.querySelector(`#${elementId} tbody`);
    tbody.innerHTML = '';
    tokoData[kategori].forEach((item) => {
        tbody.innerHTML += `
            <tr>
                <td>${item.kode}</td>
                <td>${item.nama}</td>
                <td>${item.ukuran}</td>
                <td>Rp ${item.harga.toLocaleString()}</td>
                <td>${item.stok}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="hapusPakaian('${kategori}', ${item.id})">Hapus</button>
                </td>
            </tr>`;
    });
}

function renderPelanggan() {
    const tbody = document.querySelector('#tabelPelanggan tbody');
    tbody.innerHTML = '';
    tokoData.pelanggan.forEach((p) => {
        tbody.innerHTML += `
            <tr>
                <td>${p.nama}</td>
                <td>${p.noHp}</td>
                <td>${p.alamat}</td>
                <td><button class="btn btn-sm btn-danger" onclick="hapusPelanggan(${p.id})">Hapus</button></td>
            </tr>`;
    });
}

function renderTransaksi() {
    const tbody = document.querySelector('#tabTransaksi #tabelTransaksi tbody');
    tbody.innerHTML = '';
    let totalSemua = 0;
    tokoData.transaksi.forEach((t, idx) => {
        totalSemua += t.total;
        tbody.innerHTML += `
            <tr>
                <td>${idx + 1}</td>
                <td>${t.tanggal}</td>
                <td>${t.pelanggan}</td>
                <td>${t.kategori}</td>
                <td>${t.produk}</td>
                <td>${t.jumlah}</td>
                <td>Rp ${t.total.toLocaleString()}</td>
                <td><button class="btn btn-sm btn-danger" onclick="hapusTransaksi(${t.id})">Hapus</button></td>
            </tr>`;
    });
    document.getElementById('totalPendapatan').innerText = `Total Pendapatan: Rp ${totalSemua.toLocaleString()}`;
}

function tambahTransaksi(e) {
    e.preventDefault();
    const baru = {
        id: Date.now(),
        tanggal: new Date().toISOString().slice(0, 16).replace('T', ' '),
        pelanggan: document.getElementById('trxPelanggan').value,
        kategori: document.getElementById('trxKategori').value,
        produk: document.getElementById('trxProduk').value,
        jumlah: parseInt(document.getElementById('trxJumlah').value),
        total: parseInt(document.getElementById('trxHarga').value) * parseInt(document.getElementById('trxJumlah').value)
    };
    tokoData.transaksi.push(baru);
    renderTransaksi();
    document.getElementById('formTransaksi').reset();
}

function hapusPakaian(kategori, id) {
    tokoData[kategori] = tokoData[kategori].filter(item => item.id !== id);
    renderSemuaTabel();
}

function hapusPelanggan(id) {
    tokoData.pelanggan = tokoData.pelanggan.filter(p => p.id !== id);
    renderSemuaTabel();
}

function hapusTransaksi(id) {
    tokoData.transaksi = tokoData.transaksi.filter(t => t.id !== id);
    renderTransaksi();
}

function cetakLaporanPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    const namaToko = document.getElementById('pdfToko').value;
    const kotaTanggal = document.getElementById('pdfTanggal').value;
    const namaManajer = document.getElementById('pdfManajer').value;
    const nipManajer = document.getElementById('pdfNip').value;

    doc.setFontSize(16);
    doc.text(namaToko, 105, 18, { align: "center" });
    doc.setFontSize(12);
    doc.text("LAPORAN PENJUALAN PAKAIAN ONLINE", 105, 26, { align: "center" });
    doc.line(14, 30, 196, 30);

    const rows = tokoData.transaksi.map((t, idx) => [
        idx + 1, t.tanggal, t.pelanggan, t.kategori, t.produk, t.jumlah, `Rp ${t.total.toLocaleString()}`
    ]);

    doc.autoTable({
        startY: 36,
        head: [['No', 'Tanggal', 'Pelanggan', 'Jenis', 'Produk', 'Qty', 'Total']],
        body: rows,
    });

    let finalY = doc.lastAutoTable.finalY + 15;
    doc.text(kotaTanggal, 140, finalY);
    doc.text("Mengetahui,", 140, finalY + 6);
    doc.text("Manajer Toko,", 140, finalY + 12);
    doc.text(namaManajer, 140, finalY + 34);
    doc.line(140, finalY + 35, 195, finalY + 35);
    doc.text(nipManajer, 140, finalY + 41);

    doc.save("Laporan_Penjualan_Pakaian.pdf");
}
