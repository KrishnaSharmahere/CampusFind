/**
 * CampusFind - Report Lost & Found Module
 * Handles form validation (inline errors, future-date check, email/phone format),
 * Base64 image upload (1MB limit), sample presets, live card preview, and item creation.
 */

const CampusReports = {
  selectedImageData: null,
  reportType: 'lost', // 'lost' or 'found'
  MAX_IMAGE_BYTES: 1024 * 1024, // 1 MB safe limit for localStorage Base64

  init(type = 'lost') {
    this.reportType = type;
    this.prefillUser();
    this.setMaxDateToday();
    this.bindEvents();
    this.updatePreview();
  },

  setMaxDateToday() {
    const dateField = document.getElementById('item-date');
    if (dateField) {
      const today = new Date().toISOString().split('T')[0];
      dateField.setAttribute('max', today);
    }
  },

  prefillUser() {
    const user = CampusStorage.getCurrentUser();
    if (user) {
      const nameField = document.getElementById('item-contact-name');
      const emailField = document.getElementById('item-contact-email');
      const phoneField = document.getElementById('item-contact-phone');
      if (nameField && !nameField.value) nameField.value = user.name || '';
      if (emailField && !emailField.value) emailField.value = user.email || '';
      if (phoneField && !phoneField.value && user.phone) phoneField.value = user.phone;
    }

    // Set today's date by default
    const dateField = document.getElementById('item-date');
    if (dateField && !dateField.value) {
      dateField.value = new Date().toISOString().split('T')[0];
    }
  },

  bindEvents() {
    const form = document.getElementById('report-item-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubmit(form);
      });

      // Clear inline error as user types
      form.querySelectorAll('input, select, textarea').forEach(el => {
        el.addEventListener('input', () => this.clearFieldError(el));
        el.addEventListener('change', () => this.clearFieldError(el));
      });
    }

    // Live Card Preview inputs
    const inputsToWatch = [
      'item-title', 'item-category', 'item-location',
      'item-sublocation', 'item-date', 'item-desc', 'item-reward'
    ];

    inputsToWatch.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => this.updatePreview());
        el.addEventListener('change', () => this.updatePreview());
      }
    });

    // Preset Sample Image Selection Pills
    document.querySelectorAll('.preset-sample-img').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.preset-sample-img').forEach(b => b.classList.remove('active', 'border-primary'));
        btn.classList.add('active', 'border-primary');

        const imgUrl = btn.getAttribute('data-img-url');
        this.selectedImageData = imgUrl;
        this.setImageError('');
        this.renderImagePreview(imgUrl);
        this.updatePreview();
      });
    });

    // File Drag & Drop + File Input
    const dropzone = document.getElementById('image-dropzone');
    const fileInput = document.getElementById('item-image-file');

    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());

      dropzone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('dragover');
      });

      dropzone.addEventListener('dragleave', () => {
        dropzone.classList.remove('dragover');
      });

      dropzone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('dragover');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          this.processImageFile(e.dataTransfer.files[0]);
        }
      });

      fileInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
          this.processImageFile(e.target.files[0]);
        }
      });
    }

    // Clear image button
    const clearImgBtn = document.getElementById('clear-image-btn');
    if (clearImgBtn) {
      clearImgBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.clearImage();
      });
    }
  },

  setImageError(msg) {
    const errEl = document.getElementById('image-upload-error');
    if (errEl) {
      errEl.textContent = msg;
      errEl.classList.toggle('d-none', !msg);
    }
  },

  processImageFile(file) {
    this.setImageError('');

    if (!file.type.startsWith('image/')) {
      const msg = 'Invalid file type. Please choose a JPEG, PNG, or WEBP image.';
      this.setImageError(msg);
      CampusToast.show(msg, 'error', 'Invalid File');
      return;
    }

    // Strict 1 MB limit so Base64 fits safely inside browser localStorage
    if (file.size > this.MAX_IMAGE_BYTES) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      const msg = `Image is too large (${sizeMb} MB). Maximum allowed size is 1 MB for browser storage.`;
      this.setImageError(msg);
      CampusToast.show(msg, 'error', 'Image Too Large');
      const fileInput = document.getElementById('item-image-file');
      if (fileInput) fileInput.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      this.selectedImageData = e.target.result;
      this.renderImagePreview(this.selectedImageData);
      this.updatePreview();
      CampusToast.show('Item image uploaded successfully.', 'success', 'Photo Loaded');
    };
    reader.onerror = () => {
      this.setImageError('Could not read the selected image file. Please try another.');
    };
    reader.readAsDataURL(file);
  },

  renderImagePreview(src) {
    const previewContainer = document.getElementById('image-preview-wrapper');
    const previewImg = document.getElementById('image-preview-element');
    const dropzonePrompt = document.getElementById('dropzone-prompt');

    if (previewContainer && previewImg) {
      previewImg.src = src;
      previewContainer.classList.remove('d-none');
      if (dropzonePrompt) dropzonePrompt.classList.add('d-none');
    }
  },

  clearImage() {
    this.selectedImageData = null;
    this.setImageError('');
    const fileInput = document.getElementById('item-image-file');
    if (fileInput) fileInput.value = '';

    const previewContainer = document.getElementById('image-preview-wrapper');
    const dropzonePrompt = document.getElementById('dropzone-prompt');
    if (previewContainer) previewContainer.classList.add('d-none');
    if (dropzonePrompt) dropzonePrompt.classList.remove('d-none');

    document.querySelectorAll('.preset-sample-img').forEach(b => b.classList.remove('active', 'border-primary'));
    this.updatePreview();
  },

  updatePreview() {
    const titleVal = document.getElementById('item-title')?.value.trim() || 'Item Title Will Appear Here';
    const catVal = document.getElementById('item-category')?.value || 'Other';
    const locVal = document.getElementById('item-location')?.value || 'Campus Location';
    const subLocVal = document.getElementById('item-sublocation')?.value.trim() || '';
    const descVal = document.getElementById('item-desc')?.value.trim() || 'Provide a helpful physical description to aid verification...';
    const rewardVal = document.getElementById('item-reward')?.value.trim() || '';

    const prevTitle = document.getElementById('preview-card-title');
    const prevLoc = document.getElementById('preview-card-location');
    const prevDesc = document.getElementById('preview-card-desc');
    const prevImg = document.getElementById('preview-card-img');
    const prevCat = document.getElementById('preview-card-category');
    const prevReward = document.getElementById('preview-card-reward');

    if (prevTitle) prevTitle.textContent = titleVal;
    if (prevLoc) prevLoc.textContent = subLocVal ? `${locVal} • ${subLocVal}` : locVal;
    if (prevDesc) prevDesc.textContent = descVal;
    if (prevCat) prevCat.innerHTML = `<i class="bi ${CampusUtils.getCategoryIcon(catVal)} me-1"></i> ${CampusUtils.escape(catVal)}`;

    const displayImg = this.selectedImageData || CampusStorage.getDefaultImageForCategory(catVal);
    if (prevImg) prevImg.src = displayImg;

    if (prevReward) {
      if (rewardVal && this.reportType === 'lost') {
        prevReward.innerHTML = `<span class="badge bg-warning-subtle text-dark border border-warning-subtle"><i class="bi bi-award-fill text-warning me-1"></i>${CampusUtils.escape(rewardVal)}</span>`;
      } else {
        prevReward.innerHTML = '';
      }
    }
  },

  showFieldError(field, message) {
    if (!field) return;
    field.classList.add('is-invalid');
    let feedback = field.parentElement.querySelector('.invalid-feedback');
    if (!feedback) {
      feedback = document.createElement('div');
      feedback.className = 'invalid-feedback d-block';
      field.parentElement.appendChild(feedback);
    }
    feedback.textContent = message;
  },

  clearFieldError(field) {
    if (!field) return;
    field.classList.remove('is-invalid');
    const feedback = field.parentElement.querySelector('.invalid-feedback');
    if (feedback) feedback.remove();
  },

  clearAllErrors(form) {
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    form.querySelectorAll('.invalid-feedback').forEach(el => el.remove());
    const banner = document.getElementById('report-form-alert');
    if (banner) banner.classList.add('d-none');
  },

  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  isValidPhone(phone) {
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  },

  handleSubmit(form) {
    this.clearAllErrors(form);

    const titleEl = document.getElementById('item-title');
    const categoryEl = document.getElementById('item-category');
    const locationEl = document.getElementById('item-location');
    const subLocationEl = document.getElementById('item-sublocation');
    const dateEl = document.getElementById('item-date');
    const timeEl = document.getElementById('item-time');
    const descEl = document.getElementById('item-desc');
    const privateNotesEl = document.getElementById('item-private-notes');
    const contactPrefEl = document.getElementById('item-contact-pref');
    const contactNameEl = document.getElementById('item-contact-name');
    const contactEmailEl = document.getElementById('item-contact-email');
    const contactPhoneEl = document.getElementById('item-contact-phone');
    const rewardEl = document.getElementById('item-reward');

    const title = titleEl.value.trim();
    const category = categoryEl.value;
    const location = locationEl.value;
    const subLocation = subLocationEl.value.trim();
    const date = dateEl.value;
    const time = timeEl?.value || '';
    const description = descEl.value.trim();
    const privateNotes = privateNotesEl?.value.trim() || '';
    const contactPreference = contactPrefEl?.value || 'Direct In-App Claim';
    const contactName = contactNameEl?.value.trim() || '';
    const contactEmail = contactEmailEl?.value.trim() || '';
    const contactPhone = contactPhoneEl?.value.trim() || '';
    const reward = rewardEl?.value.trim() || '';

    let firstInvalid = null;
    const flag = (el, msg) => {
      this.showFieldError(el, msg);
      if (!firstInvalid) firstInvalid = el;
    };

    if (!title || title.length < 3) {
      flag(titleEl, 'Please enter an item name (at least 3 characters).');
    }
    if (!category) {
      flag(categoryEl, 'Please select a category.');
    }
    if (!location) {
      flag(locationEl, 'Please select a campus location.');
    }
    if (!date) {
      flag(dateEl, 'Please select the date.');
    } else {
      const todayStr = new Date().toISOString().split('T')[0];
      if (date > todayStr) {
        flag(dateEl, 'Date cannot be in the future.');
      }
    }
    if (!description || description.length < 15) {
      flag(descEl, 'Please enter at least 15 characters describing the item.');
    }
    if (contactNameEl && !contactName) {
      flag(contactNameEl, 'Please enter your contact name.');
    }
    if (!contactEmail && !contactPhone) {
      if (contactEmailEl) flag(contactEmailEl, 'Please provide at least an email address or phone number.');
    } else {
      if (contactEmail && !this.isValidEmail(contactEmail)) {
        flag(contactEmailEl, 'Please enter a valid email address (e.g. name@example.com).');
      }
      if (contactPhone && !this.isValidPhone(contactPhone)) {
        flag(contactPhoneEl, 'Please enter a valid phone number (7 to 15 digits).');
      }
    }

    if (firstInvalid) {
      firstInvalid.focus();
      CampusToast.show('Please fix the highlighted fields before submitting.', 'error', 'Validation Error');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Publishing report...`;

    setTimeout(() => {
      try {
        const newItem = CampusStorage.createItem({
          type: this.reportType,
          title,
          category,
          location,
          subLocation,
          date,
          time,
          description,
          privateNotes,
          image: this.selectedImageData || CampusStorage.getDefaultImageForCategory(category),
          contactPreference,
          contactName,
          contactEmail,
          contactPhone,
          reward
        });

        const alertEl = document.getElementById('report-form-alert');
        if (alertEl) {
          alertEl.className = 'alert alert-success d-flex align-items-center gap-2 mb-3';
          alertEl.innerHTML = `<i class="bi bi-check-circle-fill"></i><span>Report published successfully! Redirecting to item details...</span>`;
        }
        CampusToast.show(`Your ${this.reportType} item report has been published!`, 'success', 'Report Published');

        setTimeout(() => {
          window.location.href = `item-details.html?id=${newItem.id}`;
        }, 900);
      } catch (err) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
        const msg = err.name === 'QuotaExceededError'
          ? 'Browser storage is full. Please upload a smaller image or clear old items.'
          : (err.message || 'Error publishing report');
        CampusToast.show(msg, 'error', 'Submission Failed');
      }
    }, 350);
  }
};

window.CampusReports = CampusReports;
