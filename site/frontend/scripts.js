// Общий скрипт для сайта NovaBond

// После загрузки страницы
window.addEventListener('DOMContentLoaded', function() {
  // Выделение активной ссылки в навигации
  (function highlightNav() {
    const path = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('nav.main-nav a');
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && (href === path || (href === 'index.html' && path === ''))) {
        link.classList.add('current');
      }
    });
  })();

  // Поведение кнопки "Показать ещё" на главной странице
  (function loadMorePosts() {
    const loadMore = document.querySelector('.load-more .primary-btn');
    if (!loadMore) return;
    loadMore.addEventListener('click', function() {
      const feed = document.querySelector('.feed');
      const posts = feed.querySelectorAll('.post-card');
      if (posts.length > 0) {
        // Клонируем первый пост как пример
        const clone = posts[0].cloneNode(true);
        // Обновляем дату и счетчики лайков как демо
        const dateSpan = clone.querySelector('.post-date');
        if (dateSpan) {
          const now = new Date();
          const day = now.getDate().toString().padStart(2,'0');
          const month = (now.getMonth()+1).toString().padStart(2,'0');
          const year = now.getFullYear();
          dateSpan.textContent = `${day}.${month}.${year}`;
        }
        feed.insertBefore(clone, loadMore.parentElement);
      }
    });
  })();

  // Переключение вкладок на странице креатора
  (function creatorTabs() {
    const tabButtons = document.querySelectorAll('.creator-navigation .nav-tab');
    const sections = document.querySelectorAll('.creator-content-section');
    if (!tabButtons.length) return;
    tabButtons.forEach((tab, index) => {
      tab.addEventListener('click', function() {
        tabButtons.forEach(btn => btn.classList.remove('active'));
        tab.classList.add('active');
        sections.forEach(sec => sec.style.display = 'none');
        if (sections[index]) sections[index].style.display = 'block';
      });
    });
  })();

  // Тоггл лайков на кнопках
  (function handleLikes() {
    const likeButtons = document.querySelectorAll('.like-btn');
    if (!likeButtons.length) return;
    likeButtons.forEach(btn => {
      btn.addEventListener('click', function() {
        // Извлекаем количество лайков из текста кнопки (формат: ❤️ 45)
        const parts = btn.textContent.trim().split(/\s+/);
        let count = 0;
        // Найдём последнее число в строке (количество лайков)
        parts.forEach(part => {
          const num = parseInt(part.replace(/\D/g, ''));
          if (!isNaN(num)) count = num;
        });
        const liked = btn.classList.toggle('liked');
        // Увеличиваем или уменьшаем счётчик
        count = liked ? count + 1 : Math.max(count - 1, 0);
        // Обновляем текст кнопки
        btn.innerHTML = `❤️ ${count}`;
      });
    });
  })();

  // Отправка сообщений на странице сообщений
  (function messageSend() {
    const sendBtn = document.querySelector('.send-btn');
    const input = document.querySelector('.chat-input-area .message-input');
    const container = document.querySelector('.messages-container');
    if (!sendBtn || !input || !container) return;
    sendBtn.addEventListener('click', function() {
      const text = input.value.trim();
      if (text) {
        const msg = document.createElement('div');
        msg.className = 'message outbound';
        const time = new Date();
        const hh = time.getHours().toString().padStart(2, '0');
        const mm = time.getMinutes().toString().padStart(2, '0');
        msg.innerHTML = `<p>${text}</p><span class="message-time">${hh}:${mm}</span>`;
        container.appendChild(msg);
        container.scrollTop = container.scrollHeight;
        input.value = '';
      }
    });
  })();
});
