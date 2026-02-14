const flowerOptions = [
  // Original
  { id:"rose", name:"Rose", tag:"classic love", src:"assets/flower_rose.png" },
  { id:"tulip", name:"Tulip", tag:"soft & sweet", src:"assets/flower_tulip.png" },
  { id:"sunflower", name:"Sunflower", tag:"warm joy", src:"assets/flower_sunflower.png" },
  { id:"lily", name:"Lily", tag:"pure vibes", src:"assets/flower_lily.png" },
  { id:"daisy", name:"Daisy", tag:"cute & bright", src:"assets/flower_daisy.png" },
  { id:"carnation", name:"Carnation", tag:"charming", src:"assets/flower_carnation.png" },
  { id:"orchid", name:"Orchid", tag:"elegant", src:"assets/flower_orchid.png" },
  { id:"peony", name:"Peony", tag:"dreamy", src:"assets/flower_peony.png" },
  { id:"babybreath", name:"Baby’s Breath", tag:"sparkle filler", src:"assets/flower_babybreath.png" },
  { id:"gerbera", name:"Gerbera", tag:"playful", src:"assets/flower_gerbera.png" },

  // New
  { id:"lavender", name:"Lavender", tag:"calm love", src:"assets/flower_lavender.png" },
  { id:"hydrangea", name:"Hydrangea", tag:"soft cloud", src:"assets/flower_hydrangea.png" },
  { id:"iris", name:"Iris", tag:"mystic", src:"assets/flower_iris.png" },
  { id:"heartblossom", name:"Heart Blossom", tag:"valentine", src:"assets/flower_heartblossom.png" },
  { id:"bluerose", name:"Blue Rose", tag:"rare", src:"assets/flower_bluerose.png" },
  { id:"lotus", name:"Lotus", tag:"pure", src:"assets/flower_lotus.png" },
  { id:"camellia", name:"Camellia", tag:"sweet", src:"assets/flower_camellia.png" },
];

const MIN_FLOWERS = 3;

const form = document.getElementById("bouquetForm");
const nameInput = document.getElementById("nameInput");
const photoInput = document.getElementById("photoInput");
const flowerGrid = document.getElementById("flowerGrid");
const errorEl = document.getElementById("error");
const resetBtn = document.getElementById("resetBtn");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const canvasWrap = document.getElementById("canvasWrap");

const downloadBtn = document.getElementById("downloadBtn");
const envelopeBtn = document.getElementById("envelopeBtn");

const modal = document.getElementById("modal");
const modalMsg = document.getElementById("modalMsg");
const closeModal = document.getElementById("closeModal");

const state = {
  selected: new Set(),
  lastCardReady: false,
};

function el(tag, className){
  const node = document.createElement(tag);
  if (className) node.className = className;
  return node;
}

function renderFlowerGrid(){
  flowerGrid.innerHTML = "";
  flowerOptions.forEach(opt => {
    const tile = el("div", "tile");
    tile.dataset.id = opt.id;

    const img = el("img");
    img.src = opt.src;
    img.alt = opt.name;

    const text = el("div");
    const n = el("div", "name"); n.textContent = opt.name;
    const t = el("div", "tag"); t.textContent = opt.tag;
    text.appendChild(n);
    text.appendChild(t);

    tile.appendChild(img);
    tile.appendChild(text);

    tile.addEventListener("click", () => {
      if (state.selected.has(opt.id)) state.selected.delete(opt.id);
      else state.selected.add(opt.id);

      tile.classList.toggle("selected", state.selected.has(opt.id));
      errorEl.textContent = "";
    });

    flowerGrid.appendChild(tile);
  });
}

function resetAll(){
  state.selected.clear();
  state.lastCardReady = false;
  errorEl.textContent = "";
  downloadBtn.disabled = true;
  envelopeBtn.disabled = true;

  document.querySelectorAll(".tile").forEach(t => t.classList.remove("selected"));
  ctx.clearRect(0,0,canvas.width,canvas.height);
  drawPlaceholder();
}

