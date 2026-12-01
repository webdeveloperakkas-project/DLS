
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
        const client = window.dlaGetClient();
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
    const accountHome=mount.querySelector("#account-home");
    const profilePage=mount.querySelector("#my-profile");
    const settingsPage=mount.querySelector("#account-settings");

    const servicePage=mount.querySelector("#offer-service");
    const myServicesPage=mount.querySelector("#my-services");
    let editingServiceId=null,existingServiceImages=[];
    const serviceForm=mount.querySelector("#dla-service-form");
    const serviceStatus=mount.querySelector("#dla-service-status");
    let serviceStep=1;
    const servicePanels=[...serviceForm.querySelectorAll("[data-service-panel]")];
    const serviceStepButtons=[...servicePage.querySelectorAll("[data-service-step]")];
    const imageInput=serviceForm.elements.service_images;
    const imagePreview=mount.querySelector("#dla-service-image-preview");
    const previewModal=mount.querySelector("#dla-service-preview-modal");
    const previewContent=mount.querySelector("#dla-service-preview-content");
    const selectedServiceFiles=[];
    const providerGpsButton=mount.querySelector("#dla-service-use-gps");
    if(providerGpsButton)providerGpsButton.addEventListener("click",()=>{
      const status=mount.querySelector("#dla-service-gps-status");
      if(!navigator.geolocation){status.textContent="GPS is unavailable. You can still enter your service area manually.";return;}
      providerGpsButton.disabled=true;status.textContent="Detecting your service location…";
      navigator.geolocation.getCurrentPosition(position=>{
        serviceForm.elements.service_latitude.value=position.coords.latitude;
        serviceForm.elements.service_longitude.value=position.coords.longitude;
        status.textContent="Service GPS location captured. Exact coordinates remain private.";
        providerGpsButton.disabled=false;
      },error=>{status.textContent=error.code===1?"Location permission was denied. You can still enter your area manually.":"Could not detect GPS. Please try again.";providerGpsButton.disabled=false;},{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
    });
    function showServiceStep(step){
      serviceStep=Math.max(1,Math.min(3,Number(step)||1));
      servicePanels.forEach(panel=>{const active=Number(panel.dataset.servicePanel)===serviceStep;panel.hidden=!active;panel.classList.toggle("is-active",active);});
      serviceStepButtons.forEach(button=>{const active=Number(button.dataset.serviceStep)===serviceStep;button.classList.toggle("is-active",active);button.classList.toggle("is-complete",Number(button.dataset.serviceStep)<serviceStep);if(active)button.setAttribute("aria-current","step");else button.removeAttribute("aria-current");});
      serviceStatus.textContent="";
      servicePage.querySelector(".dla-service-shell").scrollIntoView({behavior:"smooth",block:"start"});
    }
    function validateServiceStep(step){
      const panel=servicePanels.find(item=>Number(item.dataset.servicePanel)===step);
      const fields=[...panel.querySelectorAll("input,select,textarea")].filter(field=>field.required&&!field.disabled);
      const invalid=fields.find(field=>!field.checkValidity());
      if(invalid){showServiceStep(step);invalid.reportValidity();invalid.focus();return false;}
      return true;
    }
    serviceStepButtons.forEach(button=>button.addEventListener("click",()=>{const target=Number(button.dataset.serviceStep);if(target<=serviceStep){showServiceStep(target);return;}for(let step=serviceStep;step<target;step++){if(!validateServiceStep(step))return;}showServiceStep(target);}));
    serviceForm.querySelectorAll("[data-service-next]").forEach(button=>button.addEventListener("click",()=>{if(validateServiceStep(serviceStep))showServiceStep(Number(button.dataset.serviceNext));}));
    serviceForm.querySelectorAll("[data-service-back]").forEach(button=>button.addEventListener("click",()=>showServiceStep(Number(button.dataset.serviceBack))));
    function setServiceVisibility(route,signed){const offer=route==="offer-service"&&signed,owned=route==="my-services"&&signed;servicePage.hidden=!offer;myServicesPage.hidden=!owned;if(offer&&accountUser&&!editingServiceId&&!serviceForm.dataset.initialized){resetServiceForm();serviceForm.dataset.initialized="true";}if(owned)loadMyServices();}
    const countryField=serviceForm.elements.country;
    const bangladeshFields=serviceForm.querySelector(".dla-bangladesh-address");
    function updateCountryFields(){const isBD=/^bangladesh$/i.test(countryField.value.trim());bangladeshFields.hidden=!isBD;serviceForm.elements.thana_upazila.required=isBD;serviceForm.elements.post_office.required=isBD;serviceForm.elements.district_county.required=isBD;serviceForm.elements.postal_code.required=isBD;serviceForm.elements.state_region.required=false;serviceForm.elements.thana_upazila.placeholder=isBD?"Thana / Upazila":"Thana / Upazila (Bangladesh only)";}
    countryField.addEventListener("input",updateCountryFields);countryField.addEventListener("change",updateCountryFields);
    function renderServiceImagePreview(){
      const files=[...imageInput.files].slice(0,5);
      if(imageInput.files.length>5){serviceStatus.textContent="Please choose no more than 5 photos.";imageInput.value="";imagePreview.innerHTML="<span>No photos selected yet.</span>";return;}
      const invalid=files.find(file=>!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>8*1024*1024);
      if(invalid){serviceStatus.textContent="Each photo must be JPG, PNG or WebP and no larger than 8 MB.";imageInput.value="";imagePreview.innerHTML="<span>No photos selected yet.</span>";return;}
      imagePreview.innerHTML=files.length?files.map((file,index)=>'<figure><img src="'+URL.createObjectURL(file)+'" alt="Selected service photo '+(index+1)+'"><figcaption>'+accountSafe(file.name)+'</figcaption></figure>').join(""):"<span>No photos selected yet.</span>";
    }
    imageInput.addEventListener("change",renderServiceImagePreview);
    function renderExistingServiceImages(){imagePreview.innerHTML=existingServiceImages.length?existingServiceImages.map((url,index)=>'<figure><img src="'+accountSafe(url)+'" alt="Uploaded service photo '+(index+1)+'"><figcaption>Uploaded photo</figcaption></figure>').join(""):"<span>No photos selected yet.</span>";}
    function resetServiceForm(){editingServiceId=null;existingServiceImages=[];serviceForm.reset();serviceForm.dataset.initialized="true";serviceStatus.textContent="";servicePage.querySelector("#dla-service-title").textContent="Offer a Service";serviceForm.querySelector('[type="submit"]').innerHTML='Publish Service <span>→</span>';imagePreview.innerHTML="<span>No photos selected yet.</span>";showServiceStep(1);updateCountryFields();}
    function openServicePreview(){
      const fd=new FormData(serviceForm),value=name=>String(fd.get(name)||"").trim(),price=Number(value("price")||0),currency=value("currency")||"USD";
      const photoUrls=[...existingServiceImages,...[...imageInput.files].map(file=>URL.createObjectURL(file))];
      previewContent.innerHTML='<div class="dla-service-preview-photos">'+(photoUrls.length?photoUrls.map(url=>'<img src="'+accountSafe(url)+'" alt="Service photo">').join(""):'<div class="dla-service-preview-no-photo">Service photos will appear here</div>')+'</div><span class="dla-service-status-pill">Service preview</span><h3>'+accountSafe(value("title")||"Your service title")+'</h3><p class="dla-service-preview-category">'+accountSafe(value("category")||"Service category")+'</p><p>'+accountSafe(value("description")||"Your service description will appear here.")+'</p><dl><div><dt>Skills</dt><dd>'+accountSafe(value("skills")||"Not specified")+'</dd></div><div><dt>Experience</dt><dd>'+accountSafe(value("experience")||"Not specified")+'</dd></div><div><dt>Service type</dt><dd>'+accountSafe(serviceForm.elements.service_mode.selectedOptions[0]?.textContent||"On-site")+'</dd></div><div><dt>Location shown to customers</dt><dd>'+accountSafe([value("city"),value("state_region"),value("country")].filter(Boolean).join(", ")||"Location not completed")+'</dd></div><div><dt>Starting price</dt><dd>'+accountSafe(price>0?currency+" "+price.toLocaleString():"Price to be discussed")+' · '+accountSafe(serviceForm.elements.pricing_unit.selectedOptions[0]?.textContent||"Per job")+'</dd></div></dl><p class="dla-service-preview-private">Your full street address is private and will not appear in this public preview.</p>';
      previewModal.hidden=false;document.body.classList.add("dla-preview-open");
    }
    function closeServicePreview(){previewModal.hidden=true;document.body.classList.remove("dla-preview-open");}
    mount.querySelector("#dla-service-preview-open").addEventListener("click",openServicePreview);
    previewModal.querySelectorAll("[data-service-preview-close]").forEach(button=>button.addEventListener("click",closeServicePreview));
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!previewModal.hidden)closeServicePreview();});
    async function uploadServicePhotos(serviceId){
      const files=[...imageInput.files];if(!files.length)return existingServiceImages;
      if(!accountClient.storage)throw new Error("Image storage is unavailable. Please check the DLA storage setup.");
      const uploaded=[];
      for(let index=0;index<files.length;index++){
        const file=files[index],extension=file.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"")||"jpg";
        const path=accountUser.id+"/services/"+serviceId+"/"+Date.now()+"-"+index+"."+extension;
        const {error}=await accountClient.storage.from("dla-media").upload(path,file,{upsert:true,contentType:file.type});
        if(error)throw error;
        const {data}=accountClient.storage.from("dla-media").getPublicUrl(path);
        uploaded.push(data.publicUrl);
      }
      return [...existingServiceImages,...uploaded];
    }
    async function saveService(status){
      if(!accountUser||!accountClient){serviceStatus.textContent="Please sign in and connect your account before posting.";return;}
      const requiredNames=status==="draft"?["title","category"]:["title","category","description","country","address_line1","city","currency"];
      for(const name of requiredNames){const field=serviceForm.elements[name];if(field&&!field.value.trim()){const panel=field.closest("[data-service-panel]");showServiceStep(Number(panel.dataset.servicePanel));field.reportValidity();field.focus();return;}}
      const fd=new FormData(serviceForm),country=String(fd.get("country")||"").trim(),city=String(fd.get("city")||"").trim(),region=String(fd.get("state_region")||"").trim();
      const title=String(fd.get("title")||"").trim(),description=String(fd.get("description")||"").trim(),price=Number(fd.get("price")||0);
      const gpsLatRaw=String(fd.get("service_latitude")||"").trim(),gpsLngRaw=String(fd.get("service_longitude")||"").trim();
      const serviceMode=String(fd.get("service_mode")||"onsite");
      if(status!=="draft"&&serviceMode!=="online"&&(!gpsLatRaw||!gpsLngRaw)){serviceStatus.textContent="Please use GPS to set your service location before publishing an on-site service. Your exact coordinates remain private.";showServiceStep(2);return;}
      if(price<0||!Number.isFinite(price)){serviceStatus.textContent="Please enter a valid price.";showServiceStep(3);return;}
      if(status==="active"&&!validateServiceStep(1)){showServiceStep(1);return;}
      if(status==="active"&&!validateServiceStep(2)){showServiceStep(2);return;}
      const locationName=[city,region].filter(Boolean).join(", ");
      const payload={provider_id:accountUser.id,title,description,category:String(fd.get("category")||""),skills:String(fd.get("skills")||""),experience:String(fd.get("experience")||""),service_mode:String(fd.get("service_mode")||"onsite"),price,currency:String(fd.get("currency")||"USD"),pricing_unit:String(fd.get("pricing_unit")||"per_job"),location_name:locationName,country,status};
      const privateLocation={provider_id:accountUser.id,address_line1:String(fd.get("address_line1")||""),address_line2:String(fd.get("address_line2")||""),city,state_region:region,district_county:String(fd.get("district_county")||""),locality_village:String(fd.get("locality_village")||""),thana_upazila:String(fd.get("thana_upazila")||""),post_office:String(fd.get("post_office")||""),postal_code:String(fd.get("postal_code")||""),country};
      const buttons=serviceForm.querySelectorAll("button");buttons.forEach(button=>button.disabled=true);serviceStatus.textContent=status==="draft"?"Saving draft…":"Publishing your service…";
      try{
        let saved;
        if(editingServiceId){const result=await accountClient.from("dla_services").update(payload).eq("id",editingServiceId).eq("provider_id",accountUser.id).select("id").single();if(result.error)throw result.error;saved=result.data;}
        else{const result=await accountClient.from("dla_services").insert(payload).select("id").single();if(result.error)throw result.error;saved=result.data;editingServiceId=saved.id;}
        const privateResult=await accountClient.from("dla_service_private_locations").upsert({service_id:saved.id,...privateLocation},{onConflict:"service_id"});
        if(privateResult.error)throw privateResult.error;
        const gpsLat=Number(gpsLatRaw),gpsLng=Number(gpsLngRaw);
        if(gpsLatRaw&&gpsLngRaw&&Number.isFinite(gpsLat)&&Number.isFinite(gpsLng)&&Math.abs(gpsLat)<=90&&Math.abs(gpsLng)<=180){
          const geoResult=await accountClient.from("dla_service_geo_private").upsert({service_id:saved.id,provider_id:accountUser.id,latitude:gpsLat,longitude:gpsLng,location_source:"provider_gps",updated_at:new Date().toISOString()},{onConflict:"service_id"});
          if(geoResult.error)throw geoResult.error;
        }
        const photos=await uploadServicePhotos(saved.id);
        const photoResult=await accountClient.from("dla_services").update({service_images:photos}).eq("id",saved.id).eq("provider_id",accountUser.id);
        if(photoResult.error)throw photoResult.error;
        serviceStatus.textContent=status==="draft"?"Draft saved. You can edit it in My Services.":"Your service has been submitted for review. It will appear in Find Services after admin approval.";
        resetServiceForm();location.hash="my-services";
      }catch(error){serviceStatus.textContent=error.message||"Your service could not be saved. Check that the latest DLA database migration has been applied.";console.error("DLA service save failed:",error);}
      finally{buttons.forEach(button=>button.disabled=false);}
    }
    serviceForm.addEventListener("submit",event=>{event.preventDefault();saveService("active");});
    serviceForm.querySelector('[data-service-save="draft"]').addEventListener("click",()=>saveService("draft"));
    async function loadMyServices(){
      const list=mount.querySelector("#dla-my-services-list");if(!list||!accountUser)return;
      if(!accountClient){list.innerHTML="<p>Account database is not connected.</p>";return;}
      list.innerHTML="<p>Loading your services…</p>";
      const {data,error}=await accountClient.from("dla_services").select("id,title,description,category,price,currency,pricing_unit,status,created_at").eq("provider_id",accountUser.id).order("created_at",{ascending:false});
      if(error){list.innerHTML='<p>Could not load your services. Apply the latest DLA service database migration in Supabase.</p>';console.error(error);return;}
      mount.querySelector("#dla-my-services-count").textContent=(data.length||0)+" service post"+(data.length===1?"":"s");
      list.innerHTML=data.length?data.map(s=>'<article class="dla-owned-service"><div><span class="dla-service-status-pill is-'+accountSafe(s.status)+'">'+accountSafe(({pending_review:"Pending review",active:"Approved",rejected:"Rejected",draft:"Draft",paused:"Paused",closed:"Closed"})[s.status]||s.status)+'</span><h3>'+accountSafe(s.title)+'</h3><p>'+accountSafe(s.category)+' · '+accountSafe(s.currency)+' '+Number(s.price||0).toLocaleString()+' · '+accountSafe(s.pricing_unit||"per job")+'</p><p>'+accountSafe((s.description||"").slice(0,180))+'</p></div><div class="dla-owned-service-actions"><button type="button" data-edit-service="'+accountSafe(s.id)+'">Edit</button><button type="button" data-toggle-service="'+accountSafe(s.id)+'" data-status="'+accountSafe(s.status)+'">'+(s.status==="paused"?"Resume":"Pause")+'</button><button type="button" data-delete-service="'+accountSafe(s.id)+'">Delete</button></div></article>').join(""):'<div class="account-feed-empty"><strong>You have not posted a service yet</strong><p>Share your skills and let customers discover what you offer.</p><a href="#offer-service">Create your first service →</a></div>';
      list.querySelectorAll("[data-edit-service]").forEach(button=>button.addEventListener("click",()=>editService(button.dataset.editService)));
      list.querySelectorAll("[data-toggle-service]").forEach(button=>button.addEventListener("click",()=>toggleService(button.dataset.toggleService,button.dataset.status)));
      list.querySelectorAll("[data-delete-service]").forEach(button=>button.addEventListener("click",()=>deleteService(button.dataset.deleteService)));
    }
    async function editService(id){
      const {data,error}=await accountClient.from("dla_services").select("*").eq("id",id).eq("provider_id",accountUser.id).single();if(error||!data)return;
      const [{data:address},{data:geo}]=await Promise.all([
        accountClient.from("dla_service_private_locations").select("*").eq("service_id",id).single(),
        accountClient.from("dla_service_geo_private").select("latitude,longitude").eq("service_id",id).maybeSingle()
      ]);
      editingServiceId=id;location.hash="offer-service";
      Object.entries({title:data.title,description:data.description,category:data.category,skills:data.skills,experience:data.experience,service_mode:data.service_mode,price:data.price,currency:data.currency,pricing_unit:data.pricing_unit,country:address?.country||data.country,address_line1:address?.address_line1,address_line2:address?.address_line2,city:address?.city||data.location_name,state_region:address?.state_region,district_county:address?.district_county,locality_village:address?.locality_village,thana_upazila:address?.thana_upazila,post_office:address?.post_office,postal_code:address?.postal_code}).forEach(([key,value])=>{if(value!==undefined&&value!==null&&serviceForm.elements[key])serviceForm.elements[key].value=value;});
      serviceForm.elements.service_latitude.value=geo?.latitude??"";
      serviceForm.elements.service_longitude.value=geo?.longitude??"";
      const gpsStatus=mount.querySelector("#dla-service-gps-status");if(gpsStatus)gpsStatus.textContent=geo?"Saved private GPS location loaded. Capture again to update it.":"No GPS coordinates saved for this service yet.";
      existingServiceImages=Array.isArray(data.service_images)?data.service_images:[];renderExistingServiceImages();updateCountryFields();servicePage.querySelector("#dla-service-title").textContent="Edit Your Service";serviceForm.querySelector('[type="submit"]').innerHTML='Update & Publish <span>→</span>';serviceForm.dataset.initialized="true";showServiceStep(1);
    }
    async function toggleService(id,current){const next=current==="paused"?"active":"paused";const {error}=await accountClient.from("dla_services").update({status:next}).eq("id",id).eq("provider_id",accountUser.id);if(error)alert(error.message);else loadMyServices();}
    async function deleteService(id){if(!confirm("Delete this service post? This cannot be undone."))return;const {error}=await accountClient.from("dla_services").delete().eq("id",id).eq("provider_id",accountUser.id);if(error)alert(error.message);else loadMyServices();}

    let accountPosts=[],accountVisible=10,accountUser=null,selectedFavoriteCategory="";
    const accountClient=cmsConfig.url&&cmsConfig.anonKey&&window.supabase?window.dlaGetClient():null;
    let serviceCategories=[],currentSearchCoords=null,discoveryReloadTimer=null,liveTrackingWatchId=null,lastLiveRefreshAt=0;const routeMetricsCache=new Map();
    async function loadServiceCategories(){
      if(!accountClient)return;
      const {data,error}=await accountClient.from("dla_service_categories").select("id,name,description,icon,is_active,is_featured,sort_order").eq("is_active",true).order("sort_order",{ascending:true}).order("name",{ascending:true});
      if(error){console.warn("DLA service categories unavailable:",error);serviceForm.elements.category.innerHTML='<option value="">Categories unavailable</option>';mount.querySelector("#account-favorite-grid").innerHTML='<p class="account-category-loading">Service categories could not be loaded.</p>';return;}
      serviceCategories=data||[];
      serviceForm.elements.category.innerHTML='<option value="">Choose a category</option>'+serviceCategories.map(x=>'<option value="'+accountSafe(x.name)+'">'+accountSafe(x.name)+'</option>').join("");
      const grid=mount.querySelector("#account-favorite-grid"),featured=serviceCategories.filter(x=>x.is_featured);
      grid.innerHTML=featured.length?featured.map(x=>'<button class="account-favorite-card" type="button" data-favorite-category="'+accountSafe(x.name)+'" aria-pressed="false"><span class="account-favorite-check" aria-hidden="true">✓</span><span class="account-favorite-icon">'+accountSafe(x.icon||"◈")+'</span><strong>'+accountSafe(x.name)+'</strong><small>'+accountSafe(x.description||"Explore nearby services")+'</small></button>').join(""):'<p class="account-category-loading">No featured service categories yet.</p>';
      grid.querySelectorAll("[data-favorite-category]").forEach(card=>card.addEventListener("click",()=>{selectedFavoriteCategory=selectedFavoriteCategory===card.dataset.favoriteCategory?"":card.dataset.favoriteCategory;grid.querySelectorAll("[data-favorite-category]").forEach(x=>{const active=x.dataset.favoriteCategory===selectedFavoriteCategory;x.classList.toggle("is-selected",active);x.setAttribute("aria-pressed",String(active));});accountVisible=10;loadAccountPosts();}));
    }
    const form = mount.querySelector("#service-search");
    const originalSearchParent=form.parentElement;
    const searchPlaceholder=document.createComment("DLA original hero search position");
    originalSearchParent.insertBefore(searchPlaceholder,form);
    const accountSearchSlot=mount.querySelector("#account-search-slot");
    function moveSearchForAccount(signed){if(signed){accountSearchSlot.appendChild(form);form.classList.add("account-search-mode");}else{searchPlaceholder.parentNode?.insertBefore(form,searchPlaceholder.nextSibling);form.classList.remove("account-search-mode");}}
    const accountSafe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    function renderAccountPosts(){
      const grid=mount.querySelector("#account-post-grid");if(!grid)return;
      const keyword=form.elements.service.value.trim().toLowerCase(),loc=form.elements.location.value.trim().toLowerCase();
      const filtered=accountPosts.filter(p=>(!selectedFavoriteCategory||(p.kind==="service"&&String(p.category||"").trim().toLowerCase()===selectedFavoriteCategory.toLowerCase()))&&(!keyword||[p.title,p.description,p.category,p.location_name,p.country].join(" ").toLowerCase().includes(keyword))&&(!loc||!!currentSearchCoords||[p.location_name,p.country].join(" ").toLowerCase().includes(loc)));
      filtered.sort((a,b)=>{if(a.kind!==b.kind)return a.kind==="service"?-1:1;if(a.kind==="service"&&currentSearchCoords){const da=a.distance_km==null?Infinity:Number(a.distance_km),db=b.distance_km==null?Infinity:Number(b.distance_km);return da-db;}return new Date(b.created_at)-new Date(a.created_at);});
      const visible=filtered.slice(0,accountVisible);
      mount.querySelector("#account-feed-count").textContent="Showing "+visible.length+" of "+filtered.length+" matching posts"+(selectedFavoriteCategory?" in "+selectedFavoriteCategory:"");
      grid.innerHTML=visible.length?visible.map(p=>'<button class="account-post-card" type="button" data-account-post="'+accountSafe(p.id)+'" data-account-kind="'+p.kind+'"><div class="account-post-top"><span class="account-post-type '+(p.kind==="service"?"is-service":"is-job")+'">'+(p.kind==="service"?"Service Offered":"Job Request")+'</span><span class="account-post-date">'+accountSafe(p.dateLabel)+'</span></div><h3>'+accountSafe(p.title)+'</h3><p class="account-post-description">'+accountSafe((p.description||"").slice(0,150))+(String(p.description||"").length>150?"…":"")+'</p><div class="account-post-meta"><span>⌖ '+accountSafe([p.location_name,p.country].filter(Boolean).join(", ")||"Location not specified")+(p.kind==="service"&&p.distance_km!==null&&p.distance_km!==undefined?' · '+Number(p.distance_km).toFixed(1)+' km straight-line':'')+'</span>'+(p.priceLabel?'<b>'+accountSafe(p.priceLabel)+'</b>':"")+'</div>'+(p.kind==="service"&&currentSearchCoords?'<small class="account-route-metrics" data-route-service="'+accountSafe(p.id)+'">Checking road route…</small>':"")+'<span class="account-post-link">View details <b>→</b></span></button>').join(""):'<div class="account-feed-empty"><strong>No matching posts found</strong><p>Try another keyword or filter to discover more on DLA.</p></div>';
      grid.querySelectorAll("[data-account-post]").forEach(card=>card.addEventListener("click",()=>showAccountDetail(card.dataset.accountPost,card.dataset.accountKind)));
      const more=mount.querySelector("#account-load-more");more.hidden=filtered.length<=accountVisible;
      if(currentSearchCoords&&accountUser)loadVisibleRouteMetrics(visible.filter(p=>p.kind==="service").slice(0,5));
    }
    async function loadVisibleRouteMetrics(services){
      if(!accountClient||!currentSearchCoords||!services.length)return;
      const origin=currentSearchCoords,originKey=origin.latitude.toFixed(3)+","+origin.longitude.toFixed(3);
      await Promise.all(services.map(async service=>{
        const node=mount.querySelector('[data-route-service="'+CSS.escape(String(service.id))+'"]');if(!node)return;
        const cacheKey=String(service.id)+"@"+originKey,cached=routeMetricsCache.get(cacheKey);
        if(cached&&cached.expires>Date.now()){node.textContent=cached.label;return;}
        node.textContent="Calculating road distance and ETA…";
        try{
          const {data,error}=await accountClient.functions.invoke("dla-route-metrics",{body:{service_id:service.id,origin_lat:origin.latitude,origin_lng:origin.longitude}});
          if(error)throw error;
          if(!data||!Number.isFinite(Number(data.distance_km))||!Number.isFinite(Number(data.duration_minutes)))throw new Error("Route data unavailable");
          const km=Number(data.distance_km).toFixed(1),mins=Math.max(1,Math.round(Number(data.duration_minutes)));
          const eta=mins<60?"about "+mins+" min":"about "+Math.floor(mins/60)+" hr "+(mins%60?mins%60+" min":"");
          const label="Road route: "+km+" km · "+eta;
          routeMetricsCache.set(cacheKey,{label,expires:Date.now()+60000});
          const current=mount.querySelector('[data-route-service="'+CSS.escape(String(service.id))+'"]');if(current)current.textContent=label;
        }catch(error){const current=mount.querySelector('[data-route-service="'+CSS.escape(String(service.id))+'"]');if(current)current.textContent="Road distance & ETA unavailable";console.warn("DLA routing estimate unavailable:",error?.message||error);}
      }));
    }
    function showAccountDetail(id,kind){
      const post=accountPosts.find(p=>String(p.id)===String(id)&&p.kind===kind);if(!post)return;
      const panel=mount.querySelector("#account-detail-panel");
      panel.hidden=false;panel.innerHTML='<button type="button" class="account-detail-close" aria-label="Close details">×</button><span class="account-post-type '+(kind==="service"?"is-service":"is-job")+'">'+(kind==="service"?"Service Offered":"Job Request")+'</span><h2>'+accountSafe(post.title)+'</h2><p>'+accountSafe(post.description||"No additional description provided.")+'</p><div class="account-detail-meta"><span>Category: '+accountSafe(post.category||"Daily Life Assistance")+'</span><span>Location: '+accountSafe([post.location_name,post.country].filter(Boolean).join(", ")||"Not specified")+'</span><span>Posted: '+accountSafe(post.dateLabel)+'</span>'+(post.priceLabel?'<span>Budget / Price: '+accountSafe(post.priceLabel)+'</span>':"")+'</div><small>Contact and booking actions will be connected as the DLA booking and messaging features are built.</small>';
      panel.querySelector(".account-detail-close").addEventListener("click",()=>{panel.hidden=true;});
      panel.scrollIntoView({behavior:"smooth",block:"start"});
    }
    async function loadAccountPosts(){
      const grid=mount.querySelector("#account-post-grid");if(!accountClient){grid.innerHTML='<div class="account-feed-empty"><strong>Connect Supabase to load posts</strong><p>Published services and job requests will appear here once the database is connected.</p></div>';mount.querySelector("#account-feed-count").textContent="Post feed unavailable";return;}
      const keyword=form.elements.service.value.trim();
      const [jobs,services]=await Promise.all([
        accountClient.from("dla_jobs").select("id,title,description,category,budget,currency,location_name,country,created_at").eq("status","open").order("created_at",{ascending:false}).limit(500),
        accountClient.rpc("dla_find_nearby_services",{p_lat:currentSearchCoords?.latitude??null,p_lng:currentSearchCoords?.longitude??null,p_category:selectedFavoriteCategory||null,p_keyword:keyword||null,p_limit:500})
      ]);
      const jobPosts=(jobs.data||[]).map(p=>({...p,kind:"job",dateLabel:p.created_at?new Intl.DateTimeFormat(undefined,{day:"numeric",month:"short",year:"numeric"}).format(new Date(p.created_at)):"Recently posted",priceLabel:p.budget?new Intl.NumberFormat(undefined,{style:"currency",currency:p.currency||"USD",maximumFractionDigits:0}).format(Number(p.budget)):""}));
      const servicePosts=(services.data||[]).map(p=>({...p,kind:"service",dateLabel:p.created_at?new Intl.DateTimeFormat(undefined,{day:"numeric",month:"short",year:"numeric"}).format(new Date(p.created_at)):"Recently posted",priceLabel:p.price?new Intl.NumberFormat(undefined,{style:"currency",currency:p.currency||"USD",maximumFractionDigits:0}).format(Number(p.price)):""}));
      accountPosts=[...servicePosts,...jobPosts];
      if(jobs.error)console.warn("DLA job posts unavailable:",jobs.error.message);
      if(services.error)console.warn("Nearby service discovery unavailable. Apply the Find Services GPS migration:",services.error.message);
      renderAccountPosts();
    }
    mount.querySelector("#account-load-more").addEventListener("click",()=>{accountVisible+=10;renderAccountPosts();});
    loadServiceCategories().then(()=>loadAccountPosts()).catch(error=>console.warn("Could not initialize Find Services:",error));
    function updateAccountWelcome(user){
      const heading=mount.querySelector("#account-welcome-title");
      if(!heading)return;
      const parts=new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Dhaka",hour:"numeric",hourCycle:"h23"}).formatToParts(new Date());
      const hour=Number(parts.find(part=>part.type==="hour")?.value??0);
      const greeting=hour<12?"Good Morning":hour<17?"Good Afternoon":"Good Evening";
      const metadataName=user?.user_metadata?.full_name||user?.user_metadata?.name||user?.email?.split("@")[0]||"there";
      heading.textContent=greeting+", "+metadataName+"!";
    }
    function setAccountState(user){accountUser=user||null;const signed=!!user;const route=location.hash.replace(/^#/,"").split("?")[0].toLowerCase();const authRoute=route==="login"||route==="signup";const profileRoute=route==="my-profile"&&signed;const settingsRoute=route==="account-settings"&&signed;const serviceRoute=route==="offer-service"&&signed;const myServicesRoute=route==="my-services"&&signed;accountHome.hidden=!signed||authRoute||profileRoute||settingsRoute||serviceRoute||myServicesRoute;profilePage.hidden=!signed||!profileRoute;settingsPage.hidden=!signed||!settingsRoute;homePage.hidden=authRoute||signed||route==="find-jobs"||profileRoute||settingsRoute||serviceRoute||myServicesRoute;jobsPage.hidden=authRoute||route!=="find-jobs";moveSearchForAccount(signed);setServiceVisibility(route,signed);if(signed){updateAccountWelcome(user);if(!accountPosts.length)loadAccountPosts();if(profileRoute)fillPersonalProfile(user);if(settingsRoute)fillSettings(user);}}

    function fillPersonalProfile(user){
      if(!user||!profilePage)return;
      const meta=user.user_metadata||{},name=String(meta.full_name||meta.name||"").trim().split(" ").filter(Boolean);
      const form=profilePage.querySelector("#dla-personal-form");
      if(!form)return;
      form.elements.first_name.value=meta.first_name||name[0]||"";
      form.elements.last_name.value=meta.last_name||(name.length>1?name.slice(1).join(" "):"");
      form.elements.phone.value=meta.phone||user.phone||"";
      form.elements.email.value=user.email||"";
    }
    function setProfileStatus(id,message,isError=false){const node=profilePage.querySelector("#"+id);if(node){node.textContent=message;node.style.color=isError?"#B54747":"#0877A5";}}
    profilePage.querySelectorAll("[data-profile-tab]").forEach(tab=>tab.addEventListener("click",()=>{
      const key=tab.dataset.profileTab;
      profilePage.querySelectorAll("[data-profile-tab]").forEach(item=>{const active=item===tab;item.classList.toggle("is-active",active);item.setAttribute("aria-selected",String(active));});
      profilePage.querySelectorAll("[data-profile-panel]").forEach(panel=>{const active=panel.dataset.profilePanel===key;panel.hidden=!active;panel.classList.toggle("is-active",active);});
      stopSelfieCamera();
    }));
    profilePage.querySelector("#dla-personal-form").addEventListener("submit",async event=>{
      event.preventDefault();
      const form=event.currentTarget,button=form.querySelector('[type="submit"]'),fd=new FormData(form);
      const first=String(fd.get("first_name")||"").trim(),last=String(fd.get("last_name")||"").trim(),email=String(fd.get("email")||"").trim(),phone=String(fd.get("phone")||"").trim(),emailChanged=email!==accountUser?.email;
      if(!accountClient){setProfileStatus("dla-personal-status","Supabase is not connected. Your details cannot be saved yet.",true);return;}
      button.disabled=true;button.textContent="Saving…";setProfileStatus("dla-personal-status","");
      try{
        const update={data:{...(accountUser?.user_metadata||{}),first_name:first,last_name:last,full_name:[first,last].filter(Boolean).join(" "),phone}};
        if(email&&emailChanged)update.email=email;
        const {data,error}=await accountClient.auth.updateUser(update);
        if(error)throw error;
        accountUser=data.user||accountUser;window.DLA_CURRENT_USER=accountUser;
        const profileSync=await accountClient.from("dla_profiles").update({first_name:first,last_name:last,full_name:[first,last].filter(Boolean).join(" "),phone,...(accountUser.user_metadata?.country?{country:String(accountUser.user_metadata.country)}:{}),language_code:localStorage.getItem("dla-language")||"en",updated_at:new Date().toISOString()}).eq("user_id",accountUser.id);
        if(profileSync.error)throw profileSync.error;
        window.dispatchEvent(new CustomEvent("dla:auth-state",{detail:{user:accountUser}}));
        setProfileStatus("dla-personal-status",emailChanged?"Profile details saved. Check your new email address to confirm the email change.":"Your personal details have been saved.");
      }catch(error){setProfileStatus("dla-personal-status",error.message||"Could not save your details.",true);}
      finally{button.disabled=false;button.innerHTML='Save Personal Details <span>→</span>';}
    });
    const verificationBucket="dla-private-verification";
    let selfieStream=null,selfieBlob=null;
    const selfieVideo=profilePage.querySelector("#dla-selfie-video"),selfiePreview=profilePage.querySelector("#dla-selfie-preview"),cameraPlaceholder=profilePage.querySelector("#dla-camera-placeholder");
    function stopSelfieCamera(){if(selfieStream){selfieStream.getTracks().forEach(track=>track.stop());selfieStream=null;}if(selfieVideo){selfieVideo.pause();selfieVideo.srcObject=null;selfieVideo.hidden=true;}const capture=profilePage.querySelector("#dla-camera-capture");if(capture)capture.disabled=true;}
    profilePage.querySelector("#dla-camera-start").addEventListener("click",async()=>{
      const status=profilePage.querySelector("#dla-camera-status");
      if(!navigator.mediaDevices?.getUserMedia){status.textContent="Live camera is unavailable. Open DLA using a secure HTTPS connection and a supported browser.";return;}
      try{
        stopSelfieCamera();selfieBlob=null;selfiePreview.hidden=true;
        selfieStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:1280},height:{ideal:960}},audio:false});
        selfieVideo.srcObject=selfieStream;selfieVideo.hidden=false;cameraPlaceholder.hidden=true;
        await selfieVideo.play();profilePage.querySelector("#dla-camera-capture").disabled=false;
        status.textContent="Camera is active. Center your face and select Capture Selfie.";
      }catch(error){status.textContent=error.name==="NotAllowedError"?"Camera permission was denied. Allow camera access in your browser settings.":"Could not start the camera. Check that no other app is using it.";stopSelfieCamera();}
    });
    profilePage.querySelector("#dla-camera-capture").addEventListener("click",()=>{
      if(!selfieStream||!selfieVideo.videoWidth)return;
      const canvas=profilePage.querySelector("#dla-selfie-canvas");canvas.width=selfieVideo.videoWidth;canvas.height=selfieVideo.videoHeight;
      const ctx=canvas.getContext("2d");ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.drawImage(selfieVideo,0,0,canvas.width,canvas.height);
      canvas.toBlob(blob=>{if(!blob)return;selfieBlob=new File([blob],"live-selfie.jpg",{type:"image/jpeg"});selfiePreview.src=URL.createObjectURL(blob);selfiePreview.hidden=false;selfieVideo.hidden=true;cameraPlaceholder.hidden=true;stopSelfieCamera();profilePage.querySelector("#dla-camera-retake").hidden=false;profilePage.querySelector("#dla-camera-status").textContent="Selfie captured. You can retake it before submitting.";}, "image/jpeg",.9);
    });
    profilePage.querySelector("#dla-camera-retake").addEventListener("click",()=>{selfieBlob=null;selfiePreview.hidden=true;cameraPlaceholder.hidden=false;profilePage.querySelector("#dla-camera-retake").hidden=true;profilePage.querySelector("#dla-camera-status").textContent="Select Start Camera to take a new selfie.";});
    profilePage.querySelectorAll('input[type="file"]').forEach(input=>input.addEventListener("change",()=>{
      const file=input.files?.[0],label=input.closest(".dla-upload-card")?.querySelector(".dla-file-name");
      if(label)label.textContent=file?file.name:"Choose file";
      if(file&&(file.size>8*1024*1024||!["image/jpeg","image/png","application/pdf"].includes(file.type))){input.value="";if(label)label.textContent="Choose a JPG, PNG or PDF up to 8 MB";setProfileStatus(input.closest("#dla-id-form")?"dla-id-status":"dla-address-status","Please choose a JPG, PNG or PDF file smaller than 8 MB.",true);if(label)label.textContent="Choose a valid file";return;}
      setProfileStatus(input.closest("#dla-id-form")?"dla-id-status":"dla-address-status","");
    }));
    async function uploadPrivateFile(file,folder){
      if(!file||file.size>8*1024*1024||!["image/jpeg","image/png","application/pdf"].includes(file.type))throw new Error("Choose a JPG, PNG or PDF file smaller than 8 MB.");
      const ext=file.type==="application/pdf"?"pdf":file.type==="image/png"?"png":"jpg";
      const path=accountUser.id+"/"+folder+"/"+crypto.randomUUID()+"."+ext;
      const {error}=await accountClient.storage.from(verificationBucket).upload(path,file,{upsert:false,contentType:file.type});
      if(error)throw error;
      return path;
    }
    async function submitVerification(form,type,statusId,buttonLabel,metadata,files){
      const button=form.querySelector('[type="submit"]');button.disabled=true;button.textContent="Submitting securely…";setProfileStatus(statusId,"");
      const uploaded=[];
      try{
        if(!accountClient||!accountUser)throw new Error("Please sign in again before submitting verification.");
        for(const item of files){uploaded.push(await uploadPrivateFile(item.file,item.folder));}
        const {error}=await accountClient.from("dla_verification_submissions").insert({user_id:accountUser.id,verification_type:type,details:metadata,file_paths:uploaded});
        if(error)throw error;
        setProfileStatus(statusId,"Your "+(type==="identity"?"ID":"address")+" verification has been submitted securely and is pending review.");
        form.reset();form.querySelectorAll(".dla-file-name").forEach(node=>node.textContent="Choose file");
        if(type==="identity"){selfieBlob=null;selfiePreview.hidden=true;cameraPlaceholder.hidden=false;profilePage.querySelector("#dla-camera-retake").hidden=true;profilePage.querySelector("#dla-camera-status").textContent="A new live selfie is required for the next submission.";}
      }catch(error){
        if(uploaded.length){try{await accountClient.storage.from(verificationBucket).remove(uploaded);}catch(cleanupError){console.warn("Could not clean up incomplete verification uploads",cleanupError);}}
        const message=error.message||"Verification could not be submitted.";
        setProfileStatus(statusId,message.includes("Bucket not found")||message.includes("does not exist")||message.includes("relation")?"Verification storage is not configured yet. Run supabase/profile-verification.sql in the Supabase SQL Editor, then try again.":message,true);
      }finally{button.disabled=false;button.textContent=buttonLabel;}
    }
    profilePage.querySelector("#dla-id-form").addEventListener("submit",event=>{
      event.preventDefault();const form=event.currentTarget,fd=new FormData(form);
      if(!selfieBlob){setProfileStatus("dla-id-status","Please start the live camera and capture your selfie before submitting.",true);return;}
      submitVerification(form,"identity","dla-id-status","Submit ID Verification →",{document_type:fd.get("document_type"),document_number:fd.get("document_number")},[{file:fd.get("id_front"),folder:"identity-front"},{file:fd.get("id_back"),folder:"identity-back"},{file:selfieBlob,folder:"live-selfie"}]);
    });
    profilePage.querySelector("#dla-address-form").addEventListener("submit",event=>{
      event.preventDefault();const form=event.currentTarget,fd=new FormData(form),address={};
      ["address_line1","address_line2","city","postcode","country","proof_type"].forEach(key=>address[key]=fd.get(key));
      submitVerification(form,"address","dla-address-status","Submit Address Verification →",address,[{file:fd.get("address_document"),folder:"address-proof"}]);
    });
    window.addEventListener("beforeunload",stopSelfieCamera);
    function fillSettings(user){
      const email= settingsPage.querySelector("#dla-settings-email");
      if(email)email.value=user?.email||"";
      settingsPage.querySelectorAll("[data-notification-pref]").forEach(input=>{
        const key="dla-notification-"+input.dataset.notificationPref;
        const saved=localStorage.getItem(key);
        input.checked=saved===null?input.dataset.notificationPref!=="announcements":saved==="true";
      });
      const language=settingsPage.querySelector("#dla-settings-language");
      if(language)language.value=localStorage.getItem("dla-language")||"en";
    }
    settingsPage.querySelectorAll("[data-notification-pref]").forEach(input=>input.addEventListener("change",()=>{
      localStorage.setItem("dla-notification-"+input.dataset.notificationPref,String(input.checked));
      settingsPage.querySelector("#dla-notification-status").textContent="Notification preference saved on this device.";
    }));
    settingsPage.querySelector("#dla-password-form").addEventListener("submit",async event=>{
      event.preventDefault();
      const form=event.currentTarget,fd=new FormData(form),password=String(fd.get("new_password")||""),confirm=String(fd.get("confirm_password")||""),button=form.querySelector('[type="submit"]');
      const status=settingsPage.querySelector("#dla-password-status");
      if(password.length<8){status.textContent="Use a password with at least 8 characters.";return;}
      if(password!==confirm){status.textContent="The passwords do not match.";return;}
      if(!accountClient){status.textContent="Account service is unavailable. Please try again later.";return;}
      button.disabled=true;button.textContent="Updating…";status.textContent="";
      try{const {error}=await accountClient.auth.updateUser({password});if(error)throw error;form.reset();status.textContent="Your password has been updated.";}
      catch(error){status.textContent=error.message||"Could not update your password.";}
      finally{button.disabled=false;button.innerHTML="Update Password <span>→</span>";}
    });
    settingsPage.querySelector("#dla-settings-language").addEventListener("change",event=>{
      const code=event.currentTarget.value;localStorage.setItem("dla-language",code);
      if(accountClient&&accountUser)accountClient.from("dla_profiles").update({language_code:code,updated_at:new Date().toISOString()}).eq("user_id",accountUser.id).then(({error})=>{if(error)console.warn("Could not sync profile language:",error);});
      window.dispatchEvent(new CustomEvent("dla:language-change",{detail:{code}}));
      const note=settingsPage.querySelector("#dla-language-status");if(note)note.textContent="Language preference saved on this device. Interface translations appear where available.";
    });

    window.addEventListener("dla:auth-state",e=>setAccountState(e.detail?.user||null));
    if(window.DLA_CURRENT_USER)setAccountState(window.DLA_CURRENT_USER);

    let jobsInitialized=false,jobsMap=null,allJobs=[],jobMarkers=new Map();
    const safeText=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const showRoute=()=>{const route=location.hash.replace(/^#/,"").split("?")[0].toLowerCase();const isAuth=route==="login"||route==="signup";const isJobs=route==="find-jobs";const isProfile=route==="my-profile"&&!!accountUser;const isSettings=route==="account-settings"&&!!accountUser;const isOffer=route==="offer-service"&&!!accountUser;const isMyServices=route==="my-services"&&!!accountUser;jobsPage.hidden=isAuth||!isJobs;homePage.hidden=isAuth||!!accountUser||isJobs||isProfile||isSettings||isOffer||isMyServices;accountHome.hidden=isAuth||!accountUser||isJobs||isProfile||isSettings||isOffer||isMyServices;profilePage.hidden=!isProfile;settingsPage.hidden=!isSettings;setServiceVisibility(route,!!accountUser);if(isProfile)fillPersonalProfile(accountUser);if(isSettings)fillSettings(accountUser);if(isJobs&&!jobsInitialized){jobsInitialized=true;initJobs();}if(isJobs&&jobsMap)setTimeout(()=>jobsMap.invalidateSize(),120);};
    window.addEventListener("hashchange",showRoute);showRoute();
    async function initJobs(){
      const list=mount.querySelector("#jobs-list"),count=mount.querySelector("#jobs-result-count"),mapCount=mount.querySelector("#jobs-map-total");
      const client=cmsConfig.url&&cmsConfig.anonKey&&window.supabase?window.dlaGetClient():null;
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

    form.addEventListener("submit",e=>{e.preventDefault();accountVisible=10;loadAccountPosts();});
    form.elements.service.addEventListener("input",()=>{accountVisible=10;clearTimeout(discoveryReloadTimer);discoveryReloadTimer=setTimeout(loadAccountPosts,300);});
    form.elements.location.addEventListener("input",()=>{accountVisible=10;renderAccountPosts();});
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
        stopLiveTracking(false);currentSearchCoords=null;routeMetricsCache.clear();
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

    const liveTrackingButton=form.querySelector(".location-live-toggle");
    function stopLiveTracking(showMessage=true){
      if(liveTrackingWatchId!==null){navigator.geolocation.clearWatch(liveTrackingWatchId);liveTrackingWatchId=null;}
      if(liveTrackingButton){liveTrackingButton.setAttribute("aria-pressed","false");liveTrackingButton.textContent="◎ Live Tracking: Off";}
      if(showMessage)feedback.textContent="Live tracking stopped. Your last detected location is still available for this search.";
    }
    function applyLivePosition(position){
      const {latitude,longitude}=position.coords;
      currentSearchCoords={latitude,longitude};
      locationInput.value="Live GPS location";
      locationInput.setAttribute("readonly","");
      changeLocation.textContent="Change";
      feedback.textContent="Live GPS is updating while this page remains open. Road distance and ETA refresh periodically.";
      const now=Date.now();
      if(now-lastLiveRefreshAt>12000){lastLiveRefreshAt=now;loadAccountPosts();}
    }
    liveTrackingButton?.addEventListener("click",()=>{
      if(liveTrackingWatchId!==null){stopLiveTracking();return;}
      if(!navigator.geolocation){feedback.textContent="Live GPS tracking is not available in this browser.";return;}
      liveTrackingButton.disabled=true;feedback.textContent="Requesting GPS permission to start live tracking…";
      liveTrackingWatchId=navigator.geolocation.watchPosition(position=>{
        applyLivePosition(position);
        if(liveTrackingButton){liveTrackingButton.disabled=false;liveTrackingButton.setAttribute("aria-pressed","true");liveTrackingButton.textContent="◎ Live Tracking: On";}
      },error=>{
        stopLiveTracking(false);
        feedback.textContent=error.code===1?"Location permission was denied. Live tracking was not started.":"Live GPS signal was lost. Tracking has been stopped.";
        if(liveTrackingButton)liveTrackingButton.disabled=false;
      },{enableHighAccuracy:true,timeout:20000,maximumAge:5000});
    });
    window.addEventListener("beforeunload",()=>{if(liveTrackingWatchId!==null)navigator.geolocation.clearWatch(liveTrackingWatchId);});
    form.querySelector(".location-detect").addEventListener("click", () => {
      stopLiveTracking(false);
      if (!navigator.geolocation) {
        feedback.textContent = "Location detection is not available in this browser. Please enter your area.";
        return;
      }
      feedback.textContent = "Finding your current location…";
      navigator.geolocation.getCurrentPosition(async position => {
        const { latitude, longitude } = position.coords;
        currentSearchCoords={latitude,longitude};
        try {
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
          if (!response.ok) throw new Error("Address lookup failed");
          const data = await response.json();
          const address = data.address || {};
          const area = [address.suburb, address.neighbourhood, address.city_district, address.city, address.town, address.county].find(Boolean);
          locationInput.value = area || data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          locationInput.setAttribute("readonly", "");
          changeLocation.textContent = "Change";
          feedback.textContent = "Location detected. Straight-line distance is shown immediately; road distance and ETA are requested separately.";
          loadAccountPosts();
        } catch {
          locationInput.value = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          locationInput.setAttribute("readonly", "");
          changeLocation.textContent = "Change";
          feedback.textContent = "Location detected. Straight-line distance is shown immediately; road distance and ETA are requested separately.";
          loadAccountPosts();
        }
      }, error => {
        feedback.textContent = error.code === 1 ? "Location permission was not allowed. Please enter your area manually." : "We couldn't detect your location. Please enter your area manually.";
      }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });


  }).catch(err => { mount.innerHTML = '<div class="load-error">We could not load this page. Please refresh and try again.</div>'; console.error(err); });
})();
