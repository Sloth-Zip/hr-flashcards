const KEY = "hr-flashcards-known";
const $ = (id) => document.getElementById(id);

let known = new Set();
try { known = new Set(JSON.parse(localStorage.getItem(KEY)) || []); } catch {}

let deck = [];
let index = 0;
let flipped = false;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...known])); } catch {}
}

function inTopic() {
  const topic = $("topic").value;
  return CARDS.filter((c) => topic === "All" || c[0] === topic);
}

// A deck holds only the cards not yet marked as known.
function build() {
  deck = inTopic().filter((c) => !known.has(c[1]));
  index = 0;
  flipped = false;
  show();
}

function show() {
  const all = inTopic();
  const done = all.filter((c) => known.has(c[1])).length;
  $("progress").textContent = `${done} of ${all.length} learned`;

  const card = deck[index];
  $("card").textContent = card ? card[flipped ? 2 : 1] : "All done! Press Reset progress to start again.";
  $("card").classList.toggle("flipped", flipped);
  for (const id of ["card", "again", "known", "shuffle"]) $(id).disabled = !card;
}

$("card").onclick = () => { flipped = !flipped; show(); };

$("again").onclick = () => {
  index = (index + 1) % deck.length;
  flipped = false;
  show();
};

$("known").onclick = () => {
  known.add(deck[index][1]);
  save();
  deck.splice(index, 1);
  if (index >= deck.length) index = 0;
  flipped = false;
  show();
};

$("shuffle").onclick = () => {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  index = 0;
  flipped = false;
  show();
};

// Reset clears progress for the selected topic only.
$("reset").onclick = () => {
  for (const c of inTopic()) known.delete(c[1]);
  save();
  build();
};

for (const t of ["All", ...new Set(CARDS.map((c) => c[0]))]) $("topic").add(new Option(t, t));
$("topic").onchange = build;
build();
