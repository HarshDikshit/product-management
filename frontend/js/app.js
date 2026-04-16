/**
 * App — Main router / page controller
 */
const App = (() => {
  const authSection = document.getElementById('auth-section');
  const dashboardSection = document.getElementById('dashboard-section');
  const logoutBtn = document.getElementById('logout-btn');
  const userNameDisplay = document.getElementById('user-name-display');
  const userRoleBadge = document.getElementById('user-role-badge');

  const init = () => {
    Auth.init();
    Dashboard.init();
    logoutBtn.addEventListener('click', Auth.logout);

    // Check if already authenticated
    const token = API.getToken();
    const user = API.getUser();

    if (token && user) {
      showDashboard();
    } else {
      showAuth();
    }
  };

  const showAuth = () => {
    authSection.classList.remove('hidden');
    dashboardSection.classList.add('hidden');
  };

  const showDashboard = () => {
    const user = API.getUser();
    if (!user) { showAuth(); return; }

    authSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');

    // Update user info in navbar
    userNameDisplay.textContent = user.name;
    userRoleBadge.textContent = user.role.toUpperCase();
    userRoleBadge.className = 'user-badge role-' + user.role;

    // Load products
    Dashboard.loadProducts();
  };

  return { init, showAuth, showDashboard };
})();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', App.init);
