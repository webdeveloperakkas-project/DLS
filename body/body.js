
(() => {
  const mount = document.getElementById("main-content");
  if (!mount) return;
  fetch("body/body.html").then(r => { if (!r.ok) throw new Error("Homepage content could not be loaded"); return r.text(); }).then(async html => {
    mount.innerHTML = html;
    const media = window.DLA_MEDIA_SETTINGS || {};
    const mediaSlots = { "hero-cover": "--dla-hero-image", "hero-post-service": "--dla-post-image", "hero-book-service": "--dla-book-image", "hero-book-assistant": "--dla-assistant-image" };
    Object.entries(mediaSlots).forEach(([slot, cssVar]) => {
      const url = media[slot];
      if (typeof url === "string" && /^https:\/\//i.test(url)) document.documentElement.style.setProperty(cssVar, `url("${url.replace(/["\\\\]/g, "")}")`);
    });
    const cmsConfig = window.DLA_SUPABASE_CONFIG || {};
    if (cmsConfig.url && cmsConfig.anonKey && window.supabase) {
      try {
        const client = window.supabase.createClient(cmsConfig.url, cmsConfig.anonKey);
        const { data: managedMedia } = await client.from("dla_media").select("slot,public_url");
        const cssSlots = { "hero-cover": "--dla-hero-image", "hero-post-service": "--dla-post-image", "hero-book-service": "--dla-book-image", "hero-book-assistant": "--dla-assistant-image" };
        (managedMedia || []).forEach(item => {
          const cssVar = cssSlots[item.slot];
          if (cssVar && /^https:\/\//i.test(item.public_url || "")) document.documentElement.style.setProperty(cssVar, `url("${item.public_url.replace(/["\\\\]/g, "")}")`);
        });
        const { data: content } = await client.from("dla_site_content").select("content_key,content_value").eq("published", true);
        const contentMap = Object.fromEntries((content || []).map(item => [item.content_key, item.content_value]));
        const title = mount.querySelector(".hero-copy h1");
        const subtitle = mount.querySelector(".hero-copy p");
        const searchTitle = mount.querySelector(".search-heading strong");
        if (title && contentMap.hero_title) title.textContent = contentMap.hero_title;
        if (subtitle && contentMap.hero_subtitle) subtitle.textContent = contentMap.hero_subtitle;
        if (searchTitle && contentMap.search_title) searchTitle.textContent = contentMap.search_title;
      } catch (error) { console.warn("DLA CMS homepage settings unavailable:", error); }
    }
    const form = mount.querySelector("#service-search");
    const serviceInput = form.elements.service;
    const locationInput = form.elements.location;
    const feedback = form.querySelector(".location-feedback");
    const changeLocation = form.querySelector(".location-change");
    locationInput.value = "Bangladesh";
    changeLocation.addEventListener("click", () => {
      const locked = locationInput.hasAttribute("readonly");
      if (locked) {
        locationInput.removeAttribute("readonly");
        locationInput.value = "";
        locationInput.placeholder = "Type city, area or country";
        changeLocation.textContent = "Save";
        locationInput.focus();
      } else {
        locationInput.value = locationInput.value.trim() || "Bangladesh";
        locationInput.setAttribute("readonly", "");
        changeLocation.textContent = "Change";
        feedback.textContent = "Search location: " + locationInput.value;
      }
    });
    locationInput.addEventListener("keydown", event => {
      if (event.key === "Enter" && !locationInput.hasAttribute("readonly")) {
        event.preventDefault();
        changeLocation.click();
      }
    });

    form.querySelectorAll("[data-service]").forEach(button => {
      button.addEventListener("click", () => {
        serviceInput.value = button.dataset.service;
        serviceInput.focus();
      });
    });

    form.querySelector(".location-detect").addEventListener("click", () => {
      if (!navigator.geolocation) {
        feedback.textContent = "Location detection is not available in this browser. Please enter your area.";
        return;
      }
      feedback.textContent = "Finding your current location…";
      navigator.geolocation.getCurrentPosition(async position => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
          if (!response.ok) throw new Error("Address lookup failed");
          const data = await response.json();
          const address = data.address || {};
          const area = [address.suburb, address.neighbourhood, address.city_district, address.city, address.town, address.county].find(Boolean);
          locationInput.value = area || data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          locationInput.setAttribute("readonly", "");
          changeLocation.textContent = "Change";
          feedback.textContent = "Your current location has been detected. Select Change to edit it.";
        } catch {
          locationInput.value = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          locationInput.setAttribute("readonly", "");
          changeLocation.textContent = "Change";
          feedback.textContent = "Location detected. Select Change to edit it.";
        }
      }, error => {
        feedback.textContent = error.code === 1 ? "Location permission was not allowed. Please enter your area manually." : "We couldn't detect your location. Please enter your area manually.";
      }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });

    form.addEventListener("submit", event => {
      event.preventDefault();
      const service = serviceInput.value.trim();
      const location = locationInput.value.trim();
      const query = new URLSearchParams();
      if (service) query.set("service", service);
      if (location) query.set("location", location);
      const suffix = query.toString();
      window.location.hash = suffix ? "search?" + suffix : "services";
    });
  }).catch(err => { mount.innerHTML = '<div class="load-error">We could not load this page. Please refresh and try again.</div>'; console.error(err); });
})();
