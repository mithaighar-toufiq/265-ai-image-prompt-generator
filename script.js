"use strict";
/* 265 AI Image Prompt Generator - structured prompt builder.
   It composes a text prompt from chosen parts. It does NOT generate
   images and uses no cloud LLM. Fully offline. */

var HISTORY_KEY = "imagePrompt265.history.v1";
var MAX_HISTORY = 50;

var OPTIONS = {
  fStyle: ["", "photorealistic", "cinematic film still", "digital painting", "watercolour",
           "oil painting", "anime", "comic book ink", "pixel art", "3D render",
           "minimalist flat illustration", "vintage poster", "cyberpunk", "steampunk",
           "art nouveau", "impressionist", "documentary photography"],
  fMedium: ["", "shot on 35mm film", "DSLR photograph", "medium format photograph",
            "pencil sketch", "charcoal drawing", "acrylic on canvas", "vector illustration",
            "clay render", "unreal engine render"],
  fLighting: ["", "golden hour sunlight", "soft window light", "dramatic chiaroscuro",
              "neon glow", "overcast diffused light", "candlelight", "moonlight",
              "studio three-point lighting", "backlit rim light", "harsh midday sun",
              "foggy morning light"],
  fMood: ["", "calm and peaceful", "joyful", "melancholic", "tense and dramatic",
          "mysterious", "nostalgic", "epic and grand", "cosy and warm", "eerie", "hopeful"],
  fCamera: ["", "extreme close-up", "close-up portrait", "medium shot", "full body shot",
            "wide establishing shot", "aerial drone shot", "low angle hero shot",
            "over-the-shoulder shot", "macro shot", "birds-eye view"],
  fLens: ["", "24mm wide-angle lens", "35mm lens", "50mm lens", "85mm portrait lens",
          "135mm telephoto lens", "fisheye lens", "tilt-shift lens", "shallow depth of field"],
  fComposition: ["", "rule of thirds", "centred symmetrical composition", "leading lines",
                 "negative space", "frame within a frame", "diagonal composition",
                 "golden ratio spiral", "layered foreground and background"],
  fPalette: ["", "warm earthy tones", "cool blue and teal palette", "muted pastel colours",
             "high contrast black and white", "vibrant saturated colours",
             "monochrome sepia", "sunset orange and pink", "deep green and gold"],
  fSetting: ["", "in a misty forest", "on a rainy city street at night",
             "in a small Indian town market", "on a rocky coastline",
             "inside a cosy library", "in a desert at dusk", "on a mountain summit",
             "in a futuristic space station", "in an old workshop", "underwater"],
  fAspect: ["", "1:1", "16:9", "9:16", "4:5", "3:2", "21:9"]
};

