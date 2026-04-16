/**
 * Auth module — handles login and registration
 */
const Auth = (() => {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const loginTab = document.getElementById('login-tab-btn');
  const registerTab = document.getElementById('register-tab-btn');
  const authTabs = document.querySelector('.auth-tabs');

  const init = () => {
    loginTab.addEventListener('click', () => switchTab('login'));
    registerTab.addEventListener('click', () => switchTab('register'));
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
  };

  const switchTab = (tab) => {
    if (tab === 'login') {
      loginForm.classList.remove('hidden');
      registerForm.classList.add('hidden');
      loginTab.classList.add('active');
      registerTab.classList.remove('active');
      authTabs.removeAttribute('data-active');
    } else {
      registerForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
      registerTab.classList.add('active');
      loginTab.classList.remove('active');
      authTabs.setAttribute('data-active', 'register');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    if (!email || !password) { Toast.error('Please fill in all fields'); return; }
    Loading.show();
    try {
      const res = await API.post('/auth/login', { email, password });
      API.setToken(res.data.token);
      API.setUser(res.data.user);
      Toast.success('Welcome back, ' + res.data.user.name + '!');
      App.showDashboard();
      loginForm.reset();
    } catch (err) {
      if (err.errors) err.errors.forEach(e => Toast.error(e.message));
      else Toast.error(err.message || 'Login failed');
    } finally { Loading.hide(); }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value;
    const role = document.getElementById('register-role').value;
    if (!name || !email || !password) { Toast.error('Please fill in all fields'); return; }
    Loading.show();
    try {
      const res = await API.post('/auth/register', { name, email, password, role });
      API.setToken(res.data.token);
      API.setUser(res.data.user);
      Toast.success('Account created! Welcome, ' + res.data.user.name + '!');
      App.showDashboard();
      registerForm.reset();
    } catch (err) {
      if (err.errors) err.errors.forEach(e => Toast.error(e.message));
      else Toast.error(err.message || 'Registration failed');
    } finally { Loading.hide(); }
  };

  const logout = () => {
    API.removeToken();
    API.removeUser();
    Toast.info('Logged out successfully');
    App.showAuth();
  };

  return { init, logout };
})();
