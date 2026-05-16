document.addEventListener("DOMContentLoaded", function () {

  const userName = sessionStorage.getItem('regName') ||
                   sessionStorage.getItem('username') || null;
  const isGuest  = sessionStorage.getItem('isGuest') === 'true';
  const loggedIn = !!userName && !isGuest;

  const elOut     = document.getElementById('authLoggedOut');
  const elIn      = document.getElementById('authLoggedIn');
  const elWelcome = document.getElementById('welcomeUser');

  console.log('[nav-auth] userName:', userName, '| isGuest:', isGuest, '| loggedIn:', loggedIn);
  console.log('[nav-auth] elOut:', elOut, '| elIn:', elIn);

  const isMobile = window.innerWidth <= 768;
  const mobileExtra = isMobile ? 'width:70%; justify-content:center; margin:15px 0;' : '';

  if (loggedIn) {
    if (elOut)     elOut.setAttribute('style', 'display:none !important');
    if (elIn)      elIn.setAttribute('style', `display:inline-flex !important; ${mobileExtra}`);
    if (elWelcome) elWelcome.textContent = userName;
  } else {
    if (elOut)     elOut.setAttribute('style', `display:inline-flex !important; ${mobileExtra}`);
    if (elIn)      elIn.setAttribute('style', 'display:none !important');
  }

  window.logoutUser = function () {
    console.log('[nav-auth] logging out...');
    sessionStorage.clear();
    window.location.href = 'index.html';
  };

});