// Builds the portfolio wireframe on the current page.
// Run once: Plugins → Development → Portfolio Wireframe Builder.

const S = {
  name: "Koundinya Namuduri",
  initials: "KN",
  tagline: "I create simple, user-friendly websites, as well as engaging Unity games.",
  about: "[Sentence 1: who you are, school/grade.] [Sentence 2: what you like building.] [Sentence 3: what you're learning next.]",
  featured: [
    ["HealthSync", "Congressional App Challenge 2026 · team of 4", "Health app built for the Congressional App Challenge.", "JavaScript · Team", "Demo video   Code"],
    ["Real-AI-ze", "804 Hacks", "Hackathon project, deployed on GitHub Pages.", "HTML · CSS · Hackathon", "Live demo   Code"],
    ["Biobuzz Playground", "FTC robotics simulator", "Browser playground for learning FTC Java: virtual test bench plus the full 2026–27 BIOBUZZ arena.", "HTML · JavaScript · Java · FTC", "Live demo   Code"],
    ["Kiroween Project", "Kiroween 2026 hackathon · team of 2", "[Describe what you built and your role.]", "Hackathon · Team", "Code"],
  ],
  more: [
    ["Cite Bud", "", "[What does it do?]", "HTML", "Code"],
    ["Etch-a-Sketch", "", "The Odin Project: grid drawing pad built with DOM manipulation.", "JavaScript · Odin Project", "Code"],
    ["Sign-up Form", "", "The Odin Project: sign-up page with form validation.", "HTML · CSS · Odin Project", "Code"],
    ["PromptMaker", "", "[Push it to GitHub and describe it here.]", "TODO", ""],
  ],
  games: [
    ["[Unity game 1]", "", "Genre · what makes it fun", "Unity · C#", "Play"],
    ["[Unity game 2]", "", "Genre · what makes it fun", "Unity · C#", "Play"],
  ],
  skills: ["HTML", "CSS", "JavaScript", "Java (FTC)", "C# / Unity", "Git & GitHub", "GitHub Pages", "Team collaboration"],
  timeline: [
    ["Nov 2026", "Kiroween 2026 hackathon", "Built with Aasrith Jangala"],
    ["Oct 2026", "Congressional App Challenge: HealthSync", "Team of 4"],
    ["Oct 2026", "804 Hacks: Real-AI-ze", "Shipped live on GitHub Pages"],
    ["Aug–Sep 2026", "The Odin Project", "Foundations coursework"],
  ],
};

const W = 1200;          // page width
const PAD = 24;
let FAMILY = "Roboto Mono";

async function loadFonts() {
  try {
    await figma.loadFontAsync({ family: FAMILY, style: "Regular" });
    await figma.loadFontAsync({ family: FAMILY, style: "Bold" });
  } catch (e) {
    FAMILY = "Inter";
    await figma.loadFontAsync({ family: FAMILY, style: "Regular" });
    await figma.loadFontAsync({ family: FAMILY, style: "Bold" });
  }
}

// ---------- Theme variables (edit colors in the Variables panel) ----------
let V = {};
function makeTheme() {
  const col = figma.variables.createVariableCollection("Theme");
  const mode = col.modes[0].modeId;
  const add = (name, rgb, scopes) => {
    const v = figma.variables.createVariable(name, col, "COLOR");
    v.setValueForMode(mode, rgb);
    v.scopes = scopes;
    return v;
  };
  V.bg = add("bg", { r: 1, g: 1, b: 1 }, ["FRAME_FILL", "SHAPE_FILL"]);
  V.ink = add("ink", { r: 0, g: 0, b: 0 }, ["ALL_FILLS", "STROKE_COLOR"]);
  V.muted = add("muted", { r: 0.4, g: 0.4, b: 0.4 }, ["TEXT_FILL"]);
}
const paint = v => [figma.variables.setBoundVariableForPaint({ type: "SOLID", color: { r: 0, g: 0, b: 0 } }, "color", v)];