/* Sample presets, labelled as presets in the UI. */
var PRESETS = [
  { name: "Lighthouse keeper", note: "Preset: cinematic portrait",
    fields: { fSubject: "an old lighthouse keeper holding a brass lantern",
              fDetails: "weathered face, woollen coat, sea spray in the air",
              fStyle: "cinematic film still", fMedium: "shot on 35mm film",
              fLighting: "golden hour sunlight", fMood: "melancholic",
              fCamera: "close-up portrait", fLens: "85mm portrait lens",
              fComposition: "rule of thirds", fPalette: "warm earthy tones",
              fSetting: "on a rocky coastline", fAspect: "4:5",
              fQuality: "highly detailed, sharp focus", fNegative: "blurry, watermark, text",
              fFormat: "plain" } },
  { name: "Monsoon market", note: "Preset: street scene",
    fields: { fSubject: "a vegetable seller under a striped umbrella in monsoon rain",
              fDetails: "piles of tomatoes and greens, wet stone street, reflections in puddles",
              fStyle: "documentary photography", fMedium: "DSLR photograph",
              fLighting: "overcast diffused light", fMood: "joyful",
              fCamera: "medium shot", fLens: "35mm lens",
              fComposition: "layered foreground and background",
              fPalette: "vibrant saturated colours", fSetting: "in a small Indian town market",
              fAspect: "3:2", fQuality: "photojournalism, sharp focus",
              fNegative: "blurry, deformed hands, watermark", fFormat: "plain" } },
  { name: "Robot gardener", note: "Preset: whimsical 3D",
    fields: { fSubject: "a small round robot watering tomato plants",
              fDetails: "brushed metal body, tiny watering can, butterflies nearby",
              fStyle: "3D render", fMedium: "clay render",
              fLighting: "soft window light", fMood: "cosy and warm",
              fCamera: "medium shot", fLens: "50mm lens",
              fComposition: "centred symmetrical composition", fPalette: "muted pastel colours",
              fSetting: "inside a cosy library", fAspect: "1:1",
              fQuality: "soft shadows, highly detailed", fNegative: "scary, dark, text",
              fFormat: "plain" } },
  { name: "Mountain dawn", note: "Preset: landscape",
    fields: { fSubject: "a lone trekker with a red backpack watching the sunrise",
              fDetails: "sea of clouds below, prayer flags on a ridge",
              fStyle: "photorealistic", fMedium: "medium format photograph",
              fLighting: "golden hour sunlight", fMood: "epic and grand",
              fCamera: "wide establishing shot", fLens: "24mm wide-angle lens",
              fComposition: "leading lines", fPalette: "sunset orange and pink",
              fSetting: "on a mountain summit", fAspect: "16:9",
              fQuality: "ultra detailed, sharp focus", fNegative: "people in foreground, watermark",
              fFormat: "midjourney" } }
];

var SUBJECT_POOL = [
  "a street cat sitting on a vintage scooter", "a lighthouse in a storm",
  "an elderly tailor at a sewing machine", "a futuristic train crossing a desert",
  "a young astronomer with a brass telescope", "a tea stall at dawn",
  "a dancer in a rain-soaked courtyard", "a wooden fishing boat on still water",
  "a robot learning to paint", "a mountain village under snow"
];
var DETAIL_POOL = [
  "fine texture detail", "soft shadows", "reflections on wet ground",
  "dust particles in the light", "worn and weathered surfaces",
  "small birds in the distance", "gentle mist", "rich fabric detail"
];

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function $(id) { return document.getElementById(id); }

var FIELD_IDS = ["fSubject", "fDetails", "fStyle", "fMedium", "fLighting", "fMood",
                 "fCamera", "fLens", "fComposition", "fPalette", "fSetting", "fAspect",
                 "fQuality", "fNegative", "fFormat"];
var LABELS = { fSubject: "Subject", fDetails: "Details", fStyle: "Style", fMedium: "Medium",
               fLighting: "Lighting", fMood: "Mood", fCamera: "Camera", fLens: "Lens",
               fComposition: "Composition", fPalette: "Palette", fSetting: "Setting",
               fAspect: "Aspect ratio", fQuality: "Quality tags", fNegative: "Negative prompt" };

function readFields() {
  var f = {};
  FIELD_IDS.forEach(function (id) { f[id] = $(id).value.trim(); });
  return f;
}
function writeFields(f) {
  FIELD_IDS.forEach(function (id) { if (f[id] != null) $(id).value = f[id]; });
}

/* Core composition. Pure function of the field values so the offline
   double-check can assert known answers. */
