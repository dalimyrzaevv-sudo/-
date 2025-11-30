// Скрипт личного кабинета
document.addEventListener('DOMContentLoaded', () => {
  // Apply theme and language from main.js logic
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
    const storedTheme = localStorage.getItem('theme');
    applyTheme(storedTheme || 'light');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-mode') ? 'dark' : 'light';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
      });
    }
    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        const currentLang = localStorage.getItem('lang') || 'ru';
        const newLang = currentLang === 'ru' ? 'en' : 'ru';
        localStorage.setItem('lang', newLang);
        langBtn.textContent = newLang === 'ru' ? 'EN' : 'RU';
      });
    }
  })();

  // Update auth links similar to main.js
  (() => {
    const regLink = document.getElementById('register-link');
    const loginLink = document.getElementById('login-link');
    const profileLink = document.getElementById('profile-link');
    let user = null;
    try { user = JSON.parse(localStorage.getItem('user')); } catch (e) { user = null; }
    if (user) {
      if (regLink) regLink.style.display = 'none';
      if (loginLink) loginLink.style.display = 'none';
      if (profileLink) {
        profileLink.style.display = 'inline-flex';
        profileLink.href = 'dashboard.html';
        profileLink.title = user.username;
        const img = profileLink.querySelector('img');
        if (img) img.alt = user.username;
      }
    } else {
      if (regLink) regLink.style.display = 'inline-block';
      if (loginLink) loginLink.style.display = 'inline-block';
      if (profileLink) profileLink.style.display = 'none';
    }
  })();

  // Main dashboard logic
  const userStr = localStorage.getItem('user');
  let user = null;
  try { user = JSON.parse(userStr); } catch (e) { user = null; }
  if (!user) {
    // Redirect to login
    window.location.href = 'login.html';
    return;
  }
  const uid = user.id;
  // Elements
  const subsSection = document.getElementById('subscriber-section');
  const subsList = document.getElementById('subs-list');
  const creatorSection = document.getElementById('creator-section');
  const creatorProfileDiv = document.getElementById('creator-profile');
  const creatorPostsList = document.getElementById('creator-posts');
  const adminSection = document.getElementById('admin-section');
  const usersList = document.getElementById('users-list');
  const logoutContainer = document.getElementById('logout-container');

  // Fetch dashboard data
  function loadDashboard() {
    fetch('/api/user/data?userId=' + uid)
      .then(res => {
        if (!res.ok) throw new Error('Failed to load data');
        return res.json();
      })
      .then(data => {
        // Clear sections
        if (subsList) subsList.innerHTML = '';
        if (creatorPostsList) creatorPostsList.innerHTML = '';
        if (usersList) usersList.innerHTML = '';
        // Show sections based on role
        if (user.role === 'subscriber') {
          subsSection.style.display = 'block';
          creatorSection.style.display = 'none';
          adminSection.style.display = 'none';
          // Render subscriptions
          const subs = data.subscriptions || [];
          if (subs.length === 0) {
            const li = document.createElement('li');
            li.textContent = 'У вас нет подписок.';
            subsList.appendChild(li);
          } else {
            subs.forEach(sub => {
              const li = document.createElement('li');
              li.style.padding = '8px';
              li.style.borderBottom = '1px solid #ddd';
              const name = sub.profile ? sub.profile.name : 'Креатор #' + sub.creatorId;
              li.innerHTML = `<strong>${name}</strong> — статус: ${sub.status}${sub.pause ? ' (паузa)' : ''}`;
              // Buttons container
              const btnContainer = document.createElement('div');
              btnContainer.style.marginTop = '4px';
              // Subscribe/unsubscribe button
              const subBtn = document.createElement('button');
              subBtn.textContent = sub.status === 'subscribed' ? 'Отписаться' : 'Подписаться';
              subBtn.className = 'primary-btn';
              subBtn.onclick = () => {
                const action = sub.status === 'subscribed' ? 'unsubscribe' : 'subscribe';
                fetch('/api/subscribe', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ action, userId: uid, creatorId: sub.creatorId })
                }).then(() => loadDashboard());
              };
              btnContainer.appendChild(subBtn);
              // Pause/resume button
              if (sub.status === 'subscribed') {
                const pauseBtn = document.createElement('button');
                pauseBtn.textContent = sub.pause ? 'Возобновить' : 'Пауза';
                pauseBtn.className = 'secondary-btn';
                pauseBtn.style.marginLeft = '8px';
                pauseBtn.onclick = () => {
                  const action = sub.pause ? 'resume' : 'pause';
                  fetch('/api/subscribe', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, userId: uid, creatorId: sub.creatorId })
                  }).then(() => loadDashboard());
                };
                btnContainer.appendChild(pauseBtn);
              }
              li.appendChild(btnContainer);
              subsList.appendChild(li);
            });
          }
        } else if (user.role === 'creator') {
          subsSection.style.display = 'none';
          creatorSection.style.display = 'block';
          adminSection.style.display = 'none';
          // Render creator profile
          const profile = data.myProfile;
          if (profile) {
            creatorProfileDiv.innerHTML = `<p><strong>Имя:</strong> ${profile.name}</p>`+
              `<p><strong>Описание:</strong> ${profile.bio}</p>`+
              `<p><strong>Категория:</strong> ${profile.category}</p>`+
              `<p><strong>Цена:</strong> ${profile.price}$</p>`+
              `<p><strong>Баллы лояльности:</strong> ${profile.loyaltyPoints}</p>`;
          } else {
            creatorProfileDiv.textContent = 'Профиль не найден.';
          }
          // Render posts
          const posts = data.myPosts || [];
          if (posts.length === 0) {
            const li = document.createElement('li');
            li.textContent = 'У вас ещё нет постов.';
            creatorPostsList.appendChild(li);
          } else {
            posts.forEach(p => {
              const li = document.createElement('li');
              li.style.padding = '8px';
              li.style.borderBottom = '1px solid #ddd';
              li.innerHTML = `<strong>${p.title}</strong> — ${p.date}`;
              creatorPostsList.appendChild(li);
            });
          }
          // Render chart using stats endpoint
          fetch('/api/stats').then(res => res.json()).then(stats => {
            const canvas = document.getElementById('dashboardChart');
            if (canvas && window.Chart) {
              new Chart(canvas.getContext('2d'), {
                type: 'line',
                data: {
                  labels: stats.labels,
                  datasets: [
                    { label: 'Подписчики', data: stats.data, borderColor: 'rgba(42,157,143,1)', borderWidth: 2, fill: false, tension: 0.3 }
                  ]
                },
                options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: true, position: 'bottom' } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true } } }
              });
            }
          });
        } else if (user.role === 'admin') {
          subsSection.style.display = 'none';
          creatorSection.style.display = 'none';
          adminSection.style.display = 'block';
          // Render list of users
          fetch('/api/users').then(res => res.json()).then(resData => {
            const arr = resData.users || [];
            if (arr.length === 0) {
              const li = document.createElement('li');
              li.textContent = 'Пользователи не найдены.';
              usersList.appendChild(li);
            } else {
              arr.forEach(u => {
                const li = document.createElement('li');
                li.style.padding = '8px';
                li.style.borderBottom = '1px solid #ddd';
                li.textContent = `${u.id}. ${u.username} — ${u.role}`;
                usersList.appendChild(li);
              });
            }
          });
        }
      })
      .catch(err => {
        console.error(err);
        alert('Не удалось загрузить данные');
      });
  }
  loadDashboard();
  // Logout button
  if (logoutContainer) {
    const logoutBtn = document.createElement('button');
    logoutBtn.textContent = 'Выйти из аккаунта';
    logoutBtn.className = 'secondary-btn';
    logoutBtn.onclick = () => {
      localStorage.removeItem('user');
      window.location.href = 'index.html';
    };
    logoutContainer.appendChild(logoutBtn);
  }
});