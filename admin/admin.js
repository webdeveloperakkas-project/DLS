(() => {
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const loginView=$("#login-view"),appView=$("#app-view"),notice=$("#global-notice");
let db=null,editingCategory=null,editingLanguage=null,mediaTarget=null;
const slots=[["hero-cover","Main hero image","Large homepage hero background"],["hero-post-service","Post your service","Left hero action card"],["hero-book-service","Book a service","Left hero action card"],["hero-book-assistant","Book an assistant","Left hero action card"]];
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
function navigate(view){$$(".view").forEach(v=>v.hidden=v.id!=="view-"+view);$$(".side-link").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("#page-title").textContent=({overview:"Overview",categories:"Header categories",languages:"Languages",media:"Image library",content:"Site content"})[view];}
$$(".side-link").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.view)));$$("[data-jump]").forEach(b=>b.addEventListener("click",()=>navigate(b.dataset.jump)));
async function loadAll(){await Promise.all([loadCategories(),loadLanguages(),loadMedia(),loadContent()]);}
async function fetchRows(table,order="sort_order"){const {data,error}=await db.from(table).select("*").order(order,{ascending:true});if(error)throw error;return data||[];}
async function loadCategories(){try{const rows=await fetchRows("dla_categories");$("#stat-categories").textContent=rows.filter(x=>x.is_active).length;$("#category-list").innerHTML=rows.length?rows.map(x=>`<div class="data-row"><span class="mini-icon">${esc(x.icon||"◈")}</span><div class="row-main"><b>${esc(x.name)}</b><small>${esc(x.description||x.href||"")}</small></div><span class="status ${x.is_active?"":"off"}">${x.is_active?"Visible":"Hidden"}</span><div class="row-actions"><button class="small-btn" data-edit-cat="${x.id}">Edit</button><button class="small-btn danger" data-delete-cat="${x.id}">Delete</button></div></div>`).join(""):'<div class="empty">No categories yet. Add your first category.</div>';$$("[data-edit-cat]").forEach(b=>b.onclick=()=>editCategory(rows.find(x=>x.id===b.dataset.editCat)));$$("[data-delete-cat]").forEach(b=>b.onclick=()=>removeRow("dla_categories",b.dataset.deleteCat,loadCategories));}catch(e){say("Could not load categories: "+e.message,true);}}
function editCategory(row){editingCategory=row||null;const f=$("#category-form");f.reset();$("#category-dialog-title").textContent=row?"Edit category":"Add category";for(const k of ["id","name","description","icon","href","sort_order","is_active"])if(row&&f.elements[k])f.elements[k].type==="checkbox"?f.elements[k].checked=row[k]:f.elements[k].value=row[k]??"";if(!row){f.elements.sort_order.value="0";f.elements.href.value="#services";f.elements.is_active.checked=true;}$("#category-dialog").showModal();}
$("#add-category").onclick=()=>editCategory(null);$("#category-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));d.is_active=f.elements.is_active.checked;d.sort_order=Number(d.sort_order)||0;delete d.id;const q=editingCategory?db.from("dla_categories").update(d).eq("id",editingCategory.id):db.from("dla_categories").insert(d);const {error}=await q;if(error){say(error.message,true);return;}$("#category-dialog").close();say("Category saved.");loadCategories();};
async function loadLanguages(){try{const {data:rows,error}=await db.from("dla_languages").select("*").order("name",{ascending:true});if(error)throw error;$("#stat-languages").textContent=rows.filter(x=>x.is_active).length;$("#language-list").innerHTML=rows.length?rows.map(x=>`<div class="data-row"><div class="row-main"><b>${esc(x.name)} ${x.is_default?'<span class="status">Default</span>':""}</b><small>${esc(x.native_name||x.code)} · ${esc(x.code)}</small></div><span class="status ${x.is_active?"":"off"}">${x.is_active?"Enabled":"Disabled"}</span><div class="row-actions"><button class="small-btn" data-edit-lang="${x.id}">Edit</button><button class="small-btn danger" data-delete-lang="${x.id}">Delete</button></div></div>`).join(""):'<div class="empty">Add the languages your website should support.</div>';$$("[data-edit-lang]").forEach(b=>b.onclick=()=>editLanguage(rows.find(x=>x.id===b.dataset.editLang)));$$("[data-delete-lang]").forEach(b=>b.onclick=()=>removeRow("dla_languages",b.dataset.deleteLang,loadLanguages));}catch(e){say("Could not load languages: "+e.message,true);}}
function editLanguage(row){editingLanguage=row||null;const f=$("#language-form");f.reset();$("#language-dialog-title").textContent=row?"Edit language":"Add language";for(const k of ["id","name","code","native_name","is_active","is_default"])if(row&&f.elements[k])f.elements[k].type==="checkbox"?f.elements[k].checked=row[k]:f.elements[k].value=row[k]??"";if(!row){f.elements.is_active.checked=true;}$("#language-dialog").showModal();}
$("#add-language").onclick=()=>editLanguage(null);$("#language-form").onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,d=Object.fromEntries(new FormData(f));d.is_active=f.elements.is_active.checked;d.is_default=f.elements.is_default.checked;delete d.id;const {error}=await db.from("dla_languages").upsert(editingLanguage?{...d,id:editingLanguage.id}:d);if(error){say(error.message,true);return;}if(d.is_default)await db.from("dla_languages").update({is_default:false}).neq("code",d.code);$("#language-dialog").close();say("Language settings saved.");loadLanguages();};
$$("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
async function removeRow(table,id,refresh){if(!confirm("Delete this item?"))return;const {error}=await db.from(table).delete().eq("id",id);if(error)say(error.message,true);else{say("Item deleted.");refresh();}}
async function loadMedia(){try{const {data,error}=await db.from("dla_media").select("*").order("slot");if(error)throw error;$("#stat-media").textContent=data.length;const bySlot=Object.fromEntries(data.map(x=>[x.slot,x]));$("#media-list").innerHTML=slots.map(([key,title,desc])=>{const item=bySlot[key];return `<article class="media-card"><div class="media-preview" style="background-image:url('${esc(item?.public_url||"")}')"></div><div class="media-info"><b>${title}</b><small>${desc}</small><button class="primary" data-upload="${key}">${item?"Replace image":"Upload image"}</button></div></article>`}).join("");$$("[data-upload]").forEach(b=>b.onclick=()=>{mediaTarget=b.dataset.upload;$("#media-file").click();});}catch(e){say("Could not load image library: "+e.message,true);}}
$("#media-file").onchange=async e=>{const file=e.target.files[0];if(!file||!mediaTarget)return;if(!file.type.startsWith("image/")||file.size>8*1024*1024){say("Choose an image smaller than 8 MB.",true);return;}const ext=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");const path=mediaTarget+"/"+Date.now()+"."+ext;const {error:uploadError}=await db.storage.from("dla-media").upload(path,file,{upsert:true,contentType:file.type});if(uploadError){say(uploadError.message,true);return;}const {data}=db.storage.from("dla-media").getPublicUrl(path);const {error}=await db.from("dla_media").upsert({slot:mediaTarget,public_url:data.publicUrl,storage_path:path,updated_at:new Date().toISOString()},{onConflict:"slot"});if(error)say(error.message,true);else{say("Image uploaded and published.");loadMedia();}e.target.value="";};
async function loadContent(){try{const {data,error}=await db.from("dla_site_content").select("*");if(error)throw error;const values=Object.fromEntries((data||[]).map(x=>[x.content_key,x.content_value]));const f=$("#content-form");for(const k of Object.keys(values))if(f.elements[k])f.elements[k].value=values[k];}catch(e){say("Could not load site content: "+e.message,true);}}
$("#content-form").onsubmit=async e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget));const rows=Object.entries(values).map(([content_key,content_value])=>({content_key,content_value,published:true}));const {error}=await db.from("dla_site_content").upsert(rows,{onConflict:"content_key"});if(error)say(error.message,true);else say("Homepage content saved.");};
start().catch(e=>$("#login-notice").textContent="Connection error: "+(e.message||String(e)));
})();
