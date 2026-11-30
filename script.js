/* =========================================================
   SETTINGS — edit everything you want to change here
   ========================================================= */
const SETTINGS = {
  password:  "151735",
  name:      "My Love",            // her name or nickname
  startDate: "2026-09-24",         // day 0 = Sep 24, 2026 → today (Nov 28, 2026) is day 65
  song:      "ah.mp3",             // song file, same folder as this page

  note:
    "Hi sayang kita udah 2 bulan bersama, bentar lagi 3 bulan. " +
    "Masii lama sii, masi ada 25 hari lagii, abis itu 4 bulan. " +
    "Aku pernah denger, katanya kalo cinta bisa di katakan sejati itu nanti bulan ke 4. " +
    "Semoga kita bertahan lama, selama lamanyaa. Ampe tua kalo bisa , harus bisa sii. " +
    "Kalo menurutmu kita itu cinta monyet, aku aja yang jadi monyetnya kamu jadi cintanya. " +
    "I love you sayang, foreverr.",

  // Harapanku (shown when she taps the button; add more lines to show them one by one)
  hopes: [
    "Dalam hubungan kita aku harap kita bisa langgeng seterusnya, ga bosen, ga cape, " +
    "bisa terus memafkan satu sama lain, dan gaada apapun yang bisa memisahkan kita, assoy. " +
    "And i hope kita bisa mewujudkan wishlist date kita bersamaa. " +
    "Sama kalo ada kita ada masalah jangan di pendem, omonginn, " +
    "nanti kita cari jalan keluar nya sama-sama. " +
    "Aku selalu disini mendengar keluh kesah mu sayangg <3"
  ],

  // Terima Kasih
  thanks:
    "Terima kasih babee for choosing me to be pacar kamuu, " +
    "kurang bersyukur apa lagi aku bisa sama kamuu. " +
    "Nikmat apa lagi yang aku dustakan. " +
    "Aku kayak nya jadi salah satu orang terberuntung di dunia selama aku sama kamu. " +
    "Dan semoga kamu bangga juga punya monyet kayak aku :)",

  // Put pictures in a folder called "photos" next to this page (max 6 shown)
  photos: [
    { src: "photos/1.jpg", caption: "Us 💕" },
    { src: "photos/2.jpg", caption: "My favorite smile" },
    { src: "photos/3.jpg", caption: "That day ✨" },
    { src: "photos/4.jpg", caption: "Together" },
    { src: "photos/5.jpg", caption: "Best memory" },
    { src: "photos/6.jpg", caption: "Forever ❤️" }
  ]
};

/* =========================================================
   HELPERS
   ========================================================= */
const $ = id => document.getElementById(id);
const burst = (count, gap) => {
  for (let n = 0; n < count; n++) setTimeout(spawnHeart, n * gap);
};

/* =========================================================
   FLOATING HEARTS
   ========================================================= */
const EMOJIS = ["❤️", "💖", "💕", "💗", "🌸", "✨"];

function spawnHeart() {
  const el = document.createElement("div");
  el.className = "float";
  el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  el.style.left = Math.random() * 100 + "vw";
  el.style.fontSize = 16 + Math.random() * 28 + "px";
  el.style.animationDuration = 5 + Math.random() * 6 + "s";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 11000);
}
setInterval(spawnHeart, 350);

/* =========================================================
   CONTENT SETUP (name, days counter, photos)
   ========================================================= */
$("name").textContent = SETTINGS.name;

// "T00:00:00" makes the date count from local midnight, so the day number flips at midnight where she lives
const daysTogether = Math.floor((Date.now() - new Date(SETTINGS.startDate + "T00:00:00")) / 86400000);
$("days").textContent = Math.max(0, daysTogether || 0).toLocaleString();

SETTINGS.photos.slice(0, 6).forEach(p => {
  const fig = document.createElement("figure");
  fig.className = "photo";
  fig.innerHTML = '<div class="frame"><img alt=""></div><figcaption></figcaption>';
  const img = fig.querySelector("img");
  img.addEventListener("error", () => fig.classList.add("empty"));
  img.src = p.src;
  fig.querySelector("figcaption").textContent = p.caption;
  $("photos").appendChild(fig);
});

