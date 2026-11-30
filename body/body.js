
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
    const jobsPage = mount.querySelector(".find-jobs-page");
    const homePage = mount.querySelector(".home-page");
    let jobsInitialized=false,jobsMap=null,allJobs=[],jobMarkers=new Map();
    const safeText=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const showRoute=()=>{const isJobs=location.hash.split("?")[0]==="#find-jobs";jobsPage.hidden=!isJobs;homePage.hidden=isJobs;if(isJobs&&!jobsInitialized){jobsInitialized=true;initJobs();}if(isJobs&&jobsMap)setTimeout(()=>jobsMap.invalidateSize(),120);};
    window.addEventListener("hashchange",showRoute);showRoute();
    async function initJobs(){
      const list=mount.querySelector("#jobs-list"),count=mount.querySelector("#jobs-result-count"),mapCount=mount.querySelector("#jobs-map-total");
      const client=cmsConfig.url&&cmsConfig.anonKey&&window.supabase?window.supabase.createClient(cmsConfig.url,cmsConfig.anonKey):null;
      const mapElement=mount.querySelector("#jobs-world-map");
      if(window.L&&mapElement){jobsMap=L.map(mapElement,{worldCopyJump:true,scrollWheelZoom:false}).setView([22,10],2);L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:18}).addTo(jobsMap);}
      const money=j=>j.currency?new Intl.NumberFormat(undefined,{style:"currency",currency:j.currency,maximumFractionDigits:0}).format(Number(j.budget)||0):((Number(j.budget)||0).toLocaleString()+" "+(j.currency_code||""));
      const dateLabel=v=>v?new Intl.DateTimeFormat(undefined,{day:"numeric",month:"short",year:"numeric"}).format(new Date(v)):"Recently posted";
      function drawJobs(){
        const keyword=mount.querySelector("#jobs-keyword").value.trim().toLowerCase(),category=mount.querySelector("#jobs-category").value,location=mount.querySelector("#jobs-location").value.trim().toLowerCase(),budget=mount.querySelector("#jobs-budget").value,sort=mount.querySelector("#jobs-sort").value;
        let filtered=allJobs.filter(j=>{const hay=[j.title,j.description,j.category,j.location_name,j.country].join(" ").toLowerCase();if(keyword&&!hay.includes(keyword))return false;if(category&&j.category!==category)return false;if(location&&![j.location_name,j.country].join(" ").toLowerCase().includes(location))return false;const n=Number(j.budget)||0;if(budget==="0-100"&&n>100)return false;if(budget==="100-500"&&(n<100||n>500))return false;if(budget==="500-1000"&&(n<500||n>1000))return false;if(budget==="1000+"&&n<1000)return false;return true;});
        filtered.sort((a,b)=>sort==="oldest"?new Date(a.created_at)-new Date(b.created_at):sort==="budget-high"?(Number(b.budget)||0)-(Number(a.budget)||0):sort==="budget-low"?(Number(a.budget)||0)-(Number(b.budget)||0):new Date(b.created_at)-new Date(a.created_at));
        count.textContent="Showing "+filtered.length+" of "+allJobs.length+" open jobs";
        list.innerHTML=filtered.length?filtered.map(j=>'<button class="job-card" type="button" data-job-id="'+safeText(j.id)+'"><div class="job-card-top"><div><span class="job-card-category">'+safeText(j.category||"Daily Life Assistance")+'</span><h3>'+safeText(j.title)+'</h3></div><strong class="job-card-budget">'+safeText(money(j))+'</strong></div>'+(j.description?'<p class="job-card-description">'+safeText(j.description.slice(0,180))+(j.description.length>180?"…":"")+'</p>':"")+'<div class="job-card-meta"><span>⌖ '+safeText([j.location_name,j.country].filter(Boolean).join(", ")||"Location not specified")+'</span><span>▣ '+safeText(dateLabel(j.created_at))+'</span></div><div class="job-card-footer"><span>Open · View job details</span><small>New</small></div></button>').join(""):'<div class="jobs-empty"><strong>No matching jobs yet</strong><p>There are no published job posts matching these filters. Try another category or location.</p></div>';
        list.querySelectorAll("[data-job-id]").forEach(card=>card.addEventListener("click",()=>selectJob(card.dataset.jobId,true)));
        if(jobsMap){jobMarkers.forEach(m=>jobsMap.removeLayer(m));jobMarkers.clear();filtered.filter(j=>j.latitude!==null&&j.latitude!==undefined&&j.longitude!==null&&j.longitude!==undefined).forEach(j=>{const icon=L.divIcon({className:"",html:'<div class="job-map-marker"><span>1</span></div>',iconSize:[34,34],iconAnchor:[17,30]});const marker=L.marker([Number(j.latitude),Number(j.longitude)],{icon}).addTo(jobsMap).bindPopup("<strong>"+safeText(j.title)+"</strong><br>"+safeText(j.location_name||j.country||""));marker.on("click",()=>selectJob(j.id,false));jobMarkers.set(j.id,marker);});mapCount.textContent=jobMarkers.size+" mapped locations";}else mapCount.textContent=filtered.length+" jobs";
      }
      function selectJob(id,pan){list.querySelectorAll(".job-card").forEach(c=>c.classList.toggle("is-selected",c.dataset.jobId===String(id)));const j=allJobs.find(x=>String(x.id)===String(id)),m=jobMarkers.get(id);if(j&&jobsMap&&j.latitude!==null&&j.latitude!==undefined&&j.longitude!==null&&j.longitude!==undefined&&pan){jobsMap.setView([Number(j.latitude),Number(j.longitude)],Math.max(jobsMap.getZoom(),7),{animate:true});if(m)m.openPopup();}else if(m)m.openPopup();}
      mount.querySelector("#jobs-filter-form").addEventListener("submit",e=>{e.preventDefault();drawJobs();});
      ["jobs-category","jobs-budget","jobs-sort"].forEach(id=>mount.querySelector("#"+id).addEventListener("change",drawJobs));
      mount.querySelector("#jobs-reset").addEventListener("click",()=>{mount.querySelector("#jobs-filter-form").reset();drawJobs();});
      mount.querySelector("#jobs-keyword").addEventListener("input",drawJobs);mount.querySelector("#jobs-location").addEventListener("input",drawJobs);
      if(!client){list.innerHTML='<div class="jobs-empty jobs-error"><strong>Job board is not connected</strong><p>Connect Supabase and apply the DLA jobs database schema to load published job posts.</p></div>';count.textContent="Supabase connection required";return;}
      const {data,error}=await client.from("dla_jobs").select("id,title,description,category,budget,currency,location_name,country,latitude,longitude,created_at,status").eq("status","open").order("created_at",{ascending:false}).limit(500);
      if(error){console.error("DLA jobs could not be loaded:",error);list.innerHTML='<div class="jobs-empty jobs-error"><strong>Could not load jobs</strong><p>Check that the DLA jobs table and public read policy have been created in Supabase.</p></div>';count.textContent="Job data unavailable";return;}
      allJobs=data||[];drawJobs();if(jobsMap){const pts=allJobs.filter(j=>j.latitude!==null&&j.latitude!==undefined&&j.longitude!==null&&j.longitude!==undefined);if(pts.length)jobsMap.fitBounds(L.latLngBounds(pts.map(j=>[Number(j.latitude),Number(j.longitude)])).pad(.18),{maxZoom:5});}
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