// ---------- Helpers ----------
function autoLayout(dir, { name, itemSpacing = 0 } = {}) {
  const f = figma.createFrame();
  f.layoutMode = dir;
  f.primaryAxisSizingMode = "AUTO";
  f.counterAxisSizingMode = "AUTO";
  f.itemSpacing = itemSpacing;
  if (name) f.name = name;
  return f;
}
function text(str, size = 14, bold = false, muted = false) {
  const t = figma.createText();
  t.fontName = { family: FAMILY, style: bold ? "Bold" : "Regular" };
  t.fontSize = size;
  t.characters = str;
  t.fills = paint(muted ? V.muted : V.ink);
  return t;
}
function wrapText(parent, t) {           // text that fills width and wraps
  parent.appendChild(t);
  t.textAutoResize = "HEIGHT";
  t.layoutSizingHorizontal = "FILL";
  return t;
}
function box(dir, name, { gap = 12, pad = 0, border = true, dashed = false } = {}) {
  const f = autoLayout(dir, { name, itemSpacing: gap });
  f.paddingTop = f.paddingBottom = f.paddingLeft = f.paddingRight = pad;
  f.fills = paint(V.bg);
  if (border) { f.strokes = paint(V.ink); f.strokeWeight = 2; if (dashed) f.dashPattern = [6, 4]; }
  return f;
}
function fill(parent, child) { parent.appendChild(child); child.layoutSizingHorizontal = "FILL"; return child; }

// Image placeholder: bordered box with an X
function placeholder(w, h, label) {
  const f = figma.createFrame();
  f.name = "Image placeholder";
  f.resize(w, h);
  f.fills = paint(V.bg);
  f.strokes = paint(V.ink); f.strokeWeight = 2;
  for (const [x1, y1, x2, y2] of [[0, 0, w, h], [0, h, w, 0]]) {
    const svg = figma.createNodeFromSvg(`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="black" stroke-width="1.5"/></svg>`);
    svg.fills = [];
    f.appendChild(svg); svg.x = 0; svg.y = 0;
    svg.constraints = { horizontal: "SCALE", vertical: "SCALE" };
    for (const n of svg.findAll(n => n.type === "VECTOR")) n.strokes = paint(V.ink);
  }
  const tag = box("HORIZONTAL", "Label", { pad: 4 });
  tag.strokeWeight = 1;
  tag.appendChild(text(label, 12));
  f.appendChild(tag);
  tag.x = (w - tag.width) / 2; tag.y = (h - tag.height) / 2;
  tag.constraints = { horizontal: "CENTER", vertical: "CENTER" };
  return f;
}

// Section with the little "01 · Hero" label on its border
function section(parent, label, title) {
  const s = box("VERTICAL", label, { gap: 16, pad: PAD });
  fill(parent, s);
  s.paddingTop = 32;
  s.clipsContent = false;
  const tag = autoLayout("HORIZONTAL", { name: "Section tag" });
  tag.paddingLeft = tag.paddingRight = 8;
  tag.fills = paint(V.bg);
  tag.appendChild(text(label.toUpperCase(), 12));
  s.appendChild(tag);
  tag.layoutPositioning = "ABSOLUTE";
  tag.x = 16; tag.y = -9;
  if (title) s.appendChild(text(title, 22, true));
  return s;
}

