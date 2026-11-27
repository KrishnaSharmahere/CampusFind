/**
 * CampusFind - Item Details & Claim Workflow Logic
 * Controls single item view, claim modal submission, status updates, and similar item suggestions
 */

const CampusDetails = {
  currentItem: null,

  init() {
    const params = new URLSearchParams(window.location.search);
    const itemId = params.get('id');

    if (!itemId) {
      this.renderNotFound('No item ID provided in URL.');
      return;
    }

    const item = CampusStorage.getItemById(itemId);
    if (!item) {
      this.renderNotFound('The requested campus item report could not be found or may have been removed.');
      return;
    }

    this.currentItem = item;
    CampusStorage.incrementItemViews(item.id);
    this.renderItem(item);
    this.renderSimilarItems(item);
    this.bindModals();
  },

  renderNotFound(msg) {
    const container = document.getElementById('item-details-container');
    if (!container) return;

    container.innerHTML = `
      <div class="col-12 py-5 text-center">
        <div class="empty-state-box mx-auto" style="max-width: 500px;">
          <div class="empty-state-icon">
            <i class="bi bi-question-circle"></i>
          </div>
          <h3 class="fw-bold text-dark mb-2">Item Not Found</h3>
          <p class="text-muted mb-4">${CampusUtils.escape(msg)}</p>
          <a href="browse.html" class="btn btn-primary px-4 rounded-pill">
            <i class="bi bi-arrow-left me-1"></i> Browse Active Campus Items
          </a>
        </div>
      </div>
    `;
  },

  renderItem(item) {
    const container = document.getElementById('item-details-container');
    if (!container) return;

    const currentUser = CampusStorage.getCurrentUser();
    const isReporter = currentUser && currentUser.id === item.reporterId;
    const isResolved = item.status === 'resolved';

    // Update document title
    document.title = `${item.title} — CampusFind`;

    // Breadcrumbs
    const breadcrumbCat = document.getElementById('breadcrumb-category');
    const breadcrumbTitle = document.getElementById('breadcrumb-title');
    if (breadcrumbCat) breadcrumbCat.textContent = item.category;
    if (breadcrumbTitle) breadcrumbTitle.textContent = item.title;

    const statusBadge = CampusUtils.getStatusBadge(item.type, item.status);
    const catBadge = CampusUtils.getCategoryBadge(item.category);
    const safeTitle = CampusUtils.escape(item.title);
    const safeDesc = CampusUtils.escape(item.description);
    const safeLoc = CampusUtils.escape(item.location);
    const safeSubLoc = item.subLocation ? CampusUtils.escape(item.subLocation) : '';
    const formattedDate = CampusUtils.formatDate(item.date);
    const relativeTime = CampusUtils.timeAgo(item.createdAt || item.date);

    // Reward display
    const rewardBox = item.reward ? `
      <div class="p-3 mb-4 rounded-3 border border-warning bg-warning-subtle d-flex align-items-center gap-3">
        <div class="fs-2 text-warning"><i class="bi bi-award-fill"></i></div>
        <div>
          <span class="d-block text-uppercase fw-bold fs-9 text-warning-emphasis">Owner Offered Reward</span>
          <h5 class="mb-0 fw-bold text-dark">${CampusUtils.escape(item.reward)}</h5>
        </div>
      </div>
    ` : '';

    // Action buttons based on role & item state
    let actionButtonsHtml = '';
    if (isReporter) {
      actionButtonsHtml = `
        <div class="d-flex flex-wrap gap-2 mb-4">
          <a href="dashboard.html" class="btn btn-primary px-4 rounded-pill">
            <i class="bi bi-sliders me-1"></i> Manage in Dashboard
          </a>
          ${!isResolved ? `
            <button class="btn btn-outline-success px-3 rounded-pill" id="btn-mark-reunited">
              <i class="bi bi-check2-circle me-1"></i> Mark as Reunited
            </button>
          ` : ''}
          <button class="btn btn-outline-danger px-3 rounded-pill" id="btn-delete-item">
            <i class="bi bi-trash3 me-1"></i> Delete Report
          </button>
        </div>
      `;
    } else if (isResolved) {
      actionButtonsHtml = `
        <div class="alert alert-success d-flex align-items-center gap-3 rounded-3 mb-4">
          <i class="bi bi-check-circle-fill fs-3 text-success"></i>
          <div>
            <strong>Reunited with Owner!</strong>
            <div class="fs-8">This item has been successfully claimed, verified, and returned through CampusFind.</div>
          </div>
        </div>
      `;
    } else if (item.type === 'found') {
      actionButtonsHtml = `
        <div class="d-flex flex-wrap gap-2 mb-4">
          <button class="btn btn-primary btn-lg px-4 rounded-pill shadow-sm" data-bs-toggle="modal" data-bs-target="#claimItemModal">
            <i class="bi bi-shield-check me-2"></i> Submit Ownership Claim
          </button>
          <button class="btn btn-outline-danger px-3 rounded-pill" id="printFlyerBtn" title="Generate printable missing/found bulletin poster">
            <i class="bi bi-file-earmark-arrow-down me-1"></i> Bulletin Flyer
          </button>
          <button class="btn btn-outline-primary px-3 rounded-pill" id="printSlipBtn">
            <i class="bi bi-printer me-1"></i> Custody Slip
          </button>
          <button class="btn btn-outline-secondary px-3 rounded-pill" id="shareItemBtn">
            <i class="bi bi-share me-1"></i> Share Link
          </button>
        </div>
      `;
    } else {
      // Lost item viewed by other user
      actionButtonsHtml = `
        <div class="d-flex flex-wrap gap-2 mb-4">
          <button class="btn btn-success btn-lg px-4 rounded-pill shadow-sm" data-bs-toggle="modal" data-bs-target="#foundContactModal">
            <i class="bi bi-check-circle-fill me-2"></i> I Found This Item!
          </button>
          <button class="btn btn-outline-danger px-3 rounded-pill" id="printFlyerBtn" title="Generate printable missing bulletin poster">
            <i class="bi bi-file-earmark-arrow-down me-1"></i> Bulletin Flyer
          </button>
          <button class="btn btn-outline-primary px-3 rounded-pill" id="printSlipBtn">
            <i class="bi bi-printer me-1"></i> Custody Slip
          </button>
          <button class="btn btn-outline-secondary px-3 rounded-pill" id="shareItemBtn">
            <i class="bi bi-share me-1"></i> Share Link
          </button>
        </div>
      `;
    }

    // Reporter & contact snippet
    const emailDisplay = item.contactEmail ? `<div class="fs-8 text-secondary mt-1"><i class="bi bi-envelope me-1 text-primary"></i>${CampusUtils.escape(item.contactEmail)}</div>` : '';
    const phoneDisplay = item.contactPhone ? `<div class="fs-8 text-secondary"><i class="bi bi-telephone me-1 text-primary"></i>${CampusUtils.escape(item.contactPhone)}</div>` : '';

    const reporterHtml = `
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 bg-light rounded-3 border border-slate-200 mb-4">
        <div class="d-flex align-items-center gap-3">
          <div class="brand-badge bg-primary fs-5">
            <i class="bi bi-person-badge"></i>
          </div>
          <div>
            <span class="d-block text-muted fs-8">Contact Person</span>
            <strong class="text-dark fs-7">${CampusUtils.escape(item.reporterName || 'Campus Community Member')}</strong>
            ${emailDisplay}
            ${phoneDisplay}
          </div>
        </div>
        <div class="text-end">
          <span class="d-block text-muted fs-8">Handover Method</span>
          <span class="badge bg-secondary-subtle text-secondary fs-9">${CampusUtils.escape(item.contactPreference || 'In-App Claim')}</span>
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="col-12 col-lg-7 mb-4">
        <div class="bg-white p-3 rounded-3 border border-slate-200 shadow-sm mb-3">
          <div class="position-relative">
            <img src="${item.image}" alt="${safeTitle}" class="detail-main-img" onerror="this.src='https://images.unsplash.com/photo-1584905066893-7d5c142ba4e1?w=800&auto=format&fit=crop&q=80'">
            <div class="position-absolute top-0 start-0 p-3">
              ${statusBadge}
            </div>
            <div class="position-absolute top-0 end-0 p-3">
              ${catBadge}
            </div>
          </div>
        </div>

        <!-- Privacy & Verification Protocol Card -->
        <div class="privacy-notice-box bg-white border border-slate-200 shadow-sm mb-4">
          <h6 class="fw-bold text-dark mb-1"><i class="bi bi-shield-lock-fill text-primary me-2"></i>CampusFind Verification & Privacy Protocol</h6>
          <p class="fs-8 text-secondary mb-0">
            To prevent fraud and maintain student privacy, secret identifying characteristics (such as serial numbers, lockscreen wallpaper, or internal bag contents) are never shown publicly. Claimants must provide proof matching the finder's record before pickup instructions are released.
          </p>
        </div>
      </div>

      <div class="col-12 col-lg-5 mb-4">
        <div class="bg-white p-4 rounded-3 border border-slate-200 shadow-sm h-100 d-flex flex-direction-column">
          <div class="d-flex align-items-center justify-content-between text-muted fs-8 mb-2">
            <span>Report #CF-${item.id.replace('item_', '')}</span>
            <span><i class="bi bi-eye me-1"></i>${item.viewsCount || 1} views</span>
          </div>

          <h2 class="fw-bold text-slate-900 mb-3">${safeTitle}</h2>

          ${rewardBox}

          <!-- Specification Rows -->
          <div class="mb-4">
            <div class="info-spec-item">
              <div class="spec-icon-box"><i class="bi bi-geo-alt"></i></div>
              <div>
                <small class="text-muted d-block fs-8">Location Seen / Found</small>
                <strong class="text-dark fs-7">${safeLoc}</strong>
                ${safeSubLoc ? `<span class="text-secondary d-block fs-8">${safeSubLoc}</span>` : ''}
              </div>
            </div>

            <div class="info-spec-item">
              <div class="spec-icon-box"><i class="bi bi-calendar3"></i></div>
              <div>
                <small class="text-muted d-block fs-8">Date & Time Reported</small>
                <strong class="text-dark fs-7">${formattedDate} ${item.time ? `at ${item.time}` : ''}</strong>
                <span class="text-muted d-block fs-8">${relativeTime}</span>
              </div>
            </div>

            <div class="info-spec-item">
              <div class="spec-icon-box"><i class="bi bi-tag"></i></div>
              <div>
                <small class="text-muted d-block fs-8">Category</small>
                <strong class="text-dark fs-7">${item.category}</strong>
              </div>
            </div>
          </div>

          <!-- Description Section -->
          <div class="mb-4">
            <h6 class="fw-bold text-dark mb-2">Description</h6>
            <div class="p-3 bg-light rounded-3 text-secondary fs-7 leading-relaxed mb-3">
              ${safeDesc}
            </div>

            <!-- AI Smart Match Card -->
            ${(() => {
              const matches = CampusStorage.findPotentialMatches(item);
              if (matches.length === 0) return '';
              return `
                <div class="card border border-primary-subtle bg-primary-subtle rounded-3 p-3">
                  <div class="d-flex align-items-center justify-content-between mb-2">
                    <strong class="fs-8 text-primary-emphasis"><i class="bi bi-cpu-fill text-primary me-1"></i> AI Smart Match Assistant</strong>
                    <span class="badge bg-primary text-white fs-9">${matches.length} Match(es) Found</span>
                  </div>
                  <p class="fs-8 text-muted mb-2">Matching listings detected in the active registry:</p>
                  <div class="d-flex flex-column gap-2">
                    ${matches.map(m => `
                      <a href="item-details.html?id=${m.item.id}" class="d-flex align-items-center justify-content-between p-2 bg-white rounded-2 border text-decoration-none shadow-xs">
                        <div class="d-flex align-items-center gap-2 text-truncate me-2">
                          <img src="${m.item.image}" class="rounded-1" width="34" height="34" style="object-fit:cover;">
                          <div class="text-truncate">
                            <span class="d-block text-dark fw-semibold fs-8 text-truncate">${CampusUtils.escape(m.item.title)}</span>
                            <small class="text-muted fs-9">${CampusUtils.escape(m.item.location)}</small>
                          </div>
                        </div>
                        <span class="badge bg-success-subtle text-success border border-success-subtle fs-9">${m.matchScore}% Match</span>
                      </a>
                    `).join('')}
                  </div>
                </div>
              `;
            })()}
          </div>

          ${reporterHtml}

          <!-- Actions -->
          <div class="mt-auto">
            ${actionButtonsHtml}
            ${!isReporter ? `
              <div class="d-flex flex-wrap align-items-center gap-2 pt-3 border-top border-slate-200">
                <span class="fs-8 text-muted me-auto">Listing Actions:</span>
                ${!isResolved ? `
                  <button class="btn btn-sm btn-outline-success rounded-pill px-3" id="btn-mark-reunited">
                    <i class="bi bi-check2-circle me-1"></i> Mark as Resolved / Claimed
                  </button>
                ` : ''}
                <button class="btn btn-sm btn-outline-danger rounded-pill px-3" id="btn-delete-item">
                  <i class="bi bi-trash3 me-1"></i> Delete Item
                </button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;

    // Bind Resolve / Claimed & Delete buttons (with confirmation prompt)
    document.getElementById('btn-mark-reunited')?.addEventListener('click', () => {
      if (confirm('Mark this item as Resolved / Claimed?')) {
        CampusStorage.updateItem(item.id, { status: 'resolved' });
        CampusToast.show('Item status updated to Resolved / Claimed!', 'success', 'Item Resolved');
        setTimeout(() => window.location.reload(), 500);
      }
    });

    document.getElementById('btn-delete-item')?.addEventListener('click', () => {
      if (confirm('Are you sure you want to permanently delete this item? This action cannot be undone.')) {
        CampusStorage.deleteItem(item.id);
        CampusToast.show('Item deleted successfully.', 'info', 'Deleted');
        setTimeout(() => window.location.href = 'browse.html', 600);
      }
    });

    // Share link button & QR Code Generator
    document.getElementById('shareItemBtn')?.addEventListener('click', () => {
      CampusAudio.play('click');
      CampusQRCode.show(item);
    });

    // Print Custody / Handover Slip button
    document.getElementById('printSlipBtn')?.addEventListener('click', () => {
      CampusAudio.play('click');
      CampusSlip.show(item);
    });

    // Print Missing / Found Bulletin Flyer button
    document.getElementById('printFlyerBtn')?.addEventListener('click', () => {
      CampusAudio.play('click');
      CampusPoster.show(item);
    });
  },

  renderSimilarItems(currentItem) {
    const container = document.getElementById('similar-items-container');
    if (!container) return;

    const allItems = CampusStorage.getItems();
    const similar = allItems
      .filter(i => i.id !== currentItem.id && i.category === currentItem.category)
      .slice(0, 3);

    if (similar.length === 0) {
      // Pick any 3 other items
      const others = allItems.filter(i => i.id !== currentItem.id).slice(0, 3);
      if (others.length === 0) {
        container.closest('section')?.classList.add('d-none');
        return;
      }
      CampusItems.renderCardGrid(container, others);
      return;
    }

    CampusItems.renderCardGrid(container, similar);
  },

  bindModals() {
    // 1. Claim Submission Modal Logic
    const claimForm = document.getElementById('submit-claim-form');
    if (claimForm) {
      // Auto-prefill current user credentials
      const currentUser = CampusStorage.getCurrentUser();
      if (currentUser) {
        const nameInput = document.getElementById('claimant-name');
        const emailInput = document.getElementById('claimant-email');
        const phoneInput = document.getElementById('claimant-phone');
        const studentIdInput = document.getElementById('claimant-student-id');

        if (nameInput) nameInput.value = currentUser.name;
        if (emailInput) emailInput.value = currentUser.email;
        if (phoneInput && currentUser.phone) phoneInput.value = currentUser.phone;
        if (studentIdInput && currentUser.studentId) studentIdInput.value = currentUser.studentId;
      }

      claimForm.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleClaimSubmit(claimForm);
      });
    }

    // 2. Found Contact Modal Logic
    const foundForm = document.getElementById('found-contact-form');
    if (foundForm) {
      foundForm.addEventListener('submit', (e) => {
        e.preventDefault();
        CampusToast.show(`Owner has been notified of your message. Thank you for being a great campus citizen!`, 'success', 'Notification Sent');
        const modalEl = document.getElementById('foundContactModal');
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          bootstrap.Modal.getInstance(modalEl)?.hide();
        }
      });
    }
  },

  handleClaimSubmit(form) {
    const currentUser = CampusStorage.getCurrentUser();
    if (!currentUser) {
      CampusToast.show('Please sign in before submitting an ownership claim.', 'warning', 'Authentication Required');
      setTimeout(() => {
        window.location.href = `login.html?returnUrl=${encodeURIComponent(window.location.href)}`;
      }, 1000);
      return;
    }

    const ownershipProof = document.getElementById('claim-proof-text').value.trim();
    const serialOrPin = document.getElementById('claim-serial-pin').value.trim();
    const phone = document.getElementById('claimant-phone').value.trim();
    const studentId = document.getElementById('claimant-student-id').value.trim();
    const honorCode = document.getElementById('claim-honor-code').checked;

    if (!ownershipProof || ownershipProof.length < 20) {
      CampusToast.show('Please provide detailed identifying proof (at least 20 characters) explaining how you know this belongs to you.', 'error', 'Proof Incomplete');
      document.getElementById('claim-proof-text').focus();
      return;
    }

    if (!honorCode) {
      CampusToast.show('You must certify your claim under the Campus Honor Code.', 'error', 'Honor Code Required');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Submitting verification...`;

    setTimeout(() => {
      try {
        const claim = CampusStorage.createClaim({
          itemId: this.currentItem.id,
          ownershipProof,
          serialOrPin,
          phone,
          studentId
        });

        // Hide modal
        const modalEl = document.getElementById('claimItemModal');
        if (modalEl && window.bootstrap && window.bootstrap.Modal) {
          bootstrap.Modal.getInstance(modalEl)?.hide();
        }

        CampusToast.show('Your ownership claim has been submitted! You can monitor its status from your dashboard.', 'success', 'Claim Submitted');

        setTimeout(() => {
          window.location.href = 'dashboard.html?tab=claims';
        }, 1200);

      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        CampusToast.show(err.message || 'Error submitting claim', 'error', 'Submission Failed');
      }
    }, 600);
  }
};

window.CampusDetails = CampusDetails;
