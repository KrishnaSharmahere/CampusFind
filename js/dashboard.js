/**
 * CampusFind - User Dashboard Controller
 * Drives summary statistics, item management (edit/delete/reunite), claims review, and profile settings
 */

const CampusDashboard = {
  currentUser: null,
  activeTab: 'reports',

  init() {
    // Enforce authentication
    if (!CampusAuth.requireAuth()) return;

    this.currentUser = CampusAuth.getUser();
    this.parseTabFromUrl();
    this.renderHeader();
    this.renderStats();
    this.renderMyItems();
    this.renderIncomingClaims();
    this.renderMyClaims();
    this.renderProfileSettings();
    this.bindEvents();
  },

  parseTabFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam && ['reports', 'incoming', 'claims', 'settings'].includes(tabParam)) {
      this.activeTab = tabParam;
      this.switchTab(tabParam);
    }
  },

  switchTab(tabName) {
    this.activeTab = tabName;
    const tabTrigger = document.querySelector(`[data-bs-target="#tab-${tabName}"]`);
    if (tabTrigger && window.bootstrap && window.bootstrap.Tab) {
      const tab = new window.bootstrap.Tab(tabTrigger);
      tab.show();
    }
  },

  renderHeader() {
    const nameEl = document.getElementById('dash-user-name');
    const roleEl = document.getElementById('dash-user-role');
    const deptEl = document.getElementById('dash-user-dept');
    const avatarEl = document.getElementById('dash-user-avatar');

    if (nameEl) nameEl.textContent = this.currentUser.name;
    if (roleEl) roleEl.textContent = this.currentUser.role;
    if (deptEl) deptEl.textContent = `${this.currentUser.department} • ID: ${this.currentUser.studentId}`;
    if (avatarEl) avatarEl.src = this.currentUser.avatar;
  },

  renderStats() {
    const stats = CampusStorage.getUserStats(this.currentUser.id);

    const totalEl = document.getElementById('stat-total-reported');
    const lostEl = document.getElementById('stat-lost-count');
    const foundEl = document.getElementById('stat-found-count');
    const reunitedEl = document.getElementById('stat-reunited-count');
    const pendingReviewEl = document.getElementById('stat-pending-reviews');

    if (totalEl) totalEl.textContent = stats.totalReported;
    if (lostEl) lostEl.textContent = stats.lostCount;
    if (foundEl) foundEl.textContent = stats.foundCount;
    if (reunitedEl) reunitedEl.textContent = stats.reunitedCount;
    if (pendingReviewEl) pendingReviewEl.textContent = stats.claimsPendingReceived;
  },

  renderMyItems(filterType = 'all') {
    const container = document.getElementById('my-items-table-body');
    const emptyContainer = document.getElementById('my-items-empty-state');
    if (!container) return;

    const userEmail = this.currentUser.email ? this.currentUser.email.toLowerCase() : '';
    let items = CampusStorage.getItems().filter(i =>
      i.reporterId === this.currentUser.id ||
      (userEmail && i.contactEmail && i.contactEmail.toLowerCase() === userEmail)
    );

    if (filterType !== 'all') {
      if (filterType === 'resolved') {
        items = items.filter(i => i.status === 'resolved');
      } else {
        items = items.filter(i => i.type === filterType && i.status !== 'resolved');
      }
    }

    if (items.length === 0) {
      container.innerHTML = '';
      if (emptyContainer) emptyContainer.classList.remove('d-none');
      return;
    }

    if (emptyContainer) emptyContainer.classList.add('d-none');

    let html = '';
    items.forEach(item => {
      const statusBadge = CampusUtils.getStatusBadge(item.type, item.status);
      const catBadge = CampusUtils.getCategoryBadge(item.category);
      const dateFormatted = CampusUtils.formatDate(item.date);
      const safeTitle = CampusUtils.escape(item.title);
      const safeLoc = CampusUtils.escape(item.location);

      // Check claims for this item
      const claims = CampusStorage.getClaimsByItem(item.id);
      const pendingClaims = claims.filter(c => c.status === 'pending').length;
      let claimsBadge = '';
      if (pendingClaims > 0) {
        claimsBadge = `<span class="badge bg-warning text-dark"><i class="bi bi-bell-fill me-1"></i>${pendingClaims} Claim Pending</span>`;
      } else if (claims.length > 0) {
        claimsBadge = `<span class="badge bg-light text-secondary border">${claims.length} Claim(s)</span>`;
      }

      html += `
        <tr>
          <td style="width: 70px;">
            <img src="${item.image}" alt="${safeTitle}" class="rounded-2" width="60" height="60" style="object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1584905066893-7d5c142ba4e1?w=800&auto=format&fit=crop&q=80'">
          </td>
          <td>
            <div class="fw-bold text-dark fs-7 mb-1">${safeTitle}</div>
            <div class="text-muted fs-8"><i class="bi bi-geo-alt me-1"></i>${safeLoc} • ${dateFormatted}</div>
          </td>
          <td>${catBadge}</td>
          <td>${statusBadge}</td>
          <td>${claimsBadge || '<span class="text-muted fs-8">None</span>'}</td>
          <td class="text-end">
            <div class="btn-group">
              <a href="item-details.html?id=${item.id}" class="btn btn-sm btn-outline-secondary" title="View Public Listing">
                <i class="bi bi-eye"></i>
              </a>
              ${item.status !== 'resolved' ? `
                <button class="btn btn-sm btn-outline-success mark-reunited-btn" data-id="${item.id}" title="Mark Reunited">
                  <i class="bi bi-check2-circle"></i>
                </button>
              ` : ''}
              <button class="btn btn-sm btn-outline-primary edit-item-btn" data-id="${item.id}" title="Edit Listing">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger delete-item-btn" data-id="${item.id}" title="Delete Report">
                <i class="bi bi-trash3"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    });

    container.innerHTML = html;
    this.bindItemActions();
  },

  bindItemActions() {
    // Mark Reunited
    document.querySelectorAll('.mark-reunited-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (confirm('Mark this item as successfully returned and reunited?')) {
          CampusStorage.updateItem(id, { status: 'resolved' });
          CampusToast.show('Item marked as Reunited!', 'success', 'Status Updated');
          this.renderStats();
          this.renderMyItems();
        }
      });
    });

    // Delete Item
    document.querySelectorAll('.delete-item-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this listing and its claims? This cannot be undone.')) {
          CampusStorage.deleteItem(id);
          CampusToast.show('Listing deleted.', 'info', 'Deleted');
          this.renderStats();
          this.renderMyItems();
        }
      });
    });

    // Edit Item
    document.querySelectorAll('.edit-item-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        this.openEditModal(id);
      });
    });
  },

  openEditModal(itemId) {
    const item = CampusStorage.getItemById(itemId);
    if (!item) return;

    document.getElementById('edit-item-id').value = item.id;
    document.getElementById('edit-item-title').value = item.title;
    document.getElementById('edit-item-category').value = item.category;
    document.getElementById('edit-item-location').value = item.location;
    document.getElementById('edit-item-sublocation').value = item.subLocation || '';
    document.getElementById('edit-item-desc').value = item.description;
    document.getElementById('edit-item-status').value = item.status;

    const modalEl = document.getElementById('editItemModal');
    if (modalEl && window.bootstrap && window.bootstrap.Modal) {
      const modal = new window.bootstrap.Modal(modalEl);
      modal.show();
    }
  },

  renderIncomingClaims() {
    const container = document.getElementById('incoming-claims-container');
    if (!container) return;

    const claims = CampusStorage.getClaimsForReporter(this.currentUser.id);

    if (claims.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-icon"><i class="bi bi-inbox"></i></div>
          <h5 class="fw-bold text-dark mb-1">No Claims Received Yet</h5>
          <p class="text-muted fs-8 mb-0">When students submit ownership claims on items you found, they will appear here for your verification.</p>
        </div>
      `;
      return;
    }

    let html = '';
    claims.forEach(claim => {
      const claimDate = CampusUtils.formatDate(claim.claimDate);
      const isPending = claim.status === 'pending';
      const isApproved = claim.status === 'approved';
      const isRejected = claim.status === 'rejected';

      let statusPill = '';
      if (isPending) {
        statusPill = `<span class="badge bg-warning text-dark"><i class="bi bi-hourglass-split me-1"></i> Awaiting Your Review</span>`;
      } else if (isApproved) {
        statusPill = `<span class="badge bg-success"><i class="bi bi-check-circle-fill me-1"></i> Claim Approved</span>`;
      } else {
        statusPill = `<span class="badge bg-danger"><i class="bi bi-x-circle-fill me-1"></i> Claim Rejected</span>`;
      }

      html += `
        <div class="card border border-slate-200 rounded-3 mb-3 shadow-xs">
          <div class="card-body p-3">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 border-bottom pb-2 mb-3">
              <div>
                <span class="fs-8 text-muted d-block">Claim for Item:</span>
                <strong class="text-dark fs-7">${CampusUtils.escape(claim.itemTitle)}</strong>
              </div>
              <div>${statusPill}</div>
            </div>

            <div class="row g-3 mb-3">
              <div class="col-12 col-md-4">
                <small class="text-muted d-block fs-8">Claimant</small>
                <div class="fw-bold fs-7 text-dark">${CampusUtils.escape(claim.claimantName)}</div>
                <div class="text-muted fs-8">${CampusUtils.escape(claim.claimantEmail)} • ID: ${CampusUtils.escape(claim.studentId)}</div>
                ${claim.claimantPhone ? `<div class="text-muted fs-8"><i class="bi bi-telephone me-1"></i>${CampusUtils.escape(claim.claimantPhone)}</div>` : ''}
              </div>
              <div class="col-12 col-md-8">
                <small class="text-muted d-block fs-8">Confidential Ownership Proof & Private Details</small>
                <div class="p-2 bg-light rounded-2 border text-secondary fs-7 mb-2">
                  ${CampusUtils.escape(claim.ownershipProof)}
                </div>
                ${claim.serialOrPin ? `
                  <div class="fs-8 text-dark">
                    <strong>Serial / PIN Provided:</strong> <code class="text-primary">${CampusUtils.escape(claim.serialOrPin)}</code>
                  </div>
                ` : ''}
              </div>
            </div>

            ${claim.finderReviewNote ? `
              <div class="p-2 mb-2 bg-info-subtle border border-info-subtle rounded-2 fs-8 text-info-emphasis">
                <strong>Your Review Note:</strong> ${CampusUtils.escape(claim.finderReviewNote)}
                ${claim.handoverInstructions ? `<br><strong>Pickup Instructions:</strong> ${CampusUtils.escape(claim.handoverInstructions)}` : ''}
              </div>
            ` : ''}

            ${isPending ? `
              <div class="d-flex justify-content-end gap-2 pt-2 border-top">
                <button class="btn btn-sm btn-outline-danger reject-claim-btn" data-id="${claim.id}">
                  <i class="bi bi-x-circle me-1"></i> Reject Claim
                </button>
                <button class="btn btn-sm btn-success approve-claim-btn" data-id="${claim.id}">
                  <i class="bi bi-check-circle me-1"></i> Approve & Set Pickup
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Bind approve / reject modals
    document.querySelectorAll('.approve-claim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const claimId = btn.getAttribute('data-id');
        this.openApproveModal(claimId);
      });
    });

    document.querySelectorAll('.reject-claim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const claimId = btn.getAttribute('data-id');
        this.openRejectModal(claimId);
      });
    });
  },

  renderMyClaims() {
    const container = document.getElementById('my-claims-container');
    if (!container) return;

    const claims = CampusStorage.getClaimsByClaimant(this.currentUser.id);

    if (claims.length === 0) {
      container.innerHTML = `
        <div class="empty-state-box">
          <div class="empty-state-icon"><i class="bi bi-shield-check"></i></div>
          <h5 class="fw-bold text-dark mb-1">No Claims Submitted</h5>
          <p class="text-muted fs-8 mb-3">If you recognize an item in the directory that belongs to you, submit an ownership claim to recover it.</p>
          <a href="browse.html" class="btn btn-primary btn-sm px-3 rounded-pill">
            <i class="bi bi-search me-1"></i> Browse Found Items
          </a>
        </div>
      `;
      return;
    }

    let html = '';
    claims.forEach(claim => {
      const claimDate = CampusUtils.formatDate(claim.claimDate);
      const isPending = claim.status === 'pending';
      const isApproved = claim.status === 'approved';
      const isRejected = claim.status === 'rejected';

      let statusBadge = '';
      if (isPending) {
        statusBadge = `<span class="badge bg-warning text-dark"><i class="bi bi-hourglass-split me-1"></i> Pending Finder Review</span>`;
      } else if (isApproved) {
        statusBadge = `<span class="badge bg-success"><i class="bi bi-check-circle-fill me-1"></i> Claim Approved & Verified</span>`;
      } else {
        statusBadge = `<span class="badge bg-danger"><i class="bi bi-x-circle-fill me-1"></i> Claim Not Accepted</span>`;
      }

      html += `
        <div class="card border border-slate-200 rounded-3 mb-3 shadow-xs">
          <div class="card-body p-3">
            <div class="d-flex align-items-center justify-content-between border-bottom pb-2 mb-3">
              <div class="d-flex align-items-center gap-3">
                <img src="${claim.itemImage}" alt="${CampusUtils.escape(claim.itemTitle)}" class="rounded-2" width="50" height="50" style="object-fit:cover;">
                <div>
                  <h6 class="mb-0 fw-bold text-dark fs-7">${CampusUtils.escape(claim.itemTitle)}</h6>
                  <small class="text-muted fs-8">Claim submitted on ${claimDate}</small>
                </div>
              </div>
              <div>${statusBadge}</div>
            </div>

            <div class="mb-3">
              <small class="text-muted d-block fs-8">Your Submitted Proof</small>
              <div class="p-2 bg-light rounded-2 text-secondary fs-8">${CampusUtils.escape(claim.ownershipProof)}</div>
            </div>

            ${isApproved ? `
              <div class="p-3 bg-success-subtle border border-success-subtle rounded-3 text-success-emphasis mb-2">
                <h6 class="fw-bold mb-1"><i class="bi bi-geo-alt-fill me-1"></i> Handover & Pickup Instructions:</h6>
                <p class="mb-0 fs-8">${CampusUtils.escape(claim.handoverInstructions || 'Please meet the finder or visit the campus lost & found desk with your Student ID.')}</p>
                ${claim.finderReviewNote ? `<div class="mt-1 fs-8 text-secondary">Note from finder: "${CampusUtils.escape(claim.finderReviewNote)}"</div>` : ''}
              </div>
            ` : ''}

            ${isRejected && claim.finderReviewNote ? `
              <div class="p-2 bg-danger-subtle border border-danger-subtle rounded-2 text-danger-emphasis fs-8">
                <strong>Feedback from finder:</strong> ${CampusUtils.escape(claim.finderReviewNote)}
              </div>
            ` : ''}

            <div class="d-flex justify-content-end gap-2 pt-2 border-top">
              <a href="item-details.html?id=${claim.itemId}" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-box-arrow-up-right me-1"></i> View Item Page
              </a>
              ${isApproved ? `
                <button class="btn btn-sm btn-success print-claim-pass-btn" data-item-id="${claim.itemId}" data-claim-id="${claim.id}">
                  <i class="bi bi-printer me-1"></i> Print Custody Pass
                </button>
              ` : ''}
              ${isPending ? `
                <button class="btn btn-sm btn-outline-danger cancel-claim-btn" data-id="${claim.id}">
                  Cancel Claim
                </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Cancel Claim event
    document.querySelectorAll('.cancel-claim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        if (confirm('Cancel your claim for this item?')) {
          CampusStorage.updateClaimStatus(id, 'cancelled');
          CampusToast.show('Claim cancelled.', 'info', 'Cancelled');
          this.renderMyClaims();
          this.renderStats();
        }
      });
    });

    // Print Custody Pass event
    document.querySelectorAll('.print-claim-pass-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.getAttribute('data-item-id');
        const claimId = btn.getAttribute('data-claim-id');
        const item = CampusStorage.getItemById(itemId);
        const claim = CampusStorage.getClaimById(claimId);
        if (item) {
          CampusSlip.show(item, claim);
        }
      });
    });
  },

  renderProfileSettings() {
    const nameInput = document.getElementById('profile-name');
    const emailInput = document.getElementById('profile-email');
    const phoneInput = document.getElementById('profile-phone');
    const deptInput = document.getElementById('profile-dept');
    const idInput = document.getElementById('profile-student-id');

    if (nameInput) nameInput.value = this.currentUser.name;
    if (emailInput) emailInput.value = this.currentUser.email;
    if (phoneInput) phoneInput.value = this.currentUser.phone || '';
    if (deptInput) deptInput.value = this.currentUser.department || '';
    if (idInput) idInput.value = this.currentUser.studentId || '';

    // Bind Sign Out button in settings tab
    const signOutBtn = document.getElementById('dash-signout-btn');
    if (signOutBtn && !signOutBtn.dataset.bound) {
      signOutBtn.dataset.bound = 'true';
      signOutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        CampusAuth.logout();
        CampusToast.show('You have been signed out. Redirecting...', 'info', 'Signed Out');
        setTimeout(() => {
          window.location.href = 'login.html';
        }, 600);
      });
    }
  },

  openApproveModal(claimId) {
    const claim = CampusStorage.getClaimById(claimId);
    if (!claim) return;

    document.getElementById('approve-claim-id').value = claim.id;
    document.getElementById('approve-claimant-name').textContent = claim.claimantName;
    document.getElementById('approve-item-name').textContent = claim.itemTitle;

    const modalEl = document.getElementById('approveClaimModal');
    if (modalEl && window.bootstrap && window.bootstrap.Modal) {
      const modal = new window.bootstrap.Modal(modalEl);
      modal.show();
    }
  },

  openRejectModal(claimId) {
    const claim = CampusStorage.getClaimById(claimId);
    if (!claim) return;

    document.getElementById('reject-claim-id').value = claim.id;
    document.getElementById('reject-claimant-name').textContent = claim.claimantName;

    const modalEl = document.getElementById('rejectClaimModal');
    if (modalEl && window.bootstrap && window.bootstrap.Modal) {
      const modal = new window.bootstrap.Modal(modalEl);
      modal.show();
    }
  },

  bindEvents() {
    // Edit item form submit
    const editForm = document.getElementById('edit-item-form');
    if (editForm) {
      editForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('edit-item-id').value;
        const title = document.getElementById('edit-item-title').value.trim();
        const category = document.getElementById('edit-item-category').value;
        const location = document.getElementById('edit-item-location').value;
        const subLocation = document.getElementById('edit-item-sublocation').value.trim();
        const description = document.getElementById('edit-item-desc').value.trim();
        const status = document.getElementById('edit-item-status').value;

        CampusStorage.updateItem(id, { title, category, location, subLocation, description, status });

        const modalEl = document.getElementById('editItemModal');
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          bootstrap.Modal.getInstance(modalEl)?.hide();
        }

        CampusToast.show('Item details updated successfully!', 'success', 'Saved');
        this.renderStats();
        this.renderMyItems();
      });
    }

    // Approve claim form submit
    const approveForm = document.getElementById('approve-claim-form');
    if (approveForm) {
      approveForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const claimId = document.getElementById('approve-claim-id').value;
        const note = document.getElementById('approve-note').value.trim();
        const instructions = document.getElementById('approve-instructions').value.trim();

        CampusStorage.updateClaimStatus(claimId, 'approved', note, instructions);

        const modalEl = document.getElementById('approveClaimModal');
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          bootstrap.Modal.getInstance(modalEl)?.hide();
        }

        CampusToast.show('Claim approved! Item has been marked as Reunited.', 'success', 'Claim Approved');
        this.renderStats();
        this.renderIncomingClaims();
        this.renderMyItems();
      });
    }

    // Reject claim form submit
    const rejectForm = document.getElementById('reject-claim-form');
    if (rejectForm) {
      rejectForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const claimId = document.getElementById('reject-claim-id').value;
        const reason = document.getElementById('reject-reason').value.trim();

        CampusStorage.updateClaimStatus(claimId, 'rejected', reason);

        const modalEl = document.getElementById('rejectClaimModal');
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          bootstrap.Modal.getInstance(modalEl)?.hide();
        }

        CampusToast.show('Claim marked as rejected.', 'info', 'Claim Rejected');
        this.renderIncomingClaims();
      });
    }

    // Filter tabs for My Items (All / Lost / Found / Reunited)
    document.querySelectorAll('.dash-item-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.dash-item-filter-btn').forEach(b => b.classList.remove('active', 'btn-primary'));
        document.querySelectorAll('.dash-item-filter-btn').forEach(b => b.classList.add('btn-outline-secondary'));

        btn.classList.remove('btn-outline-secondary');
        btn.classList.add('active', 'btn-primary');

        const filter = btn.getAttribute('data-filter');
        this.renderMyItems(filter);
      });
    });

    // Profile Settings Form
    const profileForm = document.getElementById('profile-settings-form');
    if (profileForm) {
      profileForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('profile-name').value.trim();
        const phone = document.getElementById('profile-phone').value.trim();
        const department = document.getElementById('profile-dept').value.trim();
        const studentId = document.getElementById('profile-student-id').value.trim();

        CampusStorage.updateUserProfile({ name, phone, department, studentId });
        CampusToast.show('Your profile information has been updated.', 'success', 'Profile Updated');
        this.currentUser = CampusAuth.getUser();
        this.renderHeader();
        CampusAuth.updateAuthUI();
      });
    }

    // Export CSV Inventory Report
    const exportCsvBtn = document.getElementById('export-csv-btn');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.exportInventoryCsv();
      });
    }
  },

  exportInventoryCsv() {
    const items = CampusStorage.getItems().filter(i => i.reporterId === this.currentUser.id);
    if (items.length === 0) {
      CampusToast.show('No items available to export.', 'warning', 'Export Notice');
      return;
    }

    const headers = ['ID', 'Type', 'Title', 'Category', 'Status', 'Location', 'Date', 'ContactPreference', 'Views'];
    const rows = items.map(item => [
      item.id,
      item.type,
      `"${item.title.replace(/"/g, '""')}"`,
      item.category,
      item.status,
      `"${item.location.replace(/"/g, '""')}"`,
      item.date,
      `"${item.contactPreference || ''}"`,
      item.viewsCount || 0
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `campusfind_my_reports_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    CampusToast.show('Inventory CSV report generated and downloaded.', 'success', 'Export Complete');
  }
};

window.CampusDashboard = CampusDashboard;