resetBtn.addEventListener("click", resetAll);

function drawPlaceholder(){
  ctx.save();
  ctx.fillStyle = "#fff";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  ctx.fillStyle = "rgba(164,20,77,.12)";
  ctx.font = "700 44px ui-sans-serif, system-ui";
  ctx.textAlign = "center";
  ctx.fillText("Your bouquet will appear here", canvas.width/2, canvas.height/2);

  ctx.font = "500 26px ui-sans-serif, system-ui";
  ctx.fillStyle = "rgba(43,27,38,.55)";
  ctx.fillText("Pick flowers + upload photo + generate ✨", canvas.width/2, canvas.height/2 + 48);
  ctx.restore();
}

async function loadImage(src){
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function loadFileAsImage(file){
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function drawRoundedRect(x,y,w,h,r){
  const rr = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+rr, y);
  ctx.arcTo(x+w, y, x+w, y+h, rr);
  ctx.arcTo(x+w, y+h, x, y+h, rr);
  ctx.arcTo(x, y+h, x, y, rr);
  ctx.arcTo(x, y, x+w, y, rr);
  ctx.closePath();
}

function clipCircle(cx, cy, r){
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI*2);
  ctx.closePath();
  ctx.clip();
}

function pickBouquetLayout(stampCount){
  // Bouquet arc (top wide, bottom narrow), layered depth, nicer balance
  const positions = [];
  const centerX = canvas.width / 2;

  // Bouquet "bowl" area
  const topY = 410;     // start near bouquet top
  const bottomY = 760;  // end near mid-lower
  const layers = 6;     // depth layers

  // distribute stamps by layers
  for (let i = 0; i < stampCount; i++){
    const t = i / (stampCount - 1);        // 0..1
    const layer = Math.floor(t * layers);  // 0..layers-1

    // y grows downward with layer bias
    const y = topY + (bottomY - topY) * (layer / (layers - 1)) + (Math.random()*18 - 9);

    // width shrinks as we go down, forming a bouquet triangle
    const widthAtY = 320 - (layer * 42);   // 320 -> smaller
    const x = centerX + (Math.random()*2 - 1) * widthAtY + (Math.random()*14 - 7);

    // size: bigger on top layers, slightly smaller on lower layers
    const baseSize = 170 - layer * 12;
    const s = baseSize + Math.floor(Math.random()*22) - 8;

    // depth: back layers are slightly transparent (we'll use alpha later)
    const alpha = 0.90 - (layer * 0.08);

    // rotation subtle
    const rot = (Math.random()*0.6) - 0.3;

    positions.push({ x, y, s, rot, alpha });
  }

  // sort by y so lower flowers draw on top (more realistic depth)
  positions.sort((a,b) => a.y - b.y);

  return positions;
}

