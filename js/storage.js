/**
 * CampusFind - Centralized Campus Lost & Found Platform
 * Storage & Data Access Layer (localStorage with realistic campus seed data)
 */

const STORAGE_KEYS = {
  ITEMS: 'campusfind_items',
  CLAIMS: 'campusfind_claims',
  USERS: 'campusfind_users',
  CURRENT_USER: 'campusfind_current_user',
  SETTINGS: 'campusfind_settings'
};

// Default campus demo users
const DEFAULT_USERS = [
  {
    id: 'user_alex',
    name: 'Alex Morgan',
    email: 'alex@campus.edu',
    password: 'password123',
    role: 'Student',
    studentId: 'CS-2024-8831',
    department: 'Computer Science & Engineering',
    phone: '+1 (555) 234-5678',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    joinedDate: '2024-09-01'
  },
  {
    id: 'user_priya',
    name: 'Priya Sharma',
    email: 'priya@campus.edu',
    password: 'password123',
    role: 'Staff / Library Coordinator',
    studentId: 'STAFF-LIB-409',
    department: 'University Main Library',
    phone: '+1 (555) 345-6789',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    joinedDate: '2023-01-15'
  },
  {
    id: 'user_marcus',
    name: 'Marcus Chen',
    email: 'marcus@campus.edu',
    password: 'password123',
    role: 'Student',
    studentId: 'ME-2025-4190',
    department: 'Mechanical Engineering',
    phone: '+1 (555) 456-7890',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    joinedDate: '2024-01-10'
  }
];

