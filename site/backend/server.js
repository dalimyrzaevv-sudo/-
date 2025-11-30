const http = require('http');
const fs = require('fs');
const path = require('path');

// Sample data for posts
const posts = [
  {
    id: 1,
    author: 'Anna Draws',
    authorId: '1',
    authorAvatar: 'https://picsum.photos/seed/author1/32',
    date: '26.11.2025',
    title: 'Мой новый рисунок',
    body: 'Сегодня я хочу поделиться процессом создания своего последнего произведения…',
    mediaType: 'image',
    mediaUrl: 'https://picsum.photos/seed/post1/500/300',
    category: 'art',
    likes: 125,
    comments: 12,
    price: 5
  },
  {
    id: 2,
    author: 'Max Guitar',
    authorId: '2',
    authorAvatar: 'https://picsum.photos/seed/author2/32',
    date: '25.11.2025',
    title: 'Разбор популярной песни',
    body: 'В этом видео я разбираю вступление к знаменитой композиции…',
    mediaType: 'video',
    mediaUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    poster: 'https://picsum.photos/seed/video1/500/300',
    category: 'music',
    likes: 85,
    comments: 3,
    price: 3
  },
  {
    id: 3,
    author: 'Yoga Master',
    authorId: '3',
    authorAvatar: 'https://picsum.photos/seed/yoga/32',
    date: '24.11.2025',
    title: 'Утренняя йога для энергичности',
    body: 'Проведём лёгкую утреннюю практику для заряда бодрости…',
    mediaType: 'video',
    mediaUrl: 'https://www.w3schools.com/html/movie.mp4',
    poster: 'https://picsum.photos/seed/yogavid/500/300',
    category: 'fitness',
    likes: 60,
    comments: 8,
    price: null
  },
  {
    id: 4,
    author: 'Edu Mentor',
    authorId: '4',
    authorAvatar: 'https://picsum.photos/seed/edu/32',
    date: '23.11.2025',
    title: 'Советы по самообразованию',
    body: 'Рассказываю, как эффективно планировать своё обучение и оставаться мотивированным.',
    mediaType: 'image',
    mediaUrl: 'https://picsum.photos/seed/edu1/500/300',
    category: 'education',
    likes: 42,
    comments: 2,
    price: null
  },
  {
    id: 5,
    author: 'Anna Draws',
    authorId: '1',
    authorAvatar: 'https://picsum.photos/seed/author1/32',
    date: '22.11.2025',
    title: 'Мастер‑класс по акварели',
    body: 'Демонстрирую технику акварельной живописи, делясь секретами цвета и текстуры.',
    mediaType: 'image',
    mediaUrl: 'https://picsum.photos/seed/watercolor/500/300',
    category: 'art',
    likes: 98,
    comments: 6,
    price: 7
  }
];

// Sample stats data
const stats = {
  labels: ['Янв','Фев','Мар','Апр','Май','Июн','Июл','Авг','Сен','Окт','Ноя','Дек'],
  data: [200,350,500,700,900,1150,1400,1700,1950,2200,2450,2700]
};

// Sample messages
let messages = [
  { id: 1, from: 'Anna Draws', to: 'user', text: 'Здравствуйте! С удовольствием отвечу на ваши вопросы о технике…', time: '15:30' },
  { id: 2, from: 'user', to: 'Anna Draws', text: 'Добрый день! Как вы делаете плавные переходы цвета?', time: '15:31' },
  { id: 3, from: 'system', to: 'user', text: 'Премиум‑видео: «Секреты цветовой гаммы» – $10', time: '15:32', type: 'ppv' }
];

// User subscription status and pause state
let subscriptionStatus = 'unsubscribed';
let pauseStatus = false;

// Subscriptions per user. Structure: { userId: { creatorId: { status: 'subscribed'|'unsubscribed', pause: boolean } } }
const subscriptions = {};

// In-memory user and creator storage
// Each user: { id, username, password, role, wallet }
const users = [];
// Each creator profile: { id, userId, name, bio, category, price, loyaltyPoints }
const creators = [];
// In-memory transaction storage for crypto subscriptions
// Each tx: { id, userId, creatorId, amount, currency, status }
const cryptoTransactions = [];

// Utility: parse JSON body from request
function parseRequestBody(req, callback) {
  let body = '';
  req.on('data', chunk => {
    body += chunk;
  });
  req.on('end', () => {
    try {
      const data = JSON.parse(body || '{}');
      callback(null, data);
    } catch (err) {
      callback(err);
    }
  });
}

