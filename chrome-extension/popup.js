const API = 'http://localhost:5000/api';

const show = id => {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
};

// On load check token
document.addEventListener('DOMContentLoaded', async () => {
  const result = await chrome.storage.local.get(['token', 'userName']);
  if (result.token) {
    document.getElementById('userName').textContent = result.userName || 'User';
    show('mainScreen');
  } else {
    show('loginScreen');
  }
});

// Login
document.getElementById('loginBtn').addEventListener('click', async () => {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.style.display = 'none';

  try {
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    await chrome.storage.local.set({ token: data.token, userName: data.user.name });
    document.getElementById('userName').textContent = data.user.name;
    show('mainScreen');
  } catch (e) {
    errEl.textContent = e.message;
    errEl.style.display = 'block';
  }
});

// Register
document.getElementById('registerBtn').addEventListener('click', async () => {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const errEl = document.getElementById('registerError');
  errEl.style.display = 'none';

  try {
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    await chrome.storage.local.set({ token: data.token, userName: data.user.name });
    document.getElementById('userName').textContent = data.user.name;
    show('mainScreen');
  } catch (e) {
    errEl.textContent = e.message;
    errEl.style.display = 'block';
  }
});

// Screen toggles
document.getElementById('goRegister').addEventListener('click', () => show('registerScreen'));
document.getElementById('goLogin').addEventListener('click', () => show('loginScreen'));

// Logout
document.getElementById('logoutBtn').addEventListener('click', async () => {
  await chrome.storage.local.remove(['token', 'userName']);
  show('loginScreen');
});

// Analyze
document.getElementById('analyzeBtn').addEventListener('click', async () => {
  const btn = document.getElementById('analyzeBtn');
  const status = document.getElementById('status');
  btn.disabled = true;
  status.textContent = 'Extracting reviews...';
  document.getElementById('result').style.display = 'none';

  try {
    const { token } = await chrome.storage.local.get('token');
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const [{ result: extracted }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const reviews = [];

        document.querySelectorAll('[data-hook="review-body"] span').forEach(el => {
          const t = el.innerText?.trim();
          if (t && t.length > 10) reviews.push(t);
        });

        if (reviews.length === 0) {
          document.querySelectorAll('.review-text-content span').forEach(el => {
            const t = el.innerText?.trim();
            if (t && t.length > 10) reviews.push(t);
          });
        }

        if (reviews.length === 0) {
          document.querySelectorAll('[data-hook="reviewText"]').forEach(el => {
            const t = el.innerText?.trim();
            if (t && t.length > 10) reviews.push(t);
          });
        }

        if (reviews.length === 0) {
          document.querySelectorAll('[data-hook="nreviewText"]').forEach(el => {
            const t = el.innerText?.trim();
            if (t && t.length > 10) reviews.push(t);
          });
        }

        if (reviews.length === 0) {
          document.querySelectorAll('[class*="review-body"]').forEach(el => {
            const t = el.innerText?.trim();
            if (t && t.length > 10) reviews.push(t);
          });
        }

        const ratings = [];
        document.querySelectorAll('[data-hook="review-star-rating"] .a-icon-alt').forEach(el => {
          const m = el.innerText?.match(/(\d+(\.\d+)?)/);
          if (m) ratings.push(parseFloat(m[1]));
        });

        const rawTitle = document.title;
const cleanTitle = rawTitle.split(':')[0].split('|')[0].trim().slice(0, 80);
return { reviews, ratings, url: location.href, title: cleanTitle };

      }
    });

    if (!extracted.reviews.length) {
      status.textContent = '⚠ No reviews found. Go to the reviews page first.';
      btn.disabled = false;
      return;
    }

    status.textContent = `Found ${extracted.reviews.length} reviews. Analyzing...`;

    const res = await fetch(`${API}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        reviews: extracted.reviews.map(text => ({ text })),
        ratings: extracted.ratings,
        productUrl: extracted.url,
        productName: extracted.title,
        source: 'extension'
      })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    const score = data.trust_score;
    const scoreEl = document.getElementById('scoreVal');
    scoreEl.textContent = `${score}/100`;
    scoreEl.className = `score ${score >= 70 ? 'good' : score >= 40 ? 'mid' : 'bad'}`;

    document.getElementById('confFill').style.width = `${data.suspicious_pct}%`;
    document.getElementById('genuineSpan').textContent = `✓ ${data.genuine_pct}% Genuine`;
    document.getElementById('suspiciousSpan').textContent = `⚠ ${data.suspicious_pct}% Suspicious`;
    document.getElementById('totalSpan').textContent = `${data.total_reviews} reviews`;

    const reasonsEl = document.getElementById('reasons');
    reasonsEl.innerHTML = data.detected_reasons.length
      ? data.detected_reasons.map(r => `<span class="tag">${r}</span>`).join('')
      : '<span class="tag safe">✓ No major issues found</span>';

    document.getElementById('explanation').textContent = data.explanation;
    document.getElementById('result').style.display = 'block';
    status.textContent = 'Done — saved to your history.';

    document.getElementById('openDash').onclick = () =>
      chrome.tabs.create({ url: 'http://localhost:5173/dashboard' });

  } catch (e) {
    status.textContent = `Error: ${e.message}`;
  } finally {
    btn.disabled = false;
  }
});