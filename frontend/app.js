const fileInput = document.getElementById('fileInput');
const fileNameDisplay = document.getElementById('fileName');
const uploadBtn = document.getElementById('uploadBtn');
const uploadStatus = document.getElementById('uploadStatus');
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');

let sessionId = localStorage.getItem('chat_session_id');

// File Selection
fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        fileNameDisplay.textContent = e.target.files[0].name;
        uploadBtn.disabled = false;
    } else {
        fileNameDisplay.textContent = 'No file chosen';
        uploadBtn.disabled = true;
    }
});

// Upload Document
uploadBtn.addEventListener('click', async () => {
    const file = fileInput.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    uploadStatus.textContent = 'Processing...';
    uploadStatus.className = 'status-msg loading';
    uploadBtn.disabled = true;

    try {
        const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (response.ok) {
            uploadStatus.textContent = `Success! Processed ${data.chunks} chunks.`;
            uploadStatus.className = 'status-msg success';
            addBotMessage("I've processed your document. You can now ask me questions about it!");
        } else {
            throw new Error(data.detail || 'Upload failed');
        }
    } catch (error) {
        uploadStatus.textContent = `Error: ${error.message}`;
        uploadStatus.className = 'status-msg error';
        uploadBtn.disabled = false;
    }
});

// Chat Functionality
function addMessage(content, isUser) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.innerHTML = isUser ? '<i class="fa-solid fa-user"></i>' : '<i class="fa-solid fa-robot"></i>';

    const msgContent = document.createElement('div');
    msgContent.className = 'message-content';
    msgContent.textContent = content;

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(msgContent);

    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function addUserMessage(content) {
    addMessage(content, true);
}

function addBotMessage(content) {
    addMessage(content, false);
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typingIndicator';
    typingDiv.className = 'message bot-message';
    typingDiv.innerHTML = `
        <div class="avatar"><i class="fa-solid fa-robot"></i></div>
        <div class="message-content" style="display: flex; gap: 5px; align-items: center;">
            <span style="animation: blink 1s infinite">.</span>
            <span style="animation: blink 1s infinite 0.2s">.</span>
            <span style="animation: blink 1s infinite 0.4s">.</span>
        </div>
    `;
    chatContainer.appendChild(typingDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTypingIndicator() {
    const typingDiv = document.getElementById('typingIndicator');
    if (typingDiv) {
        typingDiv.remove();
    }
}

async function handleSendMessage() {
    const message = userInput.value.trim();
    if (!message) return;

    addUserMessage(message);
    userInput.value = '';

    showTypingIndicator();

    try {
        const payload = { question: message };
        if (sessionId) {
            payload.session_id = sessionId;
        }

        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        removeTypingIndicator();

        if (response.ok) {
            addBotMessage(data.response);
            if (data.session_id) {
                sessionId = data.session_id;
                localStorage.setItem('chat_session_id', sessionId);
            }
        } else {
            addBotMessage(`Error: ${data.detail || 'Something went wrong'}`);
        }
    } catch (error) {
        removeTypingIndicator();
        addBotMessage('Sorry, I encountered a network error.');
    }
}

sendBtn.addEventListener('click', handleSendMessage);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSendMessage();
    }
});

// Add blink animation for typing indicator
const style = document.createElement('style');
style.textContent = `
    @keyframes blink {
        0% { opacity: 0.2; }
        50% { opacity: 1; }
        100% { opacity: 0.2; }
    }
`;
document.head.appendChild(style);
