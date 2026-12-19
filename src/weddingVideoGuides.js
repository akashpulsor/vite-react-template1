// Wedding invitation video guides: one page per kind of search the wedding ads see
// ("bengali wedding invitation video", "marriage invitation video", "ai wedding invitation video").
// Each page shows how the video is made, step by step, then the finished sample film.
// Plain data, shared by the app (WeddingVideoGuide.jsx) and the prerender script.
// No prices here: the launch price changes on 1 Jan and prerendered pages would go stale.

export const WEDDING_VIDEO_BASE_PATH = "/wedding-invitation-video";

export const SAMPLE_FILM = {
  src: "/wedding/wedding-film-1.mp4?v=2",
  poster: "/wedding/wedding-film-1.webp?v=2",
  title: "Haldi to vidaai",
  note: "Made in our AI studio · the people are AI-generated",
  seconds: 18,
};

// Frames from the sample film, in the order they appear.
export const FILM_FRAMES = {
  haldi: { src: "/wedding/steps/film-haldi.webp", alt: "Haldi scene from our sample invitation video" },
  mehendi: { src: "/wedding/steps/film-mehendi.webp", alt: "Mehendi scene from our sample invitation video" },
  crossfade: { src: "/wedding/steps/film-crossfade.webp", alt: "Two scenes fading into each other in our sample video" },
  pheras: { src: "/wedding/steps/film-pheras.webp", alt: "Pheras scene from our sample invitation video" },
  vidaai: { src: "/wedding/steps/film-vidaai.webp", alt: "Vidaai scene from our sample invitation video" },
};

/** The five steps from photos to finished video; step 2 names this kind of wedding's own scenes. */
export function guideSteps(guide) {
  return [
    {
      title: "You add your photos, names and dates",
      body: "In the invitation studio: a few clear photos of the bride and groom, your names, the wedding date and each function with its venue. Pick \"Card with video\" when you publish.",
      images: [],
    },
    {
      title: "We write one scene per function",
      body: `Our team plans a short story for your wedding, one scene for each moment: ${guide.scenes.map(([name]) => name).join(", ")}.`,
      images: [],
    },
    {
      title: "Our studio makes each scene",
      body: "Each scene is made in our AI video studio from your photos, in the outfits and setting you choose. These are scenes from our sample film.",
      images: [FILM_FRAMES.haldi, FILM_FRAMES.mehendi, FILM_FRAMES.pheras, FILM_FRAMES.vidaai],
    },
    {
      title: "We join them with soft fades, your names and music",
      body: "The scenes are joined with gentle crossfades, your names, date and venues go on screen, and music goes under it. Here two scenes are fading into each other.",
      images: [FILM_FRAMES.crossfade],
    },
    {
      title: "Ready within 24 hours",
      body: "The finished vertical video plays on your own invitation card, where guests RSVP for each function, and you get the video file to send alone on WhatsApp or post as a status.",
      images: [],
    },
  ];
}

