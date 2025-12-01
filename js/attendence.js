/* ======================================================
   CLOCK 
====================================================== */
function updateClock() {
    const now = new Date(); // ambil waktu sekarang
    document.getElementById("jamSekarang").textContent =
        now.toLocaleTimeString("en-GB", { hour12: false }); // format jam
}
setInterval(updateClock, 1000); // update setiap 1 detik
updateClock(); 



/* ======================================================
   LOCAL STORAGE DATA
====================================================== */
let dataAbsensi = JSON.parse(localStorage.getItem("absensi")) || []; // ambil data dari localStorage

function simpan() {
    localStorage.setItem("absensi", JSON.stringify(dataAbsensi)); // simpan dalam bentuk string
}



/* ======================================================
   UPDATE STAT HERO
====================================================== */
function updateStatCards() { // buat update stats
    if (document.getElementById("totalAbsensi")) { 
        document.getElementById("totalAbsensi").textContent = dataAbsensi.length;
    }
}


/* ======================================================
   RENDER TABEL ABSENSI
====================================================== */
function renderTable() {
    const tbody = document.getElementById("tabelAbsensi");
    tbody.innerHTML = ""; // ngosingin tabel di awal

    if (dataAbsensi.length === 0) { // kalau data kosong
        tbody.innerHTML = `
            <tr><td colspan="5" class="text-center text-muted">Belum ada data</td></tr>
        `;
        updateStatCards();
        return;
    }

    dataAbsensi.forEach((user, i) => { // ngerender 1 baris tabel untuk setiap data absensi
        tbody.innerHTML += `
            <tr> 
                <td>${user.nama}</td>
                <td>${user.masuk}</td>
                <td>${user.pulang}</td> 

                <td> 
                    <span class="badge ${
                        user.ket === "Belum Absen"
                            ? "bg-orange"
                            : user.ket === "Terlambat"
                            ? "bg-danger"
                            : "bg-blue"
                    }">
                        ${user.ket}
                    </span>
                </td>

                <td class="d-flex align-items-center gap-2">

                    ${
                        user.pulang !== "-"
                            ? `<span class="text-success text-nowrap">Sudah Absen</span>`
                            : user.masuk === "-"
                            ? `<button class="btn btn-sm btn-warning text-nowrap"
                                    onclick="absenMasuk(${i})">Absen Masuk</button>`
                            : `<button class="btn btn-sm btn-warning text-nowrap"
                                    onclick="absenPulang(${i})">Absen Pulang</button>`
                    }

                    <!-- BUTTON DELETE -->
                    <button class="btn btn-sm btn-outline-danger ms-auto"
                            onclick="hapusAbsen(${i})">
                        <i class="bi bi-trash-fill"></i>
                    </button>
                </td>
            </tr>
        `;
    });


    updateStatCards();
}

renderTable();



/* ======================================================
   MODAL TAMBAH ABSEN
====================================================== */
const modalAdd = new bootstrap.Modal(document.getElementById("modalAddAbsen"));

// buat ngosongin input waktu modal dibuka
document.getElementById("btnAddAbsen").onclick = () => {
    document.getElementById("inputNama").value = "";
    modalAdd.show();
};

// buat nyimpen data baru
document.getElementById("btnSaveAbsen").onclick = () => {
    const nama = document.getElementById("inputNama").value.trim();

    if (nama === "") {
        alert("Nama tidak boleh kosong!");
        return;
    }

    // push data baru ke array
    dataAbsensi.push({
        nama: nama,
        masuk: "-",
        pulang: "-",
        ket: "Belum Absen"
    });

    simpan();
    renderTable();

    document.activeElement?.blur(); 
    modalAdd.hide();
};



/* ======================================================
   ABSEN MASUK
====================================================== */
function absenMasuk(index) {
    const now = new Date(); // ambil dari jam dan menit
    const jam = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

    const [hh, mm] = jam.split(":"); // misahin jam dan menit
    const totalMenit = parseInt(hh) * 60 + parseInt(mm); // biar ngitungnya pake total menit

    const batas = 9 * 60; 

    if (totalMenit <= batas) {
        dataAbsensi[index].ket = "Tepat Waktu";
    } else {
        dataAbsensi[index].ket = "Terlambat";
    }

    dataAbsensi[index].masuk = jam; 

    simpan();
    renderTable();
}



/* ======================================================
   ABSEN PULANG
====================================================== */
function absenPulang(index) {
    const now = new Date();
    const jam = now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

    dataAbsensi[index].pulang = jam;

    simpan();
    renderTable();
}

/* ==========================
   HAPUS DATA ABSEN
========================== */
function hapusAbsen(index) {
    if (confirm("Hapus ni?")) {
        dataAbsensi.splice(index, 1);
        simpan();
        renderTable();
    }
}


document.addEventListener("hide.bs.modal", (e) => {
    if (document.activeElement && e.target.contains(document.activeElement)) {
        document.activeElement.blur();
    }
});


