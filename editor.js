const STORAGE_KEY = "wedding-builder-draft";
const panel = document.getElementById("panel");
const preview = document.getElementById("preview");

let wedding = loadDraft() || newWedding();
let openSection = 0; // which section card is expanded (-1 = none)

// ---------- Saving drafts in the browser ----------
function loadDraft() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function saveDraft() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(wedding)); } catch { /* storage unavailable */ }
}

// ---------- Reading/writing nested values like "sections.2.items.1.time" ----------
function getPath(obj, path) {
  return path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function setPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  keys.reduce((o, k) => o[k], obj)[last] = value;
}

// ---------- Live preview ----------
function updatePreview() {
  if (preview.contentWindow) {
    preview.contentWindow.postMessage({ type: "wedding-config", wedding }, "*");
  }
  saveDraft();
}
preview.addEventListener("load", updatePreview);

// ---------- Building the form ----------
function fieldHTML(field, path, value) {
  const id = "f-" + path.replace(/\./g, "-");
  const label = `<label for="${id}">${esc(field.label)}</label>`;
  const hint = field.hint ? `<small class="hint">${esc(field.hint)}</small>` : "";

  switch (field.type) {
    case "textarea":
      return `<div class="field">${label}
        <textarea id="${id}" data-path="${path}" rows="3">${esc(value)}</textarea>${hint}</div>`;

    case "paragraphs":
      return `<div class="field">${label}
        <textarea id="${id}" data-path="${path}" data-kind="paragraphs" rows="6">${esc((value || []).join("\n\n"))}</textarea>${hint}</div>`;

    case "list":
      return `<div class="field list">
        <span class="list-label">${esc(field.label)}</span>
        ${(value || []).map((item, i) => `
          <div class="list-item">
            ${field.fields.map(sub => fieldHTML(sub, `${path}.${i}.${sub.key}`, item[sub.key])).join("")}
            <button type="button" class="link danger" data-action="remove-item" data-path="${path}" data-index="${i}">
              Remove ${esc(field.itemLabel)}</button>
          </div>`).join("")}
        <button type="button" class="small" data-action="add-item" data-path="${path}">+ Add ${esc(field.itemLabel)}</button>
      </div>`;

    default: // text, date, time, datetime-local
      return `<div class="field">${label}
        <input id="${id}" type="${field.type}" data-path="${path}" value="${esc(value)}"
               placeholder="${esc(field.placeholder || "")}">${hint}</div>`;
  }
}

function sectionCardHTML(section, i) {
  const def = SECTION_TYPES[section.type];
  const open = i === openSection;
  const last = wedding.sections.length - 1;
  return `
    <div class="section-card ${open ? "open" : ""}">
      <div class="section-head">
        <button type="button" class="section-toggle" data-action="toggle" data-index="${i}">
          <span class="chevron">${open ? "▾" : "▸"}</span> ${esc(def.name)}
        </button>
        <div class="section-tools">
          <button type="button" class="icon" title="Move up" data-action="move" data-index="${i}" data-dir="-1" ${i === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="icon" title="Move down" data-action="move" data-index="${i}" data-dir="1" ${i === last ? "disabled" : ""}>↓</button>
          <button type="button" class="icon danger" title="Remove section" data-action="remove-section" data-index="${i}">✕</button>
        </div>
      </div>
      ${open ? `
        <div class="section-body">
          ${def.note ? `<p class="hint">${esc(def.note)}</p>` : ""}
          ${def.fields.map(f => fieldHTML(f, `sections.${i}.${f.key}`, section[f.key])).join("")}
        </div>` : ""}
    </div>`;
}

