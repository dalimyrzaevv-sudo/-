// Скрипты для главной ленты (feed)

document.addEventListener('DOMContentLoaded', () => {
  const skeletonContainer = document.getElementById('feed-skeletons');
  const postsContainer = document.getElementById('feed-posts');
  const searchInput = document.getElementById('feed-search');
  const categoryLinks = document.querySelectorAll('.category-link');
  const loadMoreBtn = document.getElementById('feed-load-more');

  // Храним загруженные посты для фильтрации и поиска
  let allPosts = [];
  let originalPosts = [];
  let displayedCount = 0;
  const pageSize = 5;

  // Получаем посты с сервера
  async function fetchPosts() {
    try {
      const res = await fetch('/api/posts');
      if (!res.ok) throw new Error('Ошибка загрузки постов');
      const data = await res.json();
      originalPosts = data.posts || [];
      allPosts = [...originalPosts];
      renderPosts();
    } catch (err) {
      console.error(err);
      // при ошибке скрываем скелетоны и показываем заглушку
      if (skeletonContainer) skeletonContainer.style.display = 'none';
      postsContainer.innerHTML = '<p style="padding:16px;">Ошибка загрузки постов.</p>';
      postsContainer.style.display = 'block';
    }
  }

  // Создание HTML для поста
  function createPostCard(post) {
    const article = document.createElement('article');
    article.className = 'post-card';
    article.setAttribute('data-category', post.category);
    article.innerHTML = `
      <header class="post-header" style="display:flex; justify-content:space-between; align-items:center;">
        <div class="author-info" style="display:flex; align-items:center;">
          <img src="${post.authorAvatar}" alt="avatar" class="avatar-small" />
          <div class="author-details" style="margin-left:8px;">
            <a href="creator.html?id=${post.authorId}" class="creator-name" style="font-family:'Poppins', sans-serif; color:var(--primary-color); text-decoration:none;">${post.author}</a>
            <span class="post-date" style="display:block; font-size:12px; color:var(--muted-text);">${post.date}</span>
          </div>
        </div>
        <button class="tip-btn">Чаевые</button>
      </header>
      <div class="post-content" style="margin-top:16px;">
        <h2 style="font-family:'Poppins', sans-serif; color:var(--primary-color);">${post.title}</h2>
        <p>${post.body}</p>
        ${post.mediaType === 'video' ? `<video controls class="media" poster="${post.poster}"><source src="${post.mediaUrl}" type="video/mp4" /></video>` : `<img src="${post.mediaUrl}" alt="${post.title}" class="media" />`}
      </div>
      <footer class="post-actions" style="margin-top:16px; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <button class="like-btn primary-btn">❤️ ${post.likes}</button>
          <button class="comment-btn primary-btn" style="margin-left:8px;">💬 ${post.comments}</button>
          <button class="share-btn primary-btn" style="margin-left:8px;">↗️</button>
        </div>
        ${post.price ? `<button class="ppv-btn">Открыть платный пакет $${post.price}</button>` : ''}
      </footer>
    `;
    // привязка лайков
    const likeBtn = article.querySelector('.like-btn');
    attachLikeToggle(likeBtn);
    return article;
  }

  // Рендеринг постов с учётом пагинации
  function renderPosts() {
    if (!postsContainer) return;
    // выводим порцию постов
    const slice = allPosts.slice(displayedCount, displayedCount + pageSize);
    slice.forEach(post => {
      const card = createPostCard(post);
      postsContainer.appendChild(card);
    });
    displayedCount += slice.length;
    // скрываем кнопку загрузки если постов больше нет
    if (displayedCount >= allPosts.length) {
      if (loadMoreBtn) loadMoreBtn.style.display = 'none';
    } else {
      if (loadMoreBtn) loadMoreBtn.style.display = 'inline-block';
    }
    // скрываем скелетоны и отображаем контейнер
    if (skeletonContainer) skeletonContainer.style.display = 'none';
    postsContainer.style.display = 'block';
  }

  // Фильтр и поиск по локальному массиву
  function filterPosts() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const activeCategoryLink = document.querySelector('.category-link.active');
    const category = activeCategoryLink ? activeCategoryLink.dataset.category : 'all';
    postsContainer.innerHTML = '';
    displayedCount = 0;
    const filtered = originalPosts.filter(post => {
      const matchesCategory = category === 'all' || post.category === category;
      const matchesQuery = !query || post.title.toLowerCase().includes(query) || post.body.toLowerCase().includes(query) || post.author.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
    allPosts = filtered;
    renderPosts();
  }

  // Поиск
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      // восстанавливаем исходный список при очистке
      if (!searchInput.value.trim()) {
        // перезапрос постов
        fetchPosts();
      } else {
        filterPosts();
      }
    });
  }

  // Фильтрация по категориям
  categoryLinks.forEach(link => {
    link.addEventListener('click', function() {
      categoryLinks.forEach(l => l.classList.remove('active'));
      this.classList.add('active');
      // сброс поиска и отображения
      displayedCount = 0;
      postsContainer.innerHTML = '';
      // отфильтровать по категории и текущему поисковому запросу
      filterPosts();
    });
  });

  // Загрузка ещё
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      renderPosts();
    });
  }

  // обработка лайков
  function attachLikeToggle(btn) {
    if (!btn) return;
    btn.addEventListener('click', function() {
      // парсим число лайков
      const parts = btn.textContent.trim().split(/\s+/);
      let count = 0;
      parts.forEach(part => {
        const num = parseInt(part.replace(/\D/g, ''));
        if (!isNaN(num)) count = num;
      });
      const liked = btn.classList.toggle('liked');
      count = liked ? count + 1 : Math.max(count - 1, 0);
      btn.innerHTML = `❤️ ${count}`;
    });
  }

  // стартовая загрузка
  fetchPosts();
});