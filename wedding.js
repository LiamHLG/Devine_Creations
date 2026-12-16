const WEDDING = {
  couple: { partner1: "Thabo", partner2: "Lerato" },
  date: "2027-04-17T15:00:00",
  theme: "botanical", // try "classic"

  sections: [
    {
      type: "hero",
      heading: "We're getting married!",
      subheading: "17 April 2027 · Stellenbosch",
      image: "images/hero.jpg"
    },
    { type: "countdown" },
    {
      type: "story",
      title: "Our Story",
      paragraphs: [
        "We met at a friend's braai in 2019 and argued about rugby all evening.",
        "Five years later, on a hike up Table Mountain, he finally asked."
      ]
    },
    {
      type: "schedule",
      title: "The Day",
      items: [
        { time: "14:30", label: "Guests arrive" },
        { time: "15:00", label: "Ceremony" },
        { time: "16:30", label: "Drinks & canapés" },
        { time: "18:30", label: "Reception & dinner" }
      ]
    },
    {
      type: "venue",
      title: "Venue",
      name: "Lourensford Wine Estate",
      address: "Lourensford Road, Somerset West, 7130"
    },
    {
      type: "faq",
      title: "Questions",
      items: [
        { q: "What's the dress code?", a: "Garden formal. Comfortable shoes for the lawn!" },
        { q: "Can I bring a plus-one?", a: "Only if your invitation includes one." }
      ]
    },
    { type: "rsvp", title: "RSVP", deadline: "2027-03-01" }
  ]
};