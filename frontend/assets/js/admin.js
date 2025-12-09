const API = "http://localhost:5000/api";

const loginForm = document.getElementById("loginForm");
const loginResp = document.getElementById("loginResp");
const panel = document.getElementById("panel");
const loginCard = document.getElementById("loginCard");
const messagesList = document.getElementById("messagesList");
const logoutBtn = document.getElementById("logoutBtn");

async function fetchMessages(){
  messagesList.innerHTML = "Loading...";
  try {
    const res = await fetch(`${API}/admin/messages`, {
      credentials: "include"
    });
    const j = await res.json();
    if(!j.success){
      messagesList.innerHTML = `<div class="card">Unauthorized or error</div>`;
      return;
    }
    renderMessages(j.messages || []);
  } catch(err){
    messagesList.innerHTML = `<div class="card">Network error</div>`;
  }
}

function renderMessages(msgs){
  if(!msgs.length) { messagesList.innerHTML = `<div class="card">No messages yet</div>`; return; }
  messagesList.innerHTML = "";
  msgs.forEach(m => {
    const div = document.createElement("div");
    div.className = "message-row";

    const left = document.createElement("div");
    left.className = "message-left";
    left.innerHTML = `<strong>${escapeHtml(m.name)}</strong> <div class="message-meta">${escapeHtml(m.email)} • ${new Date(m.created_at).toLocaleString()}</div><p>${escapeHtml(m.message)}</p>`;

    const right = document.createElement("div");
    right.style.display = "flex";
    right.style.flexDirection = "column";
    right.style.gap = "8px";
    const del = document.createElement("button");
    del.className = "btn outline";
    del.innerText = "Delete";
    del.onclick = () => deleteMessage(m.id);

    right.appendChild(del);

    if(m.cv_filename){
      const a = document.createElement("a");
      a.className = "btn";
      a.style.textDecoration = "none";
      a.style.marginTop = "6px";
      a.href = `http://localhost:5000/uploads/${m.cv_filename}`;
      a.target = "_blank";
      a.innerText = "Download CV";
      right.appendChild(a);
    }

    div.appendChild(left);
    div.appendChild(right);
    messagesList.appendChild(div);
  });
}

async function deleteMessage(id){
  if(!confirm("Delete this message?")) return;
  try {
    const res = await fetch(`${API}/admin/messages/${id}`, {
      method: "DELETE",
      credentials: "include"
    });
    const j = await res.json();
    if(j.success) fetchMessages();
    else alert("Error deleting");
  } catch (err){
    alert("Network error");
  }
}

function escapeHtml(s = "") {
  return s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

// login
if(loginForm){
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginResp.innerText = "Signing in...";
    const fd = new FormData(loginForm);
    const body = { username: fd.get("username"), password: fd.get("password") };
    try {
      const res = await fetch(`${API}/admin/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify(body)
      });
      const j = await res.json();
      if(j.success){
        loginCard.style.display = "none";
        panel.style.display = "block";
        fetchMessages();
      } else {
        loginResp.innerText = j.message || "Login failed";
      }
    } catch(err){
      loginResp.innerText = "Network error";
    }
  });
}

if(logoutBtn){
  logoutBtn.addEventListener("click", async () => {
    await fetch(`${API}/admin/logout`, { method: "POST", credentials: "include" });
    panel.style.display = "none";
    loginCard.style.display = "block";
    loginResp.innerText = "Logged out";
  });
}
