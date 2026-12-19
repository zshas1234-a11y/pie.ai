
document.addEventListener("DOMContentLoaded", () => {

  const input = document.getElementById("messageInput");
  const sendBtn = document.getElementById("sendBtn");
  const messages = document.getElementById("messagesContainer");
  const welcome = document.getElementById("welcomeScreen");
  const history = document.getElementById("chatHistory");

  const sidebar = document.getElementById("sidebar");
  const openSidebar = document.getElementById("openSidebar");
  const closeSidebar = document.getElementById("closeSidebar");
  const newChatBtn = document.getElementById("newChat");

  let chats = [];
  let currentChat = [];
  let isLoading = false;
  let lastUserMessage = "";

  // ICON REFRESH
  function refreshIcons() {
    if (window.lucide) {
      lucide.createIcons();
    }
  }

  // ESCAPE HTML
  function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  // NEW CHAT
  function newChat() {
    currentChat = [];
    lastUserMessage = "";

    messages.innerHTML = "";
    welcome.style.display = "block";

    input.value = "";
    input.style.height = "auto";

    renderHistory();
    input.focus();
  }

  // CREATE MESSAGE
  function createMessage(role, text) {

    const message = document.createElement("div");

    message.className = `message ${role}`;

    if (role === "user") {

      message.innerHTML = `
        <div class="message-bubble">
          ${escapeHTML(text)}
        </div>
      `;

    } else {

      message.innerHTML = `
        <div class="message-avatar">π</div>

        <div>
          <div class="message-bubble">
            ${escapeHTML(text)}
          </div>

          <div class="message-actions">
            <button class="copy-btn">Copy</button>
          </div>
        </div>
      `;

      const copyBtn = message.querySelector(".copy-btn");

      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.textContent = "Copied!";
        } catch {
          copyBtn.textContent = "Copy unavailable";
        }
      });
    }

    messages.appendChild(message);

    const chatArea = document.querySelector(".chat-area");

    chatArea.scrollTop = chatArea.scrollHeight;

    return message;
  }

  // TYPING INDICATOR
  function showTyping() {

    const typing = document.createElement("div");

    typing.className = "message assistant";

    typing.innerHTML = `
      <div class="message-avatar">π</div>

      <div class="typing-indicator">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;

    messages.appendChild(typing);

    return typing;
  }

  // RENDER HISTORY
  function renderHistory() {

    history.innerHTML = "";

    if (chats.length === 0) {
      history.innerHTML = `
        <p class="empty-history">
          Your conversations will appear here.
        </p>
      `;
      return;
    }

    chats.forEach(chat => {

      const button = document.createElement("button");

      button.className = "history-item";

      button.textContent = chat.title;

      button.addEventListener("click", () => {
        currentChat = chat.messages.map(message => ({ ...message }));
        messages.innerHTML = "";
        welcome.style.display = "none";

        currentChat.forEach(message => {
          createMessage(message.role, message.text);
        });

        refreshIcons();
      });

      history.appendChild(button);

    });
  }

  // SAVE CHAT
  function saveChat() {

    if (currentChat.length === 0) return;

    const title = currentChat[0].text.substring(0, 35);

    const existing = chats.find(chat => chat.id === currentChat.id);

    if (existing) {
      existing.messages = currentChat.map(message => ({ ...message }));
    } else {
      chats.unshift({
        id: Date.now(),
        title,
        messages: currentChat.map(message => ({ ...message }))
      });
    }

    renderHistory();
  }

  // SEND MESSAGE
  async function sendMessage(text) {

    text = String(text || "").trim();

    if (!text || isLoading) return;

    isLoading = true;
    sendBtn.disabled = true;

    welcome.style.display = "none";

    lastUserMessage = text;

    currentChat.push({
      role: "user",
      text
    });

    createMessage("user", text);

    input.value = "";
    input.style.height = "auto";

    saveChat();

    const typing = showTyping();

    try {

      const response = await fetch("/api/chat", {

        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          message: text,
          history: currentChat.slice(0, -1)
        })

      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI request failed.");
      }

      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("AI returned an empty response.");
      }

      typing.remove();

      currentChat.push({
        role: "assistant",
        text: data.reply
      });

      createMessage("assistant", data.reply);

      saveChat();

    } catch (error) {

      typing.remove();

      createMessage(
        "assistant",
        "Sorry, something went wrong. Please try again later."
      );

      console.error("pie.ai chat error:", error);

    } finally {

      isLoading = false;
      sendBtn.disabled = false;
      input.focus();

    }
  }

  // SEND BUTTON
  sendBtn.addEventListener("click", () => {
    sendMessage(input.value);
  });

  // ENTER TO SEND
  input.addEventListener("keydown", event => {

    if (event.key === "Enter" && !event.shiftKey) {

      event.preventDefault();

      sendMessage(input.value);

    }

  });

  // AUTO RESIZE
  input.addEventListener("input", () => {

    input.style.height = "auto";

    input.style.height =
      Math.min(input.scrollHeight, 180) + "px";

  });

  // NEW CHAT BUTTON
  newChatBtn.addEventListener("click", newChat);

  // MOBILE SIDEBAR
  openSidebar.addEventListener("click", () => {
    sidebar.classList.add("open");
  });

  closeSidebar.addEventListener("click", () => {
    sidebar.classList.remove("open");
  });

  // SUGGESTIONS
  document.querySelectorAll(".suggestion-card").forEach(card => {

    card.addEventListener("click", () => {

      const prompt = card.dataset.prompt;

      sendMessage(prompt);

    });

  });

  // INITIALIZE
  refreshIcons();

});