/* =========================================================
   MUSIC
   ========================================================= */
const song = $("song");
const musicBtn = $("musicBtn");
let userPaused = false;

song.src = SETTINGS.song;
song.volume = 0.7;

function setPlayingUI(on) {
  musicBtn.textContent = on ? "🎵" : "🔇";
  musicBtn.classList.toggle("playing", on);
}

function startMusic() {
  musicBtn.classList.add("show");
  if (userPaused || !song.paused) return;
  song.play().then(() => setPlayingUI(true)).catch(() => setPlayingUI(false));
}

musicBtn.addEventListener("click", () => {
  if (song.paused) {
    userPaused = false;
    song.play().then(() => setPlayingUI(true)).catch(() => {});
  } else {
    userPaused = true;
    song.pause();
    setPlayingUI(false);
  }
});

song.addEventListener("error", () => {
  musicBtn.title = "Add " + SETTINGS.song + " next to this file to play the song";
  setPlayingUI(false);
});

// Try autoplay on load; if blocked, start on her first tap / click / key press
window.addEventListener("load", startMusic);
["pointerdown", "keydown", "touchstart"].forEach(evt =>
  document.addEventListener(evt, startMusic, { once: true })
);

/* =========================================================
   LOCK SCREEN
   ========================================================= */
const lockBox = $("lockBox");
const pwInput = $("pwInput");
const pwError = $("pwError");

function tryUnlock() {
  if (pwInput.value === SETTINGS.password) {
    $("lock").classList.add("open");
    startMusic();
    burst(30, 40);
    return;
  }
  pwError.textContent = "Wrong password, try again 💔";
  lockBox.classList.remove("shake");
  void lockBox.offsetWidth;              // restart the shake animation
  lockBox.classList.add("shake");
  pwInput.value = "";
  pwInput.focus();
}

$("unlockBtn").addEventListener("click", tryUnlock);
pwInput.addEventListener("keydown", e => { if (e.key === "Enter") tryUnlock(); });
pwInput.addEventListener("input", () => { pwError.textContent = ""; });
pwInput.focus();

/* =========================================================
   LOVE NOTE (typewriter) & HARAPANKU
   ========================================================= */
const HIDE_AFTER = 10000;          // how long (ms) the text stays visible
const hideTimers = new Map();

function showRoom(room) {
  clearTimeout(hideTimers.get(room));
  room.classList.remove("hiding");
  room.classList.add("show");
  room.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function hideRoomLater(room) {
  clearTimeout(hideTimers.get(room));
  hideTimers.set(room, setTimeout(() => {
    room.classList.add("hiding");                    // fade out
    setTimeout(() => {
      if (room.classList.contains("hiding")) {       // skip if she clicked again meanwhile
        room.classList.remove("show", "hiding");
        room.textContent = "";
      }
    }, 400);
  }, HIDE_AFTER));
}

let typing = false;

$("loveBtn").addEventListener("click", () => {
  if (typing) return;
  typing = true;

  const chars = Array.from(SETTINGS.note);
  const box = $("message");
  let i = 0;
  box.textContent = "";
  showRoom(box);

  const timer = setInterval(() => {
    box.textContent += chars[i++];
    if (i >= chars.length) { clearInterval(timer); typing = false; hideRoomLater(box); }
  }, 35);

  burst(25, 40);
});

let hopeIndex = 0;

$("reasonBtn").addEventListener("click", () => {
  const room = $("reason");
  room.textContent = SETTINGS.hopes[hopeIndex++ % SETTINGS.hopes.length];
  showRoom(room);
  hideRoomLater(room);
  burst(8, 50);
});

$("thanksBtn").addEventListener("click", () => {
  const room = $("thanks");
  room.textContent = SETTINGS.thanks;
  showRoom(room);
  hideRoomLater(room);
  burst(8, 50);
});
