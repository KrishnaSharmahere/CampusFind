/**
 * CampusFind - Items Listing & Discovery Logic
 * Drives search, advanced filtering, category tabs, sorting, and dynamic card rendering
 */

const CampusItems = {
  activeFilters: {
    search: '',
    category: 'All',
    type: 'all', // 'all', 'lost', 'found'
    location: 'all',
    dateRange: 'all', // 'all', '24h', '7d', '30d'
    status: 'all', // 'all', 'active', 'resolved'
    sort: 'newest', // 'newest', 'oldest', 'views'
    viewMode: 'grid', // 'grid' or 'list'
    fastFilter: null // 'photos', 'today', 'reward', 'resolved'
  },

  initBrowse() {
    this.parseUrlParams();
    this.bindEvents();
    this.render();
  },

  initLandingRecent() {
    const container = document.getElementById('recent-items-container');
    if (!container) return;

    const items = CampusStorage.getItems().slice(0, 6);
    this.renderCardGrid(container, items);

    // Filter pills on landing page (All, Lost, Found)
    document.querySelectorAll('.landing-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.landing-filter-btn').forEach(b => b.classList.remove('active', 'btn-primary'));
        document.querySelectorAll('.landing-filter-btn').forEach(b => b.classList.add('btn-outline-secondary'));

        btn.classList.remove('btn-outline-secondary');
        btn.classList.add('active', 'btn-primary');

        const filterType = btn.getAttribute('data-type');
        let filtered = CampusStorage.getItems();
        if (filterType !== 'all') {
          filtered = filtered.filter(item => item.type === filterType);
        }
        this.renderCardGrid(container, filtered.slice(0, 6));
      });
    });
  },

  parseUrlParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('q')) {
      this.activeFilters.search = params.get('q');
      const searchInput = document.getElementById('browse-search-input');
      if (searchInput) searchInput.value = this.activeFilters.search;
    }
    if (params.has('category')) {
      this.activeFilters.category = params.get('category');
      document.querySelectorAll('.category-filter-btn').forEach(b => {
        if (b.getAttribute('data-category') === this.activeFilters.category) {
          b.classList.add('active');
        } else {
          b.classList.remove('active');
        }
      });
    }
    if (params.has('type')) {
      this.activeFilters.type = params.get('type');
      document.querySelectorAll('.type-tab-btn').forEach(b => {
        if (b.getAttribute('data-type') === this.activeFilters.type) {
          b.classList.add('active', 'bg-primary', 'text-white');
          b.classList.remove('text-secondary');
        } else {
          b.classList.remove('active', 'bg-primary', 'text-white');
          b.classList.add('text-secondary');
        }
      });
    }
    if (params.has('location')) {
      this.activeFilters.location = params.get('location');
      const locSelect = document.getElementById('filter-location');
      if (locSelect) locSelect.value = this.activeFilters.location;
    }
  },

  bindEvents() {
    // Search input with debounce & search button
    const searchInput = document.getElementById('browse-search-input');
    const searchBtn = document.getElementById('browse-search-btn');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.activeFilters.search = e.target.value.trim();
        this.render();
      });
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.activeFilters.search = searchInput.value.trim();
          this.render();
        }
      });
    }

    if (searchBtn && searchInput) {
      searchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.activeFilters.search = searchInput.value.trim();
        this.render();
      });
    }

    // Type Filter Tabs (All / Lost / Found)
    document.querySelectorAll('.type-tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.type-tab-btn').forEach(b => b.classList.remove('active', 'bg-primary', 'text-white'));
        document.querySelectorAll('.type-tab-btn').forEach(b => b.classList.add('text-secondary'));

        btn.classList.remove('text-secondary');
        btn.classList.add('active', 'bg-primary', 'text-white');

        this.activeFilters.type = btn.getAttribute('data-type');
        this.render();
      });
    });

    // Category Buttons
    document.querySelectorAll('.category-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.category-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        this.activeFilters.category = btn.getAttribute('data-category');
        this.render();
      });
    });

    // Location Select
    const locSelect = document.getElementById('filter-location');
    if (locSelect) {
      locSelect.addEventListener('change', (e) => {
        this.activeFilters.location = e.target.value;
        this.render();
      });
    }

    // Date Range Select
    const dateSelect = document.getElementById('filter-date');
    if (dateSelect) {
      dateSelect.addEventListener('change', (e) => {
        this.activeFilters.dateRange = e.target.value;
        this.render();
      });
    }

    // Sort Select
    const sortSelect = document.getElementById('sort-items');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        this.activeFilters.sort = e.target.value;
        this.render();
      });
    }

    // Quick tag chips (e.g. AirPods, ID Cards)
    document.querySelectorAll('.quick-filter-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.preventDefault();
        const term = chip.getAttribute('data-keyword');
        if (searchInput) searchInput.value = term;
        this.activeFilters.search = term;
        CampusAudio.play('click');
        this.render();
      });
    });

    // Fast Feature Filter Pills
    document.querySelectorAll('.quick-pill').forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const target = pill.getAttribute('data-fast-filter');
        if (this.activeFilters.fastFilter === target) {
          this.activeFilters.fastFilter = null;
          pill.classList.remove('active');
        } else {
          document.querySelectorAll('.quick-pill').forEach(p => p.classList.remove('active'));
          this.activeFilters.fastFilter = target;
          pill.classList.add('active');
        }
        CampusAudio.play('click');
        this.render();
      });
    });

    // View mode switcher (grid vs list)
    document.querySelectorAll('.view-mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelectorAll('.view-mode-btn').forEach(b => b.classList.remove('active', 'btn-primary'));
        document.querySelectorAll('.view-mode-btn').forEach(b => b.classList.add('btn-outline-secondary'));
        btn.classList.remove('btn-outline-secondary');
        btn.classList.add('active', 'btn-primary');

        this.activeFilters.viewMode = btn.getAttribute('data-mode');
        this.render();
      });
    });

    // Campus Zone Map open button
    document.getElementById('open-campus-map-btn')?.addEventListener('click', () => {
      if (window.CampusMap) {
        CampusMap.show((selectedZone) => {
          this.activeFilters.location = selectedZone;
          const locSelect = document.getElementById('filter-location');
          if (locSelect) locSelect.value = selectedZone;
          this.render();
        });
      }
    });

    // Reset Filters button
    const resetBtn = document.getElementById('reset-filters-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.resetFilters();
      });
    }
  },

  resetFilters() {
    this.activeFilters = {
      search: '',
      category: 'All',
      type: 'all',
      location: 'all',
      dateRange: 'all',
      status: 'all',
      sort: 'newest',
      fastFilter: null
    };

    document.querySelectorAll('.quick-pill').forEach(p => p.classList.remove('active'));

    const searchInput = document.getElementById('browse-search-input');
    if (searchInput) searchInput.value = '';

    const locSelect = document.getElementById('filter-location');
    if (locSelect) locSelect.value = 'all';

    const dateSelect = document.getElementById('filter-date');
    if (dateSelect) dateSelect.value = 'all';

    const sortSelect = document.getElementById('sort-items');
    if (sortSelect) sortSelect.value = 'newest';

    document.querySelectorAll('.type-tab-btn').forEach(b => {
      if (b.getAttribute('data-type') === 'all') {
        b.classList.add('active', 'bg-primary', 'text-white');
        b.classList.remove('text-secondary');
      } else {
        b.classList.remove('active', 'bg-primary', 'text-white');
        b.classList.add('text-secondary');
      }
    });

    document.querySelectorAll('.category-filter-btn').forEach(b => {
      if (b.getAttribute('data-category') === 'All') {
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
    });

    this.render();
  },

  getFilteredItems() {
    let items = CampusStorage.getItems();

    // 1. Text Search Filter
    if (this.activeFilters.search) {
      const q = this.activeFilters.search.toLowerCase();
      items = items.filter(item => 
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        (item.subLocation && item.subLocation.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
      );
    }

    // 2. Type Filter (lost / found)
    if (this.activeFilters.type !== 'all') {
      items = items.filter(item => item.type === this.activeFilters.type);
    }

    // 3. Category Filter
    if (this.activeFilters.category !== 'All') {
      items = items.filter(item => item.category === this.activeFilters.category);
    }

    // 4. Location Filter
    if (this.activeFilters.location !== 'all') {
      items = items.filter(item => item.location === this.activeFilters.location);
    }

    // 5. Date Range Filter
    if (this.activeFilters.dateRange !== 'all') {
      const now = new Date().getTime();
      items = items.filter(item => {
        const itemTime = new Date(item.date).getTime();
        const diffHours = (now - itemTime) / (1000 * 60 * 60);

        if (this.activeFilters.dateRange === '24h') return diffHours <= 24;
        if (this.activeFilters.dateRange === '7d') return diffHours <= 24 * 7;
        if (this.activeFilters.dateRange === '30d') return diffHours <= 24 * 30;
        return true;
      });
    }

    // 6. Fast Feature Filters
    if (this.activeFilters.fastFilter === 'photos') {
      items = items.filter(item => item.image && !item.image.includes('placeholder'));
    } else if (this.activeFilters.fastFilter === 'today') {
      const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
      items = items.filter(item => new Date(item.date).getTime() >= oneDayAgo);
    } else if (this.activeFilters.fastFilter === 'reward') {
      items = items.filter(item => item.reward && item.reward.trim().length > 0);
    } else if (this.activeFilters.fastFilter === 'resolved') {
      items = items.filter(item => item.status === 'resolved');
    }

    // 7. Sorting
    if (this.activeFilters.sort === 'newest') {
      items.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
    } else if (this.activeFilters.sort === 'oldest') {
      items.sort((a, b) => new Date(a.createdAt || a.date) - new Date(b.createdAt || b.date));
    } else if (this.activeFilters.sort === 'views') {
      items.sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0));
    }

    return items;
  },

  render() {
    const container = document.getElementById('browse-items-container');
    const countBadge = document.getElementById('results-count-badge');
    if (!container) return;

    const filtered = this.getFilteredItems();

    if (countBadge) {
      countBadge.textContent = `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'} found`;
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="col-12">
          <div class="empty-state-box">
            <div class="empty-state-icon">
              <i class="bi bi-search"></i>
            </div>
            <h4 class="fw-bold text-dark mb-2">No Matching Items Found</h4>
            <p class="text-muted mx-auto mb-4" style="max-width: 440px;">
              We couldn't find any listings matching your current search and filter settings. Try broadening your keywords or clearing selected filters.
            </p>
            <div class="d-flex justify-content-center gap-2">
              <button class="btn btn-outline-secondary px-3" onclick="CampusItems.resetFilters()">
                <i class="bi bi-arrow-counterclockwise me-1"></i> Reset Filters
              </button>
              <a href="report-lost.html" class="btn btn-primary px-3">
                <i class="bi bi-plus-circle me-1"></i> Report Missing Item
              </a>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (this.activeFilters.viewMode === 'list') {
      this.renderListView(container, filtered);
    } else {
      this.renderCardGrid(container, filtered);
    }
  },

  renderListView(container, items) {
    let html = `
      <div class="col-12">
        <div class="card border border-slate-200 rounded-3 shadow-xs bg-white overflow-hidden">
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0 fs-7">
              <thead class="table-light fs-8 text-muted">
                <tr>
                  <th style="padding-left: 1.25rem;">Photo</th>
                  <th>Title & Location</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Reported</th>
                  <th class="text-end" style="padding-right: 1.25rem;">Action</th>
                </tr>
              </thead>
              <tbody>
    `;

    items.forEach(item => {
      const statusBadge = CampusUtils.getStatusBadge(item.type, item.status);
      const catBadge = CampusUtils.getCategoryBadge(item.category);
      const relativeTime = CampusUtils.timeAgo(item.createdAt || item.date);
      const safeTitle = CampusUtils.escape(item.title);
      const safeLoc = CampusUtils.escape(item.location);
      const displayTitle = this.activeFilters?.search ? CampusUtils.highlight(item.title, this.activeFilters.search) : safeTitle;

      html += `
        <tr>
          <td style="width: 70px; padding-left: 1.25rem;">
            <img src="${item.image}" alt="${safeTitle}" class="rounded-2" width="54" height="54" style="object-fit:cover;" onerror="this.src='https://images.unsplash.com/photo-1584905066893-7d5c142ba4e1?w=800&auto=format&fit=crop&q=80'">
          </td>
          <td>
            <a href="item-details.html?id=${item.id}" class="text-decoration-none text-dark fw-bold d-block">${displayTitle}</a>
            <small class="text-muted fs-8"><i class="bi bi-geo-alt me-1 text-primary"></i>${safeLoc}</small>
          </td>
          <td>${catBadge}</td>
          <td>${statusBadge}</td>
          <td class="text-muted fs-8">${relativeTime}</td>
          <td class="text-end" style="padding-right: 1.25rem;">
            <a href="item-details.html?id=${item.id}" class="btn btn-sm btn-outline-primary rounded-pill px-3">
              View &amp; Claim <i class="bi bi-arrow-right ms-1"></i>
            </a>
          </td>
        </tr>
      `;
    });

    html += `
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    container.innerHTML = html;
  },

  renderCardGrid(container, items) {
    let html = '';
    items.forEach(item => {
      const statusBadge = CampusUtils.getStatusBadge(item.type, item.status);
      const catBadge = CampusUtils.getCategoryBadge(item.category);
      const relativeTime = CampusUtils.timeAgo(item.createdAt || item.date);
      const safeTitle = CampusUtils.escape(item.title);
      const safeDesc = CampusUtils.escape(item.description);
      const displayTitle = this.activeFilters?.search ? CampusUtils.highlight(item.title, this.activeFilters.search) : safeTitle;
      const displayDesc = this.activeFilters?.search ? CampusUtils.highlight(item.description, this.activeFilters.search) : safeDesc;
      const safeLoc = CampusUtils.escape(item.location);
      const safeSubLoc = item.subLocation ? ` • ${CampusUtils.escape(item.subLocation)}` : '';
      const rewardBadge = item.reward ? `<span class="badge bg-warning-subtle text-dark border border-warning-subtle"><i class="bi bi-award-fill text-warning me-1"></i>${CampusUtils.escape(item.reward)}</span>` : '';

      html += `
        <div class="col-12 col-md-6 col-lg-4 mb-4">
          <div class="item-card">
            <div class="item-card-image-wrap">
              <img src="${item.image}" alt="${safeTitle}" class="item-card-image" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1584905066893-7d5c142ba4e1?w=800&auto=format&fit=crop&q=80'">
              <div class="item-card-badges-top">
                ${statusBadge}
                ${catBadge}
              </div>
            </div>
            <div class="item-card-body">
              <div class="d-flex align-items-center justify-content-between mb-1">
                <small class="text-muted fs-8"><i class="bi bi-geo-alt-fill text-primary me-1"></i>${safeLoc}${safeSubLoc}</small>
                <small class="text-muted fs-8"><i class="bi bi-clock me-1"></i>${relativeTime}</small>
              </div>
              <h5 class="item-card-title mb-1" title="${safeTitle}">
                <a href="item-details.html?id=${item.id}" class="text-decoration-none">${displayTitle}</a>
              </h5>
              <p class="item-card-desc mb-3">${displayDesc}</p>
              
              <div class="d-flex align-items-center justify-content-between pt-2 border-top">
                <div>${rewardBadge}</div>
                <a href="item-details.html?id=${item.id}" class="btn btn-sm btn-outline-primary px-3 rounded-pill">
                  View & Claim <i class="bi bi-arrow-right ms-1"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  }
};

window.CampusItems = CampusItems;
