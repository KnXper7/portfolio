/* =====================================================================
   CONTENT.JS — ALL THE WORDS, LINKS AND COLORS OF YOUR SITE LIVE HERE.
   ---------------------------------------------------------------------
   How to edit:
   • Change anything between quotes "like this".
   • Wrap words in **double stars** to highlight them.
   • To add a project, copy one { ... }, block, paste it below, edit it.
   • To remove one, delete its whole { ... }, block.
   • Leave out a line (like demo:) and that button just won't show.
   • Keep the commas between items. Save, then refresh the browser.
   ===================================================================== */

const SITE = {

  // ---------- Hero (top of the page) ----------
  name: "Koundinya Namuduri",
  heroLead: "I create",
  heroWords: ["websites.", "Unity games.", "VR games.", "hackathon projects."],   // these rotate
  bio: "Simple, user-friendly websites and engaging Unity games.",

  // ---------- About me (right under the top of the page) ----------
  // Line 1 is the big greeting, line 2 is the large sentence, the rest are normal paragraphs.
  // **word** = shiny gradient text, *word* = the italic accent font.
  photo: "images/me.jpg",
  aboutTitle: "About me",
  about: [
    "Hi, I'm **Koundinya.**",
    "I make *simple, user-friendly* websites and *engaging* Unity games.",
    "I started off by making and publishing a mobile game called Tilt It, and that's where I found my passion in developing software.",
    "Most of what I make starts at a hackathon or a competition. Lately I've been working on multiple games.",
  ],

  // The liquid-chrome orb. colorB = its main color, colorA = tint of the rainbow sheen.
  // speed 1 = normal, 0.5 = slower, 2 = faster.
  orb: { colorA: "#ff4fd8", colorB: "#2f7dff", speed: 1 },

  // ---------- Projects ----------
  // Keep descriptions to one short line.
  //   image:  "images/healthsync.jpg"  a screenshot (optional; a color tile shows until you add one)
  //   colors: ["#color1", "#color2", "#color3"]  the tile's colors (optional)
  featuredTitle: "My projects",
  featured: [
    { title: "Mixed Signals",
      subtitle: "Veritas AI hackathon",
      description: "You type a sentence that mixes two languages, and it shows you what the person actually means.",
      image: "images/mixed-signals.jpg",
      colors: ["#7a6bff", "#ff5fd2", "#ffb347"],
      code: "https://github.com/KnXper7/veritas-ai-hackathon",
      demo: "https://knxper7.github.io/veritas-ai-hackathon/" },

    { title: "HealthSync",
      subtitle: "Congressional App Challenge 2026",
      description: "An app that monitors the air quality and other metrics to ensure you stay healthy, based on your symptoms",
      image: "images/healthsync.jpg",
      colors: ["#ffb347", "#ff5fd2", "#7a6bff"],
      code: "https://github.com/KnXper7/congressional_app_challenge",
      demo: "https://www.youtube.com/@health.synccac", demoLabel: "Demo video" },

    { title: "Real-AI-ze",
      subtitle: "804 Hacks",
      description: "An app that tracks your AI usage.",
      image: "images/real-ai-ze.jpg",
      colors: ["#ff2a6d", "#ff3df5", "#2ad4ff"],
      code: "https://github.com/KnXper7/804_hacks_real-ai-ze",
      demo: "https://knxper7.github.io/804_hacks_real-ai-ze/www/index.html" },

    { title: "Crumb & Co.",
      subtitle: "FBLA Introduction to Programming",
      description: "A bakery website where you can order, pay, and track your order.",
      image: "images/crumb-and-co.jpg",
      colors: ["#ffd36e", "#ff9a6b", "#c2553d"],
      code: "https://github.com/KnXper7/FBLA-Intro-To-Programming",
      demo: "https://knxper7.github.io/FBLA-Intro-To-Programming/" },

    { title: "SOL Pass Redesign",
      subtitle: "Website redesign",
      description: "A mockup of how I'd redesign the SOL Pass website.",
      image: "images/sol-pass.jpg",
      colors: ["#3d8bff", "#38e8c8", "#e8ecf5"],
      code: "https://github.com/KnXper7/sol-pass-redesign-mockup",
      demo: "https://knxper7.github.io/sol-pass-redesign-mockup/" },
  ],

  // ---------- Games ----------
  gamesTitle: "Games",
  games: [
    { title: "Paper Siege", subtitle: "Meta VR Start competition · mixed reality",
      description: "A paper village sits on a table in front of you, and you protect it from invaders with just your hands. No controllers.",
      image: "images/paper-siege.jpg",
      colors: ["#ff9a3d", "#ff3d7f", "#6b3dff"] },
    { title: "The Illuminator", subtitle: "TSA Video Game Design",
      description: "A hard 2D platformer where you play as Wick, the last spark, and relight a city that went dark.",
      image: "images/the-illuminator.jpg",
      colors: ["#ffd36e", "#ff7a3d", "#2a1a5e"],
      code: "https://github.com/KnXper7/TSA-Video-Game-Design-2027" },
    { title: "The Gateway", subtitle: "TSA Video Game Design 2027",
      description: "A space game you can play right in your browser.",
      image: "images/the-gateway.jpg",
      colors: ["#3dffe0", "#2a8cff", "#b04dff"],
      code: "https://github.com/KnXper7/The-Gateway-TSA-2027",
      demo: "https://knxper7.github.io/The-Gateway-TSA-2027/", demoLabel: "Play it" },
  ],

  // ---------- Skills ----------
  skillsTitle: "Tools & languages",
// Each tool is a bouncy ball you can grab and throw. color = the ball's color.
  // icon = a picture link (these come from devicon.dev) or your own file like "icons/html.svg". Delete it for text only.
  // ballStyle: "glow" (glossy + coloured glow), "pearl" (pastel shimmer),
  //            "bubble" (see-through glass) or "neon" (dark with a lit rim).
  ballStyle: "glow",
  
  skills: [
    { name: "HTML",        color: "#ff6a3d", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-plain.svg" },
    { name: "CSS",         color: "#3d8bff", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-plain.svg" },
    { name: "JavaScript",  color: "#ffd83d", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-plain.svg" },
    { name: "Java (FTC)",  color: "#ff4f6a", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-plain.svg" },
    { name: "C#",          color: "#a24dff", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-plain.svg" },
    { name: "Unity",       color: "#e8ecf5", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/unity/unity-plain.svg" },
    { name: "Git",         color: "#ff5a36", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-plain.svg" },
    { name: "GitHub",       color: "#38e8c8", icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg" },
  ],

  // ---------- My story so far (oldest first, shown under About me) ----------
  // when = the date, what = the title, note = one short sentence.
  timelineTitle: "How I got here",
  timeline: [
    { when: "2023", what: "Tilt It", note: "A mobile game I made and published. This is where I found my passion in developing software." },
    { when: "2025", what: "The Illuminator", note: "My game for TSA Video Game Design." },
    { when: "Oct 2026", what: "HealthSync", note: "My team's app for the Congressional App Challenge." },
    { when: "Oct 2026", what: "Real-AI-ze", note: "I made this at 804 Hacks." },
    { when: "Nov 2026", what: "Mixed Signals", note: "I made this for the Veritas AI hackathon." },
    { when: "Nov 2026", what: "Paper Siege", note: "My first mixed reality game, for the Meta VR Start competition." },
    { when: "Next", what: "Publishing our games", note: "We're planning on publishing The Illuminator, The Gateway, and Paper Siege." },
  ],

  // ---------- Contact ----------
  contactTitle: "Let's create **something.**",
  contactText: "Have an idea, or want to make something together? Message me.",
  links: [
    { label: "GitHub",   url: "https://github.com/KnXper7" },
    { label: "LinkedIn", url: "" },          // paste your URL
    { label: "Email",    url: "" },          // e.g. "mailto:you@example.com"
  ],

  footer: "© 2026 Koundinya Namuduri",
};
