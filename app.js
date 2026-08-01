import { Client } from "@gradio/client";

const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('theme-toggle');
const sunIcon = document.querySelector('.sun-icon');
const moonIcon = document.querySelector('.moon-icon');

const HF_SPACE = "dandyhi/api-hukum-bot";

// ---- Theme Toggle ----
function initTheme() {
    const savedTheme = localStorage.getItem('theme');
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

// ---- Chat Helpers ----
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
    if (indicator) indicator.remove();
}

function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
}

// ---- Gradio Client ----
// Koneksi ke HF Space menggunakan @gradio/client (sama persis dengan RAG bot)
let gradioClient = null;
async function getClient() {
    if (!gradioClient) {
        gradioClient = await Client.connect(HF_SPACE);
    }
    return gradioClient;
}

// ---- Form Submit ----
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = input.value.trim();
    if (!question) return;

    addMessage(question, true);
    input.value = '';
    addTypingIndicator();

    try {
        const client = await getClient();

        // Panggil fungsi 'ask' di Gradio Space (api_name="ask")
        const result = await client.predict("/ask", [question]);

        // Gradio mengembalikan {data: [result_string]}
        const raw = result.data[0];
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;

        removeTypingIndicator();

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
        console.error('Error:', error);
        addMessage("Maaf, terjadi kesalahan: " + error.message, false);
    }
});

// ---- Initialize ----
initTheme();

// Pre-connect ke Gradio saat halaman pertama kali dibuka (supaya chat pertama tidak lambat)
getClient().catch(err => console.warn("Pre-connect gagal (akan dicoba ulang):", err));
