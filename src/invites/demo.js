// The sample couple every design is shown with before anyone signs in. Same shape as the
// public invitation the API returns, so InviteView renders it exactly like a real one.

const illustration = (bg1, bg2) =>
  "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">
<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs>
<rect width="300" height="400" fill="url(#g)"/>
<circle cx="150" cy="120" r="70" fill="#fff" opacity=".18"/>
<g fill="#2a0f1e" opacity=".85">
<circle cx="118" cy="170" r="26"/><path d="M80 400 Q78 250 118 205 Q158 250 156 400z"/>
<circle cx="186" cy="176" r="24"/><path d="M150 400 Q150 255 186 210 Q222 255 222 400z"/>
<path d="M140 150 q10 -30 40 -10" stroke="#f0c75e" stroke-width="4" fill="none"/>
</g>
<g fill="#f0c75e">${Array.from({ length: 14 }, (_, i) => `<circle cx="${(i * 47) % 300}" cy="${(i * 83) % 260}" r="${1 + (i % 3)}"/>`).join("")}</g>
</svg>`);

const at = (days, hour, minute = 0) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hour - 5, minute - 30, 0, 0); // IST
  return d.toISOString();
};

export function demoInvite(template, palette) {
  return {
    handle: "demo",
    status: "PUBLISHED",
    template,
    palette: palette || Object.keys(template?.spec?.palettes || {})[0],
    languages: ["en", "hi"],
    brideName: "Ananya Mehta",
    groomName: "Kabir Malhotra",
    brideFamily: [{ relation: "Daughter of", name: "Smt. Ritu & Shri Vikram Mehta" }],
    groomFamily: [{ relation: "Son of", name: "Smt. Neha & Shri Arjun Malhotra" }],
    story: "We met over a delayed flight to Goa and haven't stopped talking since.",
    hashtag: "AnKaBandhan",
    weddingCity: "Udaipur",
    cover: { id: "c", kind: "COUPLE", url: illustration("#f7b2c4", "#f6b81a") },
    photos: [
      { id: "c", kind: "COUPLE", url: illustration("#f7b2c4", "#f6b81a") },
      { id: "m1", kind: "MEMORY", url: illustration("#a8d5c2", "#245446"), caption: "Goa, where it began" },
      { id: "m2", kind: "MEMORY", url: illustration("#c9b6ff", "#1b1f4b"), caption: "The proposal" },
    ],
    events: [
      { id: "e1", type: "MEHNDI", title: "Mehndi", startsAt: at(45, 16), venueName: "Mehta Haveli", venueAddress: "Lake Pichola, Udaipur", dressCode: "Greens and pinks" },
      { id: "e2", type: "SANGEET", title: "Sangeet Night", startsAt: at(45, 20), venueName: "The Leela Palace", venueAddress: "Lake Pichola, Udaipur" },
      { id: "e3", type: "WEDDING", title: "Shubh Vivah", startsAt: at(46, 19), venueName: "City Palace", venueAddress: "City Palace Complex, Udaipur" },
    ],
    guest: null,
    expiresAt: null,
  };
}

// dalaillama.in/w/demo: a full sample card for ads and for couples to try, with a guest's own
// link (the Sharma family) so the RSVP can be shown. Nothing is saved. ?design=<code>,
// ?lang=<code> and ?photo=<url> swap the design, language and couple photo.
export const SAMPLE_PHOTO = "https://images.unsplash.com/photo-1630526720753-aa4e71acf67d?w=640&q=70&fm=jpg&fit=crop";

const unsplash = (id) => `https://images.unsplash.com/${id}?w=520&q=70&fm=jpg&fit=crop`;
// Free Unsplash licence photos (commercial use allowed), loaded from Unsplash, not copied here.
const SAMPLE_MEMORIES = [
  { id: "m1", kind: "MEMORY", url: unsplash("photo-1755234993813-054bc8c8a698"), caption: "Mehndi" },
  { id: "m2", kind: "MEMORY", url: unsplash("photo-1771992228898-79342c9c1c39"), caption: "Haldi and marigolds" },
  { id: "m3", kind: "MEMORY", url: unsplash("photo-1774020039205-7ea6e6eff43a"), caption: "The rings" },
  { id: "m4", kind: "MEMORY", url: unsplash("photo-1774024050561-4ee0148c8526"), caption: "Saat janam ka bandhan" },
  { id: "m5", kind: "MEMORY", url: unsplash("photo-1772127822552-ce9ef537bdcf"), caption: "Where we say yes" },
];

export function sampleCard(template, { lang = "hi", photo = SAMPLE_PHOTO } = {}) {
  const card = demoInvite(template);
  const cover = { id: "c", kind: "COUPLE", url: photo };
  return {
    ...card,
    languages: [lang],
    weddingCity: "Jaipur",
    hashtag: "AnKaBandhan",
    cover,
    photos: [cover, ...SAMPLE_MEMORIES],
    events: [
      { id: "e1", type: "HALDI", title: "Haldi", startsAt: at(30, 10), venueName: "Narain Niwas Palace", venueAddress: "Kanota Bagh, Narain Singh Road, Jaipur" },
      { id: "e2", type: "MEHNDI", title: "Mehndi", startsAt: at(30, 16), venueName: "Narain Niwas Palace", venueAddress: "Kanota Bagh, Narain Singh Road, Jaipur", dressCode: "Greens and pinks" },
      { id: "e3", type: "SANGEET", title: "Sangeet", startsAt: at(30, 20), venueName: "Jai Mahal Palace", venueAddress: "Jacob Road, Civil Lines, Jaipur" },
      { id: "e4", type: "WEDDING", title: "Shubh Vivah", startsAt: at(31, 19), venueName: "Rambagh Palace", venueAddress: "Bhawani Singh Road, Jaipur" },
      { id: "e5", type: "RECEPTION", title: "Reception", startsAt: at(32, 20), venueName: "Jai Mahal Palace", venueAddress: "Jacob Road, Civil Lines, Jaipur" },
    ],
    guest: { name: "Sharma Family", partySize: 4, rsvps: [] },
  };
}
