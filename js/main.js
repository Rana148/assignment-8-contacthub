const STORAGE_KEY = "contacts";
const colors = ["#6366f1", "#ef4444", "#10b981", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899"];

let contacts = getContacts();
let editId = null;
let photoData = "";

const rowData = document.getElementById("rowData");
const favoritesList = document.getElementById("favoritesList");
const emergencyList = document.getElementById("emergencyList");
const searchInput = document.getElementById("searchInput");

const totalContacts = document.getElementById("totalContacts");
const favoritesCount = document.getElementById("favoritesCount");
const emergencyCount = document.getElementById("emergencyCount");
const contactsCount = document.getElementById("contactsCount");

const fullName = document.getElementById("fullName");
const phoneNumber = document.getElementById("phoneNumber");
const emailAddress = document.getElementById("emailAddress");
const address = document.getElementById("address");
const group = document.getElementById("group");
const notes = document.getElementById("notes");
const isFavorite = document.getElementById("isFavorite");
const isEmergency = document.getElementById("isEmergency");
const photoInput = document.getElementById("photoInput");
const photoPreview = document.querySelector(".contact-photo-preview");

const contactForm = document.getElementById("contactForm");
const saveBtn = document.getElementById("saveContactBtn");
const updateBtn = document.getElementById("updateContactBtn");
const modalTitle = document.getElementById("addContactModalLabel");
const modalElement = document.getElementById("addContactModal");
const modal = new bootstrap.Modal(modalElement);

function getContacts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (e) {
    return [];
  }
}

function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
  } catch (e) {
    Swal.fire("Error", "Could not save data. Try a smaller photo.", "error");
  }
}

function cleanPhone(phone) {
  return phone.replace(/[\s\-()]/g, "");
}

function getInitials(name) {
  return name.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

function getColor(name) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return colors[sum % colors.length];
}

