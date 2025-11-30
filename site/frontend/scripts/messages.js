// Скрипты для страницы сообщений NovaBond 2.0

document.addEventListener('DOMContentLoaded', () => {
  const sendBtn = document.getElementById('send-btn');
  const input = document.getElementById('chat-input');
  const messagesContainer = document.getElementById('messages-container');
  const attachmentInput = document.getElementById('attachment-input');
  const typingIndicator = document.getElementById('typing-indicator');

  let typingTimeout;

  // Показываем индикатор печати, когда пользователь вводит текст
  if (input && typingIndicator) {
    input.addEventListener('input', () => {
      const value = input.value.trim();
      if (value.length > 0) {
        typingIndicator.style.display = 'block';
        if (typingTimeout) clearTimeout(typingTimeout);
        typingTimeout = setTimeout(() => {
          typingIndicator.style.display = 'none';
        }, 1000);
      } else {
        typingIndicator.style.display = 'none';
      }
    });
  }

  // Загрузка существующих сообщений с сервера
  async function loadMessages() {
    try {
      const res = await fetch('/api/messages');
      if (!res.ok) throw new Error('Ошибка загрузки сообщений');
      const data = await res.json();
      if (!data.messages) return;
      data.messages.forEach(msg => appendMessage(msg, msg.from === 'user' ? 'outbound' : 'inbound', msg.type));
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    } catch (err) {
      console.error(err);
    }
  }

  // Добавление сообщения в DOM
  function appendMessage(msgObj, direction, type) {
    const wrapper = document.createElement('div');
    wrapper.className = `message ${direction}`;
    if (type === 'ppv') {
      const p = document.createElement('p');
      p.textContent = msgObj.text;
      wrapper.appendChild(p);
    } else {
      const p = document.createElement('p');
      p.textContent = msgObj.text;
      wrapper.appendChild(p);
    }
    const timeSpan = document.createElement('span');
    timeSpan.className = 'message-time';
    timeSpan.textContent = msgObj.time || new Date().toLocaleTimeString().slice(0,5);
    wrapper.appendChild(timeSpan);
    // Статус доставленного сообщения только для исходящих
    if (direction === 'outbound') {
      const status = document.createElement('span');
      status.className = 'status';
      status.textContent = ' ✓';
      wrapper.appendChild(status);
      // имитация подтверждения доставки
      setTimeout(() => {
        status.textContent = ' ✓✓';
      }, 1000);
    }
    messagesContainer.appendChild(wrapper);
  }

  // Отправка текстового сообщения
  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    typingIndicator.style.display = 'none';
    input.value = '';
    const newMsg = { from: 'user', to: 'creator', text: trimmed };
    // добавляем в DOM сразу
    appendMessage({ text: trimmed, time: new Date().toLocaleTimeString().slice(0,5) }, 'outbound');
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    // отправка на сервер
    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newMsg)
      });
    } catch (err) {
      console.error('Ошибка отправки сообщения', err);
    }
  }

  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      sendMessage(input.value);
    });
  }
  if (input) {
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage(input.value);
      }
    });
  }

  // Отправка вложений (изображений)
  if (attachmentInput) {
    attachmentInput.addEventListener('change', () => {
      const file = attachmentInput.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        alert('Можно отправлять только изображения.');
        return;
      }
      const reader = new FileReader();
      reader.onload = function(e) {
        const div = document.createElement('div');
        div.className = 'message outbound';
        const img = document.createElement('img');
        img.src = e.target.result;
        div.appendChild(img);
        const timeSpan = document.createElement('span');
        timeSpan.className = 'message-time';
        const now = new Date();
        const hh = now.getHours().toString().padStart(2, '0');
        const mm = now.getMinutes().toString().padStart(2, '0');
        timeSpan.textContent = `${hh}:${mm}`;
        div.appendChild(timeSpan);
        const status = document.createElement('span');
        status.className = 'status';
        status.textContent = ' ✓';
        div.appendChild(status);
        messagesContainer.appendChild(div);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        setTimeout(() => {
          status.textContent = ' ✓✓';
        }, 1000);
      };
      reader.readAsDataURL(file);
      attachmentInput.value = '';
    });
  }

  // При загрузке страницы загружаем историю сообщений
  loadMessages();
});