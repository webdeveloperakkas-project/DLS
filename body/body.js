(() => {
  const mount = document.getElementById("main-content");
  if (!mount) return;
  fetch("body/body.html").then(r => { if (!r.ok) throw new Error("Homepage content could not be loaded"); return r.text(); }).then(html => {
    mount.innerHTML = html;
    const form = mount.querySelector("#service-search");
    form.addEventListener("submit", event => {
      event.preventDefault();
      const service = form.elements.service.value.trim();
      const location = form.elements.location.value.trim();
      const query = new URLSearchParams();
      if (service) query.set("service", service);
      if (location) query.set("location", location);
      const suffix = query.toString();
      window.location.hash = suffix ? "search?" + suffix : "services";
    });
  }).catch(err => { mount.innerHTML = '<div class="load-error">We could not load this page. Please refresh and try again.</div>'; console.error(err); });
})();