// Rich, realistic initial campus items
const SEED_ITEMS = [
  {
    id: 'item_1',
    type: 'found', // 'lost' or 'found'
    title: 'Space Gray MacBook Air M2 (13-inch)',
    category: 'Electronics',
    status: 'active', // 'active' or 'resolved'
    location: 'Main Library',
    subLocation: '3rd Floor Study Room B, Table 4',
    date: '2026-11-06',
    time: '16:30',
    description: 'Found an Apple MacBook Air M2 in Space Gray with a translucent hard case. Found left behind after group study session. Currently held at the Library Circulation Desk for safe keeping.',
    privateNotes: 'Has an octocat sticker on bottom-left underside and lockscreen user name starts with "M.C.". Serial number recorded with campus police.',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Campus Lost & Found Desk',
    contactEmail: 'library-desk@campus.edu',
    contactPhone: '+1 (555) 019-2831',
    reward: '',
    reporterId: 'user_priya',
    reporterName: 'Priya Sharma (Library Staff)',
    createdAt: '2026-11-06T16:45:00Z',
    viewsCount: 142
  },
  {
    id: 'item_2',
    type: 'lost',
    title: 'Official Campus Student ID & Dorm Keycard',
    category: 'ID Cards',
    status: 'active',
    location: 'Science Quad',
    subLocation: 'Between Physics Hall & Lecture Hall 101',
    date: '2026-11-07',
    time: '11:15',
    description: 'Lost my dark navy lanyard containing my University Student ID card under the name "Alex Morgan" along with dorm tap access card. Crucial for dorm entry and dining hall.',
    privateNotes: 'Back of ID card has library barcode ending in 9832 and a small holographic safety sticker.',
    image: 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'alex@campus.edu',
    contactPhone: '+1 (555) 234-5678',
    reward: '$20 Coffee Gift Card',
    reporterId: 'user_alex',
    reporterName: 'Alex Morgan',
    createdAt: '2026-11-07T12:00:00Z',
    viewsCount: 89
  },
  {
    id: 'item_3',
    type: 'found',
    title: 'Hydro Flask Wide Mouth 32 oz (Olive Green)',
    category: 'Bottles',
    status: 'active',
    location: 'Campus Recreation & Gym',
    subLocation: 'Free Weights / Bench Press section',
    date: '2026-11-07',
    time: '18:45',
    description: 'Found a 32oz Olive Green Hydro Flask with black flex boot and straw lid. Clean condition with slight dent on the bottom rim.',
    privateNotes: 'Has stickers: National Parks logo and a small retro mountain outline.',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'marcus@campus.edu',
    contactPhone: '+1 (555) 456-7890',
    reward: '',
    reporterId: 'user_marcus',
    reporterName: 'Marcus Chen',
    createdAt: '2026-11-07T19:15:00Z',
    viewsCount: 65
  },
  {
    id: 'item_4',
    type: 'lost',
    title: 'Beats Studio Pro Wireless Over-Ear (Sandstone)',
    category: 'Electronics',
    status: 'active',
    location: 'North Dining Hall',
    subLocation: 'Booth #12 near south beverage station',
    date: '2026-11-05',
    time: '13:00',
    description: 'Left my Sandstone / Beige Beats Studio Pro wireless headphones inside a black zippered semi-rigid carrying case after lunch.',
    privateNotes: 'Case has a small blue carabiner attached and inside pocket contains original USB-C to 3.5mm audio cable.',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'marcus@campus.edu',
    contactPhone: '+1 (555) 456-7890',
    reward: '$50 Cash Reward',
    reporterId: 'user_marcus',
    reporterName: 'Marcus Chen',
    createdAt: '2026-11-05T14:20:00Z',
    viewsCount: 210
  },
  {
    id: 'item_5',
    type: 'found',
    title: 'Dorm Key Set with Blue University Lanyard',
    category: 'Keys',
    status: 'active',
    location: 'West Dormitory Complex',
    subLocation: 'Breezeway between Birch Hall & Cedar Hall',
    date: '2026-11-06',
    time: '09:20',
    description: 'Found a set of 3 brass keys on a royal blue university athletics lanyard with a silver mini bottle opener attached.',
    privateNotes: 'Key numbers stamped on the brass head: #204B, #E12, and a small bicycle lock key.',
    image: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'West Quad Reception Desk',
    contactEmail: 'priya@campus.edu',
    contactPhone: '+1 (555) 345-6789',
    reward: '',
    reporterId: 'user_priya',
    reporterName: 'Priya Sharma (Staff)',
    createdAt: '2026-11-06T10:00:00Z',
    viewsCount: 115
  },
  {
    id: 'item_6',
    type: 'found',
    title: 'Texas Instruments TI-84 Plus CE Graphing Calculator',
    category: 'Electronics',
    status: 'resolved', // Reunited item showcase
    location: 'Math & Engineering Annex',
    subLocation: 'Room 208, 2nd row desk',
    date: '2026-11-03',
    time: '15:10',
    description: 'Black TI-84 Plus CE color graphing calculator with slide cover. Successfully verified and reunited with owner via CampusFind verification claim.',
    privateNotes: 'Slide cover had an engraved initials "A.M." inside the battery bay lid.',
    image: 'https://images.unsplash.com/photo-1632571401005-458e9d244591?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'alex@campus.edu',
    contactPhone: '+1 (555) 234-5678',
    reward: '',
    reporterId: 'user_alex',
    reporterName: 'Alex Morgan',
    createdAt: '2026-11-03T15:30:00Z',
    viewsCount: 304
  },
  {
    id: 'item_7',
    type: 'lost',
    title: 'The North Face Surge Backpack (Matte Black)',
    category: 'Bags',
    status: 'active',
    location: 'Campus Shuttle Bus',
    subLocation: 'Express Route B (Bus #14), rear seat row',
    date: '2026-11-06',
    time: '17:40',
    description: 'Black 31L North Face Surge backpack. Contains class notes for Organic Chemistry, lab coat, and an insulated lunch container. No high-value electronics inside.',
    privateNotes: 'Front pouch contains a green pencil case and silver Pilot G2 pens.',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'alex@campus.edu',
    contactPhone: '+1 (555) 234-5678',
    reward: '$30 Reward',
    reporterId: 'user_alex',
    reporterName: 'Alex Morgan',
    createdAt: '2026-11-06T18:10:00Z',
    viewsCount: 94
  },
  {
    id: 'item_8',
    type: 'found',
    title: 'Ray-Ban Clubmaster Classic Sunglasses with Leather Case',
    category: 'Accessories',
    status: 'active',
    location: 'Student Union Center',
    subLocation: 'Outdoor Terrace, picnic bench near the fountain',
    date: '2026-11-07',
    time: '14:20',
    description: 'Found black & gold rim Clubmaster sunglasses inside a brown Ray-Ban textured case with cleaning cloth.',
    privateNotes: 'Inner right arm marked RB3016 W0365 51[]21 145 3N. Has faint prescription lenses.',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'marcus@campus.edu',
    contactPhone: '+1 (555) 456-7890',
    reward: '',
    reporterId: 'user_marcus',
    reporterName: 'Marcus Chen',
    createdAt: '2026-11-07T14:45:00Z',
    viewsCount: 78
  },
  {
    id: 'item_9',
    type: 'lost',
    title: 'Organic Chemistry 9th Ed. Hardcover + Handwritten Notes',
    category: 'Books',
    status: 'active',
    location: 'Chemistry Annex',
    subLocation: 'Lab 104 Prep Bench 3',
    date: '2026-11-04',
    time: '16:00',
    description: 'Large hardcover Wade & Simek Organic Chemistry book with a yellow Five Star spiral notebook full of midterm study prep. Extremely important for upcoming exams!',
    privateNotes: 'Name "Marcus Chen" written on page 1 inside margin, along with highlighted chapter 8 reaction mechanisms.',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'marcus@campus.edu',
    contactPhone: '+1 (555) 456-7890',
    reward: '$25 Book Voucher',
    reporterId: 'user_marcus',
    reporterName: 'Marcus Chen',
    createdAt: '2026-11-04T16:45:00Z',
    viewsCount: 130
  },
  {
    id: 'item_10',
    type: 'found',
    title: 'Apple AirPods Pro (2nd Gen) with MagSafe Case',
    category: 'Electronics',
    status: 'active',
    location: 'Main Library',
    subLocation: '1st Floor Quiet Commons area, under leather sofa',
    date: '2026-11-08',
    time: '10:05',
    description: 'Found Apple AirPods Pro 2nd Gen inside a matte black silicone sleeve with a mini brass ring clip. Clean condition, fully charged.',
    privateNotes: 'Custom engraved on the back of the case: "FLY HIGH 2024". Serial number recorded.',
    image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Library Front Desk',
    contactEmail: 'priya@campus.edu',
    contactPhone: '+1 (555) 345-6789',
    reward: '',
    reporterId: 'user_priya',
    reporterName: 'Priya Sharma (Staff)',
    createdAt: '2026-11-08T10:30:00Z',
    viewsCount: 180
  },
  {
    id: 'item_11',
    type: 'found',
    title: 'Patagonia Better Sweater Fleece Quarter-Zip (Navy Blue, M)',
    category: 'Clothing',
    status: 'active',
    location: 'Student Union Center',
    subLocation: 'Lower Level Commuter Lounge couch',
    date: '2026-11-07',
    time: '17:00',
    description: 'Men’s Medium navy blue Patagonia fleece pullover jacket left draped over chair. Very clean condition.',
    privateNotes: 'Inside collar tag has initials "K.R." marked in fine black fabric marker.',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Student Union Help Desk',
    contactEmail: 'priya@campus.edu',
    contactPhone: '+1 (555) 345-6789',
    reward: '',
    reporterId: 'user_priya',
    reporterName: 'Priya Sharma (Staff)',
    createdAt: '2026-11-07T17:30:00Z',
    viewsCount: 52
  },
  {
    id: 'item_12',
    type: 'lost',
    title: 'Sterling Silver Engraved Chain Bracelet',
    category: 'Accessories',
    status: 'active',
    location: 'West Dormitory Complex',
    subLocation: 'Between Dining Hall and Birch Hall lawn path',
    date: '2026-11-05',
    time: '20:15',
    description: 'Lost delicate sterling silver Cuban link bracelet with high sentimental value. Given as a family graduation gift.',
    privateNotes: 'Backside of the clasp has tiny 925 stamp and inscribed coordinates "37.4275 N".',
    image: 'https://images.unsplash.com/photo-1611591475870-9840d046f406?w=800&auto=format&fit=crop&q=80',
    contactPreference: 'Direct In-App Claim',
    contactEmail: 'alex@campus.edu',
    contactPhone: '+1 (555) 234-5678',
    reward: '$40 Cash Reward',
    reporterId: 'user_alex',
    reporterName: 'Alex Morgan',
    createdAt: '2026-11-05T21:00:00Z',
    viewsCount: 147
  }
];

