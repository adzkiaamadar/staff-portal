/* ================================
   INITIAL DATA + HELPERS
================================ */

let currentDate = new Date(); //tanggal sekarang
let events = JSON.parse(localStorage.getItem("events")) || {}; // ambil data dari localStorage
let selectedCategory = "acara";
let editing = null;

function formatKeyFromParts(y, m, d) { // bikin id untuk suatu tanggal
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
} 

function saveEvents() { // simpan dalam bentuk string
  localStorage.setItem("events", JSON.stringify(events));
}


/* ================================
   UPDATE STAT HERO
================================ */

function updateStatCards() { // buat update stats
  if (document.getElementById("jadwalMendatang")) {
    document.getElementById("jadwalMendatang").textContent =
        Object.values(JSON.parse(localStorage.getItem("events")) || {})
        .reduce((t, a) => t + a.length, 0);
  }
}


/* ================================
   LOAD CALENDAR
================================ */

function loadCalendar() {
  const monthYear = document.getElementById("monthYear");
  const daysContainer = document.getElementById("calendarDays");
  daysContainer.innerHTML = ""; // buat ngosongin isi kalender

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    "Januari","Februari","Maret","April","Mei","Juni",
    "Juli","Agustus","September","Oktober","November","Desember"
  ];
  monthYear.textContent = `${monthNames[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();  // cari hari pertama tanggal 1 
  const lastDate = new Date(year, month + 1, 0).getDate(); // ambil tanggal terakhir di bulan itu

  for (let i = 0; i < firstDay; i++) {
    daysContainer.innerHTML += `<div class="day empty"></div>`; // biar sebelum tanggal satu harinya kosong
  }

  for (let day = 1; day <= lastDate; day++) { // loop tanggal
    const key = formatKeyFromParts(year, month + 1, day); // bikin key klo tanggal ini ada avent
    const isToday =
      new Date().toDateString() === new Date(year, month, day).toDateString();
    const hasEvent = events[key] && events[key].length > 0; // cek apakah ada event di tanggal ini

    const classes = `${isToday ? "active" : ""} ${hasEvent ? "has-event" : ""}`; // ngasih class active

    daysContainer.innerHTML += `
      <div class="day ${classes}" onclick="onClickDate('${key}')">
        ${day}
      </div>
    `;
  }
}


/* ================================
   ON CLICK DATE 
================================ */

function onClickDate(dateKey) { // cek di tanggal ini ada event ngga?
  if (!events[dateKey] || events[dateKey].length === 0) return; // kosong
  openEditModal(events[dateKey][0], dateKey, 0); //bukan modal klo ada event
}


/* ================================
   OPEN EDIT MODAL
================================ */

function openEditModal(ev, dateKey, index) {
  editing = { dateKey, index };

  document.getElementById("eventTitle").value = ev.title;
  document.getElementById("eventDesc").value = ev.desc;
  document.getElementById("eventDate").value = dateKey;
  document.getElementById("eventTime").value = ev.time;

  selectedCategory = ev.category; //nyimpen kategori yang dipilih

  document.querySelectorAll(".btn-cat").forEach(btn => { // nyalain tombol kategori yang sesuai
    btn.classList.toggle("active", btn.dataset.cat === ev.category);
  });

  modalEvent.show();
}


/* ================================
   DELETE EVENT
================================ */

function deleteEvent(dateKey, title) {
  if (!confirm("Hapus ni?")) return;

  events[dateKey] = events[dateKey].filter(ev => ev.title !== title); // hapus event yang judulnya sama
  if (events[dateKey].length === 0) delete events[dateKey]; // kalo tanggalnya lewat hapus eventnya

  saveEvents();
  renderAllEvents();
  loadCalendar();
  updateStatCards(); 
}


/* ================================
   RENDER EVENT LIST
================================ */

function renderAllEvents() {
  const container = document.getElementById("eventListAll");
  if (!container) return;

  const all = [];

  Object.keys(events).forEach(dateKey => { // kumpulin semua event dari semua tanggal
    events[dateKey].forEach((ev, i) => {
      all.push({ date: dateKey, index: i, ...ev });
    });
  });

  if (all.length === 0) { 
    container.innerHTML = `<p class="text-muted text-center">Belum ada kegiatan dibuat</p>`;
    return;
  }

  all.sort((a, b) => a.date.localeCompare(b.date)); // ngurutin event by tanggal

  // nampilin event satu satu as card > item list
  container.innerHTML = all.map(ev => `
    <div class="event-item mb-2">
      <div class="dot ${ev.category}"></div>

      <div style="flex:1">
        <div class="fw-semibold">${ev.title}</div>
        <small class="text-muted">${ev.date} • ${ev.time || "-"}</small>
      </div>

      <div class="d-flex gap-2">
        <button class="btn btn-sm btn-primary"
          onclick='openEditModal(${JSON.stringify(ev)}, "${ev.date}", ${ev.index})'>
          Detail
        </button>

        <button class="btn btn-sm btn-danger"
          onclick='deleteEvent("${ev.date}", "${ev.title}")'>
          Hapus
        </button>
      </div>
    </div>
  `).join("");
}


/* ================================
   MONTH NAVIGATION
================================ */

document.getElementById("prevMonth").onclick = () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  loadCalendar();
};

document.getElementById("nextMonth").onclick = () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  loadCalendar();
};


/* ================================
   OPEN ADD MODAL
================================ */

const btnAddEvent = document.getElementById("btnAddEvent");
const modalEvent = new bootstrap.Modal(document.getElementById("modalEvent"));

btnAddEvent.onclick = () => {
  editing = null;

  document.getElementById("eventTitle").value = "";
  document.getElementById("eventDesc").value = "";
  document.getElementById("eventDate").value = "";
  document.getElementById("eventTime").value = "";

  selectedCategory = "acara";

  document.querySelectorAll(".btn-cat").forEach(b => b.classList.remove("active"));
  document.querySelector('.btn-cat[data-cat="acara"]').classList.add("active");

  modalEvent.show();
};


/* ================================
   CATEGORY BUTTONS
================================ */

document.querySelectorAll(".btn-cat").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".btn-cat").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    selectedCategory = btn.dataset.cat;
  });
});


/* ================================
   SAVE EVENT
================================ */

document.getElementById("btnSaveEvent").onclick = () => { // ambil data dari input
  const title = eventTitle.value.trim();
  const desc = eventDesc.value.trim();
  const date = eventDate.value.trim();
  const time = eventTime.value.trim();

  if (title === "" || date === "") {
    alert("Judul dan tanggal wajib diisi!");
    return;
  }

  if (editing) {
    const { dateKey, index } = editing;

    if (date !== dateKey) { // biar keganti kalo tanggal diganti
      events[dateKey].splice(index, 1);
      if (events[dateKey].length === 0) delete events[dateKey];

      if (!events[date]) events[date] = []; // masukin ke tanggal yang baru
      events[date].push({ title, desc, time, category: selectedCategory });

    } else {
      events[date][index] = { title, desc, time, category: selectedCategory };
    }

    editing = null;
  }

  else {
    if (!events[date]) events[date] = [];
    events[date].push({ title, desc, time, category: selectedCategory });
  }

  saveEvents();
  modalEvent.hide();
  renderAllEvents();
  loadCalendar();
  updateStatCards(); 
};


loadCalendar();
renderAllEvents();
updateStatCards(); 
