/* ============================================================
   NOVAN – main script.js  (2025-12-17)
   • Theme toggle
   • Dropdown: کلیک برای باز/بستن – موبایل وسط + لایه خاکستری
   • فرم رزرو: تولید تایم‌اسلات
============================================================ */
document.addEventListener("DOMContentLoaded", () => {

/* ---------- 1. Theme toggle ---------- */
const storageKey = "novan-theme";
const root       = document.documentElement;
const btn        = document.getElementById("themeToggle");

const prefersDark = () => window.matchMedia &&
  window.matchMedia("(prefers-color-scheme: dark)").matches;

const applyTheme = t => {
  root.setAttribute("data-theme", t);
  if (!btn) return;
  const i = btn.querySelector("i");
  if (i) i.className = t === "dark" ? "fa fa-sun-o" : "fa fa-moon-o";
  btn.title = t === "dark" ? "حالت روشن" : "حالت تیره";
  btn.setAttribute("aria-label", t === "dark" ?
      "تغییر به حالت روشن" : "تغییر به حالت تیره");
};

let saved=null;
try{ saved = localStorage.getItem(storageKey);}catch(e){}
const initial = (saved==="dark"||saved==="light") ? saved : (prefersDark()?"dark":"light");
applyTheme(initial);

btn?.addEventListener("click", ()=>{
  const next = (root.getAttribute("data-theme")==="dark")?"light":"dark";
  try{ localStorage.setItem(storageKey,next);}catch(e){}
  applyTheme(next);
});

/* ---------- 2. Dropdown navbar ---------- */
const BP = 850;
const mq = window.matchMedia(`(max-width:${BP}px)`);
const layer = document.getElementById("dropdownLayer");

const navItems = Array.from(document.querySelectorAll(".nav-item.has-dropdown"))
  .filter(it=>it.querySelector(".nav-link") && it.querySelector(".dropdown"));

const showLayer = () => {
  if (!layer || !mq.matches) return;
  layer.hidden=false;
  layer.classList.add("show");
};
const hideLayer = () => {
  if (!layer) return;
  layer.classList.remove("show");
  layer.hidden=true;
};

function closeAll(except=null){
  navItems.forEach(it=>{
    if(it!==except){
      it.classList.remove("open");
      it.querySelector(".nav-link")?.setAttribute("aria-expanded","false");
      // ریست مکان dropdown موبایل
      if (mq.matches) it.querySelector(".dropdown")?.removeAttribute("style");
    }
  });
  if(!navItems.some(it=>it.classList.contains("open"))) hideLayer();
}

function positionDropdownMobile(link,dd){
  // dd fixed است؛ center + clamp
  const r = link.getBoundingClientRect();
  const desired = r.left + r.width/2;
  dd.style.left = desired+"px";      // ابتدا برای محاسبهٔ عرض
  dd.style.top  = Math.round(r.bottom+10)+"px";

  const w = dd.offsetWidth||320;
  const margin = 12;
  const minC = margin + w/2;
  const maxC = window.innerWidth - margin - w/2;
  const center = Math.min(Math.max(desired,minC),maxC);

  dd.style.left = Math.round(center)+"px";
  dd.style.transform = "translateX(-50%) translateY(0)";
}

navItems.forEach(item=>{
  const link = item.querySelector(".nav-link");
  const dd   = item.querySelector(".dropdown");
  link.setAttribute("aria-haspopup","true");
  link.setAttribute("aria-expanded","false");

  link.addEventListener("click",(e)=>{
    const href=(link.getAttribute("href")||"").trim();
    const realHref = href && href!="#" && !href.startsWith("javascript");

    /* اگر بسته است → باز کن */
    if(!item.classList.contains("open")){
      e.preventDefault();
      closeAll(item);
      item.classList.add("open");
      link.setAttribute("aria-expanded","true");

      if(mq.matches){
        // fixed در CSS هست
        positionDropdownMobile(link,dd);
        showLayer();
      }
      return;
    }

    /* اگر باز است و لینک واقعی دارد → حرکت */
    if(realHref){
      closeAll();
      return;            // اجازه به مرورگر برای ناوبری
    }

    /* در غیر اینصورت toggle */
    e.preventDefault();
    item.classList.remove("open");
    link.setAttribute("aria-expanded","false");
    if(mq.matches) dd.removeAttribute("style");
    closeAll();
  });

  // آیتم‌های داخل dropdown
  dd.querySelectorAll("a").forEach(a=>{
    a.addEventListener("click",()=> closeAll());
  });
});

layer?.addEventListener("click", ()=> closeAll());
document.addEventListener("keydown", e=>{ if(e.key==="Escape") closeAll(); });

window.addEventListener("scroll", ()=>{
  if(mq.matches) closeAll();
},{passive:true});
window.addEventListener("resize", ()=> closeAll());

/* ---------- 3. پرکردن تایم برای فرم رزرو ---------- */
const timeSel = document.getElementById("time");
if(timeSel && timeSel.options.length<=1){
  for(let h=9;h<=23;h++){
    for(let m=0;m<60;m+=30){
      if(h===23 && m>0) break;
      const t=`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
      timeSel.add(new Option(t,t));
    }
  }
}

/* ---------- 4. اسکرول نرم تب‌ها ---------- */
document.querySelectorAll(".services-tabs .tab, .styles-tabs .tab").forEach(tab=>{
  tab.addEventListener("click",e=>{
    const target = tab.dataset.target || tab.getAttribute("href");
    if(!target || !target.startsWith("#")) return;
    const el=document.querySelector(target);
    if(!el) return;
    e.preventDefault();
    el.scrollIntoView({behavior:"smooth",block:"start"});
    closeAll();
  });
});

}); // DOMContentLoaded
