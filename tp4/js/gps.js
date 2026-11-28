"use strict";

function getLocation() {
  const map = document.getElementById("map");
  const button = document.getElementById("gps");
  if (!navigator.geolocation) {
    map.textContent = "La géolocalisation est indisponible dans ce navigateur.";
    return;
  }

  button.disabled = true;
  map.textContent = "Recherche de votre position…";
  navigator.geolocation.getCurrentPosition(position => {
    const { latitude, longitude } = position.coords;
    const address = document.getElementById("address");
    address.value = latitude + "," + longitude;
    address.dispatchEvent(new Event("input", { bubbles: true }));
    const delta = 0.012;
    const bbox = [
      Math.max(-180, longitude - delta), Math.max(-90, latitude - delta),
      Math.min(180, longitude + delta), Math.min(90, latitude + delta)
    ];
    const params = new URLSearchParams({
      bbox: bbox.join(","), layer: "mapnik", marker: latitude + "," + longitude
    });
    const frame = document.createElement("iframe");
    frame.className = "w-100 border-0";
    frame.height = "200";
    frame.title = "Carte OpenStreetMap centrée sur votre position";
    frame.src = "https://www.openstreetmap.org/export/embed.html?" + params;
    map.replaceChildren(frame);
    button.disabled = false;
  }, error => {
    const errors = {
      1: "Vous avez refusé l’accès à votre position.",
      2: "Votre position est indisponible.",
      3: "La recherche de position a expiré."
    };
    map.textContent = errors[error.code] || "Impossible de déterminer votre position.";
    button.disabled = false;
  }, { timeout: 10000 });
}