// Initial pre-seeded claims
const SEED_CLAIMS = [
  {
    id: 'claim_1',
    itemId: 'item_1', // MacBook Air M2
    itemTitle: 'Space Gray MacBook Air M2 (13-inch)',
    itemImage: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
    itemOwnerId: 'user_priya',
    claimantId: 'user_marcus',
    claimantName: 'Marcus Chen',
    claimantEmail: 'marcus@campus.edu',
    claimantPhone: '+1 (555) 456-7890',
    studentId: 'ME-2025-4190',
    status: 'pending', // 'pending', 'approved', 'rejected', 'cancelled'
    ownershipProof: 'I left it after our robotics project meeting. The desktop wallpaper is Yosemite Valley at sunset and there is a GitHub Octocat sticker in the lower left corner. The username is Marcus Chen (marcusc).',
    serialOrPin: 'Lock pin ends in 4190; Serial begins with C02G7...',
    claimDate: '2026-11-07T09:30:00Z',
    finderReviewNote: '',
    handoverInstructions: ''
  },
  {
    id: 'claim_2',
    itemId: 'item_6', // TI-84 Calculator
    itemTitle: 'Texas Instruments TI-84 Plus CE Graphing Calculator',
    itemImage: 'https://images.unsplash.com/photo-1632571401005-458e9d244591?w=800&auto=format&fit=crop&q=80',
    itemOwnerId: 'user_alex',
    claimantId: 'user_alex',
    claimantName: 'Alex Morgan',
    claimantEmail: 'alex@campus.edu',
    claimantPhone: '+1 (555) 234-5678',
    studentId: 'CS-2024-8831',
    status: 'approved',
    ownershipProof: 'Inside the sliding hard cover I etched my initials "A.M." using a compass point during Calculus II.',
    serialOrPin: 'Verified in person',
    claimDate: '2026-11-04T10:00:00Z',
    finderReviewNote: 'Verified initials A.M. match student ID. Safely returned!',
    handoverInstructions: 'Picked up from Main Library front desk.'
  }
];

