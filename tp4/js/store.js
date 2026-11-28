"use strict";

const contactStore = (() => {
  const key = "contactList";

  function getList() {
    const saved = localStorage.getItem(key);
    if (saved === null) return [];
    const contacts = JSON.parse(saved);
    if (!Array.isArray(contacts)) throw new Error("Liste de contacts illisible.");
    return contacts;
  }

  function add(name, firstname, date, adress, mail) {
    const contacts = getList();
    contacts.push({ name, firstname, date, adress, mail });
    localStorage.setItem(key, JSON.stringify(contacts));
    return contacts;
  }

  function reset() {
    localStorage.removeItem(key);
    return [];
  }

  return { add, getList, reset };
})();
