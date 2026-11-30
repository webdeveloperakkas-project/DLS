(() => {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  fetch("header/header.html").then(r => { if (!r.ok) throw new Error("Header could not be loaded"); return r.text(); }).then(async html => {
    mount.innerHTML = html;
    const trigger = mount.querySelector(".category-trigger");
    const config = window.DLA_SUPABASE_CONFIG || {};
    let cmsClient = null;
    const safe = value => { const node = document.createElement('span'); node.textContent = String(value || ''); return node.innerHTML; };
    if (config.url && config.anonKey && window.supabase) {
      cmsClient = window.supabase.createClient(config.url, config.anonKey);
      try {
        const [{ data: categories }, { data: languages }] = await Promise.all([
          cmsClient.from("dla_categories").select("name,description,icon,href").eq("is_active", true).order("sort_order"),
          cmsClient.from("dla_languages").select("name,code,native_name").eq("is_active", true).order("name")
        ]);
        if (categories?.length) {
          const grid = mount.querySelector(".mega-grid");
          const mobileList = mount.querySelector(".mobile-category-list");
          const safe = value => String(value || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
          grid.innerHTML = categories.map(c => `<a class="mega-item" href="${safe(c.href || "#services")}"><span class="mini-icon">${safe(c.icon || "◈")}</span><span><b>${safe(c.name)}</b><small>${safe(c.description || "")}</small></span></a>`).join("");
          mobileList.innerHTML = categories.map(c => `<a href="${safe(c.href || "#services")}">${safe(c.name)}</a>`).join("");
        }
        if (languages?.length) {
          const button = mount.querySelector(".language-switch");
          const current = localStorage.getItem("dla-language") || languages.find(l => l.code === "en")?.code || languages[0].code;
          const selected = languages.find(l => l.code === current) || languages[0];
          button.innerHTML = `<span class="language-globe">◎</span><span class="lang-current">${safe(selected.code.toUpperCase())}</span><span class="lang-divider">/</span><span class="lang-other">${safe(selected.native_name || selected.name)}</span>`;
          button.setAttribute("aria-label", "Change language");
          button.addEventListener("click", () => {
            const index = languages.findIndex(l => l.code === (localStorage.getItem("dla-language") || selected.code));
            const next = languages[(index + 1) % languages.length];
            localStorage.setItem("dla-language", next.code);
            button.querySelector(".lang-current").textContent = next.code.toUpperCase();
            button.querySelector(".lang-other").textContent = next.native_name || next.name;
          });
        }
      } catch (error) { console.warn("DLA CMS navigation data unavailable:", error); }
    }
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
    if (!cmsClient) mount.querySelector(".language-switch").addEventListener("click", e => { const btn=e.currentTarget; const isEn=btn.querySelector(".lang-current").textContent==="EN"; btn.querySelector(".lang-current").textContent=isEn?"BN":"EN"; btn.querySelector(".lang-other").textContent=isEn?"English":"বাংলা"; });
  }).catch(err => console.error(err));
})();