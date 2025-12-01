// ====== INISIALISASI (tetap sama) ======
const { Engine, Render, Runner, World, Bodies, Mouse, MouseConstraint, Events } = Matter;
// Nama            => Fungsinya                                          
// Engine            Otak physics, tempat gravitasi & perhitungan jatuh
// Render           Yang menggambar ke layar/canvas                    
// Runner           Yang menjalankan engine supaya terus bekerja       
// World            Tempat semua objek berada                          
// Bodies           Membuat bentuk fisik (kotak, lingkaran, dll)       
// Mouse            Input mouse                                        
//MouseConstraint  Biar objek bisa digerakkan pakai mouse             
// Events           Menjalankan event seperti saat render selesai      



const wrap = document.getElementById("fall");
//Ini ambil elemen <div id="fall"> dari HTML yang bakal dipakai sebagai tempat canvas.


// ==== buat canvas di dalam fall ====
const canvas = document.createElement("canvas");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;
canvas.style.position = "absolute";
canvas.style.left = "0";
canvas.style.top = "0";
wrap.appendChild(canvas);

// ==== jalankan physics ====
const engine = Engine.create();
const world = engine.world;
//Membuat dunia tempat kotak-kotak nanti jatuh.


const render = Render.create({
    canvas,
    engine,
    options: {
        width: window.innerWidth,
        height: window.innerHeight,
        background: "transparent",
        wireframes: false
    }
});
//Opsi  Fungsi
//background transparent    Latar belakang bening
//wireframes:false  Kotak benar-benar berwarna, bukan garis rangka


Render.run(render);
Runner.run(Runner.create(), engine);
//jalananin

// ================= COLOR THEME BLOCK ================
const colors = ["#007bff","#ffb300","#ff5722"]; // BIRU — KUNING — ORANGE

// ===================== DATA TEKS =====================
const words = [
    "Megadata  ","Staff","Portal","Support","Service", "Absensi", "Kalender",
    "Project","Report","Task","Job","Tools","Dashboard","Laporan Kerja",
    "Marketing", "Admin", "Laporan Kerja", "TSL", "NEL", "CS",
];


// ================== DELAY TITLE → THEN DROP ==================
setTimeout(()=> spawnWords(),1500);   // Title muncul dulu baru jatuh


// ================= SPAWN PHYSICS OBJECT =================
function spawnWords() {
    words.forEach((txt,i)=>{

        const w = txt.length * 12 + 45;
        const h = 40;

        const box = Bodies.rectangle(
            Math.random()*window.innerWidth, 
            -200 - i*120,  
            w, h,
            {
                restitution: .65,
                friction: .25,
                chamfer: { radius: 12 },  // RADIUS BOX
                render: {
                    fillStyle: colors[Math.floor(Math.random()*colors.length)],
                    strokeStyle: "#ffffff",
                    lineWidth: 2
                }
            }
        );

        box.label = txt;
        World.add(world, box);
    });

    // BUTTON muncul terakhir setelah animasi jatuh jalan
    setTimeout(()=> document.getElementById("btnGo").classList.add("show"), 4000);
}


// ============ RENDER TEXT ON OBJECT =================
Events.on(render,"afterRender", ()=>{
    const ctx = render.context;
    ctx.font = "16px Poppins";
    ctx.fillStyle = "#fff";

    world.bodies.forEach(b=>{
        if(b.label){
            ctx.save();
            ctx.translate(b.position.x, b.position.y);
            ctx.rotate(b.angle);
            ctx.fillText(b.label, -b.label.length*4, 5);
            ctx.restore();
        }
    });
});


// ===== BARRIER =====
World.add(world,[
   Bodies.rectangle(window.innerWidth/2, window.innerHeight+20, window.innerWidth, 40,{isStatic:true}),
   Bodies.rectangle(-20, window.innerHeight/2, 40, window.innerHeight,{isStatic:true}),
   Bodies.rectangle(window.innerWidth+20, window.innerHeight/2, 40, window.innerHeight,{isStatic:true})
]);


// ========== RESPONSIVE ==========
window.addEventListener("resize", ()=>{
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    Render.lookAt(render,{min:{x:0,y:0},max:{x:window.innerWidth,y:window.innerHeight}});
});