function compose(f) {
  var parts = [];
  function add(label, value) { if (value) parts.push({ label: label, value: value }); }
  add("Subject", f.fSubject);
  add("Details", f.fDetails);
  add("Setting", f.fSetting);
  add("Style", f.fStyle);
  add("Medium", f.fMedium);
  add("Lighting", f.fLighting);
  add("Mood", f.fMood);
  add("Camera", f.fCamera);
  add("Lens", f.fLens);
  add("Composition", f.fComposition);
  add("Palette", f.fPalette);
  add("Quality tags", f.fQuality);

  var format = f.fFormat || "plain";
  var text = "";
  if (format === "sentence") {
    var bits = parts.map(function (p) { return p.value; });
    text = bits.length ? "Create an image of " + bits.join(", ") + "." : "";
    if (f.fAspect) text += " Aspect ratio " + f.fAspect + ".";
    if (f.fNegative) text += " Avoid: " + f.fNegative + ".";
  } else if (format === "midjourney") {
    text = parts.map(function (p) { return p.value; }).join(", ");
    if (f.fAspect) text += " --ar " + f.fAspect.replace(":", ":");
    if (f.fNegative) text += " --no " + f.fNegative;
    text += " --v 6";
  } else if (format === "sd") {
    text = parts.map(function (p) { return p.value; }).join(", ");
    if (f.fAspect) text += ", aspect ratio " + f.fAspect;
    if (f.fNegative) text += "\nNegative prompt: " + f.fNegative;
  } else {
    text = parts.map(function (p) { return p.value; }).join(", ");
    if (f.fAspect) text += ", aspect ratio " + f.fAspect;
    if (f.fNegative) text += ". Avoid: " + f.fNegative;
  }
  if (f.fAspect) add("Aspect ratio", f.fAspect);
  if (f.fNegative) add("Negative prompt", f.fNegative);

  var scored = ["fSubject", "fDetails", "fStyle", "fMedium", "fLighting", "fMood",
                "fCamera", "fLens", "fComposition", "fPalette", "fSetting", "fAspect",
                "fQuality", "fNegative"];
  var filled = scored.filter(function (id) { return !!f[id]; }).length;
  return { text: text, parts: parts, filled: filled, total: scored.length,
           score: Math.round(100 * filled / scored.length) };
}

function render() {
  var f = readFields();
  var r = compose(f);
  $("output").value = r.text || "Fill in at least the subject to compose a prompt.";
  $("meterFill").style.width = r.score + "%";
  $("metaLine").textContent = r.text.length + " characters. Completeness " + r.score +
    "% (" + r.filled + " of " + r.total + " fields filled). Format: " +
    $("fFormat").options[$("fFormat").selectedIndex].text + ".";
  $("partsList").innerHTML = r.parts.length
    ? r.parts.map(function (p) { return "<li><b>" + esc(p.label) + ":</b> " + esc(p.value) + "</li>"; }).join("")
    : "<li>No parts yet.</li>";
  $("formError").textContent = f.fSubject ? "" :
    "Subject is required before copying or saving.";
  return r;
}

function copyText(text, done) {
  function fallback() {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand && document.execCommand("copy");
      document.body.removeChild(ta);
      done(!!ok);
    } catch (e) { done(false); }
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else fallback();
  } catch (e) { fallback(); }
}

/* History in guarded localStorage. */
function loadHistory() {
  try {
    var raw = localStorage.getItem(HISTORY_KEY);
    var arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.filter(function (h) { return h && typeof h.text === "string"; }) : [];
  } catch (e) { return []; }
}
function saveHistory(list) {
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY))); return true; }
  catch (e) { return false; }
}
var history = loadHistory();

function renderHistory() {
  $("histEmpty").hidden = history.length > 0;
  $("history").innerHTML = history.map(function (h, i) {
    return '<div class="hist"><p>' + esc(h.text) + '</p>' +
      '<p class="when">Saved ' + esc(new Date(h.at).toLocaleString()) + " / format " + esc(h.format || "plain") + "</p>" +
      '<div class="actions"><button type="button" data-hcopy="' + i + '">Copy</button>' +
      '<button type="button" data-hload="' + i + '">Load fields</button>' +
      '<button type="button" data-hdel="' + i + '" class="danger">Delete</button></div></div>';
  }).join("");
}

/* Build select options. */
Object.keys(OPTIONS).forEach(function (id) {
  $(id).innerHTML = OPTIONS[id].map(function (o) {
    return '<option value="' + esc(o) + '">' + (o ? esc(o) : "Not specified") + "</option>";
  }).join("");
});
$("presets").innerHTML = PRESETS.map(function (p, i) {
  return '<button type="button" class="preset" data-preset="' + i + '"><b>' + esc(p.name) +
    "</b><span>" + esc(p.note) + "</span></button>";
}).join("");

