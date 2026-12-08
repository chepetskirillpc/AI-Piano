/* ===================================================================
   LINKS: edit this list to change the buttons on the site.
   - Put your real YouTube channel address in "url".
   - To add Discord later: change its url and set "ready" to true.
   - To add another site, copy one block and change it.
   =================================================================== */
const LINKS = [
  {
    name: "YouTube",
    text: "Falling-notes piano Shorts",
    url: "https://www.youtube.com/@AI-Piano580",   // <-- EDIT THIS
    color: "#ff4d5e",
    icon: '<svg viewBox="0 0 24 24"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>',
    ready: true
  },
  {
    name: "Discord",
    text: "Community server",
    url: "https://discord.gg/YOUR-INVITE",          // <-- EDIT LATER
    color: "#7b8cff",
    icon: '<svg viewBox="0 0 24 24"><path d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.4 18.4 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 -.3 13.6.1 18.1a19.9 19.9 0 0 0 6 3l1.3-2a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2a19.8 19.8 0 0 0 6-3c.5-5.2-.8-9.7-3.3-13.7zM8 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4zm8 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4z"/></svg>',
    ready: false   // <-- set to true when your Discord is ready
  }
];

/* ----- build the link buttons ----- */
const list = document.getElementById("link-list");
LINKS.forEach(l => {
  const a = document.createElement("a");
  a.className = "link" + (l.ready ? "" : " disabled");
  a.style.setProperty("--link-color", l.color);
  if (l.ready) { a.href = l.url; a.target = "_blank"; a.rel = "noopener"; } else a.setAttribute("aria-disabled", "true");
  a.innerHTML = l.icon + "<div><b></b><span></span></div>" + (l.ready ? "" : '<em class="soon">Coming soon</em>');
  a.querySelector("b").textContent = l.name;
  a.querySelector("span").textContent = l.text;
  list.appendChild(a);
});
const yt = LINKS.find(l => l.name === "YouTube");
if (yt) { const b = document.getElementById("hero-btn"); b.href = yt.url; b.target = "_blank"; b.rel = "noopener"; }
document.getElementById("year").textContent = new Date().getFullYear();

/* ----- keyboard strip ----- */
const keysEl = document.getElementById("keys"), WHITES = 21, BLACK_AFTER = [0, 1, 3, 4, 5]; // C D F G A have a black key after them
const keyEls = [];
for (let i = 0; i < WHITES; i++) {
  const w = document.createElement("div"); w.className = "w"; keysEl.appendChild(w); keyEls.push({ el: w, x: i + 0.5 });
  if (BLACK_AFTER.includes(i % 7) && i < WHITES - 1) { const b = document.createElement("div"); b.className = "b"; w.appendChild(b); keyEls.push({ el: b, x: i + 1 }); }
}

/* ----- falling notes animation ----- */
const cv = document.getElementById("notes"), g = cv.getContext("2d");
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const COLORS = { r: ["#7fe3ff", "#2f8cff"], l: ["#ff8fc4", "#b84dff"] };
let W, H, notes = [];
function size() { const d = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener("resize", size); size();
function spawn(y) {
  const k = keyEls[Math.floor(Math.random() * keyEls.length)], hand = k.x > WHITES / 2 ? "r" : "l";
  notes.push({ k, hand, y, len: 40 + Math.random() * 140, black: k.el.classList.contains("b") });
}
for (let i = 0; i < 14; i++) spawn(-Math.random() * H);
let last = performance.now();
function frame(t) {
  const dt = Math.min(50, t - last); last = t;
  const hit = keysEl.offsetTop, kw = W / WHITES;
  g.clearRect(0, 0, W, H);
  for (let i = notes.length - 1; i >= 0; i--) {
    const n = notes[i];
    if (!reduce) n.y += dt * 0.12;
    const x = n.k.x * kw - (n.black ? kw * 0.3 : kw * 0.45), w = n.black ? kw * 0.6 : kw * 0.9;
    const top = n.y, bottom = Math.min(n.y + n.len, hit);
    const c = COLORS[n.hand];
    if (n.y + n.len >= hit && !n.on) { n.on = true; n.k.el.classList.add("on-" + n.hand); }
    if (top >= hit) { n.k.el.classList.remove("on-" + n.hand); notes.splice(i, 1); spawn(-200 - Math.random() * 200); continue; }
    if (bottom > top) {
      const gr = g.createLinearGradient(0, top, 0, bottom); gr.addColorStop(0, c[1]); gr.addColorStop(1, c[0]);
      g.fillStyle = gr; g.shadowColor = c[0]; g.shadowBlur = 22;
      g.beginPath(); g.roundRect(x, top, w, bottom - top, 8); g.fill(); g.shadowBlur = 0;
    }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

const ytBtn = document.getElementById("hero-btn");
ytBtn.addEventListener("click", () => {
  gtag('event', 'clicks_on_youtube', {});
});
