(() => {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const loginView=$("#login-view"),appView=$("#app-view"),notice=$("#global-notice");
let db=null,editingCategory=null,editingLanguage=null,mediaTarget=null;
const slots=[["hero-cover","Main hero image","Large homepage hero background","1920 × 1080 px","16:9 landscape · JPG/WebP · keep the main subject near the centre"],["hero-post-service","Post your service","Left hero action card","1200 × 800 px","3:2 landscape · JPG/WebP · keep the left 55% clear for text; place the subject on the right"],["hero-book-service","Book a service","Left hero action card","1200 × 800 px","3:2 landscape · JPG/WebP · keep the left 55% clear for text; place the subject on the right"],["hero-book-assistant","Book an assistant","Left hero action card","1200 × 800 px","3:2 landscape · JPG/WebP · keep the left 55% clear for text; place the subject on the right"]];
const say=(message,error=false)=>{notice.hidden=false;notice.textContent=message;notice.style.background=error?"#fff0ef":"#eaf7ef";notice.style.color=error?"#a43f38":"#176a49";};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const config=window.DLA_SUPABASE_CONFIG||{};
function needConfig(){return !config.url||!config.anonKey||!window.supabase;}
function showApp(user){loginView.hidden=true;appView.hidden=false;$("#admin-email").textContent=user.email||"Administrator";loadAll();}
async function start(){
  $("#login-notice").textContent="Connecting securely to DLA...";
  if(needConfig()){
    $("#login-notice").textContent="Supabase client/config was not loaded. Refresh the page; if this continues, check the Supabase CDN connection and config/supabase.js.";
    return;
  }
  db=window.supabase.createClient(config.url,config.anonKey,{auth:{storageKey:"dla-admin-auth-v1",persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
  const sessionCheck=await Promise.race([
    db.auth.getSession(),
    new Promise((_,reject)=>setTimeout(()=>reject(new Error("Supabase session check timed out. Please reload the page; if it repeats, check browser privacy extensions or blocked storage.")),10000))
  ]);
  const {data:{session},error}=sessionCheck;
  if(error) throw error;
  if(session){
    const {data:allowed,error:roleError}=await db.from("dla_admins").select("user_id").eq("user_id",session.user.id).maybeSingle();
    if(roleError) throw roleError;
    if(allowed) showApp(session.user);
    else { await db.auth.signOut(); $("#login-notice").textContent="Signed in, but this account is not authorized as a DLA administrator."; }
  } else {
    $("#login-notice").textContent="Supabase connected. Sign in with your authorized DLA administrator account.";
  }
  db.auth.onAuthStateChange((event,sessionNow)=>{
    if(event==="SIGNED_IN" && sessionNow) {
      db.from("dla_admins").select("user_id").eq("user_id",sessionNow.user.id).maybeSingle()
        .then(({data,error})=>{if(error) say("Could not verify administrator access: "+error.message,true); else if(data) showApp(sessionNow.user); else {db.auth.signOut();$("#login-notice").textContent="This account does not have DLA administrator permission.";}})
    }
    if(event==="SIGNED_OUT"){appView.hidden=true;loginView.hidden=false;}
  });
}
$("#login-form").addEventListener("submit",async e=>{e.preventDefault();if(needConfig())return;if(!db){$("#login-notice").textContent="Supabase is still connecting. Please refresh and try again.";return;}const f=new FormData(e.currentTarget);const {data,error}=await db.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});if(error){$("#login-notice").textContent=error.message;return;}const {data:admin,error:roleError}=await db.from("dla_admins").select("user_id").eq("user_id",data.user.id).maybeSingle();if(roleError||!admin){await db.auth.signOut();$("#login-notice").textContent="This account does not have DLA administrator permission.";return;}showApp(data.user);});
$("#logout").addEventListener("click",async()=>{await db.auth.signOut();location.reload();});
const serviceViews=["find-services","post-request","offer-service","my-services","my-bookings"];
const viewTitles={overview:"Overview",categories:"Header categories",languages:"Languages",media:"Image library",content:"Site content","find-services":"Find Services","post-request":"Post a Request","offer-service":"Offer a Service","my-services":"My Services","my-bookings":"My Bookings"};
function navigate(view){
 $(".view").forEach(v=>v.hidden=v.id!=="view-"+view);
 if(view==="find-services")loadServiceCategories();
 $$(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 $$(".side-sublink").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
 const inServiceGroup=serviceViews.includes(view);
 $("#service-menu-group").classList.toggle("group-active",inServiceGroup);
 if(inServiceGroup){$("#service-submenu").hidden=false;$("#service-menu-toggle").setAttribute("aria-expanded","true");}
 $("#page-title").textContent=viewTitles[view]||"Overview";
 if(view==="offer-service") loadServices();
}
$$(".side-link[data-view]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));
$$(".side-sublink").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));
$("#service-menu-toggle").addEventListener("click",()=>{
 const submenu=$("#service-submenu"),open=submenu.hidden;
 submenu.hidden=!open;$("#service-menu-toggle").setAttribute("aria-expanded",String(open));
});
$$("[data-jump]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.jump)));
async function loadAll(){await Promise.all([loadCategories(),loadLanguages(),loadMedia(),loadContent()]);}
async function fetchRows(table,order="sort_order"){const {data,error}=await db.from(table).select("*").order(order,{ascending:true});if(error)throw error;return data||[];}
async function loadCategories(){try{const rows=await fetchRows("dla_categories");$("#stat-categories").textContent=rows.filter(x=>x.is_active).length;$("#category-list").innerHTML=rows.length?rows.map(x=>`<div class="data-row"><span class="mini-icon">${esc(x.icon||"◈")}</span><div class="row-main"><b>${esc(x.name)}</b><small>${esc(x.description||x.href||"")}</small></div><span class="status ${x.is_active?"":"off"}">${x.is_active?"Visible":"Hidden"}</span><div class="row-actions"><button class="small-btn" data-edit-cat="${x.id}">Edit</button><button class="small-btn danger" data-delete-cat="${x.id}">Delete</button></div></div>`).join(""):'<div class="empty">No categories yet. Add your first category.</div>';$$("[data-edit-cat]").forEach(b=>b.onclick=()=>editCategory(rows.find(x=>x.id===b.dataset.editCat)));$$("[data-delete-cat]").forEach(b=>b.onclick=()=>removeRow("dla_categories",b.dataset.deleteCat,loadCategories));}catch(e){say("Could not load categories: "+e.message,true);}}
function editCategory(row){editingCategory=row||null;const f=$("#category-form");f.reset();$("#category-dialog-title").textContent=row?"Edit category":"Add category";for(const k of ["id","name","description","icon","href","sort_order","is_active"])if(row&&f.elements[k])f.elements[k].type==="checkbox"?f.elements[k].checked=row[k]:f.elements[k].value=row[k]??"";if(!row){f.elements.sort_order.value="0";f.elements.href.value="#services";f.elements.is_active.checked=true;}$("#category-dialog").showModal();}
$("#add-category").onclick=()=>editCategory(null);$("#category-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));d.is_active=f.elements.is_active.checked;d.sort_order=Number(d.sort_order)||0;delete d.id;const q=editingCategory?db.from("dla_categories").update(d).eq("id",editingCategory.id):db.from("dla_categories").insert(d);const {error}=await q;if(error){say(error.message,true);return;}$("#category-dialog").close();say("Category saved.");loadCategories();};
let editingServiceCategory=null;
async function loadServiceCategories(){
 try{
  const {data:rows,error}=await db.from("dla_service_categories").select("*").order("sort_order",{ascending:true}).order("name",{ascending:true});
  if(error)throw error;
  $("#service-category-list").innerHTML=rows.length?rows.map(x=>'<div class="data-row"><span class="mini-icon">'+esc(x.icon||"◈")+'</span><div class="row-main"><b>'+esc(x.name)+'</b><small>'+esc(x.description||"")+'</small></div><span class="status '+(x.is_active?"":"off")+'">'+(x.is_active?"Active":"Disabled")+'</span><span class="status '+(x.is_featured?"":"off")+'">'+(x.is_featured?"Featured":"Not featured")+'</span><div class="row-actions"><button class="small-btn" data-edit-service-category="'+x.id+'">Edit</button><button class="small-btn danger" data-delete-service-category="'+x.id+'">Delete</button></div></div>').join(""):'<div class="empty">No service categories yet.</div>';
  $("[data-edit-service-category]").forEach(b=>b.onclick=()=>editServiceCategory(rows.find(x=>x.id===b.dataset.editServiceCategory)));
  $("[data-delete-service-category]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this service category? Existing service posts are retained."))return;const {error}=await db.from("dla_service_categories").update({is_active:false,is_featured:false,updated_at:new Date().toISOString()}).eq("id",b.dataset.deleteServiceCategory);if(error)say(error.message,true);else{say("Service category disabled. Existing service records are preserved.");loadServiceCategories();}});
 }catch(e){say("Could not load service categories. Apply the Find Services GPS migration: "+e.message,true);}
}
function editServiceCategory(row){
 editingServiceCategory=row||null;const f=$("#service-category-form");f.reset();$("#service-category-dialog-title").textContent=row?"Edit service category":"Add service category";
 for(const k of ["name","description","icon","sort_order","is_active","is_featured"])if(row&&f.elements[k])f.elements[k].type==="checkbox"?f.elements[k].checked=!!row[k]:f.elements[k].value=row[k]??"";
 if(!row){f.elements.sort_order.value="0";f.elements.is_active.checked=true;f.elements.is_featured.checked=true;}
 $("#service-category-dialog").showModal();
}
$("#add-service-category").onclick=()=>editServiceCategory(null);
$("#service-category-form").onsubmit=async e=>{
 e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));delete d.id;d.is_active=f.elements.is_active.checked;d.is_featured=f.elements.is_featured.checked;d.sort_order=Number(d.sort_order)||0;
 const previousName=editingServiceCategory?.name;
 const q=editingServiceCategory?db.from("dla_service_categories").update({...d,updated_at:new Date().toISOString()}).eq("id",editingServiceCategory.id):db.from("dla_service_categories").insert(d);
 const {error}=await q;if(error){say(error.message,true);return;}
 if(previousName&&previousName!==d.name){const renamed=await db.from("dla_services").update({category:d.name}).eq("category",previousName);if(renamed.error){say("Category saved, but existing service labels could not be updated: "+renamed.error.message,true);}}
 $("#service-category-dialog").close();say("Service category saved. Website form and discovery cards now use this list.");loadServiceCategories();
};
$("[data-service-category-close]").onclick=()=>$("#service-category-dialog").close();
async function loadLanguages(){try{const {data:rows,error}=await db.from("dla_languages").select("*").order("name",{ascending:true});if(error)throw error;$("#stat-languages").textContent=rows.filter(x=>x.is_active).length;$("#language-list").innerHTML=rows.length?rows.map(x=>`<div class="data-row"><div class="row-main"><b>${esc(x.name)} ${x.is_default?'<span class="status">Default</span>':""}</b><small>${esc(x.native_name||x.code)} · ${esc(x.code)}</small></div><span class="status ${x.is_active?"":"off"}">${x.is_active?"Enabled":"Disabled"}</span><div class="row-actions"><button class="small-btn" data-edit-lang="${x.id}">Edit</button><button class="small-btn danger" data-delete-lang="${x.id}">Delete</button></div></div>`).join(""):'<div class="empty">Add the languages your website should support.</div>';$$("[data-edit-lang]").forEach(b=>b.onclick=()=>editLanguage(rows.find(x=>x.id===b.dataset.editLang)));$$("[data-delete-lang]").forEach(b=>b.onclick=()=>removeRow("dla_languages",b.dataset.deleteLang,loadLanguages));}catch(e){say("Could not load languages: "+e.message,true);}}
function editLanguage(row){editingLanguage=row||null;const f=$("#language-form");f.reset();$("#language-dialog-title").textContent=row?"Edit language":"Add language";for(const k of ["id","name","code","native_name","is_active","is_default"])if(row&&f.elements[k])f.elements[k].type==="checkbox"?f.elements[k].checked=row[k]:f.elements[k].value=row[k]??"";if(!row){f.elements.is_active.checked=true;}$("#language-dialog").showModal();}
$("#add-language").onclick=()=>editLanguage(null);$("#language-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));d.is_active=f.elements.is_active.checked;d.is_default=f.elements.is_default.checked;delete d.id;const {error}=await db.from("dla_languages").upsert(editingLanguage?{...d,id:editingLanguage.id}:d);if(error){say(error.message,true);return;}if(d.is_default)await db.from("dla_languages").update({is_default:false}).neq("code",d.code);$("#language-dialog").close();say("Language settings saved.");loadLanguages();};
$$("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
async function removeRow(table,id,refresh){if(!confirm("Delete this item?"))return;const {error}=await db.from(table).delete().eq("id",id);if(error)say(error.message,true);else{say("Item deleted.");refresh();}}
async function loadMedia(){try{const {data,error}=await db.from("dla_media").select("*").order("slot");if(error)throw error;$("#stat-media").textContent=data.length;const bySlot=Object.fromEntries(data.map(x=>[x.slot,x]));$("#media-list").innerHTML=slots.map(([key,title,desc,dims,guidance])=>{const item=bySlot[key];return `<article class="media-card"><div class="media-preview" style="background-image:url('${esc(item?.public_url||"")}')"></div><div class="media-info"><b>${title}</b><small>${desc}</small><div class="media-spec"><strong>Recommended size: ${dims}</strong><span>${guidance}</span></div><button class="primary" data-upload="${key}">${item?"Replace image":"Upload image"}</button></div></article>`}).join("");$$("[data-upload]").forEach(b=>b.onclick=()=>{mediaTarget=b.dataset.upload;$("#media-file").click();});}catch(e){say("Could not load image library: "+e.message,true);}}
$("#media-file").onchange=async e=>{const file=e.target.files[0];if(!file||!mediaTarget)return;if(!file.type.startsWith("image/")||file.size>8*1024*1024){say("Choose an image smaller than 8 MB.",true);return;}const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");const path=mediaTarget+"/"+Date.now()+"."+ext;const {error:uploadError}=await db.storage.from("dla-media").upload(path,file,{upsert:true,contentType:file.type});if(uploadError){say(uploadError.message,true);return;}const {data}=db.storage.from("dla-media").getPublicUrl(path);const {error}=await db.from("dla_media").upsert({slot:mediaTarget,public_url:data.publicUrl,storage_path:path,updated_at:new Date().toISOString()},{onConflict:"slot"});if(error)say(error.message,true);else{say("Image uploaded and published.");loadMedia();}e.target.value="";};
async function loadContent(){try{const {data,error}=await db.from("dla_site_content").select("*");if(error)throw error;const values=Object.fromEntries((data||[]).map(x=>[x.content_key,x.content_value]));const f=$("#content-form");for(const k of Object.keys(values))if(f.elements[k])f.elements[k].value=values[k];}catch(e){say("Could not load site content: "+e.message,true);}}
$("#content-form").onsubmit=async e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget));const rows=Object.entries(values).map(([content_key,content_value])=>({content_key,content_value,published:true}));const {error}=await db.from("dla_site_content").upsert(rows,{onConflict:"content_key"});if(error)say(error.message,true);else say("Homepage content saved.");};

