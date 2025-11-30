// Общий скрипт для всех страниц NovaBond 2.0

document.addEventListener('DOMContentLoaded', () => {
  // Функция подсветки активной ссылки в верхней навигации
  (() => {
    const path = window.location.pathname.split('/').pop();
    const navLinks = document.querySelectorAll('nav.main-nav .nav-link');
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && (href === path || (href === 'index.html' && (path === '' || path === 'index.html')))) {
        link.classList.add('current');
      }
    });
  })();

  // Переключатель темы (светлая/тёмная)
  (() => {
    const toggleBtn = document.getElementById('theme-toggle');
    const applyTheme = (theme) => {
      if (theme === 'dark') {
        document.body.classList.add('dark-mode');
        if (toggleBtn) toggleBtn.textContent = '☀️';
      } else {
        document.body.classList.remove('dark-mode');
        if (toggleBtn) toggleBtn.textContent = '🌙';
      }
    };
    // Считываем тему из localStorage
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
      applyTheme(storedTheme);
    }
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
      });
    }
  })();

  // Перевод и переключатель языка
  (() => {
    // словарь переводов
    const translations = {
      ru: {
        overview: 'Обзор',
        subscriptions: 'Подписки',
        messages: 'Сообщения',
        categories: 'Категории',
        recommendedCreators: 'Рекомендуемые креаторы',
        popularTags: 'Популярные теги',
        platformNews: 'Новости платформы',
        all: 'Все',
        art: 'Искусство',
        music: 'Музыка',
        fitness: 'Фитнес',
        education: 'Обучение',
        searchPlaceholder: 'Поиск креаторов или тем',
        showMore: 'Показать ещё'
      },
      en: {
        overview: 'Overview',
        subscriptions: 'Subscriptions',
        messages: 'Messages',
        categories: 'Categories',
        recommendedCreators: 'Recommended creators',
        popularTags: 'Trending tags',
        platformNews: 'Platform news',
        all: 'All',
        art: 'Art',
        music: 'Music',
        fitness: 'Fitness',
        education: 'Education',
        searchPlaceholder: 'Search creators or topics',
        showMore: 'Show more'
      }
    };
    const langBtn = document.getElementById('lang-toggle');
    if (!langBtn) return;
    function applyTranslations(lang) {
      const dict = translations[lang] || translations.ru;
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        if (dict[key]) {
          el.textContent = dict[key];
        }
      });
      // placeholders and other texts
      const searchInput = document.getElementById('feed-search');
      if (searchInput) searchInput.setAttribute('placeholder', dict.searchPlaceholder);
      const categoryLinks = document.querySelectorAll('.category-link');
      if (categoryLinks.length) {
        categoryLinks.forEach(l => {
          const key = l.dataset.category;
          if (dict[key]) l.textContent = dict[key];
        });
      }
      const showMoreBtn = document.getElementById('feed-load-more');
      if (showMoreBtn) showMoreBtn.textContent = dict.showMore;
      // update button label
      langBtn.textContent = lang === 'ru' ? 'EN' : 'RU';
    }
    // init language
    let currentLang = localStorage.getItem('lang') || 'ru';
    applyTranslations(currentLang);
    // click handler
    langBtn.addEventListener('click', () => {
      currentLang = currentLang === 'ru' ? 'en' : 'ru';
      localStorage.setItem('lang', currentLang);
      applyTranslations(currentLang);
    });
  })();

  // Изменение фона хедера при скролле
  (() => {
    const header = document.querySelector('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  })();

  // Регистрация service worker для PWA
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js').catch((err) => {
      console.error('Service worker registration failed:', err);
    });
  }

  // Отображение/скрытие ссылок в зависимости от состояния авторизации
  (() => {
    const userStr = localStorage.getItem('user');
    let user = null;
    try {
      user = JSON.parse(userStr);
    } catch (e) {
      user = null;
    }
    const regLink = document.getElementById('register-link');
    const loginLink = document.getElementById('login-link');
    const profileLink = document.getElementById('profile-link');
    if (user) {
      if (regLink) regLink.style.display = 'none';
      if (loginLink) loginLink.style.display = 'none';
      if (profileLink) {
        profileLink.style.display = 'inline-flex';
        // update avatar alt or title
        const img = profileLink.querySelector('img');
        if (img) img.alt = user.username;
        profileLink.title = user.username;
        // set link to dashboard
        profileLink.href = 'dashboard.html';
      }
    } else {
      // no user
      if (regLink) regLink.style.display = 'inline-block';
      if (loginLink) loginLink.style.display = 'inline-block';
      if (profileLink) profileLink.style.display = 'none';
    }
  })();
});