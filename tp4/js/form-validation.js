"use strict";

function validationMessage(input) {
  const value = input.value.trim();
  if (!value) return "Ce champ est obligatoire.";
  if (input.type === "text" && value.length < 5) return "Saisissez au moins 5 caractères.";
  if (input.type === "email" && (!input.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
    return "Saisissez une adresse mail complète.";
  }
  if (input.type === "date") {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    if (!Number.isFinite(input.valueAsNumber) || input.valueAsNumber > today) {
      return "Saisissez une date de naissance égale ou antérieure à aujourd’hui.";
    }
  }
  return "";
}

function mapLink(address) {
  const link = document.createElement("a");
  link.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address);
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = address;
  return link;
}

function openFeedback(title, ...content) {
  document.getElementById("feedback-title").textContent = title;
  document.getElementById("feedback-body").replaceChildren(...content);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("feedback")).show();
}

function bindContactForm(onValid) {
  const form = document.getElementById("contact-form");
  const fields = [...form.querySelectorAll("input")];
  function markField(field) {
    const message = validationMessage(field);
    document.getElementById(field.id + "-error").textContent = message;
    field.classList.toggle("is-invalid", Boolean(message));
    field.setAttribute("aria-invalid", String(Boolean(message)));
    return message;
  }

  form.addEventListener("input", event => {
    if (event.target.classList.contains("is-invalid")) markField(event.target);
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const invalid = fields.filter(markField);
    if (invalid.length) {
      const first = invalid[0];
      const label = first.labels[0].textContent;
      document.getElementById("feedback").addEventListener("hidden.bs.modal", () => first.focus(), { once: true });
      openFeedback("Formulaire à corriger", label + " : " + validationMessage(first));
      return;
    }
    const contact = Object.fromEntries(fields.map(field => [field.name, field.value.trim()]));
    onValid(contact);
  });
}

const form = document.getElementById("contact-form");
const resetButton = document.getElementById("reset");
const storageMessage = document.getElementById("storage-message");

function updateCount(input) {
  form.querySelector('[data-count-for="' + input.id + '"]').textContent = input.value.length + " car.";
}

function displayContactList() {
  const body = document.getElementById("contacts");
  try {
    const contacts = contactStore.getList();
    const rows = document.createDocumentFragment();
    for (const contact of contacts) {
      const row = document.createElement("tr");
      for (const value of [contact.name, contact.firstname, contact.date]) {
        row.insertCell().textContent = value;
      }
      row.insertCell().append(mapLink(contact.adress));
      const email = document.createElement("a");
      email.textContent = contact.mail;
      email.href = "mailto:" + encodeURIComponent(contact.mail).replace("%40", "@");
      row.insertCell().append(email);
      rows.append(row);
    }
    body.replaceChildren(rows);
    document.getElementById("total").textContent = contacts.length;
    storageMessage.textContent = contacts.length ? "" : "Aucun contact enregistré.";
    resetButton.disabled = contacts.length === 0;
  } catch {
    storageMessage.textContent = "Lecture du carnet impossible. Vérifiez le stockage de votre navigateur ou réinitialisez la liste.";
    resetButton.disabled = false;
  }
}

for (const input of form.querySelectorAll("input")) {
  updateCount(input);
  input.addEventListener("input", () => updateCount(input));
}

bindContactForm(contact => {
  try {
    contactStore.add(contact.name, contact.firstname, contact.birthday, contact.address, contact.email);
  } catch {
    openFeedback("Enregistrement impossible", "Vérifiez que votre navigateur autorise le stockage local.");
    return;
  }
  displayContactList();
  form.reset();
  for (const input of form.querySelectorAll("input")) updateCount(input);
  document.getElementById("map").replaceChildren();
  storageMessage.textContent = "Contact ajouté avec succès.";
});

resetButton.addEventListener("click", () => {
  if (!window.confirm("Supprimer tous les contacts enregistrés dans ce navigateur ?")) return;
  try {
    contactStore.reset();
    displayContactList();
  } catch {
    openFeedback("Réinitialisation impossible", "Vérifiez les autorisations de stockage du navigateur.");
  }
});

document.getElementById("gps").addEventListener("click", getLocation);
displayContactList();