function safe(text) {
  const div = document.createElement("div");
  div.textContent = text || "";
  return div.innerHTML;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function getAvatar(c) {
  if (c.photo) {
    return `<img src="${c.photo}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
  }
  return safe(getInitials(c.name));
}

function showAll() {
  displayContacts();
  displaySidebar();
  updateStats();
}

function updateStats() {
  totalContacts.textContent = contacts.length;
  favoritesCount.textContent = contacts.filter(c => c.favorite).length;
  emergencyCount.textContent = contacts.filter(c => c.emergency).length;
  contactsCount.textContent = contacts.length;
}

function displayContacts() {
  const term = searchInput.value.trim().toLowerCase();
  const termPhone = cleanPhone(term);

  const list = contacts
    .filter(c => {
      if (!term) return true;
      return (
        c.name.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term) ||
        (termPhone && cleanPhone(c.phone).includes(termPhone))
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  let html = "";

  list.forEach(c => {
    html += `
      <div class="col-md-6">
        <div class="contact-card">
          <div class="contact-header">
            <div class="contact-avatar ${c.favorite ? "favorite" : ""} ${c.emergency ? "emergency" : ""}" style="background:${getColor(c.name)}">
              ${getAvatar(c)}
            </div>
            <div class="contact-info">
              <h4>${safe(c.name)}</h4>
            </div>
          </div>

          <div class="contact-details">
            <div class="contact-detail phone">
              <i class="fas fa-phone"></i>
              <span>${safe(c.phone)}</span>
            </div>
            ${c.email ? `
            <div class="contact-detail email">
              <i class="fas fa-envelope"></i>
              <span>${safe(c.email)}</span>
            </div>` : ""}
            ${c.address ? `
            <div class="contact-detail address">
              <i class="fas fa-map-marker-alt"></i>
              <span>${safe(c.address)}</span>
            </div>` : ""}
          </div>

          <div class="contact-tags">
            ${c.group ? `<span class="tag ${c.group}">${capitalize(c.group)}</span>` : ""}
            ${c.emergency ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>` : ""}
          </div>

          <div class="contact-actions">
            <a class="contact-action call" href="tel:${cleanPhone(c.phone)}" title="Call">
              <i class="fas fa-phone"></i>
            </a>
            ${c.email ? `
            <a class="contact-action email" href="mailto:${safe(c.email)}" title="Email">
              <i class="fas fa-envelope"></i>
            </a>` : ""}
            <button class="contact-action favorite ${c.favorite ? "active" : ""}" onclick="toggleFavorite('${c.id}')" title="Favorite">
              <i class="${c.favorite ? "fas" : "far"} fa-star"></i>
            </button>
            <button class="contact-action emergency ${c.emergency ? "active" : ""}" onclick="toggleEmergency('${c.id}')" title="Emergency">
              <i class="${c.emergency ? "fas" : "far"} fa-heart"></i>
            </button>
            <button class="contact-action" onclick="editContact('${c.id}')" title="Edit">
              <i class="fas fa-edit"></i>
            </button>
            <button class="contact-action delete" onclick="deleteContact('${c.id}')" title="Delete">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>`;
  });

  rowData.innerHTML = html || '<p class="alert alert-danger text-center">No contacts found</p>';
}

function sidebarCard(c) {
  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar" style="background:${getColor(c.name)}">
        ${getAvatar(c)}
      </div>
      <div class="sidebar-contact-info">
        <h5>${safe(c.name)}</h5>
        <p>${safe(c.phone)}</p>
      </div>
      <a class="sidebar-call-btn" href="tel:${cleanPhone(c.phone)}">
        <i class="fas fa-phone"></i>
      </a>
    </div>`;
}

function displaySidebar() {
  const favs = contacts.filter(c => c.favorite);
  const emergencies = contacts.filter(c => c.emergency);

  favoritesList.innerHTML = favs.length
    ? favs.map(sidebarCard).join("")
    : '<p class="text-muted small">No favorites yet</p>';

  emergencyList.innerHTML = emergencies.length
    ? emergencies.map(sidebarCard).join("")
    : '<p class="text-muted small">No emergency contacts yet</p>';
}

function showError(input, message) {
  input.classList.add("is-invalid");
  const feedback = document.createElement("div");
  feedback.className = "invalid-feedback";
  feedback.textContent = message;
  input.insertAdjacentElement("afterend", feedback);
}

function clearErrors() {
  contactForm.querySelectorAll(".invalid-feedback").forEach(e => e.remove());
  contactForm.querySelectorAll(".is-invalid").forEach(e => e.classList.remove("is-invalid"));
}

function getFormData() {
  return {
    name: fullName.value.trim().replace(/\s+/g, " "),
    phone: phoneNumber.value.trim(),
    email: emailAddress.value.trim(),
    address: address.value.trim(),
    group: group.value,
    notes: notes.value.trim(),
    favorite: isFavorite.checked,
    emergency: isEmergency.checked,
    photo: photoData
  };
}

function isValid(data) {
  clearErrors();
  let ok = true;

  if (!/^[\p{L} ]{2,50}$/u.test(data.name)) {
    showError(fullName, "Name should contain only letters and spaces (2-50 characters)");
    ok = false;
  }

  const phone = cleanPhone(data.phone);
  if (!/^(\+20|0020|0)1[0125]\d{8}$/.test(phone)) {
    showError(phoneNumber, "Please enter a valid Egyptian phone number");
    ok = false;
  } else if (contacts.some(c => c.id !== editId && cleanPhone(c.phone) === phone)) {
    showError(phoneNumber, "This phone number already exists");
    ok = false;
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
    showError(emailAddress, "Please enter a valid email address");
    ok = false;
  }

  return ok;
}

function showSuccess(message) {
  Swal.fire({
    icon: "success",
    title: message,
    timer: 1200,
    showConfirmButton: false
  });
}

function addContact() {
  const data = getFormData();
  if (!isValid(data)) return;

  data.id = Date.now().toString();
  contacts.push(data);

  saveToStorage();
  showAll();
  modal.hide();
  showSuccess("Contact added");
}

function editContact(id) {
  const c = contacts.find(x => x.id === id);
  if (!c) return;

  editId = id;
  clearErrors();

  fullName.value = c.name;
  phoneNumber.value = c.phone;
  emailAddress.value = c.email;
  address.value = c.address;
  group.value = c.group;
  notes.value = c.notes;
  isFavorite.checked = c.favorite;
  isEmergency.checked = c.emergency;

  photoData = c.photo || "";
  photoPreview.innerHTML = photoData
    ? `<img src="${photoData}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`
    : '<i class="fas fa-user"></i>';

  modalTitle.textContent = "Edit Contact";
  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");

  modal.show();
}

function updateContact() {
  const data = getFormData();
  if (!isValid(data)) return;

  contacts = contacts.map(c => c.id === editId ? { ...c, ...data } : c);

  saveToStorage();
  showAll();
  modal.hide();
  showSuccess("Contact updated");
}

function deleteContact(id) {
  const c = contacts.find(x => x.id === id);
  if (!c) return;

  Swal.fire({
    title: "Delete contact?",
    text: c.name + " will be removed permanently.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#dc2626",
    confirmButtonText: "Delete"
  }).then(result => {
    if (result.isConfirmed) {
      contacts = contacts.filter(x => x.id !== id);
      saveToStorage();
      showAll();
      showSuccess("Contact deleted");
    }
  });
}

function toggleFavorite(id) {
  const c = contacts.find(x => x.id === id);
  c.favorite = !c.favorite;
  saveToStorage();
  showAll();
}

function toggleEmergency(id) {
  const c = contacts.find(x => x.id === id);
  c.emergency = !c.emergency;
  saveToStorage();
  showAll();
}

function resetForm() {
  contactForm.reset();
  clearErrors();
  editId = null;
  photoData = "";
  photoInput.value = "";
  photoPreview.innerHTML = '<i class="fas fa-user"></i>';
  modalTitle.textContent = "Add New Contact";
  saveBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");
}

photoInput.addEventListener("change", () => {
  const file = photoInput.files[0];
  if (!file) return;

  if (file.size > 500 * 1024) {
    Swal.fire("Photo too big", "Photo must be smaller than 500KB", "warning");
    photoInput.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    photoData = reader.result;
    photoPreview.innerHTML = `<img src="${photoData}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`;
  };
  reader.readAsDataURL(file);
});

saveBtn.addEventListener("click", addContact);
updateBtn.addEventListener("click", updateContact);
searchInput.addEventListener("input", displayContacts);
modalElement.addEventListener("hidden.bs.modal", resetForm);

showAll();