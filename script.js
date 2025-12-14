const welcome = document.getElementById('welcome');
const user = document.getElementById('user');
const loginForm = document.getElementById('login');

document.addEventListener('keydown', function (event) {
  if (event.ctrlKey && event.key === 'F10') {
    console.log('event', event);
    welcome.classList.add('hidden');
    user.classList.remove('hidden');
  }
});

window.addEventListener('DOMContentLoaded', function () {
  setTimeout(() => {
    welcome.classList.add('hidden');
    user.classList.remove('hidden');
  }, 5000);
});

loginForm.addEventListener('submit', async function (event) {
  event.preventDefault();
  const email = loginForm.elements.email.value;
  const userCookie = await cookieStore.get(email);
  cookieStore.set({
    name: email,
    value: userCookie ? userCookie.value : '{}',
  });
  sessionStorage.setItem('currentUser', email);

  window.location.href = 'welcome.html';
});
