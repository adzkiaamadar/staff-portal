// ==========================
// ELEMENTS
// ==========================
const openModalBtn = document.getElementById("laporan-openNoteModal");
const modalEl = document.getElementById("laporan-noteModal");
let laporanModal = modalEl ? new bootstrap.Modal(modalEl) : null;

const titleInput = document.getElementById("laporan-noteTitle");
const textInput = document.getElementById("laporan-noteText");
const dateInput = document.getElementById("laporan-noteDate");
const categoryInput = document.getElementById("laporan-noteCategory");

const saveBtn = document.getElementById("laporan-saveNote");
const notesList = document.getElementById("laporan-notesList");

const colorPickerBtn = document.getElementById("laporan-openColor");
const datePickerBtn = document.getElementById("laporan-openDate");
const colorPicker = document.getElementById("laporan-colorPicker");
const datePicker = document.getElementById("laporan-datePicker");

const tabs = document.querySelectorAll(".laporan-tab");

let selectedColor = "#ff8a00";
let editingId = null;


/* ================================
   UPDATE STAT HERO
================================ */
function updateStatCards() { 
    if (document.getElementById("totalLaporan")) {
        const list = JSON.parse(localStorage.getItem("laporanNotes")) || [];
        document.getElementById("totalLaporan").textContent = list.length;
    }
}


// ==========================
// OPEN MODAL
// ==========================
function openLaporanModal(isEdit = false) { // ⬅ param isEdit = true saat edit data
    if (!isEdit) {    // ⬅ jika bukan mode edit → reset form    
        editingId = null;
        titleInput.value = "";
        textInput.value = "";
        dateInput.value = "";
        categoryInput.value = "";
        selectedColor = "#ff8a00";  // reset warna default
    }

    // Terapkan warna background modal sesuai pilihan
    modalEl.querySelector(".laporan-note-modal").style.background = selectedColor;
    laporanModal.show();  //  buka modal
}

// Klik tombol + → buka modal tambah note
openModalBtn?.addEventListener("click", () => openLaporanModal(false));



// ==========================
// PICKERS
// ==========================
// Toggle panel warna
colorPickerBtn?.addEventListener("click", () => {
    colorPicker.classList.toggle("d-none");  // ⬅ jika hidden → tampil, kalau tampil → sembunyi
    datePicker.classList.add("d-none");  // ⬅ sembunyikan date panel agar tidak tumpang tindih
});

// Toggle panel tanggal
datePickerBtn?.addEventListener("click", () => {
    datePicker.classList.toggle("d-none");
    colorPicker.classList.add("d-none");
});

// Event pilih warna
document.querySelectorAll(".laporan-color-item").forEach(item => {
    item.addEventListener("click", () => {
        selectedColor = item.dataset.color; // ⬅ ambil warna dari data-color
        modalEl.querySelector(".laporan-note-modal").style.background = selectedColor;
        colorPicker.classList.add("d-none");  // ⬅ tutup setelah pilih
    });
});



// ==========================
// STORAGE
// ==========================
// Ambil semua catatan dari localStorage
function getLaporanNotes() {
    return JSON.parse(localStorage.getItem("laporanNotes") || "[]");
}

// Simpan array catatan ke localStorage
function saveLaporanNotes(list) {
    localStorage.setItem("laporanNotes", JSON.stringify(list));
}



// ==========================
// FORMAT DATE
// ==========================
function formatDate(str) {
    const d = new Date(str);
    if (isNaN(d)) return "--/--/--";  // ⬅ jika tanggal tidak valid
    return `${String(d.getDate()).padStart(2,"0")}/${String(d.getMonth()+1).padStart(2,"0")}/${String(d.getFullYear()).slice(2)}`;
}



// ==========================
// ESCAPE HTML
// ==========================
function escapeHtml(txt) {
    return txt.replace(/</g,"&lt;").replace(/>/g,"&gt;");
}


