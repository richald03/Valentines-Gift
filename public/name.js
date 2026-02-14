const nameInput = document.getElementById("nameInput");
const err = document.getElementById("err");
document.getElementById("nextBtn").addEventListener("click", async () => {
  err.textContent = "";
  const name = nameInput.value.trim();
  if (!name) return (err.textContent = "Please enter your name 💗");

  const r = await fetch("/api/name", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  const j = await r.json();
  if (!r.ok) return (err.textContent = j.error || "Something went wrong");

  window.location.href = "/flowers";
});