export const weddingVideoGuides = [
  {
    slug: "bengali-wedding-invitation-video",
    title: "Bengali wedding invitation video",
    seoTitle: "Bengali Wedding Invitation Video: How It's Made, With a Sample | Dalaillama",
    description:
      "A Bengali wedding invitation video made from your photos, from gaye holud to sindoor daan, with names in Bengali or English. See how it's made, step by step, and watch a sample.",
    kicker: "Bengali wedding invitation video",
    headline: "Your Bengali wedding invitation video, from gaye holud to bou bhaat.",
    intro: [
      "A short vertical video for WhatsApp that tells your biye the way a Bengali wedding goes: the turmeric of gaye holud, the betel leaves lowered at shubho drishti, the red of sindoor daan.",
      "Our team makes it from your photos within 24 hours. Shubho Bibaho, your names and dates can be written in Bengali, English or both.",
    ],
    scenes: [
      ["Aiburobhat", "the last bachelor meal with family"],
      ["Gaye holud", "turmeric, laughter and yellow saris"],
      ["Shubho drishti", "the betel leaves come down and you see each other"],
      ["Mala badal", "garlands exchanged, lifted high on the piri"],
      ["Sindoor daan", "the moment the vermilion goes on"],
      ["Bou bhaat", "the reception and the first meal at the new home"],
    ],
    sampleNote:
      "Our sample film follows a North Indian wedding, from haldi to vidaai. Yours follows your own: the same way of working, with your Bengali rituals as the scenes.",
    extras: [
      ["Bengali or English lettering", "Shubho Bibaho, your names, parents' names and dates in Bengali script, English, or both side by side."],
      ["Your rituals, in your order", "Leave out what your family doesn't do, add what it does: ashirbad, dodhi mangal, kanakanjali."],
      ["Red and white, alta and topor", "Tell us the sari, the topor and the shola mukut, and the scenes are made in those colours."],
      ["Sent on WhatsApp", "One link with the card and the video, or the video on its own for family groups and status."],
    ],
    faq: [
      ["Can the text be in Bengali?", "Yes. Names, dates, venues and the greeting can be in Bengali script, in English, or in both."],
      ["Which Bengali rituals can be in the video?", "Any you want: aiburobhat, gaye holud, shubho drishti, mala badal, sindoor daan, bou bhaat, and others your family follows. One scene per moment works best."],
      ["Do I need professional photos?", "No. Clear phone photos of both of you, facing the camera in good light, are enough."],
      ["How long does it take?", "Within 24 hours of sending your photos and details."],
    ],
  },
  {
    slug: "marriage-invitation-video",
    title: "Marriage invitation video",
    seoTitle: "Marriage Invitation Video (Shadi Card Video): How It's Made, With a Sample | Dalaillama",
    description:
      "A marriage invitation video, or shadi card video, made from your photos within 24 hours: one scene per function, your names, dates and music. See each step and watch a sample.",
    kicker: "Marriage invitation video · shadi card video",
    headline: "A marriage invitation video your family will forward on.",
    intro: [
      "The shadi card, as a short video: a scene for each function, your names and dates on screen, music under it, vertical for WhatsApp and status.",
      "Our team makes it from your photos within 24 hours. It plays on your own invitation card with RSVP, or you send the video alone.",
    ],
    scenes: [
      ["Haldi", "turmeric and marigolds"],
      ["Mehendi", "the bride's hands, the evening's colour"],
      ["Sangeet", "family, music and dancing"],
      ["Pheras", "the seven rounds around the fire"],
      ["Vidaai", "the goodbye that makes everyone cry"],
    ],
    sampleNote: "This is our sample film, made the same way yours will be, with your own photos and functions.",
    extras: [
      ["Hindi, English or both", "Names, dates and the shubh vivah greeting in Hindi, English, or your language."],
      ["Every function on one screen", "Dates, times and venues for each function, with maps on the card."],
      ["Music under it", "Soft shehnai, a film song feel, or quiet strings: tell us the mood."],
      ["A card that takes RSVPs", "Guests tap yes or no for each function, and you see who is coming in one list."],
    ],
    faq: [
      ["What is a shadi card video?", "A wedding invitation as a short video instead of a printed card: your names, dates and functions, with scenes and music, sent on WhatsApp."],
      ["How long is the video?", "Under a minute, so people watch it to the end before forwarding it."],
      ["Can I send it without the card?", "Yes. You get the video file to send alone, and it also plays on your invitation card."],
      ["How long does it take?", "Within 24 hours of sending your photos and details."],
    ],
  },
  {
    slug: "ai-wedding-invitation-video",
    title: "AI wedding invitation video",
    seoTitle: "AI Wedding Invitation Video From Your Photos: How It's Made | Dalaillama",
    description:
      "An AI wedding invitation video made from your photos by our team within 24 hours: cinematic scenes for each function, your names, dates and music. See how it's made and watch a sample.",
    kicker: "AI wedding invitation video",
    headline: "An AI wedding invitation video that looks like a film, made from your photos.",
    intro: [
      "Cinematic scenes of your wedding functions, made in our AI video studio from your photos: no shoot, no editing software, no template with your name pasted in.",
      "Our team writes the scenes, makes them and finishes the video within 24 hours. You approve it before it goes out.",
    ],
    scenes: [
      ["Haldi", "warm light and marigolds"],
      ["Mehendi", "close on the hands"],
      ["The wedding", "the mandap and the fire"],
      ["Vidaai", "the goodbye"],
    ],
    sampleNote: "Every person in this sample is AI-generated. In yours, the scenes are made from your own photos.",
    extras: [
      ["Made from your photos", "Clear phone photos of you both are enough; the scenes are made to look like you."],
      ["Your outfits", "Send a photo of each outfit and the scenes are made in it."],
      ["Not a template", "The scenes are made for your wedding, so no other couple has the same video."],
      ["You approve it", "If a scene isn't right, we change it before you send the video."],
    ],
    faq: [
      ["Is it really made with AI?", "Yes. Each scene is made in our AI video studio from your photos, then our team joins the scenes, adds your names, dates and music, and checks it."],
      ["Will it look like us?", "It's made from your photos, so clear, well-lit photos facing the camera give the closest likeness. You see it before anyone else does."],
      ["Can I use it without the card?", "Yes. You get the video file, and it also plays on your invitation card with RSVP."],
      ["How long does it take?", "Within 24 hours of sending your photos and details."],
    ],
  },
];

export const getWeddingVideoGuide = (slug) => weddingVideoGuides.find((guide) => guide.slug === slug) || null;

export const weddingVideoGuidePath = (guide) => `${WEDDING_VIDEO_BASE_PATH}/${guide.slug}`;

/** HowTo + VideoObject + FAQPage, for search results. */
export function weddingVideoGuideStructuredData(guide, siteUrl) {
  const url = `${siteUrl}${weddingVideoGuidePath(guide)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: `How a ${guide.title.toLowerCase()} is made`,
      description: guide.description,
      totalTime: "P1D",
      step: guideSteps(guide).map((step, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: step.title,
        text: step.body,
        url: `${url}#step-${i + 1}`,
        ...(step.images[0] ? { image: `${siteUrl}${step.images[0].src}` } : {}),
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      name: `Sample wedding invitation video: ${SAMPLE_FILM.title}`,
      description: `A sample wedding invitation video made by Dalaillama. ${SAMPLE_FILM.note}.`,
      thumbnailUrl: `${siteUrl}${SAMPLE_FILM.poster}`,
      contentUrl: `${siteUrl}${SAMPLE_FILM.src}`,
      uploadDate: "2026-12-17",
      duration: `PT${SAMPLE_FILM.seconds}S`,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: guide.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];
}