$("presets").addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("button[data-preset]") : null;
  if (!b) return;
  writeFields(PRESETS[Number(b.getAttribute("data-preset"))].fields);
  $("copyMsg").textContent = "Preset loaded. Edit any field; the prompt updates live.";
  render();
});

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomFields() {
  var f = { fSubject: pick(SUBJECT_POOL), fDetails: pick(DETAIL_POOL),
            fQuality: "highly detailed, sharp focus", fNegative: "blurry, watermark, text",
            fFormat: $("fFormat").value };
  Object.keys(OPTIONS).forEach(function (id) {
    var opts = OPTIONS[id].filter(Boolean);
    f[id] = pick(opts);
  });
  return f;
}
$("randomBtn").addEventListener("click", function () {
  writeFields(randomFields());
  $("copyMsg").textContent = "Random combination generated locally. Randomize again or edit fields.";
  render();
});
$("clearBtn").addEventListener("click", function () {
  var f = {}; FIELD_IDS.forEach(function (id) { f[id] = id === "fFormat" ? "plain" : ""; });
  writeFields(f); render();
});

FIELD_IDS.forEach(function (id) {
  $(id).addEventListener("input", render);
  $(id).addEventListener("change", render);
});

function requireSubject() {
  if ($("fSubject").value.trim()) return true;
  $("formError").textContent = "Subject is required before copying or saving.";
  $("fSubject").focus();
  return false;
}
$("copyBtn").addEventListener("click", function () {
  if (!requireSubject()) return;
  copyText(compose(readFields()).text, function (ok) {
    $("copyMsg").textContent = ok ? "Prompt copied. Paste it into your image tool."
      : "Copy failed in this browser. Select the prompt text and copy it manually.";
  });
});
$("saveBtn").addEventListener("click", function () {
  if (!requireSubject()) return;
  var f = readFields();
  history.unshift({ text: compose(f).text, fields: f, format: f.fFormat, at: Date.now() });
  history = history.slice(0, MAX_HISTORY);
  var ok = saveHistory(history);
  renderHistory();
  $("copyMsg").textContent = ok ? "Saved to history (" + history.length + " saved)."
    : "Saved for this session only: browser storage is unavailable.";
});
$("downloadBtn").addEventListener("click", function () {
  if (!requireSubject()) return;
  try {
    var blob = new Blob([compose(readFields()).text + "\n"], { type: "text/plain" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "image-prompt.txt";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
    $("copyMsg").textContent = "Downloaded image-prompt.txt.";
  } catch (e) {
    $("copyMsg").textContent = "Download not available here. Copy the prompt instead.";
  }
});
$("history").addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("button") : null;
  if (!b) return;
  if (b.hasAttribute("data-hcopy")) {
    var h = history[Number(b.getAttribute("data-hcopy"))];
    if (h) copyText(h.text, function (ok) {
      $("copyMsg").textContent = ok ? "History prompt copied." : "Copy failed; select the text manually.";
    });
  } else if (b.hasAttribute("data-hload")) {
    var h2 = history[Number(b.getAttribute("data-hload"))];
    if (h2 && h2.fields) { writeFields(h2.fields); render(); $("copyMsg").textContent = "History fields loaded into the builder."; }
  } else if (b.hasAttribute("data-hdel")) {
    history.splice(Number(b.getAttribute("data-hdel")), 1);
    saveHistory(history); renderHistory();
  }
});
$("clearHist").addEventListener("click", function () {
  history = []; saveHistory(history); renderHistory();
  $("copyMsg").textContent = "History cleared.";
});

/* Start with the first preset so the output is meaningful immediately. */
writeFields(PRESETS[0].fields);
render();
renderHistory();

window.__ip265 = { compose: compose, randomFields: randomFields, PRESETS: PRESETS, OPTIONS: OPTIONS };
