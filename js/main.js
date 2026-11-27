/**
 * CampusFind - Main Client Application Logic (Beast Mode Edition)
 * Controls: Light/Dark Theme Engine, Toast System, QR Handover Pass Generator,
 * Search Highlighting, Dynamic Header & Navigation.
 */

// Theme Management Engine (Light & Cyber Navy Dark)
const CampusTheme = {
  STORAGE_KEY: 'campusfind_theme',

  init() {
    const savedTheme = localStorage.getItem(this.STORAGE_KEY);
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    this.applyTheme(initialTheme);

    // Watch system changes if user hasn't explicitly set preference
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (!localStorage.getItem(this.STORAGE_KEY)) {
          this.applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }
  },

  applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(this.STORAGE_KEY, theme);
    this.updateToggleIcons(theme);
  },

  toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    this.applyTheme(next);
    CampusToast.show(`Switched to ${next === 'dark' ? 'Dark Cyber' : 'Pristine Light'} mode`, 'info', 'Theme Updated');
  },

  updateToggleIcons(theme) {
    document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
      if (theme === 'dark') {
        btn.innerHTML = '<i class="bi bi-sun-fill text-warning fs-6"></i>';
        btn.setAttribute('title', 'Switch to Light Mode');
        btn.setAttribute('aria-label', 'Switch to Light Mode');
      } else {
        btn.innerHTML = '<i class="bi bi-moon-stars-fill text-primary fs-6"></i>';
        btn.setAttribute('title', 'Switch to Dark Mode');
        btn.setAttribute('aria-label', 'Switch to Dark Mode');
      }
    });
  }
};

window.CampusTheme = CampusTheme;

