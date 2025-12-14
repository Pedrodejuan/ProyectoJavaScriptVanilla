const currentUser = document.getElementById('currentUser');
const welcomeMessage = document.getElementById('welcomeMessage');

const userSession = sessionStorage.getItem('currentUser');
cookieStore.get(userSession).then((cookie) => {
  const parsedValue = JSON.parse(cookie.value);

  if (parsedValue.lastLogin) {
    welcomeMessage.innerText = `La última vez que entraste fue el ${parsedValue.lastLogin}`;
  } else {
    welcomeMessage.innerText = 'Es la primera que entras.';
  }

  const newCookieValue = {
    ...parsedValue,
    lastLogin: new Date().toISOString(),
  };
  cookieStore.set({
    name: userSession,
    value: JSON.stringify(newCookieValue),
  });
});

currentUser.innerText = userSession;
