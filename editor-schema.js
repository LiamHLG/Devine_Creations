// Themes the couple can pick from (ids must match styles.css)
const THEMES = [
  { id: "botanical", name: "Botanical", colors: ["#f7f5ef", "#6b8f71", "#2f3a33"] },
  { id: "classic",   name: "Classic",   colors: ["#f4f1ea", "#b08d57", "#1d2a3a"] }
];

// Each section type: friendly name, form fields, and starting values
const SECTION_TYPES = {
  hero: {
    name: "Welcome banner",
    fields: [
      { key: "heading", label: "Heading", type: "text" },
      { key: "subheading", label: "Subheading", type: "text", placeholder: "17 April 2027 · Stellenbosch" },
      { key: "image", label: "Background photo (link)", type: "text", placeholder: "https://..." }
    ],
    defaults: () => ({ heading: "We're getting married!", subheading: "", image: "" })
  },
  countdown: {
    name: "Countdown",
    note: "Counts down to your wedding date automatically.",
    fields: [],
    defaults: () => ({})
  },
  story: {
    name: "Our story",
    fields: [
      { key: "title", label: "Section title", type: "text" },
      { key: "paragraphs", label: "Your story", type: "paragraphs", hint: "Leave an empty line between paragraphs." }
    ],
    defaults: () => ({ title: "Our Story", paragraphs: ["Tell your guests how you met..."] })
  },
  schedule: {
    name: "Schedule",
    fields: [
      { key: "title", label: "Section title", type: "text" },
      { key: "items", label: "Events", type: "list", itemLabel: "event",
        fields: [
          { key: "time", label: "Time", type: "time" },
          { key: "label", label: "What happens", type: "text" }
        ],
        newItem: () => ({ time: "", label: "" }) }
    ],
    defaults: () => ({ title: "The Day", items: [{ time: "15:00", label: "Ceremony" }, { time: "18:00", label: "Reception" }] })
  },
  venue: {
    name: "Venue",
    fields: [
      { key: "title", label: "Section title", type: "text" },
      { key: "name", label: "Venue name", type: "text" },
      { key: "address", label: "Address", type: "text" }
    ],
    defaults: () => ({ title: "Venue", name: "", address: "" })
  },
  faq: {
    name: "Questions (FAQ)",
    fields: [
      { key: "title", label: "Section title", type: "text" },
      { key: "items", label: "Questions", type: "list", itemLabel: "question",
        fields: [
          { key: "q", label: "Question", type: "text" },
          { key: "a", label: "Answer", type: "textarea" }
        ],
        newItem: () => ({ q: "", a: "" }) }
    ],
    defaults: () => ({ title: "Questions", items: [{ q: "What's the dress code?", a: "" }] })
  },
  rsvp: {
    name: "RSVP",
    fields: [
      { key: "title", label: "Section title", type: "text" },
      { key: "deadline", label: "Reply by", type: "date" }
    ],
    defaults: () => ({ title: "RSVP", deadline: "" })
  }
};

function newSection(type) {
  return { type, ...SECTION_TYPES[type].defaults() };
}

function newWedding() {
  const year = new Date().getFullYear() + 1;
  return {
    couple: { partner1: "Your name", partner2: "Partner's name" },
    date: `${year}-06-20T15:00`,
    theme: "botanical",
    sections: ["hero", "countdown", "story", "schedule", "venue", "rsvp"].map(newSection)
  };
}