// Toast Notifications System
const CampusToast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      this.container.style.zIndex = '9999';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'info', title = '') {
    this.init();

    const toastId = 'toast_' + Date.now();
    const typeIcons = {
      success: 'bi-check-circle-fill text-success',
      error: 'bi-exclamation-triangle-fill text-danger',
      warning: 'bi-exclamation-circle-fill text-warning',
      info: 'bi-info-circle-fill text-primary'
    };

    const typeBorders = {
      success: 'border-success-subtle',
      error: 'border-danger-subtle',
      warning: 'border-warning-subtle',
      info: 'border-primary-subtle'
    };

    const icon = typeIcons[type] || typeIcons.info;
    const border = typeBorders[type] || typeBorders.info;
    const toastTitle = title || (type.charAt(0).toUpperCase() + type.slice(1));

    const html = `
      <div id="${toastId}" class="toast align-items-center bg-white shadow-lg border ${border} rounded-3 mb-2" role="alert" aria-live="assertive" aria-atomic="true">
        <div class="d-flex p-3">
          <div class="fs-4 me-3">
            <i class="bi ${icon}"></i>
          </div>
          <div class="toast-body p-0 flex-grow-1">
            <h6 class="mb-1 fw-bold fs-7 text-dark">${this.escapeHtml(toastTitle)}</h6>
            <p class="mb-0 fs-8 text-secondary">${this.escapeHtml(message)}</p>
          </div>
          <button type="button" class="btn-close ms-2 align-self-start fs-9" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
      </div>
    `;

    this.container.insertAdjacentHTML('beforeend', html);
    const toastEl = document.getElementById(toastId);
    if (window.bootstrap && window.bootstrap.Toast) {
      const bsToast = new window.bootstrap.Toast(toastEl, { delay: 4000 });
      bsToast.show();
      toastEl.addEventListener('hidden.bs.toast', () => {
        toastEl.remove();
      });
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

window.CampusToast = CampusToast;

// Global Utility Helpers
const CampusUtils = {
  timeAgo(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  },

  getCategoryIcon(category) {
    const icons = {
      'Electronics': 'bi-laptop',
      'ID Cards': 'bi-person-badge',
      'Books': 'bi-book',
      'Bags': 'bi-backpack',
      'Clothing': 'bi-tag',
      'Accessories': 'bi-watch',
      'Keys': 'bi-key',
      'Bottles': 'bi-cup-straw',
      'Other': 'bi-box-seam'
    };
    return icons[category] || 'bi-box-seam';
  },

  getStatusBadge(type, status) {
    if (status === 'resolved') {
      return `<span class="badge badge-reunited"><i class="bi bi-patch-check-fill me-1"></i> Reunited</span>`;
    }
    if (type === 'lost') {
      return `<span class="badge badge-lost"><i class="bi bi-search me-1"></i> Lost Item</span>`;
    }
    return `<span class="badge badge-found"><i class="bi bi-bullseye me-1"></i> Found Item</span>`;
  },

  getCategoryBadge(category) {
    const icon = this.getCategoryIcon(category);
    return `<span class="badge badge-category"><i class="bi ${icon} me-1"></i> ${category}</span>`;
  },

  escape(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  truncate(text, max = 110) {
    if (!text) return '';
    return text.length > max ? text.substring(0, max) + '...' : text;
  },

  highlight(text, query) {
    if (!query || !text) return this.escape(text);
    const escapedText = this.escape(text);
    const escapedQuery = this.escape(query);
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    return escapedText.replace(regex, '<mark class="search-highlight">$1</mark>');
  }
};

window.CampusUtils = CampusUtils;

// Printable Custody & Verification Slip Modal
const CampusSlip = {
  show(item, claim) {
    let modalEl = document.getElementById('handoverSlipModal');
    if (!modalEl) {
      const modalHtml = `
        <div class="modal fade" id="handoverSlipModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content border-0 shadow-lg rounded-3">
              <div class="modal-header bg-light border-bottom p-3">
                <h5 class="modal-title fw-bold text-dark"><i class="bi bi-printer-fill text-primary me-2"></i>Official Campus Custody & Handover Slip</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body p-4" id="handoverSlipBody"></div>
              <div class="modal-footer bg-light p-3">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
                <button type="button" class="btn btn-primary px-4 fw-semibold" onclick="window.print()">
                  <i class="bi bi-printer me-1"></i> Print Official Slip
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      modalEl = document.getElementById('handoverSlipModal');
    }

    const verificationCode = 'CF-VERIFY-' + Math.floor(100000 + Math.random() * 900000);
    const dateNow = new Date().toLocaleString();

    document.getElementById('handoverSlipBody').innerHTML = `
      <div class="printable-slip-area p-3 bg-light rounded-3 border">
        <div class="d-flex align-items-center justify-content-between border-bottom pb-3 mb-3">
          <div class="d-flex align-items-center gap-2">
            <span class="brand-badge" style="width: 32px; height: 32px;"><i class="bi bi-compass-fill"></i></span>
            <div>
              <h5 class="fw-bolder mb-0 text-dark">University CampusFind Custody Registry</h5>
              <small class="text-muted">Campus Property Administration & Safety Office</small>
            </div>
          </div>
          <div class="text-end">
            <span class="badge bg-success-subtle text-success border border-success-subtle fs-8">VERIFIED SLIP</span>
            <div class="fs-9 text-muted mt-1">${dateNow}</div>
          </div>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-6">
            <small class="text-muted d-block fs-8">Item Name & ID</small>
            <strong class="fs-7 text-dark">${CampusUtils.escape(item.title)}</strong>
            <div class="fs-9 text-secondary">Registry Tag: #CF-${item.id.replace('item_', '')}</div>
          </div>
          <div class="col-6">
            <small class="text-muted d-block fs-8">Verification Code</small>
            <code class="fs-6 fw-bold text-primary">${verificationCode}</code>
          </div>
        </div>

        <div class="row g-3 mb-3">
          <div class="col-6">
            <small class="text-muted d-block fs-8">Designated Handover Location</small>
            <strong class="fs-7 text-dark">${CampusUtils.escape(item.location)}</strong>
            <div class="fs-8 text-secondary">${CampusUtils.escape(item.contactPreference || 'Campus Lost Desk')}</div>
          </div>
          <div class="col-6">
            <small class="text-muted d-block fs-8">Claimant Name & ID</small>
            <strong class="fs-7 text-dark">${CampusUtils.escape(claim?.claimantName || 'Alex Morgan')}</strong>
            <div class="fs-8 text-secondary">Student ID: ${CampusUtils.escape(claim?.studentId || 'CS-2024-8831')}</div>
          </div>
        </div>

        <div class="p-3 bg-white rounded-2 border mb-3">
          <div class="d-flex align-items-center gap-3">
            <div class="bg-light p-2 border rounded text-center" style="width: 80px; height: 80px;">
              <i class="bi bi-qr-code fs-1 text-dark"></i>
            </div>
            <div>
              <strong class="d-block text-dark fs-8">Campus Security Desk Instructions:</strong>
              <p class="fs-9 text-muted mb-0">
                1. Inspect student photo ID against the registered name above.<br>
                2. Verify that secret identifying marks on property match claimant's statement.<br>
                3. Have claimant sign below before releasing custody.
              </p>
            </div>
          </div>
        </div>

        <div class="row pt-3 border-top g-4">
          <div class="col-6">
            <small class="text-muted d-block fs-9">Claimant Signature:</small>
            <div style="border-bottom: 1.5px dashed #94A3B8; height: 35px;"></div>
          </div>
          <div class="col-6">
            <small class="text-muted d-block fs-9">Desk Officer / Staff Signature:</small>
            <div style="border-bottom: 1.5px dashed #94A3B8; height: 35px;"></div>
          </div>
        </div>
      </div>
    `;

    const bsModal = new window.bootstrap.Modal(modalEl);
    bsModal.show();
  }
};

window.CampusSlip = CampusSlip;

// Printable Missing & Found Flyer Generator
const CampusPoster = {
  show(item) {
    let modalEl = document.getElementById('flyerModal');
    if (!modalEl) {
      const modalHtml = `
        <div class="modal fade" id="flyerModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content border-0 shadow-lg rounded-3">
              <div class="modal-header bg-light border-bottom p-3">
                <h5 class="modal-title fw-bold text-dark"><i class="bi bi-file-earmark-arrow-down-fill text-danger me-2"></i>Campus Bulletin Flyer Generator</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body p-4" id="flyerModalBody"></div>
              <div class="modal-footer bg-light p-3">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Close</button>
                <button type="button" class="btn btn-danger px-4 fw-semibold" onclick="window.print()">
                  <i class="bi bi-printer me-1"></i> Print / Save PDF Flyer
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      modalEl = document.getElementById('flyerModal');
    }

    const isLost = item.type === 'lost';
    const headerColor = isLost ? 'text-danger' : 'text-success';
    const headerTitle = isLost ? 'LOST PROPERTY' : 'FOUND PROPERTY';
    const rewardBadge = item.reward ? `<div class="p-2 mb-3 bg-warning text-dark fw-bolder fs-5 text-center rounded border border-dark"><i class="bi bi-award-fill me-1"></i> REWARD OFFERED: ${CampusUtils.escape(item.reward)}</div>` : '';
    const safeTitle = CampusUtils.escape(item.title);
    const safeLoc = CampusUtils.escape(item.location) + (item.subLocation ? ' (' + CampusUtils.escape(item.subLocation) + ')' : '');
    const safeDesc = CampusUtils.escape(item.description);
    const safeContact = CampusUtils.escape(item.contactEmail || item.contactPhone || 'Check CampusFind Directory');

    document.getElementById('flyerModalBody').innerHTML = `
      <div class="printable-slip-area p-4 bg-white border border-dark rounded-3 text-dark">
        <div class="text-center border-bottom border-dark pb-3 mb-3">
          <span class="fs-9 text-uppercase tracking-wider fw-bold text-muted">Official University CampusFind Notice</span>
          <h1 class="display-5 fw-black ${headerColor} mb-0 tracking-tight" style="font-weight: 900;">${headerTitle}</h1>
          <p class="fs-8 text-muted mb-0">Report ID: #CF-${item.id.replace('item_', '')} • Date: ${CampusUtils.formatDate(item.date)}</p>
        </div>

        ${rewardBadge}

        <div class="row align-items-center mb-4">
          <div class="col-md-5 text-center mb-3 mb-md-0">
            <img src="${item.image}" alt="${safeTitle}" class="img-fluid rounded border border-dark" style="max-height: 220px; object-fit: cover; width: 100%;">
          </div>
          <div class="col-md-7">
            <h3 class="fw-bold text-dark mb-2">${safeTitle}</h3>
            <div class="mb-2 fs-7"><i class="bi bi-geo-alt-fill text-danger me-1"></i> <strong>Location:</strong> ${safeLoc}</div>
            <div class="mb-3 fs-8 text-secondary">${safeDesc}</div>
            <div class="p-2 bg-light border rounded fs-8">
              <strong>If you have information, contact:</strong><br>
              ${safeContact} or report via <strong>CampusFind Portal</strong>
            </div>
          </div>
        </div>

        <!-- Tear-off contact strips simulation for printed flyer -->
        <div class="border-top border-dark pt-3 mt-4">
          <small class="d-block text-center text-muted fs-9 mb-2 text-uppercase">Tear-Off Contact Slips (Cut along dashed lines when posted)</small>
          <div class="d-flex justify-content-between text-center fs-9 text-dark border-top border-bottom border-secondary py-2" style="border-style: dashed !important;">
            <div class="px-1 border-end border-secondary" style="border-style: dashed !important;">#CF-${item.id.replace('item_','')}<br><strong>${item.category}</strong><br>${safeContact}</div>
            <div class="px-1 border-end border-secondary" style="border-style: dashed !important;">#CF-${item.id.replace('item_','')}<br><strong>${item.category}</strong><br>${safeContact}</div>
            <div class="px-1 border-end border-secondary" style="border-style: dashed !important;">#CF-${item.id.replace('item_','')}<br><strong>${item.category}</strong><br>${safeContact}</div>
            <div class="px-1 border-end border-secondary" style="border-style: dashed !important;">#CF-${item.id.replace('item_','')}<br><strong>${item.category}</strong><br>${safeContact}</div>
            <div class="px-1">#CF-${item.id.replace('item_','')}<br><strong>${item.category}</strong><br>${safeContact}</div>
          </div>
        </div>
      </div>
    `;

    const bsModal = new window.bootstrap.Modal(modalEl);
    bsModal.show();
  }
};

window.CampusPoster = CampusPoster;

// Interactive Campus Zone Map Modal
const CampusMap = {
  show(onSelectLocation) {
    let modalEl = document.getElementById('campusMapModal');
    const items = window.CampusStorage ? window.CampusStorage.getAllItems() : [];
    const countFor = (term) => items.filter(i => (i.location || '').toLowerCase().includes(term.toLowerCase())).length;

    if (!modalEl) {
      const modalHtml = `
        <div class="modal fade" id="campusMapModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content border-0 shadow-lg rounded-3">
              <div class="modal-header bg-light border-bottom p-3">
                <div class="d-flex align-items-center gap-2">
                  <span class="brand-badge" style="width: 32px; height: 32px;"><i class="bi bi-map-fill"></i></span>
                  <div>
                    <h5 class="modal-title fw-bold text-dark mb-0">Interactive Campus Zone Navigator</h5>
                    <small class="text-muted fs-8">Filter missing & found listings by university building quadrant</small>
                  </div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body p-4" id="campusMapBody">
                <div class="row g-3 text-center" id="campusZoneList">
                  <div class="col-6 col-md-4">
                    <button class="btn btn-outline-primary w-100 p-3 rounded-3 campus-zone-btn h-100 d-flex flex-column align-items-center justify-content-center" data-zone="Main Library">
                      <i class="bi bi-book-half fs-2 text-primary mb-1"></i>
                      <strong class="text-dark">Main Library</strong>
                      <small class="d-block text-muted fs-9">Central Campus • 4 Floors</small>
                      <span class="badge bg-primary-subtle text-primary border border-primary-subtle rounded-pill fs-9 mt-2">${countFor('Library')} active items</span>
                    </button>
                  </div>
                  <div class="col-6 col-md-4">
                    <button class="btn btn-outline-success w-100 p-3 rounded-3 campus-zone-btn h-100 d-flex flex-column align-items-center justify-content-center" data-zone="Student Union Center">
                      <i class="bi bi-building fs-2 text-success mb-1"></i>
                      <strong class="text-dark">Student Union</strong>
                      <small class="d-block text-muted fs-9">Dining, Lounge & Atrium</small>
                      <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill fs-9 mt-2">${countFor('Student Union')} active items</span>
                    </button>
                  </div>
                  <div class="col-6 col-md-4">
                    <button class="btn btn-outline-danger w-100 p-3 rounded-3 campus-zone-btn h-100 d-flex flex-column align-items-center justify-content-center" data-zone="Campus Recreation & Gym">
                      <i class="bi bi-activity fs-2 text-danger mb-1"></i>
                      <strong class="text-dark">Rec & Gym</strong>
                      <small class="d-block text-muted fs-9">Courts, Weights & Pool</small>
                      <span class="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill fs-9 mt-2">${countFor('Gym') + countFor('Recreation')} active items</span>
                    </button>
                  </div>
                  <div class="col-6 col-md-4">
                    <button class="btn btn-outline-warning w-100 p-3 rounded-3 campus-zone-btn h-100 d-flex flex-column align-items-center justify-content-center" data-zone="Science Quad">
                      <i class="bi bi-radioactive fs-2 text-warning mb-1"></i>
                      <strong class="text-dark">Science Quad</strong>
                      <small class="d-block text-muted fs-9">Physics, Bio & Annex</small>
                      <span class="badge bg-warning-subtle text-warning border border-warning-subtle rounded-pill fs-9 mt-2">${countFor('Science')} active items</span>
                    </button>
                  </div>
                  <div class="col-6 col-md-4">
                    <button class="btn btn-outline-info w-100 p-3 rounded-3 campus-zone-btn h-100 d-flex flex-column align-items-center justify-content-center" data-zone="West Dormitory Complex">
                      <i class="bi bi-house-door fs-2 text-info mb-1"></i>
                      <strong class="text-dark">West Dorms</strong>
                      <small class="d-block text-muted fs-9">Birch, Cedar & Courtyard</small>
                      <span class="badge bg-info-subtle text-info border border-info-subtle rounded-pill fs-9 mt-2">${countFor('Dorm')} active items</span>
                    </button>
                  </div>
                  <div class="col-6 col-md-4">
                    <button class="btn btn-outline-secondary w-100 p-3 rounded-3 campus-zone-btn h-100 d-flex flex-column align-items-center justify-content-center" data-zone="North Dining Hall">
                      <i class="bi bi-cup-hot fs-2 text-secondary mb-1"></i>
                      <strong class="text-dark">North Dining</strong>
                      <small class="d-block text-muted fs-9">Cafeteria & Commons</small>
                      <span class="badge bg-secondary-subtle text-secondary rounded-pill fs-9 mt-2">${countFor('Dining')} active items</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      modalEl = document.getElementById('campusMapModal');

      modalEl.querySelectorAll('.campus-zone-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const zone = btn.getAttribute('data-zone');
          const bsModal = bootstrap.Modal.getInstance(modalEl);
          bsModal.hide();
          CampusAudio.play('click');
          if (onSelectLocation) {
            onSelectLocation(zone);
          } else {
            window.location.href = `browse.html?location=${encodeURIComponent(zone)}`;
          }
        });
      });
    }

    const bsModal = new bootstrap.Modal(modalEl);
    bsModal.show();
  }
};

window.CampusMap = CampusMap;

// ================= CAMPUS AUDIO (SILENT BY DEFAULT) =================
const CampusAudio = {
  enabled: false,
  play() {
    // Silent by default for a calm, distraction-free experience
  }
};
window.CampusAudio = CampusAudio;

// ================= LIVE CAMPUS ACTIVITY NOTIFICATIONS =================
const CampusNotifications = {
  STORAGE_KEY: 'campusfind_notifications_read',

  getRealAlerts() {
    const alerts = [];
    if (!window.CampusStorage) return alerts;

    const user = CampusStorage.getCurrentUser();
    const items = CampusStorage.getItems();

    if (user) {
      const incoming = CampusStorage.getClaimsForReporter(user.id).filter(c => c.status === 'pending');
      incoming.forEach(c => {
        alerts.push({
          href: 'dashboard.html?tab=incoming',
          icon: 'bi-shield-exclamation',
          colorClass: 'bg-warning-subtle text-warning',
          title: 'Pending Claim Review',
          time: CampusUtils.timeAgo(c.claimDate),
          text: `${c.claimantName} submitted a claim for "${c.itemTitle}".`
        });
      });

      const myClaims = CampusStorage.getClaimsByClaimant(user.id).filter(c => c.status === 'approved');
      myClaims.forEach(c => {
        alerts.push({
          href: 'dashboard.html?tab=claims',
          icon: 'bi-patch-check-fill',
          colorClass: 'bg-success-subtle text-success',
          title: 'Claim Approved',
          time: CampusUtils.timeAgo(c.claimDate),
          text: `Your claim for "${c.itemTitle}" was approved for pickup.`
        });
      });
    }

    // Add newest active items from directory
    items.slice(0, 2).forEach(item => {
      alerts.push({
        href: `item-details.html?id=${item.id}`,
        icon: item.type === 'lost' ? 'bi-search' : 'bi-bullseye',
        colorClass: item.type === 'lost' ? 'bg-danger-subtle text-danger' : 'bg-primary-subtle text-primary',
        title: item.type === 'lost' ? 'Recent Lost Report' : 'Recent Found Item',
        time: CampusUtils.timeAgo(item.createdAt || item.date),
        text: `${item.title} • ${item.location}`
      });
    });

    return alerts.slice(0, 4);
  },

  getUnreadCount() {
    if (localStorage.getItem(this.STORAGE_KEY) === 'true') return 0;
    return this.getRealAlerts().length;
  },

  markAllRead() {
    localStorage.setItem(this.STORAGE_KEY, 'true');
    const badge = document.getElementById('notif-badge-indicator');
    if (badge) badge.style.display = 'none';
    const countBadge = document.getElementById('notif-count-badge');
    if (countBadge) countBadge.textContent = '0 new';
    document.querySelectorAll('.notification-item.unread').forEach(el => el.classList.remove('unread'));
    CampusToast.show('All notifications marked as read.', 'info', 'Notifications');
  },

  renderNavbar() {
    const themeBtn = document.querySelector('.btn-theme-toggle');
    if (!themeBtn || document.getElementById('navbar-notif-dropdown')) return;

    const alerts = this.getRealAlerts();
    const unread = this.getUnreadCount();
    const alertsHtml = alerts.length > 0 ? alerts.map(a => `
      <a href="${a.href}" class="notification-item ${unread > 0 ? 'unread' : ''}">
        <div class="brand-badge ${a.colorClass}" style="width: 32px; height: 32px; flex-shrink: 0;">
          <i class="bi ${a.icon} fs-7"></i>
        </div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between">
            <strong class="fs-8 text-dark">${CampusUtils.escape(a.title)}</strong>
            <span class="fs-9 text-muted">${CampusUtils.escape(a.time)}</span>
          </div>
          <p class="fs-8 text-secondary mb-0">${CampusUtils.escape(a.text)}</p>
        </div>
      </a>
    `).join('') : '<div class="p-3 text-center text-muted fs-8">No new activity yet.</div>';

    const dropdownHtml = `
      <div class="dropdown me-1" id="navbar-notif-dropdown">
        <button class="notification-bell-btn" type="button" id="notifBellBtn" data-bs-toggle="dropdown" aria-expanded="false" title="Recent Activity">
          <i class="bi bi-bell fs-6"></i>
          ${unread > 0 ? '<span class="notification-badge-pulse" id="notif-badge-indicator"></span>' : ''}
        </button>
        <div class="dropdown-menu dropdown-menu-end notification-dropdown-menu" aria-labelledby="notifBellBtn">
          <div class="d-flex align-items-center justify-content-between p-3 border-bottom bg-light">
            <div class="d-flex align-items-center gap-2">
              <span class="fw-bold text-dark fs-7">Recent Activity</span>
              <span class="badge bg-primary rounded-pill fs-9" id="notif-count-badge">${unread} new</span>
            </div>
            <button class="btn btn-sm btn-link text-primary fs-8 p-0 text-decoration-none fw-semibold" onclick="CampusNotifications.markAllRead()">
              Mark read
            </button>
          </div>
          <div class="notification-list" style="max-height: 320px; overflow-y: auto;">
            ${alertsHtml}
          </div>
          <div class="p-2 text-center border-top bg-light">
            <a href="browse.html" class="fs-8 text-primary fw-semibold text-decoration-none">Browse All Items &rarr;</a>
          </div>
        </div>
      </div>
    `;
    themeBtn.insertAdjacentHTML('beforebegin', dropdownHtml);
  }
};
window.CampusNotifications = CampusNotifications;

// ================= QR CODE SHARE & VIEW MODAL =================
const CampusQRCode = {
  show(item) {
    let modalEl = document.getElementById('qrShareModal');
    if (!modalEl) {
      const modalHtml = `
        <div class="modal fade" id="qrShareModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content border-0 shadow-lg text-center p-3 rounded-4">
              <div class="modal-header border-0 pb-0 justify-content-end">
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body pt-0 px-3">
                <div class="brand-badge mx-auto mb-2" style="width: 44px; height: 44px;">
                  <i class="bi bi-qr-code fs-4"></i>
                </div>
                <h5 class="fw-bold text-dark mb-1">Scan &amp; Share Listing</h5>
                <p class="fs-8 text-muted mb-3" id="qrShareItemTitle">Campus Item QR</p>
                <div class="qr-preview-box mb-3">
                  <img id="qrShareImg" src="" alt="Listing QR Code" class="img-fluid rounded" style="width: 180px; height: 180px;">
                </div>
                <div class="input-group input-group-sm mb-3">
                  <input type="text" id="qrShareUrlInput" class="form-control fs-8" readonly>
                  <button class="btn btn-primary" type="button" id="qrCopyBtn" title="Copy URL"><i class="bi bi-copy"></i></button>
                </div>
                <div class="d-grid gap-2">
                  <button type="button" class="btn btn-sm btn-outline-danger" id="qrFlyerBtn">
                    <i class="bi bi-file-earmark-arrow-down me-1"></i> Print Bulletin Flyer
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      modalEl = document.getElementById('qrShareModal');

      document.getElementById('qrCopyBtn').addEventListener('click', () => {
        const input = document.getElementById('qrShareUrlInput');
        navigator.clipboard.writeText(input.value).then(() => {
          CampusToast.show('Item link copied to clipboard!', 'success', 'Link Copied');
          CampusAudio.play('success');
        });
      });
    }

    const currentUrl = window.location.href;
    document.getElementById('qrShareItemTitle').textContent = item ? item.title : 'CampusFind Listing';
    document.getElementById('qrShareUrlInput').value = currentUrl;
    document.getElementById('qrShareImg').src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(currentUrl)}`;

    const flyerBtn = document.getElementById('qrFlyerBtn');
    if (flyerBtn && item) {
      flyerBtn.onclick = () => {
        const bsModal = bootstrap.Modal.getInstance(modalEl);
        if (bsModal) bsModal.hide();
        CampusPoster.show(item);
      };
    }

    const bsModal = new bootstrap.Modal(modalEl);
    bsModal.show();
  }
};
window.CampusQRCode = CampusQRCode;

// ================= CAMPUSFIND AI SMART SCOUT (COPILOT) =================
const CampusBot = {
  isOpen: false,

  init() {
    if (document.getElementById('campus-bot-container')) return;

    const botHtml = `
      <div class="campus-bot-container" id="campus-bot-container">
        <!-- Floating Trigger Button -->
        <button class="campus-bot-trigger" id="campus-bot-toggle-btn" title="CampusFind AI Scout">
          <i class="bi bi-robot"></i>
          <span class="bot-dot"></span>
          <span>Ask Scout</span>
        </button>

        <!-- Interactive Scout Window -->
        <div class="campus-bot-window" id="campus-bot-window">
          <div class="campus-bot-header">
            <div class="d-flex align-items-center gap-2">
              <span class="brand-badge bg-white text-primary" style="width: 32px; height: 32px;">
                <i class="bi bi-robot fs-6"></i>
              </span>
              <div>
                <strong class="d-block text-white fs-7 lh-1">CampusFind AI Scout</strong>
                <small class="text-white-50 fs-9">Campus Copilot • Live Inventory</small>
              </div>
            </div>
            <button type="button" class="btn-close btn-close-white fs-9" id="campus-bot-close-btn" aria-label="Close"></button>
          </div>

          <div class="campus-bot-body" id="campus-bot-body">
            <div class="bot-msg-bubble bot-msg-bot">
              👋 <strong>Hi there!</strong> I'm your CampusFind Copilot. I can search live campus items, explain verification, or direct you to campus security desks.
            </div>

            <!-- Quick Suggestion Chips -->
            <div class="d-flex flex-wrap gap-1 my-1" id="bot-chips-wrapper">
              <button class="bot-chip-btn" data-bot-query="lost-help">❓ I lost something</button>
              <button class="bot-chip-btn" data-bot-query="found-help">📦 I found an item</button>
              <button class="bot-chip-btn" data-bot-query="search-library">🏢 Library lost desk</button>
              <button class="bot-chip-btn" data-bot-query="verify-rule">🛡️ Verification rules</button>
            </div>
          </div>

          <div class="campus-bot-footer">
            <form id="campus-bot-form" class="d-flex gap-2">
              <input type="text" id="campus-bot-input" class="form-control form-control-sm border-subtle rounded-pill fs-8" placeholder="Ask anything (e.g. AirPods, keys, gym)...">
              <button class="btn btn-primary btn-sm rounded-circle px-2" type="submit">
                <i class="bi bi-arrow-up"></i>
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', botHtml);

    // Event listeners
    const toggleBtn = document.getElementById('campus-bot-toggle-btn');
    const closeBtn = document.getElementById('campus-bot-close-btn');
    const botWindow = document.getElementById('campus-bot-window');
    const form = document.getElementById('campus-bot-form');
    const input = document.getElementById('campus-bot-input');

    toggleBtn.addEventListener('click', () => {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        botWindow.classList.add('open');
        CampusAudio.play('click');
        setTimeout(() => input.focus(), 150);
      } else {
        botWindow.classList.remove('open');
      }
    });

    closeBtn.addEventListener('click', () => {
      this.isOpen = false;
      botWindow.classList.remove('open');
      CampusAudio.play('click');
    });

    // Form submit
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = input.value.trim();
      if (!query) return;
      this.handleUserQuery(query);
      input.value = '';
    });

    // Preset chips
    document.getElementById('bot-chips-wrapper').addEventListener('click', (e) => {
      const chip = e.target.closest('.bot-chip-btn');
      if (!chip) return;
      const type = chip.getAttribute('data-bot-query');
      if (type === 'lost-help') {
        this.addUserMessage('I lost something on campus, what should I do?');
        this.addBotMessage(`Here is the fastest 3-step checklist to recover lost items:<br><br>
        1. <strong>Search the Directory:</strong> Check <a href="browse.html" class="fw-bold">Browse Items</a> to see if someone turned it in.<br>
        2. <strong>File a Lost Report:</strong> Submit a <a href="report-lost.html" class="fw-bold text-danger">Report Lost</a> so our AI matching engine notifies you the instant it appears.<br>
        3. <strong>Check Campus Desks:</strong> Visit the building lost desk where you last had it.`);
      } else if (type === 'found-help') {
        this.addUserMessage('I found someone\'s belongings.');
        this.addBotMessage(`Thank you for helping keep our campus honest! 🎓<br><br>
        You can submit a <a href="report-found.html" class="fw-bold text-success">Report Found</a> right away. If it's a high-value item (laptop, wallet, keys), you can drop it at the nearest Campus Security Desk.`);
      } else if (type === 'search-library') {
        this.addUserMessage('Tell me about the Main Library Lost Desk.');
        this.addBotMessage(`<strong>Main Library Central Lost & Found</strong><br>
        📍 Location: 1st Floor Circulation Desk<br>
        ⏰ Hours: Mon-Fri 8:00 AM – 10:00 PM, Sat-Sun 10:00 AM – 6:00 PM<br>
        📞 Phone: (555) 019-2831<br>
        <a href="browse.html?location=Main+Library" class="btn btn-sm btn-outline-primary mt-2 rounded-pill fs-8">View Library Items &rarr;</a>`);
      } else if (type === 'verify-rule') {
        this.addUserMessage('How does ownership verification work?');
        this.addBotMessage(`To protect privacy and stop fraudulent claims:<br>
        🔒 Secret identifying traits (serial number, lockscreen image, hidden mark) are NEVER published publicly.<br>
        ✍️ The claimant must provide secret proof that matches the finder's record before campus security issues a handover slip.`);
      }
    });
  },

  addUserMessage(text) {
    const body = document.getElementById('campus-bot-body');
    const bubble = document.createElement('div');
    bubble.className = 'bot-msg-bubble bot-msg-user';
    bubble.textContent = text;
    body.appendChild(bubble);
    body.scrollTop = body.scrollHeight;
    CampusAudio.play('click');
  },

  addBotMessage(html) {
    const body = document.getElementById('campus-bot-body');
    const bubble = document.createElement('div');
    bubble.className = 'bot-msg-bubble bot-msg-bot';
    bubble.innerHTML = html;
    body.appendChild(bubble);
    body.scrollTop = body.scrollHeight;
  },

  handleUserQuery(query) {
    this.addUserMessage(query);

    const lower = query.toLowerCase().trim();
    const cleanWords = lower.replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);

    const reply = (html) => {
      setTimeout(() => {
        this.addBotMessage(html);
      }, 260);
    };

    // 1. Greetings (hi, hello, hey, namaste, good morning, etc.)
    const greetings = ['hi', 'hii', 'hiii', 'hello', 'helo', 'hey', 'heyy', 'hola', 'namaste', 'yo', 'sup', 'greetings'];
    if (
      cleanWords.length <= 3 &&
      (cleanWords.some(w => greetings.includes(w)) || /^(good\s+(morning|afternoon|evening|night))/.test(lower))
    ) {
      const user = window.CampusStorage ? CampusStorage.getCurrentUser() : null;
      const namePart = user ? `, <strong>${CampusUtils.escape(user.name.split(' ')[0])}</strong>` : '';
      return reply(
        `Hey${namePart}! 👋 Welcome to <strong>CampusFind</strong>! How can I help you today?<br><br>` +
        `You can ask me things like:<br>` +
        `• <em>"I lost my AirPods"</em> or <em>"Search MacBook"</em><br>` +
        `• <em>"How do I report a found item?"</em><br>` +
        `• <em>"Where is the lost &amp; found desk?"</em>`
      );
    }

    // 2. Small talk ("how are you", "who are you", "what can you do", "help")
    if (/(how are you|how r u|how's it going|what's up|whats up)/.test(lower)) {
      return reply(`I'm doing great, thanks for asking! 😊 Ready to help you reunite with lost belongings on campus. What are you looking for today?`);
    }

    if (/(who are you|what are you|your name|what can you do|help me|^help$)/.test(lower)) {
      return reply(
        `I'm <strong>CampusFind AI Scout</strong>, your campus lost &amp; found assistant! 🎓<br><br>` +
        `I can:<br>` +
        `1. <strong>Search live listings</strong> (just type an item name like <em>"keys"</em> or <em>"wallet"</em>)<br>` +
        `2. <strong>Guide you</strong> to report a <a href="report-lost.html" class="fw-bold text-danger">Lost</a> or <a href="report-found.html" class="fw-bold text-success">Found</a> item<br>` +
        `3. <strong>Share campus desk hours</strong> &amp; verification rules.`
      );
    }

    // 3. Gratitude & Goodbyes
    if (/^(thanks|thank you|thx|ty|ok|okay|cool|great|awesome|nice|got it)/.test(lower)) {
      return reply(`You're very welcome! 😊 Let me know anytime if you need help finding or reporting anything.`);
    }
    if (/^(bye|goodbye|see ya|cya|good night)/.test(lower)) {
      return reply(`Goodbye! Have a peaceful day on campus. 👋`);
    }

    // 4. Team / About intent
    if (/(who made|team|creator|developer|about)/.test(lower)) {
      return reply(
        `CampusFind was built by our 3-member university CA1 team: <strong>Krishan, Ridhima, and Neev</strong>! 🎓<br>` +
        `<a href="about.html" class="btn btn-sm btn-outline-primary mt-2 rounded-pill fs-9">Meet the Team &rarr;</a>`
      );
    }

    // 5. Account / Login intent
    if (/(login|sign in|register|account|password|sign out)/.test(lower)) {
      return reply(
        `Anyone can <a href="register.html" class="fw-bold">create an account</a> with their email ID and <a href="login.html" class="fw-bold">sign in</a>. Your session stays active until you click <strong>Sign Out</strong>, and all your reports and claims remain saved under your email.`
      );
    }

    // 6. Desk / Hours / Location intent
    if (/(desk|hours|office|where.*go|security|helpdesk)/.test(lower)) {
      return reply(
        `<strong>Central Lost &amp; Found Desk</strong><br>` +
        `📍 Main Library, 1st Floor Circulation Desk<br>` +
        `⏰ Mon–Fri: 8:00 AM – 8:00 PM • Sat: 10:00 AM – 4:00 PM<br>` +
        `<a href="safety.html" class="btn btn-sm btn-outline-primary mt-2 rounded-pill fs-9">View All Campus Desks &rarr;</a>`
      );
    }

    // 7. How to report / claim intents (when no specific item keyword)
    if (/(how.*report|report.*lost|i lost something)/.test(lower) && cleanWords.length <= 5) {
      return reply(
        `To report a missing item, fill out our quick <a href="report-lost.html" class="fw-bold text-danger">Report Lost Item</a> form with the item name, location, date, and your contact details.`
      );
    }
    if (/(how.*found|report.*found|i found something)/.test(lower) && cleanWords.length <= 5) {
      return reply(
        `Thank you for helping! You can list it on <a href="report-found.html" class="fw-bold text-success">Report Found Item</a> so the owner can verify and claim it.`
      );
    }
    if (/(how.*claim|verify|ownership)/.test(lower)) {
      return reply(
        `Open any found item in <a href="browse.html" class="fw-bold">Browse Directory</a> and click <strong>Submit Ownership Claim</strong>. You'll provide private proof (only visible to the finder) before pickup instructions are shared.`
      );
    }

    // 8. Smart Item Search (extract meaningful keywords from natural sentences like "I lost my airpods")
    const stopWords = new Set([
      'i', 'me', 'my', 'we', 'our', 'you', 'your', 'is', 'are', 'was', 'were',
      'a', 'an', 'the', 'this', 'that', 'it', 'lost', 'found', 'search', 'find',
      'looking', 'for', 'have', 'has', 'had', 'seen', 'any', 'someone', 'please',
      'can', 'could', 'would', 'in', 'on', 'at', 'near', 'around', 'campus', 'item', 'items'
    ]);
    const searchTerms = cleanWords.filter(w => !stopWords.has(w) && w.length >= 2);
    const effectiveQuery = searchTerms.length > 0 ? searchTerms.join(' ') : lower;

    const items = window.CampusStorage ? window.CampusStorage.getItems() : [];
    const matches = items.filter(item => {
      const hay = `${item.title} ${item.category} ${item.location} ${item.description}`.toLowerCase();
      if (searchTerms.length > 0) {
        return searchTerms.some(term => hay.includes(term));
      }
      return hay.includes(lower);
    });

    setTimeout(() => {
      if (matches.length > 0) {
        let cards = matches.slice(0, 3).map(m => `
          <div class="p-2 mb-2 bg-white rounded border border-subtle d-flex align-items-center gap-2">
            <img src="${m.image}" alt="${CampusUtils.escape(m.title)}" style="width: 44px; height: 44px; object-fit: cover; border-radius: 6px;">
            <div class="flex-grow-1 overflow-hidden">
              <strong class="d-block fs-8 text-truncate text-dark">${CampusUtils.escape(m.title)}</strong>
              <small class="text-muted fs-9">${CampusUtils.escape(m.location)} • <span class="badge ${m.type === 'lost' ? 'badge-lost' : 'badge-found'} fs-9">${m.type.toUpperCase()}</span></small>
            </div>
            <a href="item-details.html?id=${m.id}" class="btn btn-sm btn-primary py-1 px-2 fs-9 rounded-pill">View</a>
          </div>
        `).join('');

        this.addBotMessage(`I found <strong>${matches.length}</strong> matching item(s) for <em>"${CampusUtils.escape(effectiveQuery)}"</em>:<br><br>${cards}
        <a href="browse.html?q=${encodeURIComponent(effectiveQuery)}" class="btn btn-sm btn-outline-primary w-100 rounded-pill fs-9 mt-1">See all matching items &rarr;</a>`);
      } else {
        this.addBotMessage(`I searched our active campus listings for <em>"${CampusUtils.escape(effectiveQuery)}"</em>, and nothing matched yet.<br><br>
        💡 You can <a href="browse.html" class="fw-bold">Browse All Items</a> or submit a <a href="report-lost.html" class="fw-bold text-danger">Report Lost</a> so anyone who finds it can contact you!`);
      }
    }, 280);
  }
};
window.CampusBot = CampusBot;

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Theme
  CampusTheme.init();

  // 2. Attach theme toggle listeners
  document.querySelectorAll('.btn-theme-toggle').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      CampusAudio.play('theme');
      CampusTheme.toggle();
    });
  });

  // 3. Initialize Auth UI in Navbar
  if (window.CampusAuth) {
    window.CampusAuth.updateAuthUI();
  }

  // 4. Initialize Live Campus Activity Notifications in Navbar
  CampusNotifications.renderNavbar();

  // 5. Initialize CampusFind AI Smart Scout Copilot
  CampusBot.init();

  // 6. Highlight active navigation item
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  // 7. Setup quick search in navbar
  const navSearchForm = document.getElementById('nav-quick-search-form');
  if (navSearchForm) {
    navSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = navSearchForm.querySelector('input[type="search"]');
      const term = input ? input.value.trim() : '';
      if (term) {
        window.location.href = `browse.html?q=${encodeURIComponent(term)}`;
      } else {
        window.location.href = 'browse.html';
      }
    });
  }

  // 8. Reset Demo Data shortcut in footer
  document.querySelectorAll('.reset-demo-data-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Reset platform data to original college demo dataset? (All current custom edits will revert to clean default seed data)')) {
        CampusStorage.resetToDemo();
        CampusToast.show('Data restored to initial campus demo state.', 'success', 'Demo Reset');
        setTimeout(() => window.location.reload(), 600);
      }
    });
  });

  // 9. Register Progressive Web App Service Worker if available
  if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {
      // Offline fallback silent catch
    });
  }
});
