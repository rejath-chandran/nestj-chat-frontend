(() => {
  // ✅ initialize socket.io client
  const socket = io("https://nestj-chat-backend.onrender.com");

  // ✅ get DOM elements
  const messagesEl = document.getElementById("messages");
  const sendBtn = document.getElementById("sendBtn");
  const textInput = document.getElementById("textInput");
  const nameInput = document.getElementById("nameInput");

  // simple escape to avoid injection
  function escapeHtml(s) {
    if (!s) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ✅ helper to add messages to UI
  function addMessage(m) {
    const el = document.createElement("div");
    el.className = "message";
    el.innerHTML = `<b>${escapeHtml(m.user)}:</b> ${escapeHtml(m.text)}`;
    messagesEl.appendChild(el);
  }

  // fetch history
  fetch("https://nestj-chat-backend.onrender.com/chat/history?limit=200")
    .then((r) => r.json())
    .then((data) => {
      (data || []).forEach(addMessage);
    })
    .catch((err) => {
      const el = document.createElement("div");
      el.className = "message";
      el.textContent = "Could not load message history.";
      messagesEl.appendChild(el);
      console.error(err);
    });

  // socket connection events
  socket.on("connect", () => {
    console.log("connected", socket.id);
  });

  socket.on("message", (m) => {
    addMessage(m);
  });

  // send new message
  sendBtn.addEventListener("click", sendMessage);
  textInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  function sendMessage() {
    const user = nameInput.value.trim();
    const text = textInput.value.trim();
    if (!user) {
      alert("Please enter your name");
      nameInput.focus();
      return;
    }
    if (!text) return;

    socket.emit("message", { user, text });
    textInput.value = "";
  }
})();
