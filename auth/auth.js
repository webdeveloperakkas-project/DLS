(() => {
  const main = document.getElementById("main-content");
  if (!main) return;
  const config = window.DLA_SUPABASE_CONFIG || {};
  let db = null, homeMarkup = "", currentUser = null, initialized = false;
  const esc = value => String(value || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const brandMark = '<span class="brand-mark"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3.5 35.5 12.4v15.2L20 36.5 4.5 27.6V12.4L20 3.5Z" fill="currentColor" opacity=".13"/><path d="m12 20.4 5.2 5.1 11.3-11.3" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M20 3.5 35.5 12.4v15.2L20 36.5 4.5 27.6V12.4L20 3.5Z" fill="none" stroke="currentColor" stroke-width="2"/></svg></span>';
  function pageMarkup(mode) {
    const signup = mode === "signup";
    return `<section class="auth-page"><div class="auth-shell">
      <aside class="auth-story"><a class="auth-story-brand" href="#">${brandMark}<span><strong>DLA</strong><small>DAILY LIFE ASSISTANT</small></span></a>
        <div class="auth-story-copy"><span class="auth-story-kicker">A LITTLE MORE EASE IN EVERYDAY LIFE</span><h1>${signup?"Make room for a":"Welcome back to a"} <em>better day.</em></h1><p>${signup?"Create your DLA account and bring trusted everyday assistance closer to you.":"Sign in to continue your journey with helpful people, thoughtful services and support that fits your day."}</p></div>
        <div class="auth-benefits"><span><i>✓</i> One place for everyday support</span><span><i>✓</i> Connect with helpful people</span><span><i>✓</i> Simple, personal and convenient</span></div>
        <div class="auth-story-foot">DAILY LIFE, MADE A LITTLE EASIER.</div>
      </aside>
      <div class="auth-form-side"><a class="auth-mobile-brand" href="#">${brandMark}<span><strong>DLA</strong><small>DAILY LIFE ASSISTANT</small></span></a>
        <div class="auth-form-head"><span class="eyebrow">${signup?"GET STARTED WITH DLA":"YOUR EVERYDAY SUPPORT, CONTINUED"}</span><h2>${signup?"Create your account":"Welcome back"}</h2><p>${signup?"Sign up to discover services and connect with the right support.":"Enter your details to access your DLA account."}</p></div>
        <form class="auth-form" id="dla-auth-form" novalidate>
          ${signup?`<div class="auth-field"><label for="auth-name">Full name</label><input id="auth-name" name="name" type="text" autocomplete="name" placeholder="Your full name" maxlength="80" required></div>`:""}
          <div class="auth-field"><label for="auth-email">Email address</label><input id="auth-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required></div>
          <div class="auth-field"><label for="auth-password">Password</label><div class="auth-password-wrap"><input id="auth-password" name="password" type="password" autocomplete="${signup?"new-password":"current-password"}" placeholder="${signup?"At least 8 characters":"Enter your password"}" minlength="8" required><button class="auth-password-toggle" type="button">Show</button></div></div>
          ${signup?`<div class="auth-field"><label for="auth-confirm">Confirm password</label><div class="auth-password-wrap"><input id="auth-confirm" name="confirm" type="password" autocomplete="new-password" placeholder="Enter your password again" minlength="8" required><button class="auth-password-toggle" type="button">Show</button></div></div>`:`<div class="auth-form-meta"><label class="auth-check"><input type="checkbox" name="remember" checked> Keep me signed in</label><a class="auth-text-link" href="#forgot-password" id="auth-forgot">Forgot password?</a></div>`}
          <div class="auth-message" id="auth-message" role="status" aria-live="polite"></div>
          <button class="auth-submit" type="submit">${signup?"Create account":"Log in"} <span aria-hidden="true">→</span></button>
        </form>
        <p class="auth-switch">${signup?'Already have an account? <a href="#login">Log in</a>':'New to DLA? <a href="#signup">Create an account</a>'}</p>
        <p class="auth-legal">By continuing, you agree to use DLA respectfully and keep your account details secure.</p>
      </div></div></section>`;
  }
  function showMessage(message, type="error") {
    const box = main.querySelector("#auth-message");
    if (!box) return;
    box.textContent = message; box.className = "auth-message show " + type;
  }
  function updateHeader(user) {
    currentUser = user || null;
    window.DLA_CURRENT_USER = currentUser;
    document.querySelector(".site-header")?.classList.toggle("is-authenticated",!!user);
    window.dispatchEvent(new CustomEvent("dla:auth-state",{detail:{user:user||null}}));
    const desktop = document.querySelector(".header-actions");
    const mobile = document.querySelector(".mobile-panel-actions");
    const mobileTop = document.querySelector(".mobile-header-auth");
    const name = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "My account";
    const html = user
      ? `<span class="login-link" aria-label="Signed in">Hi, ${esc(name)}</span><button class="signup-button" type="button" data-dla-logout>Log out</button>`
      : `<a class="login-link" href="#login">Log in</a><a class="signup-button" href="#signup">Sign up <span>↗</span></a>`;
    if (desktop) { const lang=desktop.querySelector(".language-switch"); desktop.innerHTML=""; if(lang)desktop.append(lang); desktop.insertAdjacentHTML("beforeend",html); }
    if (mobileTop) mobileTop.innerHTML = user ? ( 
      `<span class="mobile-login-link" aria-label="Signed in">Hi, ${esc(name)}</span><button class="mobile-signup-link" type="button" data-dla-logout>Log out</button>`
    ) : '<a class="mobile-login-link" href="#login">Log in</a><a class="mobile-signup-link" href="#signup">Sign up</a>';
    if (mobile) mobile.innerHTML = user ? `<span class="login-link">Signed in as ${esc(name)}</span><button class="signup-button" type="button" data-dla-logout>Log out</button>` : '<a href="#login">Log in</a><a class="signup-button" href="#signup">Sign up ↗</a>';
    document.querySelectorAll("[data-dla-logout]").forEach(button => button.addEventListener("click", async () => {
      if (!db) return;
      const {error}=await db.auth.signOut();
      if(error) alert(error.message); else { updateHeader(null); location.hash=""; }
    }));
  }
  async function submitAuth(event, mode) {
    event.preventDefault();
    const form=event.currentTarget, data=new FormData(form), button=form.querySelector(".auth-submit");
    const email=String(data.get("email")||"").trim().toLowerCase(), password=String(data.get("password")||"");
    if(!db){showMessage("Account service is unavailable right now. Please refresh and try again.");return;}
    if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showMessage("Please enter a valid email address.");return;}
    if(password.length<8){showMessage("Your password must be at least 8 characters.");return;}
    if(mode==="signup" && password!==String(data.get("confirm")||"")){showMessage("The passwords do not match.");return;}
    button.disabled=true;button.textContent=mode==="signup"?"Creating your account…":"Signing you in…";
    try{
      if(mode==="signup"){
        const fullName=String(data.get("name")||"").trim();
        if(!fullName){showMessage("Please enter your full name.");return;}
        const {data:result,error}=await db.auth.signUp({email,password,options:{data:{full_name:fullName},emailRedirectTo:location.origin+location.pathname}});
        if(error)throw error;
        if(result.session){updateHeader(result.user);showMessage("Your account is ready. You are now signed in.","success");setTimeout(()=>{location.hash="";},1200);}
        else showMessage("Your account has been created. Please check your email and confirm your address, then log in.","success");
      }else{
        const {data:result,error}=await db.auth.signInWithPassword({email,password});
        if(error)throw error;
        updateHeader(result.user);showMessage("You’re signed in. Taking you back to DLA…","success");
        setTimeout(()=>{location.hash="";},850);
      }
    }catch(error){showMessage(error.message||"Something went wrong. Please try again.");}
    finally{button.disabled=false;button.innerHTML=mode==="signup"?'Create account <span aria-hidden="true">→</span>':'Log in <span aria-hidden="true">→</span>';}
  }
  async function forgotPassword(event){
    event.preventDefault();
    const email=main.querySelector("#auth-email")?.value.trim();
    if(!email){showMessage("Enter your email address first, then choose Forgot password.");return;}
    const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname+"#login"});
    if(error)showMessage(error.message);else showMessage("If an account exists for this email, a password reset link has been sent.","success");
  }
  function renderRoute(){
    if(!homeMarkup)return;
    const route=location.hash.replace(/^#/,"").split("?")[0].toLowerCase();
    if(route==="login"||route==="signup"){
      main.innerHTML=pageMarkup(route);
      main.querySelector("#dla-auth-form").addEventListener("submit",e=>submitAuth(e,route));
      main.querySelectorAll(".auth-password-toggle").forEach(toggle=>toggle.addEventListener("click",()=>{
        const input=toggle.parentElement.querySelector("input");const show=input.type==="password";input.type=show?"text":"password";toggle.textContent=show?"Hide":"Show";
      }));
      main.querySelector("#auth-forgot")?.addEventListener("click",forgotPassword);
      document.title=(route==="signup"?"Create account":"Log in")+" | DLA — Daily Life Assistant";
    }else{
      if(main.querySelector(".auth-page"))main.innerHTML=homeMarkup;
      document.title="DLA — Daily Life Assistant";
    }
  }
  function boot(){
    if(initialized)return;
    const home=main.querySelector(".home-page");
    if(!home)return;
    initialized=true;homeMarkup=main.innerHTML;
    if(config.url&&config.anonKey&&window.supabase){
      db=window.supabase.createClient(config.url,config.anonKey,{auth:{storageKey:"dla-user-auth-v1",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
      db.auth.getSession().then(({data})=>updateHeader(data.session?.user||null)).catch(()=>{});
      db.auth.onAuthStateChange((event,session)=>{if(event==="SIGNED_IN"||event==="SIGNED_OUT"||event==="TOKEN_REFRESHED")updateHeader(session?.user||null);});
    }
    renderRoute();
    window.addEventListener("hashchange",renderRoute);
    const observer=new MutationObserver(()=>{if(!main.querySelector(".auth-page")&&main.querySelector(".home-page")){homeMarkup=main.innerHTML;}});
    observer.observe(main,{childList:true});
  }
  const observer=new MutationObserver(boot);observer.observe(main,{childList:true,subtree:true});boot();
})();