const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const canvasWrap = document.getElementById("canvasWrap");

const downloadBtn = document.getElementById("downloadBtn");
const envelopeBtn = document.getElementById("envelopeBtn");

const modal = document.getElementById("modal");
const modalMsg = document.getElementById("modalMsg");
const closeModal = document.getElementById("closeModal");

const flowerMap = {
  rose: "/assets/flower_rose.png",
  tulip: "/assets/flower_tulip.png",
  sunflower: "/assets/flower_sunflower.png",
  lily: "/assets/flower_lily.png",
  daisy: "/assets/flower_daisy.png",
  carnation: "/assets/flower_carnation.png",
  orchid: "/assets/flower_orchid.png",
  peony: "/assets/flower_peony.png",
  babybreath: "/assets/flower_babybreath.png",
  gerbera: "/assets/flower_gerbera.png",
  lavender: "/assets/flower_lavender.png",
  hydrangea: "/assets/flower_hydrangea.png",
  iris: "/assets/flower_iris.png",
  heartblossom: "/assets/flower_heartblossom.png",
  bluerose: "/assets/flower_bluerose.png",
  lotus: "/assets/flower_lotus.png",
  camellia: "/assets/flower_camellia.png",
};

async function loadImage(src){
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function clipCircle(cx, cy, r){
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI*2);
  ctx.closePath();
  ctx.clip();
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

function clipRoundRect(x, y, w, h, r){
  const rr = Math.min(r, w/2, h/2);
  ctx.beginPath();
  ctx.moveTo(x+rr, y);
  ctx.arcTo(x+w, y, x+w, y+h, rr);
  ctx.arcTo(x+w, y+h, x, y+h, rr);
  ctx.arcTo(x, y+h, x, y, rr);
  ctx.arcTo(x, y, x+w, y, rr);
  ctx.closePath();
  ctx.clip();
}

function makeMessage(name){
  return `Hi ${name} 💗✨

If you received this, it means you’re special to me 🫶
May your Valentine bloom with joy, soft love, and beautiful surprises 🌸💝

Always cheering for you,
From someone who codes & cares — Aldrich💌`;
}

function pickBouquetLayout(stampCount){
  const positions = [];
  const centerX = canvas.width / 2;

  // Safe bouquet zone
  const topY = 520;     // below square photo
  const bottomY = 820;  // above envelope
  const layers = 6;

  // Envelope area (simple bottom block)
  const envelopeTopLimit = 850; // nothing below this

  for (let i = 0; i < stampCount; i++){
    const t = i / (stampCount - 1);
    const layer = Math.floor(t * layers);

    let x, y;

    // Generate position
    y = topY + (bottomY - topY) * (layer / (layers - 1)) + (Math.random()*18 - 9);

    const widthAtY = 300 - (layer * 36);
    x = centerX + (Math.random()*2 - 1) * widthAtY;

    // Prevent flowers from going too low (envelope protection)
    if (y > envelopeTopLimit) {
      y = envelopeTopLimit - 10;
    }

    const baseSize = 170 - layer * 10;
    const s = baseSize + Math.floor(Math.random()*18) - 6;

    const alpha = 0.95 - (layer * 0.05);
    const rot = (Math.random()*0.6) - 0.3;

    positions.push({ x, y, s, rot, alpha });
  }

  positions.sort((a,b) => a.y - b.y);
  return positions;
}

async function generateCard(state){
  const { name, flowers, photoDataUrl } = state;

  const photoImg = await loadImage(photoDataUrl);
  const bouquetBase = await loadImage("/assets/bouquet_base.png");
  const ribbon = await loadImage("/assets/ribbon.png");

  // Preload chosen flower images
  const chosenImgs = flowers.map(f => flowerMap[f]).filter(Boolean);
  const flowerBitmaps = await Promise.all(chosenImgs.map(src => loadImage(src)));

  // Layout
  const stampCount = 60;
  const pos = pickBouquetLayout(stampCount);

  // Helper: draw background + base (static parts)
  function drawStatic(){
    ctx.save();

    ctx.fillStyle = "#fff";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    const g = ctx.createLinearGradient(0,0,0,canvas.height);
    g.addColorStop(0, "#fff0f6");
    g.addColorStop(1, "#ffffff");
    ctx.fillStyle = g;
    ctx.fillRect(0,0,canvas.width,canvas.height);

    // Title
    ctx.fillStyle = "#a4144d";
    ctx.font = "800 54px ui-sans-serif, system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Happy Valentine’s 💝", canvas.width/2, 110);

    ctx.fillStyle = "rgba(43,27,38,.92)";
    ctx.font = "900 52px ui-sans-serif, system-ui";
    ctx.fillText(name, canvas.width/2, 175);

    // Border
    ctx.strokeStyle = "rgba(164,20,77,.18)";
    ctx.lineWidth = 6;
    drawRoundedRect(40, 40, canvas.width-80, canvas.height-80, 28);
    ctx.stroke();

    // Bouquet base
    ctx.drawImage(bouquetBase, 70, 320, 760, 760);

    ctx.restore();
  }

  // Helper: draw photo + text (static top/bottom)
  function drawPhotoAndText(){
    ctx.save();

    // Square photo (rounded corners)
    const box = 220;               // size of the square
    const cx = canvas.width / 2;
    const cy = 330;                // adjust top placement
    const x = cx - box/2;
    const y = cy - box/2;

    ctx.save();

    // soft border
    ctx.fillStyle = "rgba(255,77,141,.18)";
    drawRoundedRect(x-10, y-10, box+20, box+20, 28);
    ctx.fill();

    // clip rounded square and draw image
    ctx.save();
    clipRoundRect(x, y, box, box, 26);

    const scale = Math.max(box / photoImg.width, box / photoImg.height);
    const w = photoImg.width * scale;
    const h = photoImg.height * scale;

    ctx.drawImage(photoImg, cx - w/2, cy - h/2, w, h);
    ctx.restore();

    ctx.restore();
  }

  // Animate flowers: draw 0..N
  drawStatic();

  // Draw flowers gradually
  let i = 0;
  const total = pos.length;

  function step(){
    // redraw static base each frame to avoid trails
    drawStatic();

    // draw already "bloomed" flowers
    for (let k = 0; k <= i; k++){
      const p = pos[k];
      const img = flowerBitmaps[k % flowerBitmaps.length];

     const isNewest = (k === i);

      // stronger bloom: bigger jump + bounce
      const phase = Math.min(1, ((performance.now() % 420) / 420));
      const bounce = Math.sin(phase * Math.PI) * 0.22; // visible bounce
      const t = isNewest ? (0.55 + 0.55 * phase + bounce) : 1;
      ctx.save();
     ctx.globalAlpha = isNewest ? 1 : p.alpha;

      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);

      const s = p.s * t;
      ctx.globalCompositeOperation = "multiply";
ctx.drawImage(img, -s/2, -s/2, s, Math.floor(s * 0.98));
ctx.globalCompositeOperation = "source-over";

      ctx.restore();
    }

    // ribbon on top
    ctx.drawImage(ribbon, canvas.width/2 - 240, 930, 480, 180);

    // photo + texts
    drawPhotoAndText();

    i++;
    if (i < total){
      requestAnimationFrame(step);
    }
  }

  // start animation
  requestAnimationFrame(step);
}

async function main(){
  const r = await fetch("/api/state");
  const state = await r.json();

  modalMsg.textContent = makeMessage(state.name || "you");

  await generateCard(state);

  // play reveal animation
  canvasWrap.classList.remove("revealed");
  void canvasWrap.offsetWidth;
  canvasWrap.classList.add("revealed");

  await generateCard(state);

  downloadBtn.disabled = false;
  envelopeBtn.disabled = false;
}

downloadBtn.addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = "bloomy-valentine.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
});

envelopeBtn.addEventListener("click", () => modal.classList.remove("hidden"));
closeModal.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });


main();