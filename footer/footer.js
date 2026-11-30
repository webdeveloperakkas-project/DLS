(() => {
  const mount = document.getElementById("site-footer");
  if (!mount) return;
  fetch("footer/footer.html").then(r => { if (!r.ok) throw new Error("Footer could not be loaded"); return r.text(); }).then(html => {
    mount.innerHTML = html;
    const year = mount.querySelector("#current-year");
    if (year) year.textContent = new Date().getFullYear();
    const form = mount.querySelector(".newsletter-form");
    form.addEventListener("submit", event => {
      event.preventDefault();
      const feedback = mount.querySelector(".newsletter-feedback");
      feedback.textContent = "Thanks for your interest in DLA. Newsletter signup will be available soon.";
      form.reset();
    });
  }).catch(err => console.error(err));
})();