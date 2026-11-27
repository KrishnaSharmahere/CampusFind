/**
 * CampusFind - Authentication & Session Management
 * Handles login, registration, demo switches, and protected route guards.
 */

const CampusAuth = {
  /**
   * Get the current active user session
   */
  getUser() {
    return CampusStorage.getCurrentUser();
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!this.getUser();
  },

  /**
   * Authenticate user with email and password
   */
  login(email, password) {
    if (!email || !password) {
      throw new Error('Please enter both campus email and password.');
    }

    const user = CampusStorage.findUserByEmail(email);
    if (!user) {
      throw new Error('No campus account found with this email address.');
    }

    if (user.password !== password) {
      throw new Error('Incorrect password. Please verify your credentials.');
    }

    CampusStorage.setCurrentUser(user);
    return user;
  },

  /**
   * Register a new user with their email ID
   */
  register(userData) {
    return CampusStorage.registerUser(userData);
  },

  /**
   * Sign out the active user
   */
  logout() {
    CampusStorage.setCurrentUser(null);
  },

  /**
   * Enforce page authentication (redirects to login if unauthenticated)
   */
  requireAuth(redirectUrl = 'login.html') {
    if (!this.isAuthenticated()) {
      const returnUrl = encodeURIComponent(window.location.pathname.split('/').pop() + window.location.search);
      window.location.href = `${redirectUrl}?returnUrl=${returnUrl}`;
      return false;
    }
    return true;
  },

  /**
   * Update the UI elements based on authentication state
   */
  updateAuthUI() {
    const user = this.getUser();
    const navAuthContainer = document.getElementById('navbar-auth-section');

    if (!navAuthContainer) return;

    if (user) {
      // User is logged in: show avatar, name, and modern dropdown
      navAuthContainer.innerHTML = `
        <div class="dropdown">
          <button class="btn btn-user-profile dropdown-toggle d-flex align-items-center gap-2 p-1 pe-3" 
                  type="button" id="userMenuBtn" data-bs-toggle="dropdown" aria-expanded="false">
            <img src="${user.avatar}" alt="${user.name}" class="rounded-circle user-avatar border border-2 border-primary-subtle" width="36" height="36" style="object-fit:cover;">
            <div class="text-start d-none d-lg-block">
              <span class="d-block fw-semibold text-dark fs-7 lh-1">${this.escapeHtml(user.name)}</span>
              <small class="text-muted fs-8">${this.escapeHtml(user.role.split('/')[0].trim())}</small>
            </div>
            <i class="bi bi-chevron-down fs-8 text-muted ms-1"></i>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 p-2 py-2 user-dropdown-animate" aria-labelledby="userMenuBtn" style="min-width: 240px;">
            <li class="px-3 py-2 border-bottom mb-2 bg-light rounded-2">
              <p class="mb-0 fw-bold text-dark fs-7">${this.escapeHtml(user.name)}</p>
              <p class="mb-0 text-muted fs-8 text-truncate">${this.escapeHtml(user.email)}</p>
              <span class="badge bg-primary-subtle text-primary border border-primary-subtle mt-1 fs-9">${this.escapeHtml(user.department || 'Campus Member')}</span>
            </li>
            <li>
              <a class="dropdown-item rounded-2 py-2 fs-7 d-flex align-items-center gap-2" href="dashboard.html">
                <i class="bi bi-speedometer2 text-primary"></i> My Dashboard
              </a>
            </li>
            <li>
              <a class="dropdown-item rounded-2 py-2 fs-7 d-flex align-items-center gap-2" href="dashboard.html?tab=reports">
                <i class="bi bi-collection text-info"></i> My Reported Items
              </a>
            </li>
            <li>
              <a class="dropdown-item rounded-2 py-2 fs-7 d-flex align-items-center gap-2" href="dashboard.html?tab=claims">
                <i class="bi bi-shield-check text-success"></i> My Claims & Reviews
              </a>
            </li>
            <li>
              <a class="dropdown-item rounded-2 py-2 fs-7 d-flex align-items-center gap-2" href="dashboard.html?tab=settings">
                <i class="bi bi-gear text-secondary"></i> Profile Settings
              </a>
            </li>
            <li><hr class="dropdown-divider my-2"></li>
            <li>
              <button class="dropdown-item rounded-2 py-2 fs-7 text-danger d-flex align-items-center gap-2" id="logoutActionBtn">
                <i class="bi bi-box-arrow-right"></i> Sign Out
              </button>
            </li>
          </ul>
        </div>
      `;

      // Attach event listener for logout
      document.getElementById('logoutActionBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        this.logout();
        window.CampusToast?.show('You have been signed out successfully.', 'info', 'Signed Out');
        setTimeout(() => {
          window.location.reload();
        }, 600);
      });

    } else {
      // User is logged out: show Login and Register buttons
      navAuthContainer.innerHTML = `
        <div class="d-flex align-items-center gap-2">
          <a href="login.html" class="btn btn-outline-primary btn-sm px-3 fw-semibold rounded-pill">
            <i class="bi bi-box-arrow-in-right me-1"></i> Sign In
          </a>
          <a href="register.html" class="btn btn-primary btn-sm px-3 fw-semibold rounded-pill shadow-sm">
            Register
          </a>
        </div>
      `;
    }
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};