function renderPanel() {
  const themes = THEMES.map(t => `
    <label class="theme-card ${wedding.theme === t.id ? "selected" : ""}">
      <input type="radio" name="theme" value="${t.id}" data-path="theme" ${wedding.theme === t.id ? "checked" : ""}>
      <span class="swatches">${t.colors.map(c => `<i style="background:${c}"></i>`).join("")}</span>
      ${esc(t.name)}
    </label>`).join("");

  const addOptions = Object.entries(SECTION_TYPES)
    .map(([type, def]) => `<option value="${type}">${esc(def.name)}</option>`).join("");

  panel.innerHTML = `
    <h2>Your details</h2>
    <div class="field-row">
      ${fieldHTML({ label: "Your name", type: "text" }, "couple.partner1", wedding.couple.partner1)}
      ${fieldHTML({ label: "Partner's name", type: "text" }, "couple.partner2", wedding.couple.partner2)}
    </div>
    ${fieldHTML({ label: "Wedding date & time", type: "datetime-local" }, "date", wedding.date)}

    <h2>Look &amp; feel</h2>
    <div class="themes">${themes}</div>

    <h2>Sections</h2>
    <p class="hint">Click a section to edit it. Use the arrows to change the order.</p>
    ${wedding.sections.map(sectionCardHTML).join("")}

    <div class="add-section">
      <select id="new-section-type">${addOptions}</select>
      <button type="button" data-action="add-section">+ Add section</button>
    </div>`;
}

// ---------- Typing in a field: update data + preview (no form rebuild, so focus stays) ----------
panel.addEventListener("input", (e) => {
  const el = e.target;
  const path = el.dataset.path;
  if (!path) return;

  let value = el.value;
  if (el.dataset.kind === "paragraphs") {
    value = value.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
  }
  setPath(wedding, path, value);

  if (path === "theme") renderPanel(); // refresh the selected theme card
  updatePreview();
});

// ---------- Buttons: structural changes rebuild the form ----------
panel.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const i = Number(btn.dataset.index);
  const sections = wedding.sections;

  switch (btn.dataset.action) {
    case "toggle":
      openSection = openSection === i ? -1 : i;
      break;

    case "move": {
      const j = i + Number(btn.dataset.dir);
      [sections[i], sections[j]] = [sections[j], sections[i]];
      if (openSection === i) openSection = j;
      else if (openSection === j) openSection = i;
      break;
    }

    case "remove-section":
      if (!confirm(`Remove the "${SECTION_TYPES[sections[i].type].name}" section?`)) return;
      sections.splice(i, 1);
      if (openSection === i) openSection = -1;
      else if (openSection > i) openSection--;
      break;

    case "add-section": {
      const type = document.getElementById("new-section-type").value;
      sections.push(newSection(type));
      openSection = sections.length - 1;
      break;
    }

    case "add-item": {
      const path = btn.dataset.path;              // e.g. "sections.3.items"
      const [, sectionIndex, key] = path.split(".");
      const field = SECTION_TYPES[sections[sectionIndex].type].fields.find(f => f.key === key);
      if (!getPath(wedding, path)) setPath(wedding, path, []);
      getPath(wedding, path).push(field.newItem());
      break;
    }

    case "remove-item":
      getPath(wedding, btn.dataset.path).splice(i, 1);
      break;

    default:
      return;
  }
  renderPanel();
  updatePreview();
});

// ---------- Top bar ----------
function toast(message) {
  const t = document.getElementById("toast");
  t.textContent = message;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 2500);
}

document.querySelectorAll("[data-device]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-device]").forEach(b => b.classList.toggle("active", b === btn));
    preview.classList.toggle("mobile", btn.dataset.device === "mobile");
  });
});

document.getElementById("copy-config").addEventListener("click", async () => {
  const text = "const WEDDING = " + JSON.stringify(wedding, null, 2) + ";\n";
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied! Paste it into wedding.js");
  } catch {
    console.log(text);
    toast("Couldn't copy. The config is in the browser console.");
  }
});

document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("Start over? This clears everything you've entered.")) return;
  wedding = newWedding();
  openSection = 0;
  renderPanel();
  updatePreview();
});

renderPanel();