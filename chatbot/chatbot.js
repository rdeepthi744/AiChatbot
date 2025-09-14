const GEMINI_API_KEY = "AIzaSyACj6lgORaUMRAWK81GhbVNfXL8vUsR7zQ"; 
let chatHistory = [];

const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const clearChatButton = document.getElementById("clearChatButton");

document.addEventListener("DOMContentLoaded", loadChatHistory);
sendButton.addEventListener("click", sendMessage);
userInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    sendMessage();
  }
});
clearChatButton.addEventListener("click", clearChat);

function sendMessage() {
  const messageText = userInput.value.trim();
  if (messageText === "") return;

  appendMessage("user", messageText);
  userInput.value = "";

  getBotResponse(messageText);
}

function appendMessage(sender, text, addToHistory = true) {
  if (addToHistory) {
    const role = sender === "bot" ? "model" : "user";
    chatHistory.push({ role, parts: [{ text }] });
    saveChatHistory();
  }

  const messageElement = document.createElement("div");
  messageElement.classList.add("message", sender);

  const avatarElement = document.createElement("div");
  avatarElement.classList.add("message-avatar");

  const contentElement = document.createElement("div");
  contentElement.classList.add("message-content");

  if (sender === "bot") {
    contentElement.innerHTML = marked.parse(text);
  } else {
    const p = document.createElement("p");
    p.textContent = text;
    contentElement.appendChild(p);
  }

  if (sender === "user") {
    messageElement.appendChild(contentElement);
    messageElement.appendChild(avatarElement);
  } else {
    messageElement.appendChild(avatarElement);
    messageElement.appendChild(contentElement);
  }

  chatBox.appendChild(messageElement);
  chatBox.scrollTop = chatBox.scrollHeight;
}

async function getBotResponse(userMessage) {
  appendMessage("bot", "...", false); 

  const API_URL =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=" +
    GEMINI_API_KEY;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: chatHistory.concat([
          {
            role: "user",
            parts: [{ text: userMessage }],
          },
        ]),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error.message || "An unknown error occurred");
    }

    const data = await response.json();
    const botMessage = data.candidates[0].content.parts[0].text;

    chatBox.removeChild(chatBox.lastChild);
    appendMessage("bot", botMessage);
  } catch (error) {
    chatBox.removeChild(chatBox.lastChild);
    console.error("Error calling Gemini API:", error);
    appendMessage("bot", `Sorry, something went wrong: ${error.message}`, false);
  }
}

function saveChatHistory() {
  localStorage.setItem("geminiChatHistory", JSON.stringify(chatHistory));
}

function loadChatHistory() {
  const savedHistory = localStorage.getItem("geminiChatHistory");
  if (savedHistory) {
    chatHistory = JSON.parse(savedHistory);
    chatBox.innerHTML = "";
    chatHistory.forEach((item) =>
      appendMessage(item.role === "model" ? "bot" : "user", item.parts[0].text, false)
    );
  } else {
    chatHistory = [];
    appendMessage("bot", "Hello! How can I help you today?", false);
  }
}

function clearChat() {
  chatHistory = [];
  localStorage.removeItem("geminiChatHistory");
  chatBox.innerHTML = "";
  appendMessage("bot", "Hello! How can I help you today?", false);
}
