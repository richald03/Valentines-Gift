const input = document.getElementById("photoInput");
const err = document.getElementById("err");

function fileToDataUrl(file){
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

document.getElementById("nextBtn").addEventListener("click", async () => {
  err.textContent = "";
  const file = input.files?.[0];
  if (!file) return (err.textContent = "Please upload a photo 📸");

  const photoDataUrl = await fileToDataUrl(file);

  const r = await fetch("/api/photo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ photoDataUrl }),
  });
  const j = await r.json();
  if (!r.ok) return (err.textContent = j.error || "Something went wrong");

  window.location.href = "/result";
});