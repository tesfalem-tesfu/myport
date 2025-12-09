// base backend URL
const API = "http://localhost:5000/api";

// theme toggle
const themeToggleButtons = document.querySelectorAll("#themeToggle");
function applyTheme(theme){
  if(theme === "dark"){
    document.documentElement.setAttribute("data-theme","dark");
    localStorage.setItem("theme","dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
    localStorage.setItem("theme","light");
  }
}
function initTheme(){
  const t = localStorage.getItem("theme") || "light";
  applyTheme(t);
}
initTheme();
document.addEventListener("click", (e) => {
  if(e.target && e.target.id === "themeToggle"){
    const current = localStorage.getItem("theme") === "dark" ? "dark" : "light";
    applyTheme(current === "dark" ? "light" : "dark");
  }
});

// Contact form submit with file upload
const contactForm = document.getElementById("contactForm");
if(contactForm){
  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const respEl = document.getElementById("resp");
    respEl.innerText = "Sending...";
    const formData = new FormData(contactForm);

    try {
      const res = await fetch(`${API}/contact`, {
        method: "POST",
        body: formData,
        credentials: "include"
      });
      const json = await res.json();
      if(json.success){
        respEl.innerText = json.message || "Sent!";
        contactForm.reset();
      } else {
        respEl.innerText = json.message || "Error sending.";
      }
    } catch (err){
      console.error(err);
      respEl.innerText = "Network error.";
    }
  });
}
