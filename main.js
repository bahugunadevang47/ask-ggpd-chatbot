// File: main.js
import { GppChatbot } from './gppChatbot.js';

// --- Global variables ---
let chatbot;

// --- DOM Elements ---
const inputEl = document.getElementById('chat-input');
const outputEl = document.getElementById('chat-output');
// This is the correct ID:
const buttonEl = document.getElementById('send-button');

/**
 * Main initialization function.
 * Fetches the knowledge base and creates the chatbot instance.
 */
async function initializeChatbot() {
  try {
    const response = await fetch('./kb.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const kbData = await response.json();
    
    // 1. Create the chatbot instance
    chatbot = new GppChatbot(kbData);
    
    outputEl.textContent = "Chatbot initialized. Ask me anything about GPP Dehradun!";
    
  } catch (error) {
    console.error("Failed to load chatbot:", error);
    outputEl.textContent = "Error: Could not load chatbot knowledge base.";
  }
}

/**
 * Handles the user's query.
 */
function handleQuery() {
  const queryText = inputEl.value;
  if (!queryText.trim() || !chatbot) return;

  // 2. Get the answer from the library
  const answer = chatbot.query(queryText);

  // 3. Display the answer
  outputEl.textContent = answer;
  inputEl.value = ''; // Clear input
}

// --- Event Listeners ---
buttonEl.addEventListener('click', handleQuery);
inputEl.addEventListener('keyup', (event) => {
  if (event.key === 'Enter') {
    handleQuery();
  }
});

// Start the application
initializeChatbot();