const menuButton = document.querySelector('.menu');
const nav = document.querySelector('nav');

if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => nav.classList.remove('open'));
  });

  // The site is gated by the browser-based demo session created on login.html.
  if (sessionStorage.getItem('vkms_session')) {
    const signOutLink = document.createElement('a');
    signOutLink.href = '#sign-out';
    signOutLink.className = 'navbtn';
    signOutLink.textContent = 'Sign out';
    signOutLink.addEventListener('click', event => {
      event.preventDefault();
      sessionStorage.removeItem('vkms_session');
      window.location.replace('login.html');
    });
    nav.appendChild(signOutLink);
  }
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
