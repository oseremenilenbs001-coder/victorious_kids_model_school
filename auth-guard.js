(() => {
  const session = sessionStorage.getItem('vkms_session');
  if (session) return;

  const page = window.location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  const requestedPage = page === 'games.html' ? 'games.html' : 'index.html';
  const destination = requestedPage + window.location.search + window.location.hash;
  window.location.replace('login.html?next=' + encodeURIComponent(destination));
})();
