/* ==========================================================
   [اسم الشركة] — main.js
   ⚠ عدّل القيم في CONFIG بس، وكل حاجة تانية بتشتغل لوحدها.
   ========================================================== */

const CONFIG = {
  // رقم الواتساب بصيغة دولية من غير + وبدون مسافات. مثال: 201234567890
  // [مؤقت] — ده رقم وهمي لحد ما رقم العميل يوصل.
  whatsapp: "201000000000",

  companyName: "[اسم الشركة]",

  messages: {
    hero:    "السلام عليكم، شفت موقع [اسم الشركة] وعايز أعرف أكتر عن التشطيبات والأسعار.",
    contact: "السلام عليكم، عايز أحجز معاينة لمكاني وأعرف التكلفة التقديرية.",
    fab:     "السلام عليكم، عايز أستفسر عن التشطيبات.",
    footer:  "السلام عليكم، عايز أستفسر عن التشطيبات."
  }
};

/* ---------- helpers ---------- */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function waLink(text) {
  const phone = String(CONFIG.whatsapp).replace(/\D/g, "");
  const msg = encodeURIComponent(text || CONFIG.messages.hero);
  return phone ? `https://wa.me/${phone}?text=${msg}` : `https://wa.me/?text=${msg}`;
}

/* ---------- whatsapp buttons ---------- */
function wireWhatsApp() {
  $$("[data-wa]").forEach((el) => {
    const key = el.getAttribute("data-wa");
    const text = CONFIG.messages[key] || CONFIG.messages.hero;
    el.setAttribute("href", waLink(text));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener");
  });
}

/* ---------- mobile nav ---------- */
function wireNav() {
  const toggle = $("#navToggle");
  const nav = $("#nav");
  if (!toggle || !nav) return;

  const close = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "فتح القائمة");
  };

  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "قفل القائمة" : "فتح القائمة");
  });

  $$("a", nav).forEach((a) => a.addEventListener("click", close));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

/* ---------- before / after slider ---------- */
function wireCompare() {
  const stage = $("#compare .compare-stage");
  const range = $("#compareRange");
  if (!stage || !range) return;

  const setPos = (v) => {
    const pos = Math.min(100, Math.max(0, Number(v)));
    stage.style.setProperty("--pos", pos + "%");
    if (Number(range.value) !== pos) range.value = String(pos);
  };

  range.addEventListener("input", () => setPos(range.value));

  let dragging = false;
  const fromPointer = (clientX) => {
    const r = stage.getBoundingClientRect();
    // الصورة "قبل" على اليمين، فالنسبة بتتحسب من اليمين
    const pct = ((r.right - clientX) / r.width) * 100;
    setPos(pct);
  };

  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    stage.setPointerCapture?.(e.pointerId);
    fromPointer(e.clientX);
  });
  stage.addEventListener("pointermove", (e) => { if (dragging) fromPointer(e.clientX); });
  const stop = () => { dragging = false; };
  stage.addEventListener("pointerup", stop);
  stage.addEventListener("pointercancel", stop);
  stage.addEventListener("pointerleave", stop);

  setPos(range.value);
}

/* ---------- gallery filter ---------- */
function wireGallery() {
  const chips = $$(".gallery .chip");
  const tiles = $$("#gridGallery .tile");
  if (!chips.length || !tiles.length) return;

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.forEach((c) => c.classList.remove("is-on"));
      chip.classList.add("is-on");
      const f = chip.getAttribute("data-filter");
      tiles.forEach((t) => {
        const show = f === "all" || t.getAttribute("data-cat") === f;
        t.classList.toggle("is-hidden", !show);
      });
    });
  });
}

/* ---------- lead form → whatsapp ---------- */
function wireForm() {
  const form = $("#leadForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = form.elements.name.value.trim();
    const phone = form.elements.phone.value.trim();
    const service = form.elements.service.value;
    const details = form.elements.details.value.trim();

    let ok = true;
    const mark = (field, bad) => {
      field.classList.toggle("field-err", bad);
      if (bad) ok = false;
    };
    mark(form.elements.name, name.length < 2);
    mark(form.elements.phone, !/^(\+?20)?0?1[0125]\d{8}$/.test(phone.replace(/[\s-]/g, "")));

    if (!ok) {
      form.querySelector(".field-err")?.focus();
      return;
    }

    const lines = [
      `طلب معاينة من موقع ${CONFIG.companyName}`,
      `الاسم: ${name}`,
      `الموبايل: ${phone}`,
      `نوع الشغل: ${service}`
    ];
    if (details) lines.push(`التفاصيل: ${details}`);

    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  });
}

/* ---------- reveal on scroll ---------- */
function wireReveal() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  const vh = window.innerHeight || 800;
  // بس العناصر اللي تحت الشاشة الأولى — اللي فوق بتظهر على طول
  const targets = $$(".section-head, .card, .steps li, .tile, .why-item, .quote, .faq details, .form")
    .filter((el) => el.getBoundingClientRect().top > vh * 0.9);
  if (!targets.length) return;

  const show = (el) => { el.classList.add("is-in"); io.unobserve(el); };

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) show(en.target); });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });

  targets.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.transitionDelay = `${Math.min(i % 6, 5) * 45}ms`;
    io.observe(el);
  });

  // شبكة أمان: أي حاجة لسه مخفية بعد ثانيتين بتظهر
  setTimeout(() => targets.forEach((el) => {
    if (!el.classList.contains("is-in") && el.getBoundingClientRect().top < window.innerHeight * 1.2) show(el);
  }), 2000);
}

/* ---------- misc ---------- */
function wireMisc() {
  const y = $("#year");
  if (y) y.textContent = String(new Date().getFullYear());
}

document.addEventListener("DOMContentLoaded", () => {
  wireWhatsApp();
  wireNav();
  wireCompare();
  wireGallery();
  wireForm();
  wireReveal();
  wireMisc();
});
