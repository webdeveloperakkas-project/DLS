(() => {
  const mount = document.getElementById("main-content");
  if (!mount) return;
  fetch("body/body.html").then(r => { if (!r.ok) throw new Error("Homepage content could not be loaded"); return r.text(); }).then(html => {
    mount.innerHTML = html;
    const form = mount.querySelector("#service-search");
    const serviceInput = form.elements.service;
    const locationInput = form.elements.location;
    const feedback = form.querySelector(".location-feedback");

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
          feedback.textContent = "Your location has been added. You can edit it before searching.";
        } catch {
          locationInput.value = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
          feedback.textContent = "Location detected. You can edit it before searching.";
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