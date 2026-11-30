(() => {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  fetch("header/header.html").then(r => { if (!r.ok) throw new Error("Header could not be loaded"); return r.text(); }).then(html => {
    mount.innerHTML = html;
    const trigger = mount.querySelector(".category-trigger");
    const menu = mount.querySelector(".mega-menu");
    const mobileToggle = mount.querySelector(".mobile-menu-toggle");
    const mobilePanel = mount.querySelector(".mobile-panel");
    const mobileClose = mount.querySelector(".mobile-close");
    const mobileCat = mount.querySelector(".mobile-category-trigger");
    const mobileCatList = mount.querySelector(".mobile-category-list");
    const closeDesktop = () => { menu.hidden = true; trigger.setAttribute("aria-expanded","false"); };
    trigger.addEventListener("click", () => { menu.hidden = !menu.hidden; trigger.setAttribute("aria-expanded",String(!menu.hidden)); });
    document.addEventListener("click", e => { if (!e.target.closest(".nav-category-wrap")) closeDesktop(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDesktop(); mobilePanel.hidden = true; mobileToggle.setAttribute("aria-expanded","false"); document.body.classList.remove("menu-open"); } });
    const setMobile = open => { mobilePanel.hidden = !open; mobileToggle.setAttribute("aria-expanded",String(open)); mobileToggle.setAttribute("aria-label",open?"Close menu":"Open menu"); document.body.classList.toggle("menu-open",open); };
    mobileToggle.addEventListener("click", () => setMobile(mobilePanel.hidden));
    mobileClose.addEventListener("click", () => setMobile(false));
    mobileCat.addEventListener("click", () => { const open = mobileCatList.hidden; mobileCatList.hidden = !open; mobileCat.setAttribute("aria-expanded",String(open)); mobileCat.querySelector("span").textContent = open ? "−" : "＋"; });
    mobilePanel.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMobile(false)));
    mount.querySelector(".language-switch").addEventListener("click", e => { const btn=e.currentTarget; const isEn=btn.querySelector(".lang-current").textContent==="EN"; btn.querySelector(".lang-current").textContent=isEn?"BN":"EN"; btn.querySelector(".lang-other").textContent=isEn?"English":"বাংলা"; });
  }).catch(err => console.error(err));
})();