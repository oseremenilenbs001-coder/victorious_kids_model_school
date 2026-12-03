(() => {
  const signinForm = document.getElementById('signin-form');
  const signupForm = document.getElementById('signup-form');
  const tabs = document.querySelectorAll('[data-auth-mode]');
  const title = document.getElementById('form-title');
  const description = document.getElementById('form-description');
  const message = document.getElementById('auth-message');
  const storageKey = 'vkms_demo_accounts';

  function showMessage(text, type = '') {
    message.textContent = text;
    message.className = 'auth-message' + (type ? ' ' + type : '');
  }

  function switchMode(mode) {
    const creating = mode === 'signup';
    signinForm.hidden = creating;
    signupForm.hidden = !creating;
    title.textContent = creating ? 'Create your account' : 'Welcome back!';
    description.textContent = creating
      ? 'Set up an account to explore the school website.'
      : 'Sign in to continue to Victorious Kids Model School.';
    tabs.forEach(tab => {
      const active = tab.dataset.authMode === mode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    showMessage('');
  }

  function getAccounts() {
    try {
      const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }

  function makeSalt() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function saltToBytes(hex) {
    return new Uint8Array(hex.match(/.{1,2}/g).map(pair => parseInt(pair, 16)));
  }

  async function hashPassword(password, saltHex) {
    if (!crypto.subtle) {
      throw new Error('Secure browser storage is unavailable. Please open this site using its HTTPS address.');
    }
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', salt: saltToBytes(saltHex), iterations: 120000, hash: 'SHA-256' },
      keyMaterial,
      256
    );
    return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function getDestination() {
    const requested = new URLSearchParams(window.location.search).get('next') || 'index.html';
    const page = requested.split(/[?#]/)[0].split('/').pop();
    return page === 'games.html' ? requested : 'index.html';
  }

  function enterSite(name, email) {
    sessionStorage.setItem('vkms_session', JSON.stringify({
      name,
      email,
      signedInAt: Date.now()
    }));
    window.location.replace(getDestination());
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => switchMode(tab.dataset.authMode));
  });

  signinForm.addEventListener('submit', async event => {
    event.preventDefault();
    const email = document.getElementById('signin-email').value.trim().toLowerCase();
    const password = document.getElementById('signin-password').value;
    const account = getAccounts().find(item => item.email === email);

    if (!account) {
      showMessage('We could not find an account with those details. Create an account to get started.', 'error');
      return;
    }

    try {
      const attemptedHash = await hashPassword(password, account.salt);
      if (attemptedHash !== account.passwordHash) {
        showMessage('That email and password do not match. Please try again.', 'error');
        return;
      }
      enterSite(account.name, account.email);
    } catch (error) {
      showMessage(error.message || 'Something went wrong. Please try again.', 'error');
    }
  });

  signupForm.addEventListener('submit', async event => {
    event.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim().toLowerCase();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;

    if (password.length < 8) {
      showMessage('Please choose a password with at least 8 characters.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showMessage('The passwords do not match. Please check them.', 'error');
      return;
    }

    const accounts = getAccounts();
    if (accounts.some(item => item.email === email)) {
      showMessage('An account with this email already exists. Please sign in instead.', 'error');
      return;
    }

    try {
      const salt = makeSalt();
      const passwordHash = await hashPassword(password, salt);
      accounts.push({ name, email, salt, passwordHash });
      localStorage.setItem(storageKey, JSON.stringify(accounts));
      enterSite(name, email);
    } catch (error) {
      showMessage(error.message || 'Your account could not be created. Please try again.', 'error');
    }
  });

  const year = document.getElementById('auth-year');
  if (year) year.textContent = new Date().getFullYear();

  switchMode('signin');
})();
