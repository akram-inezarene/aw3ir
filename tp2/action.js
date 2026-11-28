const params = new URLSearchParams(document.location.search);
const fields = ["name", "firstname", "birthday", "address", "email"];

if (fields.every(field => params.get(field)?.trim())) {
  for (const field of fields) {
    document.getElementById(field).textContent = params.get(field);
  }

  document.getElementById("address").href =
    "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(params.get("address"));
  document.getElementById("email").href =
    "mailto:" + encodeURIComponent(params.get("email")).replace("%40", "@") +
    "?subject=Hello!&body=What's%20up%3F";
  document.getElementById("empty").hidden = true;
  document.getElementById("result").hidden = false;
}
