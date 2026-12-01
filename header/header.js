
(() => {
  const mount = document.getElementById("site-header");
  if (!mount) return;
  fetch("header/header.html?v=2").then(r => { if (!r.ok) throw new Error("Header could not be loaded"); return r.text(); }).then(async html => {
    mount.innerHTML = html;
    const trigger = mount.querySelector(".category-trigger");
    const mobileLanguage = mount.querySelector(".mobile-language-select");
    const languageOptions = [
      ["en","🇬🇧 English"],["bn","🇧🇩 বাংলা"],["hi","🇮🇳 हिन्दी"],["zh","🇨🇳 中文"],["ja","🇯🇵 日本語"],["ko","🇰🇷 한국어"],["ar","🇸🇦 العربية"],["es","🇪🇸 Español"],["fr","🇫🇷 Français"],["de","🇩🇪 Deutsch"],["pt","🇧🇷 Português"],["ru","🇷🇺 Русский"],["id","🇮🇩 Bahasa Indonesia"],["tr","🇹🇷 Türkçe"],["th","🇹🇭 ไทย"]
    ];
    if (mobileLanguage) {
      mobileLanguage.value = localStorage.getItem("dla-language") || "en";
      mobileLanguage.addEventListener("change", () => {localStorage.setItem("dla-language", mobileLanguage.value);window.dispatchEvent(new CustomEvent("dla:language-change",{detail:{code:mobileLanguage.value}}));});
    }
    const config = window.DLA_SUPABASE_CONFIG || {};
    let cmsClient = null;
    const safe = value => { const node = document.createElement('span'); node.textContent = String(value || ''); return node.innerHTML; };
    if (config.url && config.anonKey && window.supabase) {
      cmsClient = window.dlaGetClient();
      try {
        const [{ data: categories }, { data: languages }] = await Promise.all([
          cmsClient.from("dla_categories").select("name,description,icon,href").eq("is_active", true).order("sort_order"),
          cmsClient.from("dla_languages").select("name,code,native_name").eq("is_active", true).order("name")
        ]);
        if (categories?.length) {
          const grid = mount.querySelector(".mega-grid");
          const mobileList = mount.querySelector(".mobile-category-list");
          const safe = value => String(value || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
          // Prevent duplicate header entries when CMS rows contain the same category name.
          const seenCategoryNames = new Set();
          const uniqueCategories = categories.filter(category => {
            const key = String(category.name || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase();
            if (!key || seenCategoryNames.has(key)) return false;
            seenCategoryNames.add(key);
            return true;
          });
          grid.innerHTML = uniqueCategories.map(c => `<a class="mega-item" href="${safe(c.href || "#services")}"><span class="mini-icon">${safe(c.icon || "◈")}</span><span><b>${safe(c.name)}</b><small>${safe(c.description || "")}</small></span></a>`).join("");
          if (mobileList) mobileList.innerHTML = uniqueCategories.map(c => `<a href="${safe(c.href || "#services")}">${safe(c.name)}</a>`).join("");
        }
        if (languages?.length) {
          if (mobileLanguage) {
            const available = languages.map(l => [l.code, (l.native_name || l.name)]);
            mobileLanguage.innerHTML = available.map(([code,label]) => {
              const found = languageOptions.find(item => item[0] === code);
              return `<option value="${safe(code)}">${found ? found[1] : safe(label)}</option>`;
            }).join("");
            mobileLanguage.value = languages.some(l => l.code === (localStorage.getItem("dla-language") || "en"))
              ? (localStorage.getItem("dla-language") || "en") : languages[0].code;
          }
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
            window.dispatchEvent(new CustomEvent("dla:language-change",{detail:{code:next.code}}));
          });
        }
      } catch (error) { console.warn("DLA CMS navigation data unavailable:", error); }
    }
    const mobileCategoryTrigger = mount.querySelector(".mobile-category-trigger");
    const mobileCategoryList = mount.querySelector(".mobile-category-list");
    const populateMobileCategories = () => {
      if (!mobileCategoryList || mobileCategoryList.children.length) return;
      mount.querySelectorAll(".mega-grid .mega-item").forEach(item => {
        const link = document.createElement("a");
        link.href = item.getAttribute("href") || "#services";
        link.textContent = item.querySelector("b")?.textContent?.trim() || item.textContent.trim();
        mobileCategoryList.appendChild(link);
      });
    };
    populateMobileCategories();
    mobileCategoryTrigger?.addEventListener("click", () => {
      const expanded = mobileCategoryTrigger.getAttribute("aria-expanded") === "true";
      mobileCategoryTrigger.setAttribute("aria-expanded", String(!expanded));
      mobileCategoryList.hidden = expanded;
      const plus = mobileCategoryTrigger.querySelector(".mobile-category-plus");
      if (plus) plus.textContent = expanded ? "+" : "−";
    });
    mobileCategoryList?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMobile(false)));
    mount.querySelector(".site-header")?.classList.toggle("is-authenticated",!!window.DLA_CURRENT_USER);
    mount.querySelector(".account-header-tools")?.toggleAttribute("hidden",!window.DLA_CURRENT_USER);
    mount.querySelector(".account-mobile-links")?.toggleAttribute("hidden",!window.DLA_CURRENT_USER);
    const profileMenu=mount.querySelector(".profile-menu");
    const profileTrigger=mount.querySelector(".profile-menu-trigger");
    function updateProfile(user){const signed=!!user;profileMenu.hidden=!signed;if(!signed)return;const avatar=user.user_metadata?.avatar_url||user.user_metadata?.picture||"";const img=profileMenu.querySelector(".profile-avatar"),fallback=profileMenu.querySelector(".profile-avatar-fallback");img.hidden=!avatar;img.src=avatar;fallback.hidden=!!avatar;profileMenu.querySelector(".profile-user-name").textContent=user.user_metadata?.full_name||user.email?.split("@")[0]||"My Account";profileMenu.querySelector(".profile-user-email").textContent=user.email||"";}
    updateProfile(window.DLA_CURRENT_USER);
    mount.querySelectorAll("[data-dla-find-services]").forEach(link=>link.addEventListener("click",event=>{
      event.preventDefault();
      location.hash=window.DLA_CURRENT_USER?"account-home":"service-search";
    }));
    window.addEventListener("dla:language-change",event=>{
      const code=event.detail?.code;
      if(!code)return;
      if(mobileLanguage)mobileLanguage.value=code;
      const option=languageOptions.find(item=>item[0]===code);
      const button=mount.querySelector(".language-switch");
      if(button&&option){button.querySelector(".lang-current").textContent=code.toUpperCase();button.querySelector(".lang-other").textContent=option[1].replace(/^\S+\s/,"");}
    });
    window.addEventListener("dla:auth-state",event=>updateProfile(event.detail?.user||null));
    window.addEventListener("dla:auth-state",event=>{const signed=!!event.detail?.user;mount.querySelector(".site-header")?.classList.toggle("is-authenticated",signed);mount.querySelector(".account-header-tools")?.toggleAttribute("hidden",!signed);mount.querySelector(".account-mobile-links")?.toggleAttribute("hidden",!signed);});
    profileTrigger?.addEventListener("click",()=>{const dropdown=profileMenu?.querySelector(".profile-dropdown");if(!dropdown)return;dropdown.hidden=!dropdown.hidden;profileTrigger.setAttribute("aria-expanded",String(!dropdown.hidden));});
    profileMenu?.querySelectorAll(".profile-dropdown a").forEach(link=>link.addEventListener("click",()=>{const dropdown=profileMenu.querySelector(".profile-dropdown");dropdown.hidden=true;profileTrigger?.setAttribute("aria-expanded","false");}));
    document.addEventListener("click",event=>{if(profileMenu&&!profileMenu.contains(event.target)){profileMenu.querySelector(".profile-dropdown").hidden=true;profileTrigger?.setAttribute("aria-expanded","false");}});
    mount.addEventListener("click",async event=>{const logout=event.target.closest("[data-dla-logout]");if(!logout)return;const cfg=window.DLA_SUPABASE_CONFIG||{};if(!cfg.url||!cfg.anonKey||!window.supabase)return;const client=window.dlaGetClient();const {error}=await client.auth.signOut();if(error)alert(error.message);else{window.DLA_CURRENT_USER=null;window.dispatchEvent(new CustomEvent("dla:auth-state",{detail:{user:null}}));location.hash="";}});
    const menu = mount.querySelector(".mega-menu");
    const mobileToggle = mount.querySelector(".mobile-menu-toggle");
    const desktopToggle = mount.querySelector(".desktop-menu-toggle");
    const mobilePanel = mount.querySelector(".mobile-panel");
    const mobileClose = mount.querySelector(".mobile-close");
    const mobileBackdrop = mount.querySelector(".mobile-panel-backdrop");
    const closeDesktop = () => { menu.hidden = true; trigger.setAttribute("aria-expanded","false"); };
    trigger.addEventListener("click", () => { menu.hidden = !menu.hidden; trigger.setAttribute("aria-expanded",String(!menu.hidden)); });
    document.addEventListener("click", e => { if (!e.target.closest(".nav-category-wrap")) closeDesktop(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") { closeDesktop(); setMobile(false); } });
    const positionDesktopPanel = () => { if (!desktopToggle || !mobilePanel || !window.matchMedia("(min-width: 861px)").matches) return; const rect=desktopToggle.getBoundingClientRect(); const width=Math.min(340,window.innerWidth-32); const left=Math.max(16,Math.min(rect.left,window.innerWidth-width-16)); mobilePanel.style.setProperty("--dla-desktop-menu-left",left+"px"); mobilePanel.style.setProperty("--dla-desktop-menu-top",(rect.bottom+9)+"px"); };
    const setMobile = open => {
      if (open) {
        positionDesktopPanel();
        mobilePanel.inert = false;
        mobilePanel.removeAttribute("inert");
        mobilePanel.setAttribute("aria-hidden","false");
      } else {
        if (mobilePanel.contains(document.activeElement)) { if (window.matchMedia("(min-width: 861px)").matches && desktopToggle) desktopToggle.focus(); else mobileToggle.focus(); }
        mobilePanel.inert = true;
        mobilePanel.setAttribute("inert","");
        mobilePanel.setAttribute("aria-hidden","true");
      }
      mobilePanel.classList.toggle("is-open",open);
      mobileBackdrop.classList.toggle("is-open",open && window.matchMedia("(max-width: 860px)").matches);
      mobileToggle.setAttribute("aria-expanded",String(open));
      mobileToggle.setAttribute("aria-label",open?"Close menu":"Open menu");
      desktopToggle?.setAttribute("aria-expanded",String(open));
      desktopToggle?.setAttribute("aria-label",open?"Close account menu":"Open account menu");
      document.body.classList.toggle("menu-open",open && window.matchMedia("(max-width: 860px)").matches);
    };
    mobilePanel.inert = !mobilePanel.classList.contains("is-open");
    mobileToggle.addEventListener("click", () => setMobile(!mobilePanel.classList.contains("is-open")));
    desktopToggle?.addEventListener("click", () => setMobile(!mobilePanel.classList.contains("is-open")));
    window.addEventListener("resize", () => { if (mobilePanel.classList.contains("is-open")) positionDesktopPanel(); });
    mobileClose.addEventListener("click", () => setMobile(false));
    mobileBackdrop.addEventListener("click", () => setMobile(false));
    document.addEventListener("click", event => {
      if (!mobilePanel.classList.contains("is-open")) return;
      if (mobilePanel.contains(event.target) || mobileToggle.contains(event.target) || desktopToggle?.contains(event.target)) return;
      setMobile(false);
    });
    mobilePanel.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMobile(false)));
    if (!cmsClient) mount.querySelector(".language-switch").addEventListener("click", e => { const btn=e.currentTarget; const isEn=btn.querySelector(".lang-current").textContent==="EN"; btn.querySelector(".lang-current").textContent=isEn?"BN":"EN"; btn.querySelector(".lang-other").textContent=isEn?"English":"বাংলা"; });
  }).catch(err => console.error(err));
})();