function serveStaticFile(filePath, res) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.svg': 'image/svg+xml',
      '.mp4': 'video/mp4'
    };
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  // API routes
  if (url.pathname === '/api/posts' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ posts }));
    return;
  }
  if (url.pathname === '/api/stats' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(stats));
    return;
  }
  if (url.pathname === '/api/messages' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ messages }));
    return;
  }
  if (url.pathname === '/api/messages' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const msg = JSON.parse(body);
        const newMsg = {
          id: messages.length + 1,
          from: msg.from || 'user',
          to: msg.to || 'creator',
          text: msg.text,
          time: new Date().toLocaleTimeString().slice(0,5)
        };
        messages.push(newMsg);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ok', message: newMsg }));
      } catch (err) {
        res.writeHead(400);
        res.end('Invalid JSON');
      }
    });
    return;
  }
  if (url.pathname === '/api/subscribe' && req.method === 'POST') {
    parseRequestBody(req, (err, obj) => {
      if (err) {
        res.writeHead(400);
        res.end('Invalid JSON');
        return;
      }
      const { action, userId, creatorId } = obj;
      if (!userId || !creatorId) {
        res.writeHead(400);
        res.end('Missing userId or creatorId');
        return;
      }
      const uid = String(userId);
      const cid = String(creatorId);
      if (!subscriptions[uid]) subscriptions[uid] = {};
      if (!subscriptions[uid][cid]) subscriptions[uid][cid] = { status: 'unsubscribed', pause: false };
      if (action === 'subscribe') {
        subscriptions[uid][cid].status = 'subscribed';
        subscriptions[uid][cid].pause = false;
      } else if (action === 'unsubscribe') {
        subscriptions[uid][cid].status = 'unsubscribed';
        subscriptions[uid][cid].pause = false;
      } else if (action === 'pause') {
        subscriptions[uid][cid].pause = true;
      } else if (action === 'resume') {
        subscriptions[uid][cid].pause = false;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: subscriptions[uid][cid].status, pause: subscriptions[uid][cid].pause }));
    });
    return;
  }

  // Register a new user
  if (url.pathname === '/api/register' && req.method === 'POST') {
    parseRequestBody(req, (err, data) => {
      if (err) {
        res.writeHead(400);
        res.end('Invalid JSON');
        return;
      }
      const { username, password, role, wallet } = data;
      if (!username || !password || !role) {
        res.writeHead(400);
        res.end('Missing required fields');
        return;
      }
      // Check if username already exists
      if (users.some(u => u.username === username)) {
        res.writeHead(409);
        res.end('User already exists');
        return;
      }
      const newUser = {
        id: users.length + 1,
        username,
        password,
        role,
        wallet: wallet || null
      };
      users.push(newUser);
      // If creator, create default creator profile
      if (role === 'creator') {
        creators.push({
          id: creators.length + 1,
          userId: newUser.id,
          name: username,
          bio: 'Ваше описание',
          category: 'other',
          price: 5,
          loyaltyPoints: 0
        });
      }
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', user: { id: newUser.id, username: newUser.username, role: newUser.role } }));
    });
    return;
  }

  // Login
  if (url.pathname === '/api/login' && req.method === 'POST') {
    parseRequestBody(req, (err, data) => {
      if (err) {
        res.writeHead(400);
        res.end('Invalid JSON');
        return;
      }
      const { username, password } = data;
      const user = users.find(u => u.username === username && u.password === password);
      if (!user) {
        res.writeHead(401);
        res.end('Invalid credentials');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', user: { id: user.id, username: user.username, role: user.role } }));
    });
    return;
  }

  // Get user details (include creator profile if exists)
  if (url.pathname.startsWith('/api/user') && req.method === 'GET') {
    const username = url.searchParams.get('username');
    const user = users.find(u => u.username === username);
    if (!user) {
      res.writeHead(404);
      res.end('User not found');
      return;
    }
    const profile = user.role === 'creator' ? creators.find(c => c.userId === user.id) : null;
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ user: { id: user.id, username: user.username, role: user.role }, creatorProfile: profile }));
    return;
  }

  // Update creator profile
  if (url.pathname === '/api/creator/update' && req.method === 'POST') {
    parseRequestBody(req, (err, data) => {
      if (err) {
        res.writeHead(400);
        res.end('Invalid JSON');
        return;
      }
      const { userId, name, bio, category, price } = data;
      const profile = creators.find(c => c.userId === Number(userId));
      if (!profile) {
        res.writeHead(404);
        res.end('Creator not found');
        return;
      }
      if (name) profile.name = name;
      if (bio) profile.bio = bio;
      if (category) profile.category = category;
      if (price !== undefined) profile.price = price;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', profile }));
    });
    return;
  }

  // Crypto subscription
  if (url.pathname === '/api/crypto-subscribe' && req.method === 'POST') {
    parseRequestBody(req, (err, data) => {
      if (err) {
        res.writeHead(400);
        res.end('Invalid JSON');
        return;
      }
      const { userId, creatorId, amount, currency } = data;
      const tx = {
        id: cryptoTransactions.length + 1,
        userId: Number(userId),
        creatorId: Number(creatorId),
        amount: Number(amount),
        currency: currency || 'USDC',
        status: 'pending'
      };
      cryptoTransactions.push(tx);
      // Simulate asynchronous confirmation after 2 seconds
      setTimeout(() => {
        tx.status = 'success';
      }, 2000);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', txId: tx.id }));
    });
    return;
  }

  // Crypto transaction status
  if (url.pathname === '/api/tx-status' && req.method === 'GET') {
    const txId = Number(url.searchParams.get('txId'));
    const tx = cryptoTransactions.find(t => t.id === txId);
    if (!tx) {
      res.writeHead(404);
      res.end('Transaction not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ txId: tx.id, status: tx.status }));
    return;
  }

  // Get user dashboard data
  if (url.pathname === '/api/user/data' && req.method === 'GET') {
    const uid = url.searchParams.get('userId');
    if (!uid) {
      res.writeHead(400);
      res.end('Missing userId');
      return;
    }
    const user = users.find(u => String(u.id) === String(uid));
    if (!user) {
      res.writeHead(404);
      res.end('User not found');
      return;
    }
    const userSubs = subscriptions[uid] || {};
    // Build subscription list: map creatorId to creator profile
    const subsList = Object.keys(userSubs).map(cid => {
      const profile = creators.find(c => String(c.id) === String(cid) || String(c.userId) === String(cid));
      return {
        creatorId: cid,
        profile,
        status: userSubs[cid].status,
        pause: userSubs[cid].pause
      };
    });
    // If creator: get own profile and posts
    let myProfile = null;
    let myPosts = [];
    if (user.role === 'creator') {
      myProfile = creators.find(c => c.userId === user.id);
      // Find posts authored by this creatorId (string)
      const authorId = myProfile ? String(myProfile.id) : null;
      if (authorId) {
        myPosts = posts.filter(p => p.authorId === authorId);
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ user: { id: user.id, username: user.username, role: user.role }, subscriptions: subsList, myProfile, myPosts }));
    return;
  }

  // Get posts for creator (for dashboard)
  if (url.pathname === '/api/creator/posts' && req.method === 'GET') {
    const uid = url.searchParams.get('userId');
    if (!uid) {
      res.writeHead(400);
      res.end('Missing userId');
      return;
    }
    const user = users.find(u => String(u.id) === String(uid));
    if (!user || user.role !== 'creator') {
      res.writeHead(403);
      res.end('Not a creator');
      return;
    }
    const profile = creators.find(c => c.userId === user.id);
    if (!profile) {
      res.writeHead(404);
      res.end('Creator profile not found');
      return;
    }
    const authorId = String(profile.id);
    const myPosts = posts.filter(p => p.authorId === authorId);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ posts: myPosts }));
    return;
  }

  // Get all users (admin only)
  if (url.pathname === '/api/users' && req.method === 'GET') {
    // In a real app, you would check for admin authentication here
    const list = users.map(u => ({ id: u.id, username: u.username, role: u.role }));
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ users: list }));
    return;
  }
  // Serve static files
  let filePath = url.pathname;
  if (filePath === '/') filePath = '/index.html';
  // Prevent directory traversal
  filePath = decodeURIComponent(filePath);
  const normalized = path.normalize(filePath).replace(/^\/+/, '');
  const staticFile = path.join(__dirname, '../frontend', normalized);
  serveStaticFile(staticFile, res);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`NovaBond backend running on http://localhost:${PORT}`);
});