// ---------- Components ----------
function makeComponents(home) {
  const lib = figma.createFrame();
  lib.name = "Components (edit these → every copy updates)";
  lib.fills = [];
  lib.layoutMode = "VERTICAL"; lib.itemSpacing = 40;
  lib.primaryAxisSizingMode = "AUTO"; lib.counterAxisSizingMode = "AUTO";
  lib.x = W + 200; lib.y = 0;
  home.appendChild(lib);

  // Button
  const btn = figma.createComponent();
  btn.name = "Button";
  btn.layoutMode = "HORIZONTAL"; btn.primaryAxisSizingMode = "AUTO"; btn.counterAxisSizingMode = "AUTO";
  btn.paddingTop = btn.paddingBottom = 8; btn.paddingLeft = btn.paddingRight = 16;
  btn.fills = paint(V.bg); btn.strokes = paint(V.ink); btn.strokeWeight = 2;
  const bt = text("Button", 14, true); btn.appendChild(bt);
  const btnLabel = btn.addComponentProperty("Label", "TEXT", "Button");
  bt.componentPropertyReferences = { characters: btnLabel };
  lib.appendChild(btn);

  // Chip
  const chip = figma.createComponent();
  chip.name = "Chip";
  chip.layoutMode = "HORIZONTAL"; chip.primaryAxisSizingMode = "AUTO"; chip.counterAxisSizingMode = "AUTO";
  chip.paddingTop = chip.paddingBottom = 4; chip.paddingLeft = chip.paddingRight = 10;
  chip.fills = paint(V.bg); chip.strokes = paint(V.ink); chip.strokeWeight = 1;
  const ct = text("Skill", 14); chip.appendChild(ct);
  const chipLabel = chip.addComponentProperty("Label", "TEXT", "Skill");
  ct.componentPropertyReferences = { characters: chipLabel };
  lib.appendChild(chip);

  // Project card
  const card = figma.createComponent();
  card.name = "Project Card";
  card.layoutMode = "VERTICAL"; card.primaryAxisSizingMode = "AUTO"; card.counterAxisSizingMode = "FIXED";
  card.resize(360, 100);
  card.fills = paint(V.bg); card.strokes = paint(V.ink); card.strokeWeight = 2;
  card.clipsContent = true;
  const img = placeholder(360, 200, "screenshot");
  img.strokes = []; card.appendChild(img); img.layoutSizingHorizontal = "FILL";
  const line = figma.createRectangle(); line.name = "Divider"; line.resize(360, 2); line.fills = paint(V.ink);
  card.appendChild(line); line.layoutSizingHorizontal = "FILL";
  const body = autoLayout("VERTICAL", { name: "Body", itemSpacing: 8 });
  body.paddingTop = body.paddingBottom = body.paddingLeft = body.paddingRight = 16; body.fills = [];
  card.appendChild(body); body.layoutSizingHorizontal = "FILL";
  const props = {};
  for (const [key, def, size, bold, muted] of [
    ["Title", "Project title", 17, true, false],
    ["Subtitle", "Event · team", 12, false, true],
    ["Description", "What it does, in one or two sentences.", 14, false, false],
    ["Tags", "HTML · CSS", 12, false, true],
    ["Links", "Live demo   Code", 13, true, false],
  ]) {
    const t = wrapText(body, text(def, size, bold, muted));
    t.name = key;
    props[key] = card.addComponentProperty(key, "TEXT", def);
    t.componentPropertyReferences = { characters: props[key] };
  }
  lib.appendChild(card);

  return { btn, chip, card, props, btnLabel, chipLabel };
}

