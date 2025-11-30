// Скрипты для страницы креатора NovaBond 2.0

document.addEventListener('DOMContentLoaded', () => {
  // Переключение вкладок
  (() => {
    const tabs = document.querySelectorAll('.creator-navigation .nav-tab');
    const sections = document.querySelectorAll('.creator-content-section');
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        sections.forEach(sec => sec.classList.remove('active'));
        if (sections[index]) sections[index].classList.add('active');
      });
    });
  })();

  // Построение графика статистики
  (() => {
    const canvas = document.getElementById('statsChart');
    if (!canvas || !window.Chart) return;
    const ctx = canvas.getContext('2d');
    // функция рисования графика
    function drawChart(labels, data) {
      new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Подписчики',
              data,
              borderColor: 'rgba(42,157,143,1)',
              borderWidth: 2,
              fill: false,
              tension: 0.3
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'bottom'
            }
          },
          scales: {
            x: {
              grid: { display: false }
            },
            y: {
              beginAtZero: true
            }
          }
        }
      });
    }
    async function fetchStats() {
      try {
        const res = await fetch('/api/stats');
        if (!res.ok) throw new Error('Ошибка загрузки статистики');
        const json = await res.json();
        const labels = json.labels;
        const data = json.data;
        drawChart(labels, data);
      } catch (err) {
        console.error(err);
        // fallback demo data
        const labels = ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'];
        const data = [200,350,500,700,900,1150,1400,1700,1950,2200,2450,2700];
        drawChart(labels, data);
      }
    }
    fetchStats();
  })();

  // Плавающая кнопка подписки
  (() => {
    const floatBtn = document.getElementById('subscribe-float');
    const heroSection = document.querySelector('.creator-hero');
    if (!floatBtn || !heroSection) return;
    window.addEventListener('scroll', () => {
      const threshold = heroSection.offsetTop + heroSection.offsetHeight;
      if (window.scrollY > threshold) {
        document.body.classList.add('show-subscribe');
      } else {
        document.body.classList.remove('show-subscribe');
      }
    });
  })();

  // Переключение подписки/отписки
  (() => {
    const mainBtn = document.getElementById('subscribe-main-btn');
    const floatBtn = document.getElementById('subscribe-float');
    function toggleSubscribe(btn) {
      if (!btn) return;
      const text = btn.textContent;
      if (text.includes('Подписаться')) {
        btn.textContent = 'Отписаться';
        btn.classList.add('liked');
      } else {
        btn.textContent = 'Подписаться – $9,99/мес.';
        btn.classList.remove('liked');
      }
    }
    if (mainBtn) {
      mainBtn.addEventListener('click', () => {
        toggleSubscribe(mainBtn);
        toggleSubscribe(floatBtn);
        // Отправляем запрос на сервер
        fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: mainBtn.textContent.includes('Подписаться') ? 'unsubscribe' : 'subscribe' })
        }).catch(err => console.error('Ошибка запроса подписки', err));
      });
    }
    if (floatBtn) {
      floatBtn.addEventListener('click', () => {
        toggleSubscribe(mainBtn);
        toggleSubscribe(floatBtn);
        fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: floatBtn.textContent.includes('Подписаться') ? 'unsubscribe' : 'subscribe' })
        }).catch(err => console.error('Ошибка запроса подписки', err));
      });
    }
  })();

  // Переключение режима «Пауза»
  (() => {
    const pauseBtn = document.getElementById('pause-main-btn');
    if (!pauseBtn) return;
    pauseBtn.addEventListener('click', () => {
      if (pauseBtn.textContent.includes('Пауза')) {
        pauseBtn.textContent = 'Возобновить';
        fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'pause' })
        }).catch(err => console.error('Ошибка запроса паузы', err));
      } else {
        pauseBtn.textContent = 'Пауза';
        fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'resume' })
        }).catch(err => console.error('Ошибка запроса возобновления', err));
      }
    });
  })();

  // Лайки на постах креатора
  (() => {
    function attachLike(btn) {
      if (!btn) return;
      btn.addEventListener('click', function() {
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
    const likeButtons = document.querySelectorAll('.creator-content .like-btn');
    likeButtons.forEach(btn => attachLike(btn));
  })();

  // Управление кнопками крипто‑подписки и редактирования профиля
  (() => {
    const cryptoBtn = document.getElementById('crypto-subscribe-btn');
    const editBtn = document.getElementById('edit-profile-btn');
    const userStr = localStorage.getItem('user');
    let user = null;
    try { user = JSON.parse(userStr); } catch (e) { user = null; }
    if (!user) return;
    // If subscriber: show crypto subscription button
    if (user.role === 'subscriber') {
      if (cryptoBtn) {
        cryptoBtn.style.display = 'inline-block';
        cryptoBtn.addEventListener('click', () => {
          const amount = prompt('Введите сумму подписки (USDC)', '10');
          if (!amount) return;
          fetch('/api/crypto-subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, creatorId: 1, amount: Number(amount), currency: 'USDC' })
          }).then(res => res.json()).then(data => {
            alert('Транзакция отправлена! ID: ' + data.txId);
            // Optionally poll for status
            setTimeout(() => {
              fetch('/api/tx-status?txId=' + data.txId).then(r => r.json()).then(status => {
                alert('Статус транзакции: ' + status.status);
              });
            }, 3000);
          }).catch(err => alert('Ошибка: ' + err.message));
        });
      }
    }
    // If creator or admin: show edit profile button
    if (user.role === 'creator' || user.role === 'admin') {
      if (editBtn) {
        editBtn.style.display = 'inline-block';
        editBtn.addEventListener('click', () => {
          const currentName = document.querySelector('.creator-name')?.textContent.trim() || '';
          const currentBio = document.querySelector('.bio')?.textContent.trim() || '';
          const newName = prompt('Введите имя креатора', currentName);
          const newBio = prompt('Введите описание', currentBio);
          if (!newName && !newBio) return;
          fetch('/api/creator/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.id, name: newName, bio: newBio })
          }).then(res => res.json()).then(data => {
            if (data.profile) {
              // обновляем DOM
              const nameElList = document.querySelectorAll('.creator-name');
              nameElList.forEach(el => el.textContent = data.profile.name);
              const bioEl = document.querySelector('.bio');
              if (bioEl) bioEl.textContent = data.profile.bio;
              alert('Профиль обновлен');
            }
          }).catch(err => alert('Ошибка: ' + err.message));
        });
      }
    }
  })();
});