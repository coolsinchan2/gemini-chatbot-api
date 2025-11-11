const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Store the conversation history
const conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  input.value = '';

  // Create a placeholder for the bot's response
  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      // Send the entire conversation history
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      throw new Error('Failed to get response from server.');
    }

    const data = await response.json();
    const botMessage = data.result;

    if (botMessage) {
      // Update placeholder with the actual response
      thinkingMessage.textContent = botMessage;
      // Add bot response to history
      conversationHistory.push({ role: 'model', text: botMessage });
    } else {
      throw new Error('Sorry, no response received.');
    }
  } catch (error) {
    console.error('Chat Error:', error);
    thinkingMessage.textContent = error.message;
    thinkingMessage.classList.add('error');
  } finally {
    // Ensure the chat box scrolls to the latest message
    chatBox.scrollTop = chatBox.scrollHeight;
  }
});

/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message content.
 * @returns {HTMLElement} The message element that was appended.
 */
function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
