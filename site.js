/* City Metro Safety — site.js: banner, header, footer, filters, delay calculator */
const ANNOUNCEMENT_URL = "https://api.alerts.citymetro.xyz/api/announcement";
const LOGO = "https://citymetro.xyz/logo.png";

const PAGES = [
  ["index.html","Home"],
  ["emergencies.html","Emergencies"],
  ["weather.html","Inclement Weather"],
  ["prepare.html","Be Prepared"]
];

function currentPage(){
  const p = location.pathname.split("/").pop() || "index.html";
  return p === "" ? "index.html" : (p.includes(".") ? p : p + ".html");
}

function buildHeader(){
  const el = document.getElementById("site-header");
  if(!el) return;
  const cur = currentPage();
  const links = PAGES.map(([h,t]) =>
    `<a href="${h}" ${cur===h || (cur==="index.html" && h==="index.html") ? 'aria-current="page"':''}>${t}</a>`).join("");
  el.innerHTML = `
  <div id="cm-banner" role="status"></div>
  <header class="site-header"><div class="wrap">
    <a class="brand" href="index.html"><img src="${LOGO}" alt="" onerror="this.style.display='none'">
      <span>City Metro<small>Safety &amp; Emergency Information</small></span></a>
    <button class="menu-btn" aria-expanded="false" aria-controls="nav">Menu</button>
    <nav class="nav" id="nav" aria-label="Main">${links}<a class="sos" href="tel:888-CM-SAFE">Call 888-CM-SAFE</a></nav>
  </div></header>`;
  const btn = el.querySelector(".menu-btn"), nav = el.querySelector(".nav");
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", open);
  });
}

function buildFooter(){
  const el = document.getElementById("site-footer");
  if(!el) return;
  el.innerHTML = `<footer class="site-footer"><div class="wrap">
    <div class="cols">
      <div><h3>In an emergency</h3>
        <p><strong>Life-threatening: call 911</strong><br>
        Transit Police hotline: <a href="tel:888-CM-SAFE">888-CM-SAFE</a><br>
        Discreet text line: <a href="sms:77777">text 77777</a></p></div>
      <div><h3>Safety information</h3>
        <p><a href="emergencies.html">Emergency guidelines</a><br>
        <a href="weather.html">Inclement weather procedures</a><br>
        <a href="prepare.html">Be prepared</a></p></div>
      <div><h3>City Metro</h3>
        <p><a href="https://citymetro.xyz">citymetro.xyz</a><br>
        <a href="https://alerts.citymetro.xyz">Live service alerts</a><br>
        <a href="https://police.citymetro.xyz">City Metro Transit Police</a></p></div>
    </div>
    <small>For pretend use only. City Metro is a fictional transit system in the Lego City / LC County universe, and this is not real emergency guidance. In a real emergency, call your local emergency number.</small>
  </div></footer>`;
}

async function loadBanner(){
  const b = document.getElementById("cm-banner");
  if(!b) return;
  try{
    const r = await fetch(ANNOUNCEMENT_URL, {cache:"no-store"});
    if(!r.ok) return;
    const d = await r.json();
    const msg = d.message || d.text || d.announcement || d.title || "";
    const active = d.active === undefined ? !!msg : !!d.active;
    if(active && msg){
      b.textContent = msg;
      b.classList.add("show");
    }
  }catch(e){ /* banner is optional */ }
}

function setupFilters(){
  const chips = document.querySelectorAll(".chip[data-filter]");
  if(!chips.length) return;
  chips.forEach(c => c.addEventListener("click", () => {
    chips.forEach(x => x.setAttribute("aria-pressed", x===c));
    const f = c.dataset.filter;
    document.querySelectorAll(".em").forEach(s => {
      const where = (s.dataset.where || "").split(" ");
      s.classList.toggle("hidden", !(f==="all" || where.includes(f)));
    });
    document.querySelectorAll(".toc a").forEach(a => {
      const s = document.getElementById(a.getAttribute("href").slice(1));
      a.classList.toggle("hidden", s ? s.classList.contains("hidden") : false);
    });
  }));
}

function setupCalc(){
  const form = document.getElementById("calc");
  if(!form) return;
  const mins = document.getElementById("calc-min"), lvl = document.getElementById("calc-lvl"), out = document.getElementById("calc-out");
  function run(){
    const m = parseFloat(mins.value);
    if(!(m > 0)){ out.textContent = "Enter your normal running time in minutes."; return; }
    const slow = parseFloat(lvl.value);           // 0.10 = 10% slower
    const t = m / (1 - slow);                      // slower speed = more time
    out.textContent = `About ${Math.round(t)} minutes (${Math.round(t - m)} more) — plus any station wait.`;
  }
  mins.addEventListener("input", run); lvl.addEventListener("change", run); run();
}

buildHeader(); buildFooter(); loadBanner();
document.addEventListener("DOMContentLoaded", () => { setupFilters(); setupCalc(); });