// ---------- Build ----------
async function main() {
  await loadFonts();
  // Clear anything left by an earlier run of this plugin
  const leftovers = figma.currentPage.children.filter(n =>
    n.name === "Portfolio — Desktop" || n.name.startsWith("Components (") || n.name === "Button");
  for (const n of leftovers) if (!n.removed) n.remove();
  for (const c of await figma.variables.getLocalVariableCollectionsAsync()) if (c.name === "Theme") c.remove();
  makeTheme();
  const page = figma.currentPage;
  const C = makeComponents(page);

  const root = box("VERTICAL", "Portfolio — Desktop", { gap: 28, pad: 32, border: false });
  root.resize(W, 100);
  root.primaryAxisSizingMode = "AUTO";
  root.counterAxisSizingMode = "FIXED";
  root.x = 0; root.y = 0;
  page.appendChild(root);

  const btn = (parent, label) => { const b = C.btn.createInstance(); b.setProperties({ [C.btnLabel]: label }); parent.appendChild(b); return b; };
  const cards = (parent, list, cols) => {
    const grid = box("HORIZONTAL", "Grid", { gap: 16, border: false });
    grid.fills = []; grid.layoutWrap = "WRAP"; grid.counterAxisSpacing = 16;
    fill(parent, grid);
    const cw = Math.floor((W - 64 - 2 * PAD - 4 - 16 * (cols - 1)) / cols);
    for (const [Title, Subtitle, Description, Tags, Links] of list) {
      const c = C.card.createInstance();
      const P = C.props;
      c.setProperties({ [P.Title]: Title, [P.Subtitle]: Subtitle || " ", [P.Description]: Description, [P.Tags]: Tags, [P.Links]: Links || " " });
      c.resize(cw, c.height);
      if (Title.startsWith("[") || Tags === "TODO") c.dashPattern = [6, 4];
      grid.appendChild(c);
      c.layoutSizingVertical = "HUG";
    }
  };

  // Nav
  const nav = box("HORIZONTAL", "Nav", { gap: 24, pad: 14 });
  fill(root, nav);
  nav.primaryAxisAlignItems = "SPACE_BETWEEN"; nav.counterAxisAlignItems = "CENTER";
  nav.appendChild(text(`[ ${S.initials} ]`, 16, true));
  const links = box("HORIZONTAL", "Links", { gap: 20, border: false }); links.fills = [];
  for (const l of ["About", "Projects", "Games", "Skills", "Hackathons", "Contact"]) links.appendChild(text(l, 14));
  nav.appendChild(links);

  // Hero
  const hero = section(root, "01 · Hero");
  hero.layoutMode = "HORIZONTAL"; hero.layoutSizingHorizontal = "FILL"; hero.layoutSizingVertical = "HUG"; hero.itemSpacing = 32; hero.counterAxisAlignItems = "CENTER";
  const left = box("VERTICAL", "Intro", { gap: 12, border: false }); left.fills = [];
  hero.appendChild(left); left.layoutGrow = 1;
  left.appendChild(text("Hi, I'm", 13, false, true));
  left.appendChild(text(S.name, 44, true));
  wrapText(left, text(S.tagline, 16));
  const row = box("HORIZONTAL", "Buttons", { gap: 12, border: false }); row.fills = [];
  left.appendChild(row);
  btn(row, "View my work"); btn(row, "GitHub"); btn(row, "Resume");
  hero.appendChild(placeholder(320, 320, "your photo"));

  // About
  wrapText(section(root, "02 · About", "About me"), text(S.about, 15));

  // Projects
  const proj = section(root, "03 · Projects", "Featured projects");
  cards(proj, S.featured, 2);
  proj.appendChild(text("More work", 22, true));
  cards(proj, S.more, 4);

  // Games
  const games = section(root, "04 · Games", "Games");
  games.appendChild(text("Unity games: add a WebGL build, itch.io link, or gameplay GIF.", 13, false, true));
  cards(games, S.games, 4);

  // Skills
  const skills = section(root, "05 · Skills", "Tools & languages");
  const chips = box("HORIZONTAL", "Chips", { gap: 8, border: false }); chips.fills = []; chips.layoutWrap = "WRAP"; chips.counterAxisSpacing = 8;
  fill(skills, chips);
  for (const s of S.skills) { const c = C.chip.createInstance(); c.setProperties({ [C.chipLabel]: s }); chips.appendChild(c); }

  // Timeline
  const tl = section(root, "06 · Hackathons", "Hackathons & competitions");
  const list = box("VERTICAL", "Timeline", { gap: 18, pad: 0, border: false }); list.fills = [];
  list.paddingLeft = 20; list.strokes = paint(V.ink); list.strokeLeftWeight = 2; list.strokeTopWeight = list.strokeRightWeight = list.strokeBottomWeight = 0;
  fill(tl, list);
  for (const [when, what, note] of S.timeline) {
    const item = box("VERTICAL", what, { gap: 2, border: false }); item.fills = [];
    item.appendChild(text(when, 12, false, true));
    item.appendChild(text(what, 15, true));
    item.appendChild(text(note, 12, false, true));
    list.appendChild(item);
  }

  // Contact
  const contact = section(root, "07 · Contact");
  contact.layoutMode = "HORIZONTAL"; contact.layoutSizingHorizontal = "FILL"; contact.layoutSizingVertical = "HUG"; contact.itemSpacing = 32;
  const cl = box("VERTICAL", "Text", { gap: 12, border: false }); cl.fills = [];
  contact.appendChild(cl); cl.layoutGrow = 1;
  cl.appendChild(text("Let's talk", 22, true));
  wrapText(cl, text("[One line inviting people to reach out.]", 15));
  const cb = box("HORIZONTAL", "Links", { gap: 12, border: false }); cb.fills = []; cl.appendChild(cb);
  btn(cb, "GitHub"); btn(cb, "LinkedIn"); btn(cb, "Email");
  const form = box("VERTICAL", "Form", { gap: 12, border: false }); form.fills = [];
  contact.appendChild(form); form.layoutGrow = 1;
  for (const [label, h] of [["Name", 40], ["Email", 40], ["Message", 110]]) {
    const f = box("VERTICAL", label, { pad: 8 }); fill(form, f);
    f.primaryAxisSizingMode = "FIXED"; f.resize(f.width, h);
    f.appendChild(text(label, 13, false, true));
  }
  btn(form, "Send");

  // Footer
  const foot = box("HORIZONTAL", "Footer", { pad: 16 }); fill(root, foot);
  foot.primaryAxisAlignItems = "CENTER";
  foot.appendChild(text(`© 2026 ${S.name}`, 13));

  figma.viewport.scrollAndZoomIntoView([root]);
  figma.closePlugin("Portfolio wireframe built ✓");
}

main().catch(e => figma.closePlugin("Error: " + e.message));
