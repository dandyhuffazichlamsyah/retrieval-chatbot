const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('theme-toggle');
const sunIcon = document.querySelector('.sun-icon');
const moonIcon = document.querySelector('.moon-icon');

const API_URL = 'https://dandyhi-api-hukum-bot.hf.space/ask';

// Theme Toggle Logic
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
    // Default to dark theme for premium feel if no preference
    if (savedTheme === 'light') {
        document.body.removeAttribute('data-theme');
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    } else {
        document.body.setAttribute('data-theme', 'dark');
        moonIcon.style.display = 'none';
        sunIcon.style.display = 'block';
    }
}

themeToggle.addEventListener('click', () => {
    if (document.body.hasAttribute('data-theme')) {
        document.body.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
    } else {
        document.body.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', 'dark');
        moonIcon.style.display = 'none';
        sunIcon.style.display = 'block';
    }
});

// Chat Logic
function addMessage(text, isUser = false, metadata = null) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${isUser ? 'user-message' : 'bot-message'}`;
    
    let contentHtml = `<div class="message-bubble"><p>${text}</p>`;
    
    if (metadata && metadata.source) {
        contentHtml += `
            <div style="margin-top: 8px;">
                <span class="source-badge">Sumber: ${metadata.source}</span>
                <span class="similarity-badge">Akurasi: ${Math.round(metadata.similarity * 100)}%</span>
            </div>
        `;
    }
    
    contentHtml += `</div>`;
    msgDiv.innerHTML = contentHtml;
    
    chatBox.appendChild(msgDiv);
    scrollToBottom();
}

function addTypingIndicator() {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message bot-message typing-container';
    msgDiv.id = 'typing-indicator';
    msgDiv.innerHTML = `
        <div class="typing-indicator">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        </div>
    `;
    chatBox.appendChild(msgDiv);
    scrollToBottom();
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
        indicator.remove();
    }
}

function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = input.value.trim();
    if (!question) return;

    // Display user message
    addMessage(question, true);
    input.value = '';
    
    // Display typing indicator
    addTypingIndicator();

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ question: question, top_k: 1 })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        // Remove typing indicator
        removeTypingIndicator();

        // Display bot response
        if (data.confident) {
            addMessage(data.answer, false, {
                source: data.source,
                similarity: data.similarity
            });
        } else {
            addMessage(data.answer, false);
        }

    } catch (error) {
        removeTypingIndicator();
        addMessage("Maaf, terjadi kesalahan saat menghubungi server. Pastikan backend sudah berjalan.", false);
        console.error('Error fetching from backend:', error);
    }
});

// Initialize
initTheme();
