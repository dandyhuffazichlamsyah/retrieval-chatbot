const form = document.getElementById('admin-form');
const tokenInput = document.getElementById('admin-token');
const questionInput = document.getElementById('qa-question');
const answerInput = document.getElementById('qa-answer');
const sourceInput = document.getElementById('qa-source');
const statusMsg = document.getElementById('status-msg');
const submitBtn = document.getElementById('submit-btn');
const themeToggle = document.getElementById('theme-toggle');
const sunIcon = document.querySelector('.sun-icon');
const moonIcon = document.querySelector('.moon-icon');

const API_URL = 'https://dandyhi-api-hukum-bot.hf.space/admin/add-qa';

// Theme Logic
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

initTheme();

// Form Submit Logic
function showStatus(msg, isSuccess) {
    statusMsg.style.display = 'block';
    statusMsg.textContent = msg;
    statusMsg.className = isSuccess ? 'status-success' : 'status-error';
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!tokenInput.value || !questionInput.value || !answerInput.value || !sourceInput.value) {
        showStatus('Semua kolom wajib diisi!', false);
        return;
    }

    const payload = {
        question: questionInput.value.trim(),
        answer: answerInput.value.trim(),
        source: sourceInput.value.trim()
    };

    submitBtn.textContent = 'Menyimpan & Re-Index...';
    submitBtn.disabled = true;
    statusMsg.style.display = 'none';

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Admin-Token': tokenInput.value
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            showStatus('Sukses! Data berhasil ditambahkan dan index memori AI telah diperbarui.', true);
            // Clear form (except token)
            questionInput.value = '';
            answerInput.value = '';
            sourceInput.value = '';
        } else {
            showStatus(`Gagal: ${data.detail || 'Terjadi kesalahan pada server.'}`, false);
        }
    } catch (error) {
        showStatus('Error: Tidak dapat terhubung ke server backend.', false);
        console.error(error);
    } finally {
        submitBtn.textContent = 'Tambah Pengetahuan Baru';
        submitBtn.disabled = false;
    }
});