const SERVICE_PAGE_SIZE=25;let servicePage=0,serviceRows=[],serviceProfiles={},serviceFilter="all",serviceSearch="";
const dateText=v=>v?new Intl.DateTimeFormat(undefined,{dateStyle:"medium",timeStyle:"short"}).format(new Date(v)):"—";
const statusLabel=s=>({pending_review:"Pending review",active:"Approved",rejected:"Rejected",draft:"Draft",paused:"Paused",closed:"Closed"})[s]||s||"Unknown";
const statusClass=s=>s==="active"?"approved":s==="pending_review"?"pending":s==="rejected"?"rejected":"neutral";
async function loadServices(){
 try{
  const q=serviceSearch.replace(/[%,()\'"]/g," ").trim();
  const countQuery=(status)=>{let query=db.from("dla_services").select("id",{count:"exact",head:true});if(status)query=query.eq("status",status);return query;};
  const [totalCount,pendingCount,approvedCount,rejectedCount]=await Promise.all([
   countQuery(null),countQuery("pending_review"),countQuery("active"),countQuery("rejected")
  ]);
  for(const result of [totalCount,pendingCount,approvedCount,rejectedCount])if(result.error)throw result.error;
  $("#service-total").textContent=totalCount.count??0;$("#service-pending").textContent=pendingCount.count??0;$("#service-approved").textContent=approvedCount.count??0;$("#service-rejected").textContent=rejectedCount.count??0;
  let providerIds=[];
  if(q){
   const p=await db.from("dla_profiles").select("user_id").or("full_name.ilike.%"+q+"%,phone.ilike.%"+q+"%").limit(250);
   if(p.error)throw p.error;providerIds=(p.data||[]).map(x=>x.user_id);
  }
  let query=db.from("dla_services").select("id,provider_id,title,description,category,skills,experience,service_mode,price,currency,pricing_unit,location_name,country,status,service_images,created_at,updated_at,reviewer_note,reviewed_at,reviewed_by",{count:"exact"}).order("created_at",{ascending:false});
  if(serviceFilter!=="all")query=query.eq("status",serviceFilter);
  if(q){
   const clauses=["title.ilike.%"+q+"%","category.ilike.%"+q+"%"];
   if(/^[0-9a-f-]{36}$/i.test(q)){clauses.push("id.eq."+q,"provider_id.eq."+q);}
   providerIds.forEach(id=>clauses.push("provider_id.eq."+id));
   query=query.or(clauses.join(","));
  }
  const {data:rows,error,count}=await query.range(servicePage*SERVICE_PAGE_SIZE,(servicePage+1)*SERVICE_PAGE_SIZE-1);
  if(error)throw error;
  const ids=[...new Set((rows||[]).map(x=>x.provider_id).filter(Boolean))];
  serviceProfiles={};
  if(ids.length){const p=await db.from("dla_profiles").select("user_id,full_name,first_name,last_name,phone,country,language_code,identity_verification_status,address_verification_status,created_at").in("user_id",ids);if(p.error)throw p.error;(p.data||[]).forEach(x=>serviceProfiles[x.user_id]=x);}
  serviceRows=rows||[];renderServices(count??0);
 }catch(e){$("#service-table-body").innerHTML='<tr><td colspan="6" class="empty">Could not load services: '+esc(e.message)+'</td></tr>';say("Service Management could not load. Confirm the Admin Supervisor Migration has been applied: "+e.message,true);}
}
function renderServices(totalMatching=serviceRows.length){
 const filtered=serviceRows.filter(x=>{
  if(serviceFilter!=="all"&&x.status!==serviceFilter)return false;
  const p=serviceProfiles[x.provider_id]||{},hay=[x.title,x.id,x.provider_id,x.category,p.full_name,p.phone].join(" ").toLowerCase();
  return !serviceSearch||hay.includes(serviceSearch);
 });
 $("#service-table-body").innerHTML=filtered.length?filtered.map(x=>{const p=serviceProfiles[x.provider_id]||{},name=p.full_name||[p.first_name,p.last_name].filter(Boolean).join(" ")||"Name not provided";return '<tr><td><b>'+esc(x.title)+'</b><small>'+esc(x.category||"Uncategorised")+'</small></td><td><b>'+esc(name)+'</b><small class="mono">'+esc(x.provider_id||"No account ID")+'</small></td><td><span class="mono">'+esc(x.id)+'</span><button class="copy-id" data-copy="'+esc(x.id)+'" title="Copy service ID">Copy</button></td><td>'+esc(dateText(x.created_at))+'</td><td><span class="service-status '+statusClass(x.status)+'">'+esc(statusLabel(x.status))+'</span></td><td><button class="small-btn" data-service-edit="'+esc(x.id)+'">Review / Edit</button></td></tr>';}).join(""):'<tr><td colspan="6" class="empty">No services match this filter.</td></tr>';
 $("#service-page-label").textContent="Page "+(servicePage+1)+" · "+totalMatching+" matching services";
 $("#service-prev").disabled=servicePage===0;$("#service-next").disabled=(servicePage+1)*SERVICE_PAGE_SIZE>=totalMatching;
 $$("[data-service-edit]").forEach(b=>b.onclick=()=>openServiceDetail(b.dataset.serviceEdit));
 $$("[data-copy]").forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);say("Service ID copied.");}catch{say("Clipboard access is unavailable.",true);}});
}
async function openServiceDetail(id){
 const row=serviceRows.find(x=>x.id===id);if(!row)return;
 const p=serviceProfiles[row.provider_id]||{},name=p.full_name||[p.first_name,p.last_name].filter(Boolean).join(" ")||"Name not provided";
 const [loc,history]=await Promise.all([
  db.from("dla_service_private_locations").select("*").eq("service_id",id).maybeSingle(),
  db.from("dla_service_review_history").select("id,old_status,new_status,reviewer_id,note,created_at").eq("service_id",id).order("created_at",{ascending:false}).limit(10)
 ]);
 const l=loc.data||{},h=history.data||[];
 const photos=Array.isArray(row.service_images)?row.service_images:[];
 const detail=$("#service-detail-content");
 detail.innerHTML='<div class="service-identity-grid"><div><small>Provider name</small><b>'+esc(name)+'</b></div><div><small>Account / User ID</small><code>'+esc(row.provider_id||"—")+'</code></div><div><small>Service ID</small><code>'+esc(row.id)+'</code></div><div><small>Account created</small><b>'+esc(dateText(p.created_at))+'</b></div><div><small>Mobile number</small><b>'+esc(p.phone||"—")+'</b></div><div><small>Country / Language</small><b>'+esc([p.country,p.language_code].filter(Boolean).join(" · ")||"—")+'</b></div><div><small>Identity verification</small><b>'+esc(p.identity_verification_status||"unverified")+'</b></div><div><small>Address verification</small><b>'+esc(p.address_verification_status||"unverified")+'</b></div></div>'+
 '<form id="service-edit-form" class="service-edit-form"><input type="hidden" name="id" value="'+esc(row.id)+'"><h4>Service information</h4><label>Service title<input name="title" required value="'+esc(row.title)+'"></label><label>Category<input name="category" required value="'+esc(row.category)+'"></label><label>Description<textarea name="description" rows="5">'+esc(row.description)+'</textarea></label><label>Skills<input name="skills" value="'+esc(row.skills)+'"></label><label>Experience<input name="experience" value="'+esc(row.experience)+'"></label><div class="service-edit-columns"><label>Price<input type="number" min="0" step="0.01" name="price" value="'+esc(row.price)+'"></label><label>Currency<input name="currency" value="'+esc(row.currency)+'"></label><label>Pricing unit<input name="pricing_unit" value="'+esc(row.pricing_unit)+'"></label><label>Service mode<select name="service_mode"><option value="onsite" '+(row.service_mode==="onsite"?"selected":"")+'>On-site</option><option value="online" '+(row.service_mode==="online"?"selected":"")+'>Online</option><option value="both" '+(row.service_mode==="both"?"selected":"")+'>Both</option></select></label></div><h4>Location</h4><div class="service-edit-columns"><label>Address line 1<input name="address_line1" value="'+esc(l.address_line1)+'"></label><label>Address line 2<input name="address_line2" value="'+esc(l.address_line2)+'"></label><label>City<input name="city" value="'+esc(l.city)+'"></label><label>State / Region<input name="state_region" value="'+esc(l.state_region)+'"></label><label>District / County<input name="district_county" value="'+esc(l.district_county)+'"></label><label>Locality / Village<input name="locality_village" value="'+esc(l.locality_village)+'"></label><label>Thana / Upazila<input name="thana_upazila" value="'+esc(l.thana_upazila)+'"></label><label>Post office<input name="post_office" value="'+esc(l.post_office)+'"></label><label>Postal code<input name="postal_code" value="'+esc(l.postal_code)+'"></label><label>Country<input name="country" value="'+esc(l.country||row.country)+'"></label></div><h4>Service photos</h4><div class="service-photo-grid">'+(photos.length?photos.map(url=>'<a href="'+esc(url)+'" target="_blank" rel="noopener"><img src="'+esc(url)+'" alt="Service photo"></a>').join(""):'<p>No service photos uploaded.</p>')+'</div><label>Admin review note<textarea name="reviewer_note" rows="3" placeholder="Internal review note or reason for rejection">'+esc(row.reviewer_note||"")+'</textarea></label><div class="service-detail-actions"><button type="submit" class="primary">Save changes</button><button type="button" class="small-btn" data-review-action="active">Approve service</button><button type="button" class="small-btn" data-review-action="rejected">Reject</button><button type="button" class="small-btn" data-review-action="paused">Unpublish / Pause</button><button type="button" class="small-btn danger" data-service-delete>Delete</button></div></form><section class="review-history"><h4>Review history</h4>'+(history.error?'<p>History unavailable. Apply the supervisor migration.</p>':h.length?h.map(x=>'<div><b>'+esc(statusLabel(x.old_status))+' → '+esc(statusLabel(x.new_status))+'</b><small>'+esc(dateText(x.created_at))+' · '+esc(x.reviewer_id||"Admin")+'</small><p>'+esc(x.note||"No note")+'</p></div>').join(""):'<p>No review actions yet.</p>')+'</section>';
 $("#service-detail-title").textContent=row.title||"Service details";
 $("#service-detail-dialog").showModal();
 $("#service-edit-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));const servicePatch={title:d.title,category:d.category,description:d.description,skills:d.skills,experience:d.experience,price:Number(d.price)||0,currency:d.currency,pricing_unit:d.pricing_unit,service_mode:d.service_mode,reviewer_note:d.reviewer_note};const {error}=await db.from("dla_services").update(servicePatch).eq("id",id);if(error){say("Could not save service: "+error.message,true);return;}const privatePatch={provider_id:row.provider_id,address_line1:d.address_line1,address_line2:d.address_line2,city:d.city,state_region:d.state_region,district_county:d.district_county,locality_village:d.locality_village,thana_upazila:d.thana_upazila,post_office:d.post_office,postal_code:d.postal_code,country:d.country};const savedLoc=await db.from("dla_service_private_locations").upsert({service_id:id,...privatePatch},{onConflict:"service_id"});if(savedLoc.error){say("Service saved, but private location failed: "+savedLoc.error.message,true);return;}say("Service details updated.");await loadServices();openServiceDetail(id);};
 $("[data-review-action]").forEach(b=>b.onclick=()=>reviewService(id,b.dataset.reviewAction,$("#service-edit-form").elements.reviewer_note.value));
 $("[data-service-delete]").onclick=async()=>{if(!confirm("Permanently delete this service and its private location? This cannot be undone."))return;const {error}=await db.from("dla_services").delete().eq("id",id);if(error){say("Delete failed: "+error.message,true);return;}$("#service-detail-dialog").close();say("Service deleted.");loadServices();};
}
async function reviewService(id,status,note){
 const action=status==="active"?"approve and publish":status==="rejected"?"reject":"pause";
 if(!confirm("Are you sure you want to "+action+" this service?"))return;
 const {error}=await db.from("dla_services").update({status,reviewer_note:note||null,reviewed_by:(await db.auth.getUser()).data.user?.id,reviewed_at:new Date().toISOString()}).eq("id",id);
 if(error){say("Review action failed: "+error.message,true);return;}
 say("Service status updated: "+statusLabel(status));$("#service-detail-dialog").close();await loadServices();
}
$("#refresh-services").onclick=()=>loadServices();
$("#service-filter").onchange=e=>{serviceFilter=e.target.value;servicePage=0;loadServices();};
let serviceSearchTimer=null;$("#service-search").oninput=e=>{serviceSearch=e.target.value.trim();servicePage=0;clearTimeout(serviceSearchTimer);serviceSearchTimer=setTimeout(()=>loadServices(),300);};
$("#service-prev").onclick=()=>{if(servicePage>0){servicePage--;loadServices();}};
$("#service-next").onclick=()=>{if(serviceRows.length===SERVICE_PAGE_SIZE){servicePage++;loadServices();}};
$("[data-service-close]").onclick=()=>$("#service-detail-dialog").close();

start().catch(e=>$("#login-notice").textContent="Connection error: "+(e.message||String(e)));
})();