function makeMessage(name){
  return `Hi ${name} 💗✨

If you received this link, you’re truly special to me 🫶
May your Valentine bloom with joy, gentle love, and sweet surprises 🌸💝

Always cheering for you 🌷
From - Future IT | Aldrich Payawal`;
}
async function generateCard({ name, photoImg, flowerIds }){
  ctx.save();

  // background
  ctx.fillStyle = "#fff";
  ctx.fillRect(0,0,canvas.width,canvas.height);

  const g = ctx.createLinearGradient(0,0,0,canvas.height);
  g.addColorStop(0, "#fff0f6");
  g.addColorStop(1, "#ffffff");
  ctx.fillStyle = g;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // title
  ctx.fillStyle = "#a4144d";
  ctx.font = "800 54px ui-sans-serif, system-ui";
  ctx.textAlign = "center";
  ctx.fillText("A Bloomy Valentine", canvas.width/2, 110);

  // card border
  ctx.strokeStyle = "rgba(164,20,77,.18)";
  ctx.lineWidth = 6;
  drawRoundedRect(40, 40, canvas.width-80, canvas.height-80, 28);
  ctx.stroke();

  // bouquet base
  const bouquetBase = await loadImage("assets/bouquet_base.png");
  const baseW = 760, baseH = 760;
  const baseX = (canvas.width - baseW)/2;
  const baseY = 320;
  ctx.drawImage(bouquetBase, baseX, baseY, baseW, baseH);

  // choose flowers + make it fuller
  const chosen = flowerOptions.filter(f => flowerIds.includes(f.id));
  const stampCount = Math.max(18, chosen.length * 4); // fuller + prettier
  const positions = pickBouquetLayout(stampCount);

  for (let i = 0; i < positions.length; i++){
    const f = chosen[i % chosen.length];
    const img = await loadImage(f.src);
    const p = positions[i];

    ctx.save();
    ctx.globalAlpha = p.alpha;           
    ctx.rotate(p.rot);

    // slight "tilt" squash makes it feel like a bouquet cluster
    const w = p.s;
    const h = Math.floor(p.s * 0.98);

    ctx.drawImage(img, -w/2, -h/2, w, h);
    ctx.restore();
  }

  // ribbon (optional)
  try {
    const ribbon = await loadImage("assets/ribbon.png");
    ctx.drawImage(ribbon, canvas.width/2 - 240, 930, 480, 180);
  } catch {}

  // photo circle on top
  const cx = canvas.width/2;
  const cy = 320;
  const r = 110;

  ctx.beginPath();
  ctx.arc(cx, cy, r+10, 0, Math.PI*2);
  ctx.fillStyle = "rgba(255,77,141,.18)";
  ctx.fill();

  ctx.save();
  clipCircle(cx, cy, r);
  const scale = Math.max((r*2)/photoImg.width, (r*2)/photoImg.height);
  const w = photoImg.width * scale;
  const h = photoImg.height * scale;
  ctx.drawImage(photoImg, cx - w/2, cy - h/2, w, h);
  ctx.restore();

  // name
  ctx.fillStyle = "#2b1b26";
  ctx.font = "900 62px ui-sans-serif, system-ui";
  ctx.fillText(name, canvas.width/2, 1120);

  ctx.font = "700 26px ui-sans-serif, system-ui";
  ctx.fillStyle = "rgba(43,27,38,.78)";
  ctx.fillText("Tap the envelope 💌", canvas.width/2, 1162);

  ctx.fillStyle = "rgba(164,20,77,.9)";
  ctx.font = "800 22px ui-sans-serif, system-ui";
  ctx.fillText("From - Future IT | Aldrich Payawal", canvas.width/2, 1188);

  ctx.restore();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const name = nameInput.value.trim();
  const file = photoInput.files?.[0];
  const flowerIds = Array.from(state.selected);

  if (!name) return (errorEl.textContent = "Please enter a name.");
  if (!file) return (errorEl.textContent = "Please upload a photo.");
  if (flowerIds.length < MIN_FLOWERS) {
    return (errorEl.textContent = `Pick at least ${MIN_FLOWERS} flowers.`);
  }

  try {
    downloadBtn.disabled = true;
    envelopeBtn.disabled = true;

    const photoImg = await loadFileAsImage(file);
    await generateCard({ name, photoImg, flowerIds });

    canvasWrap.classList.remove("revealed"); // reset
    void canvasWrap.offsetWidth;             // force reflow
    canvasWrap.classList.add("revealed");    // play animation

    state.lastCardReady = true;
    downloadBtn.disabled = false;
    envelopeBtn.disabled = false;

    modalMsg.textContent = makeMessage(name);
  } catch (err) {
    console.error(err);
    errorEl.textContent = "Oops—could not generate. Try a different photo.";
  }
});

downloadBtn.addEventListener("click", () => {
  if (!state.lastCardReady) return;
  const a = document.createElement("a");
  a.download = "bloomy-valentine.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
});

envelopeBtn.addEventListener("click", () => {
  if (!state.lastCardReady) return;
  modal.classList.remove("hidden");
});

closeModal.addEventListener("click", () => {
  modal.classList.add("hidden");
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

renderFlowerGrid();
drawPlaceholder();