/**
 * Storage Controller Object
 */
const CampusStorage = {
  /**
   * Initialize local storage with seed data if not present
   */
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ITEMS)) {
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(SEED_ITEMS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CLAIMS)) {
      localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(SEED_CLAIMS));
    }
    // Session persists in localStorage until the user explicitly signs out.
  },

  /**
   * Reset data to initial factory demo state
   */
  resetToDemo() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(SEED_ITEMS));
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(SEED_CLAIMS));
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    return true;
  },

  // ================= USERS & AUTH =================

  getUsers() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || DEFAULT_USERS;
    } catch (e) {
      return DEFAULT_USERS;
    }
  },

  getCurrentUser() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CURRENT_USER));
    } catch (e) {
      return null;
    }
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  },

  findUserByEmail(email) {
    const users = this.getUsers();
    return users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  },

  registerUser(userData) {
    const users = this.getUsers();
    if (this.findUserByEmail(userData.email)) {
      throw new Error('An account with this campus email already exists.');
    }
    const newUser = {
      id: 'user_' + userData.email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_'),
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password, // Frontend demo note: in production this uses salted argon2/bcrypt on secure backend
      role: userData.role || 'Student',
      studentId: userData.studentId || 'STU-' + Math.floor(1000 + Math.random() * 9000),
      department: userData.department || 'Campus Member',
      phone: userData.phone || '',
      avatar: userData.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(userData.name.trim())}&background=1F6E58&color=ffffff&bold=true&size=128`,
      joinedDate: new Date().toISOString().split('T')[0]
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.setCurrentUser(newUser);
    return newUser;
  },

  updateUserProfile(updatedData) {
    const currentUser = this.getCurrentUser();
    if (!currentUser) throw new Error('Not logged in');

    const users = this.getUsers();
    const index = users.findIndex(u => u.id === currentUser.id);
    if (index === -1) throw new Error('User not found');

    const merged = { ...users[index], ...updatedData };
    users[index] = merged;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    this.setCurrentUser(merged);
    return merged;
  },

  // ================= ITEMS =================

  getItems() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.ITEMS)) || [];
    } catch (e) {
      return [];
    }
  },

  getAllItems() {
    return this.getItems();
  },

  getItemById(id) {
    const items = this.getItems();
    return items.find(item => item.id === id) || null;
  },

  createItem(itemData) {
    const items = this.getItems();
    const currentUser = this.getCurrentUser() || {
      id: 'user_anonymous',
      name: 'Campus Member',
      email: itemData.contactEmail || 'user@campus.edu'
    };

    const newItem = {
      id: 'item_' + Date.now(),
      type: itemData.type, // 'lost' or 'found'
      title: itemData.title.trim(),
      category: itemData.category,
      status: 'active',
      location: itemData.location,
      subLocation: itemData.subLocation ? itemData.subLocation.trim() : '',
      date: itemData.date,
      time: itemData.time || '',
      description: itemData.description.trim(),
      privateNotes: itemData.privateNotes ? itemData.privateNotes.trim() : '',
      image: itemData.image || this.getDefaultImageForCategory(itemData.category),
      contactPreference: itemData.contactPreference || 'Direct In-App Claim',
      contactEmail: itemData.contactEmail || currentUser.email,
      contactPhone: itemData.contactPhone || currentUser.phone || '',
      reward: itemData.reward ? itemData.reward.trim() : '',
      reporterId: currentUser.id,
      reporterName: (itemData.contactName && itemData.contactName.trim()) || currentUser.name,
      createdAt: new Date().toISOString(),
      viewsCount: 1
    };

    items.unshift(newItem); // Place newest at top
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    return newItem;
  },

  updateItem(id, updateData) {
    const items = this.getItems();
    const index = items.findIndex(item => item.id === id);
    if (index === -1) throw new Error('Item not found');

    items[index] = { ...items[index], ...updateData, updatedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    return items[index];
  },

  deleteItem(id) {
    const items = this.getItems();
    const filtered = items.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(filtered));

    // Also remove associated claims
    const claims = this.getClaims();
    const remainingClaims = claims.filter(c => c.itemId !== id);
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(remainingClaims));
    return true;
  },

  incrementItemViews(id) {
    const items = this.getItems();
    const item = items.find(i => i.id === id);
    if (item) {
      item.viewsCount = (item.viewsCount || 0) + 1;
      localStorage.setItem(STORAGE_KEYS.ITEMS, JSON.stringify(items));
    }
  },

  findPotentialMatches(targetItem) {
    if (!targetItem) return [];
    const allItems = this.getItems();
    const oppositeType = targetItem.type === 'lost' ? 'found' : 'lost';

    const candidates = allItems.filter(i => i.id !== targetItem.id && i.type === oppositeType && i.status === 'active');
    
    const results = [];
    const targetWords = (targetItem.title + ' ' + targetItem.description).toLowerCase().split(/\s+/).filter(w => w.length > 3);

    candidates.forEach(candidate => {
      let score = 0;
      // Category match
      if (candidate.category === targetItem.category) score += 40;
      // Location match
      if (candidate.location === targetItem.location) score += 30;
      
      // Keyword matching
      const candWords = (candidate.title + ' ' + candidate.description).toLowerCase();
      let matchedWords = 0;
      targetWords.forEach(w => {
        if (candWords.includes(w)) matchedWords++;
      });
      if (matchedWords > 0) {
        score += Math.min(30, matchedWords * 10);
      }

      if (score >= 40) {
        results.push({ item: candidate, matchScore: Math.min(98, score) });
      }
    });

    results.sort((a, b) => b.matchScore - a.matchScore);
    return results.slice(0, 3);
  },

  // ================= CLAIMS =================

  getClaims() {
    this.init();
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.CLAIMS)) || [];
    } catch (e) {
      return [];
    }
  },

  getClaimById(id) {
    const claims = this.getClaims();
    return claims.find(c => c.id === id) || null;
  },

  getClaimsByItem(itemId) {
    const claims = this.getClaims();
    return claims.filter(c => c.itemId === itemId);
  },

  getClaimsByClaimant(userId) {
    const claims = this.getClaims();
    return claims.filter(c => c.claimantId === userId);
  },

  getClaimsForReporter(reporterId) {
    const claims = this.getClaims();
    return claims.filter(c => c.itemOwnerId === reporterId);
  },

  createClaim(claimData) {
    const claims = this.getClaims();
    const item = this.getItemById(claimData.itemId);
    if (!item) throw new Error('Target item does not exist');

    const currentUser = this.getCurrentUser();
    if (!currentUser) throw new Error('You must be signed in to submit an ownership claim');

    // Prevent duplicate active claims by same user on same item
    const existing = claims.find(c => c.itemId === item.id && c.claimantId === currentUser.id && c.status === 'pending');
    if (existing) {
      throw new Error('You already have a pending claim for this item. Please await finder review.');
    }

    const newClaim = {
      id: 'claim_' + Date.now(),
      itemId: item.id,
      itemTitle: item.title,
      itemImage: item.image,
      itemOwnerId: item.reporterId,
      claimantId: currentUser.id,
      claimantName: currentUser.name,
      claimantEmail: currentUser.email,
      claimantPhone: claimData.phone || currentUser.phone || '',
      studentId: claimData.studentId || currentUser.studentId || '',
      status: 'pending',
      ownershipProof: claimData.ownershipProof.trim(),
      serialOrPin: claimData.serialOrPin ? claimData.serialOrPin.trim() : '',
      proofImage: claimData.proofImage || '',
      claimDate: new Date().toISOString(),
      finderReviewNote: '',
      handoverInstructions: ''
    };

    claims.unshift(newClaim);
    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(claims));
    return newClaim;
  },

  updateClaimStatus(claimId, status, reviewNote = '', handoverInstructions = '') {
    const claims = this.getClaims();
    const index = claims.findIndex(c => c.id === claimId);
    if (index === -1) throw new Error('Claim not found');

    claims[index].status = status; // 'approved' | 'rejected' | 'cancelled'
    claims[index].finderReviewNote = reviewNote;
    claims[index].handoverInstructions = handoverInstructions;
    claims[index].reviewedAt = new Date().toISOString();

    localStorage.setItem(STORAGE_KEYS.CLAIMS, JSON.stringify(claims));

    // If approved, mark the item itself as resolved / reunited
    if (status === 'approved') {
      const item = this.getItemById(claims[index].itemId);
      if (item) {
        this.updateItem(item.id, { status: 'resolved' });
      }
    }

    return claims[index];
  },

  // ================= STATS & SUMMARY =================

  getPlatformStats() {
    const items = this.getItems();
    const claims = this.getClaims();

    const totalLost = items.filter(i => i.type === 'lost').length;
    const totalFound = items.filter(i => i.type === 'found').length;
    const resolvedItems = items.filter(i => i.status === 'resolved').length;
    const pendingClaims = claims.filter(c => c.status === 'pending').length;
    const totalClaims = claims.length;

    // College campus realistic baseline + local stored items
    return {
      totalReports: items.length + 840,
      activeLost: items.filter(i => i.type === 'lost' && i.status === 'active').length,
      activeFound: items.filter(i => i.type === 'found' && i.status === 'active').length,
      reunitedCount: resolvedItems + 738,
      recoveryRate: '94.2%',
      avgMatchHours: '3.8 hrs',
      pendingClaims: pendingClaims
    };
  },

  getUserStats(userId) {
    const user = this.getCurrentUser();
    const userEmail = (user && user.id === userId && user.email) ? user.email.toLowerCase() : '';
    const items = this.getItems().filter(i =>
      i.reporterId === userId || (userEmail && i.contactEmail && i.contactEmail.toLowerCase() === userEmail)
    );
    const sentClaims = this.getClaimsByClaimant(userId);
    const incomingClaims = this.getClaimsForReporter(userId);

    return {
      totalReported: items.length,
      lostCount: items.filter(i => i.type === 'lost' && i.status === 'active').length,
      foundCount: items.filter(i => i.type === 'found' && i.status === 'active').length,
      reunitedCount: items.filter(i => i.status === 'resolved').length,
      claimsSent: sentClaims.length,
      claimsPendingSent: sentClaims.filter(c => c.status === 'pending').length,
      claimsReceived: incomingClaims.length,
      claimsPendingReceived: incomingClaims.filter(c => c.status === 'pending').length
    };
  },

  getDefaultImageForCategory(category) {
    const mapping = {
      'Electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
      'ID Cards': 'https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800&auto=format&fit=crop&q=80',
      'Books': 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80',
      'Bags': 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
      'Clothing': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800&auto=format&fit=crop&q=80',
      'Accessories': 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80',
      'Keys': 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=800&auto=format&fit=crop&q=80',
      'Bottles': 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=80',
      'Other': 'https://images.unsplash.com/photo-1584905066893-7d5c142ba4e1?w=800&auto=format&fit=crop&q=80'
    };
    return mapping[category] || mapping['Other'];
  }
};

// Initialize immediately when loaded
CampusStorage.init();