// INI BAGIAN CARD NYA MAU MUNCUL DI UI
function addNoteToUI(note) {
    // Buat element col card
    const col = document.createElement("div"); 
    col.className = "col-12 col-md-4 laporan-note-item";  // NAHH INI LOH RESPONSIVE NYA 
    col.dataset.category = note.category;
    col.dataset.id = note.id;

    const created = formatDate(note.createdAt);
    const deadline = note.date ? formatDate(note.date) : "--/--/--";

    col.innerHTML = `
        <div class="laporan-note-card" style="background:${note.color}">
            <div class="laporan-note-top">
                <span>${created}</span>
                <span><strong>${note.category}</strong></span>
            </div>

            <div class="laporan-note-header">
                <h5>${escapeHtml(note.title)}</h5>
                <button class="laporan-edit-btn"><i class="bi bi-pencil-fill"></i></button>
            </div>

            <hr>
            <p class="laporan-note-text">${escapeHtml(note.text)}</p>

            <div class="laporan-note-actions">
                <button class="laporan-delete-btn">Hapus</button>
                <div class="laporan-date-display">
                    <i class="bi bi-clock-history"></i> <span>${deadline}</span>
                </div>
            </div>
        </div>
    `;

    // DELETE
    col.querySelector(".laporan-delete-btn").onclick = () => {
        saveLaporanNotes(getLaporanNotes().filter(n => n.id !== note.id));
        loadLaporanNotes();
        updateStatCards(); 
    };

    // EDIT
    col.querySelector(".laporan-edit-btn").onclick = () => {
        editingId = note.id; // ⬅ simpan ID untuk update
        openLaporanModal(true);
        titleInput.value = note.title;
        textInput.value = note.text;
        dateInput.value = note.date;
        categoryInput.value = note.category;
        selectedColor = note.color;
        modalEl.querySelector(".laporan-note-modal").style.background = selectedColor;
    };

    notesList.appendChild(col);  //  masukkan card ke UI
}



// ==========================
// TAB FILTER (tidak diubah dari versi lama kamu)
// ==========================
tabs.forEach(tab => {  // Mengambil semua tombol tab yang ada (semua kategori).
    tab.onclick = () => { // pas di click mau 
        tabs.forEach(t => t.classList.remove("active")); // buat ilangin yang aktif 
        tab.classList.add("active"); // nah ini baru kl click dia aktif


        const selected = tab.dataset.category;// kl ini tuh buat category yang di ambil
        document.querySelectorAll(".laporan-note-item").forEach(item => { // ini untuk bagian tab all jd dia ambil semua card yang ada di localStorage
            item.style.display = (selected=="all" || item.dataset.category===selected) // card nya jd tampil per kategori 
                ? "block" : "none";
        });
    };
});



// ==========================
// APPLY FILTER SETELAH EDIT/SAVE
// ==========================
function applyActiveTabFilter(){
    const selected = document.querySelector(".laporan-tab.active")?.dataset.category || "all"; // ini kl lg di teb yang mau kita cari categorinya
    document.querySelectorAll(".laporan-note-item").forEach(item=>{ //di sini ada kata all jd ini buat liat bagian categori "semua"
        item.style.display = (selected=="all" || item.dataset.category===selected)
            ? "block":"none";
    });
}


// ==========================
// LOAD LIST + AUTO SCROLL
// ==========================
function checkScrollCondition() {
    const total = document.querySelectorAll(".laporan-note-item").length;
    notesList.classList.toggle("scroll-active", total >= 6);
}

function loadLaporanNotes() {
    notesList.innerHTML = "";
    getLaporanNotes().forEach(addNoteToUI);
    checkScrollCondition();
    applyActiveTabFilter();  // <= BIAR setelah edit tidak keluar filter tab
    updateStatCards(); 
}



// ==========================
// SIMPAN
// ==========================
saveBtn?.addEventListener("click", () => {
    const title = titleInput.value.trim();
    const text = textInput.value.trim();
    const category = categoryInput.value.trim();
    const date = dateInput.value;

    if (!title || !text || !category) return alert("Lengkapi semua data ya!");

    let list = getLaporanNotes();

    if (editingId) {
        list = list.map(n => 
            n.id === editingId ? 
            ({...n,title,text,category,date,color:selectedColor}) 
            : n
        );
    } else {
        list.push({
            id:Date.now(),
            title,text,category,date,
            createdAt:new Date().toISOString(),
            color:selectedColor
        });
    }

    saveLaporanNotes(list);
    loadLaporanNotes();
    updateStatCards();
    laporanModal.hide();
});



// ==========================
// FIRST LOAD
// ==========================
loadLaporanNotes();
updateStatCards();
