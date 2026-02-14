const MIN_FLOWERS = 3;

const flowerOptions = [
  { id:"rose", name:"Rose", tag:"classic love", src:"/assets/flower_rose.png" },
  { id:"tulip", name:"Tulip", tag:"soft & sweet", src:"/assets/flower_tulip.png" },
  { id:"sunflower", name:"Sunflower", tag:"warm joy", src:"/assets/flower_sunflower.png" },
  { id:"lily", name:"Lily", tag:"pure vibes", src:"/assets/flower_lily.png" },
  { id:"daisy", name:"Daisy", tag:"cute & bright", src:"/assets/flower_daisy.png" },
  { id:"carnation", name:"Carnation", tag:"charming", src:"/assets/flower_carnation.png" },
  { id:"orchid", name:"Orchid", tag:"elegant", src:"/assets/flower_orchid.png" },
  { id:"peony", name:"Peony", tag:"dreamy", src:"/assets/flower_peony.png" },
  { id:"babybreath", name:"Baby’s Breath", tag:"sparkle filler", src:"/assets/flower_babybreath.png" },
  { id:"gerbera", name:"Gerbera", tag:"playful", src:"/assets/flower_gerbera.png" },

  { id:"lavender", name:"Lavender", tag:"calm love", src:"/assets/flower_lavender.png" },
  { id:"hydrangea", name:"Hydrangea", tag:"soft cloud", src:"/assets/flower_hydrangea.png" },
  { id:"iris", name:"Iris", tag:"mystic", src:"/assets/flower_iris.png" },
  { id:"heartblossom", name:"Heart Blossom", tag:"valentine", src:"/assets/flower_heartblossom.png" },
  { id:"bluerose", name:"Blue Rose", tag:"rare", src:"/assets/flower_bluerose.png" },
  { id:"lotus", name:"Lotus", tag:"pure", src:"/assets/flower_lotus.png" },
  { id:"camellia", name:"Camellia", tag:"sweet", src:"/assets/flower_camellia.png" },
];

const grid = document.getElementById("flowerGrid");
const err = document.getElementById("err");
const selected = new Set();

function tile(opt){
  const d = document.createElement("div");
  d.className = "tile";
  d.innerHTML = `
    <img src="${opt.src}" alt="${opt.name}">
    <div>
      <div class="name">${opt.name}</div>
      <div class="tag">${opt.tag}</div>
    </div>
  `;
  d.addEventListener("click", () => {
    if (selected.has(opt.id)) selected.delete(opt.id);
    else selected.add(opt.id);
    d.classList.toggle("selected", selected.has(opt.id));
    err.textContent = "";
  });
  return d;
}

flowerOptions.forEach(o => grid.appendChild(tile(o)));

document.getElementById("nextBtn").addEventListener("click", async () => {
  err.textContent = "";
  if (selected.size < MIN_FLOWERS) {
    return (err.textContent = `Pick at least ${MIN_FLOWERS} flowers 🌸`);
  }

  const flowers = Array.from(selected);
  const r = await fetch("/api/flowers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ flowers }),
  });
  const j = await r.json();
  if (!r.ok) return (err.textContent = j.error || "Something went wrong");

  window.location.href = "/photo";
});