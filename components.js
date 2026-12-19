// Always escape couple-entered text before putting it into HTML
function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-ZA", {
    day: "numeric", month: "long", year: "numeric"
  });
}

const COMPONENTS = {
  hero: {
    navLabel: "Home",
    render: (s, w) => `
      <section class="hero" id="${esc(s.id)}">
        ${s.image ? `<img class="hero-bg" src="${esc(s.image)}" alt="">` : ""}
        <div class="hero-inner">
          <p class="eyebrow">${esc(w.couple.partner1)} &amp; ${esc(w.couple.partner2)}</p>
          <h1>${esc(s.heading)}</h1>
          <p class="subheading">${esc(s.subheading)}</p>
        </div>
      </section>`
  },

  countdown: {
    render: (s) => `
      <section class="countdown" id="${esc(s.id)}">
        <div class="countdown-grid" data-countdown></div>
      </section>`,
    mount: (el, s, w) => {
      const target = new Date(w.date).getTime();
      const grid = el.querySelector("[data-countdown]");
      const tick = () => {
        if (!grid.isConnected) return clearInterval(timer); // section was redrawn
        const diff = Math.max(0, (target - Date.now()) || 0);
        const parts = {
          Days: Math.floor(diff / 864e5),
          Hours: Math.floor(diff / 36e5) % 24,
          Minutes: Math.floor(diff / 6e4) % 60,
          Seconds: Math.floor(diff / 1e3) % 60
        };
        grid.innerHTML = Object.entries(parts)
          .map(([label, n]) => `<div><span>${n}</span><small>${label}</small></div>`)
          .join("");
      };
      const timer = setInterval(tick, 1000);
      tick();
    }
  },

  story: {
    render: (s) => `
      <section class="story" id="${esc(s.id)}">
        <div class="container">
          <h2>${esc(s.title)}</h2>
          ${(s.paragraphs || []).map(p => `<p>${esc(p)}</p>`).join("")}
        </div>
      </section>`
  },

  schedule: {
    render: (s) => `
      <section class="schedule" id="${esc(s.id)}">
        <div class="container">
          <h2>${esc(s.title)}</h2>
          <ol>
            ${(s.items || []).map(i => `
              <li><time>${esc(i.time)}</time><span>${esc(i.label)}</span></li>`).join("")}
          </ol>
        </div>
      </section>`
  },

  venue: {
    render: (s) => {
      const mapUrl = "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(`${s.name}, ${s.address}`);
      return `
        <section class="venue" id="${esc(s.id)}">
          <div class="container">
            <h2>${esc(s.title)}</h2>
            <h3>${esc(s.name)}</h3>
            <p>${esc(s.address)}</p>
            <a class="button" href="${esc(mapUrl)}" target="_blank" rel="noopener">Get directions</a>
          </div>
        </section>`;
    }
  },

  faq: {
    render: (s) => `
      <section class="faq" id="${esc(s.id)}">
        <div class="container">
          <h2>${esc(s.title)}</h2>
          ${(s.items || []).map(i => `
            <details><summary>${esc(i.q)}</summary><p>${esc(i.a)}</p></details>`).join("")}
        </div>
      </section>`
  },

  rsvp: {
    render: (s) => `
      <section class="rsvp" id="${esc(s.id)}">
        <div class="container">
          <h2>${esc(s.title)}</h2>
          ${s.deadline ? `<p class="deadline">Please reply by ${esc(formatDate(s.deadline))}</p>` : ""}
          <form data-rsvp>
            <label>Full name <input name="name" required></label>
            <label>Email <input name="email" type="email" required></label>
            <label>Will you attend?
              <select name="attending" required>
                <option value="">Choose…</option>
                <option value="yes">Joyfully accepts</option>
                <option value="no">Regretfully declines</option>
              </select>
            </label>
            <label>Number of guests (including you)
              <input name="guests" type="number" min="1" max="10" value="1">
            </label>
            <label>Dietary requirements <input name="dietary"></label>
            <label>Message for the couple <textarea name="message" rows="3"></textarea></label>
            <button class="button" type="submit">Send RSVP</button>
          </form>
        </div>
      </section>`,
    mount: (el) => {
      const form = el.querySelector("[data-rsvp]");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const data = Object.fromEntries(new FormData(form));
        console.log("RSVP (not saved yet, needs backend):", data);
        form.outerHTML = `<p class="thanks">Thank you, ${esc(data.name)}! Your RSVP has been received.</p>`;
      });
    }
  }
};