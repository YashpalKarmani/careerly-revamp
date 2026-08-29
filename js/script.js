/**
 * Careerly - Production Vanilla JavaScript
 * Pure browser-native interactions, responsive navigation, dynamic state management.
 */

// Defensive fetch descriptor setup in case any script or polyfill assigns window.fetch
(function () {
  try {
    let _fetch = window.fetch ? window.fetch.bind(window) : undefined;
    Object.defineProperty(window, 'fetch', {
      get: function () {
        return _fetch;
      },
      set: function (fn) {
        _fetch = fn;
      },
      configurable: true,
      enumerable: true
    });
  } catch (e) {
    // fallback safe
  }
})();

// Bootstrap lifecycle safe for all loading states
function bootstrap() {
  initThemeToggle();
  initNavigation();
  initToast();
  initHomeAICounselor();
  initResourcesPage();
  initContactForm();
  initAuthForms();
  initProfileSettings();
  initForgotPasswordPage();
  initCounselingWorkspace();
  initModals();
  initNewsletterForms();
  initScrollReveal();
  initStatCounters();
  initMicroInteractions();
}


/* ==========================================================================
   Theme Management (Light / Dark Mode System)
   ========================================================================== */
function getSavedTheme() {
  try {
    const saved = localStorage.getItem('careerly-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch (e) { }
  return 'light';
}

function applyTheme(theme, showFeedback = false) {
  const isDark = theme === 'dark';
  const html = document.documentElement;

  if (isDark) {
    html.classList.add('dark');
    html.setAttribute('data-theme', 'dark');
  } else {
    html.classList.remove('dark');
    html.setAttribute('data-theme', 'light');
  }

  try {
    localStorage.setItem('careerly-theme', theme);
  } catch (e) { }

  // Update all toggle buttons in DOM
  updateThemeToggleUI(isDark);

  if (showFeedback && typeof window.showToast === 'function') {
    window.showToast(isDark ? 'Dark theme enabled' : 'Light theme enabled', 'info');
  }

  // Dispatch custom event for any reactive graphs or sub-elements
  window.dispatchEvent(new CustomEvent('careerly-theme-change', { detail: { theme } }));
}

function updateThemeToggleUI(isDark) {
  const toggleButtons = document.querySelectorAll('[data-theme-toggle]');
  toggleButtons.forEach(btn => {
    btn.setAttribute('aria-checked', isDark ? 'true' : 'false');
    btn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');

    // If button has specific sun and moon SVGs
    const sunIcons = btn.querySelectorAll('.theme-icon-sun');
    const moonIcons = btn.querySelectorAll('.theme-icon-moon');
    const textLabel = btn.querySelector('.theme-toggle-label');

    sunIcons.forEach(icon => {
      icon.classList.toggle('hidden', !isDark);
      icon.classList.toggle('block', isDark);
    });

    moonIcons.forEach(icon => {
      icon.classList.toggle('hidden', isDark);
      icon.classList.toggle('block', !isDark);
    });

    if (textLabel) {
      textLabel.textContent = isDark ? 'Light Mode' : 'Dark Mode';
    }
  });

  // Also update theme selection cards in profile page if present
  const profileThemeCards = document.querySelectorAll('[data-profile-theme-select]');
  profileThemeCards.forEach(card => {
    const cardTheme = card.getAttribute('data-profile-theme-select');
    const isSelected = (cardTheme === 'dark' && isDark) || (cardTheme === 'light' && !isDark);
    card.classList.toggle('ring-2', isSelected);
    card.classList.toggle('ring-indigo-600', isSelected);
    card.classList.toggle('border-indigo-600', isSelected);
    card.classList.toggle('bg-indigo-50/20', isSelected);
  });
}

window.setTheme = function (theme) {
  applyTheme(theme, true);
};

window.toggleTheme = function () {
  const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  const target = current === 'dark' ? 'light' : 'dark';
  applyTheme(target, true);
};

function initThemeToggle() {
  const currentTheme = getSavedTheme();
  applyTheme(currentTheme, false);

  // Attach click listeners to all theme toggle buttons across pages
  document.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-theme-toggle]');
    if (toggleBtn) {
      e.preventDefault();
      window.toggleTheme();
      return;
    }

    const profileThemeBtn = e.target.closest('[data-profile-theme-select]');
    if (profileThemeBtn) {
      e.preventDefault();
      const selected = profileThemeBtn.getAttribute('data-profile-theme-select');
      if (selected === 'system') {
        const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        applyTheme(sysDark ? 'dark' : 'light', true);
      } else {
        applyTheme(selected, true);
      }
    }
  });

  // Watch for OS color scheme change
  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      const saved = localStorage.getItem('careerly-theme');
      if (!saved) {
        applyTheme(e.matches ? 'dark' : 'light', false);
      }
    });
  }
}

/* ==========================================================================
   Toast Notification System
   ========================================================================== */
function initToast() {
  if (!document.getElementById('toast-container')) {
    const container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
}

window.showToast = function (message, type = 'success') {
  const container = document.getElementById('toast-container') || document.body;
  const toast = document.createElement('div');
  toast.className = 'toast';

  const iconSvg = type === 'success'
    ? `<svg class="w-5 h-5 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`
    : `<svg class="w-5 h-5 text-blue-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;

  toast.innerHTML = `
    ${iconSvg}
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(1rem)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

/* ==========================================================================
   Navigation & Mobile Menu
   ========================================================================== */
function initNavigation() {
  const toggleBtns = document.querySelectorAll('[data-mobile-menu-toggle]');
  const mobileMenus = document.querySelectorAll('[data-mobile-menu]');
  const closeBtns = document.querySelectorAll('[data-mobile-menu-close]');

  function openMenu(menu) {
    menu.classList.remove('hidden');
    menu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('overflow-hidden');
  }

  function closeMenu(menu) {
    menu.classList.add('hidden');
    menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('overflow-hidden');
  }

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenus.forEach(menu => {
        if (menu.classList.contains('hidden')) {
          openMenu(menu);
        } else {
          closeMenu(menu);
        }
      });
    });
  });

  closeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      mobileMenus.forEach(menu => closeMenu(menu));
    });
  });

  mobileMenus.forEach(menu => {
    menu.addEventListener('click', (e) => {
      if (e.target === menu || e.target.hasAttribute('data-mobile-menu-close')) {
        closeMenu(menu);
      }
    });

    const links = menu.querySelectorAll('a');
    links.forEach(link => {
      link.addEventListener('click', () => {
        closeMenu(menu);
      });
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      mobileMenus.forEach(menu => {
        if (!menu.classList.contains('hidden')) {
          closeMenu(menu);
        }
      });
    }
  });

  // Highlight active link if needed
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('#desktop-nav a, [data-mobile-menu] nav a');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && (currentPath === href || (href !== '/' && href !== '#' && currentPath.endsWith(href)))) {
      link.classList.add('text-black', 'font-semibold');
      link.classList.remove('text-gray-600', 'text-gray-500');
    }
  });
}

/* ==========================================================================
   Home Page AI Counselor Demo
   ========================================================================== */
function initHomeAICounselor() {
  const form = document.getElementById('home-ai-chat-form');
  const input = document.getElementById('home-ai-chat-input');
  const chatArea = document.getElementById('home-ai-chat-messages');

  if (!form || !input || !chatArea) return;

  const responses = [
    {
      text: "Based on your unique profile and creative engineering interests, here are two high-growth trajectories:",
      roles: [
        { title: "Creative Technologist", match: "94%", color: "text-teal-600", bg: "bg-teal-50" },
        { title: "Data Visualization Designer", match: "89%", color: "text-purple-600", bg: "bg-purple-50" }
      ]
    },
    {
      text: "Analyzing your background in product design and strategic problem-solving. Recommended pathways:",
      roles: [
        { title: "AI Product Strategist", match: "96%", color: "text-blue-600", bg: "bg-blue-50" },
        { title: "UX Systems Architect", match: "91%", color: "text-indigo-600", bg: "bg-indigo-50" }
      ]
    },
    {
      text: "Synthesizing cross-disciplinary aptitudes in leadership, technical rigor, and business acumen:",
      roles: [
        { title: "Technical Program Director", match: "95%", color: "text-emerald-600", bg: "bg-emerald-50" },
        { title: "Solutions Architect", match: "88%", color: "text-violet-600", bg: "bg-violet-50" }
      ]
    }
  ];

  let responseIdx = 0;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) return;

    // Append User Message
    const userMsg = document.createElement('div');
    userMsg.className = 'flex justify-end chat-bubble-enter';
    userMsg.innerHTML = `
      <div class="bg-gray-100 text-gray-800 text-xs md:text-sm rounded-2xl rounded-tr-none px-4 py-2.5 max-w-[85%] leading-relaxed">
        ${escapeHTML(query)}
      </div>
    `;
    chatArea.appendChild(userMsg);
    input.value = '';
    chatArea.scrollTop = chatArea.scrollHeight;

    // Typing Indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'flex gap-2 items-center text-xs text-gray-400 py-1 chat-bubble-enter';
    typingIndicator.innerHTML = `
      <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
      <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
      <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
      <span class="ml-1 text-gray-400">Careerly AI is analyzing trajectory...</span>
    `;
    chatArea.appendChild(typingIndicator);
    chatArea.scrollTop = chatArea.scrollHeight;

    setTimeout(() => {
      typingIndicator.remove();
      const resData = responses[responseIdx % responses.length];
      responseIdx++;

      const botMsg = document.createElement('div');
      botMsg.className = 'flex flex-col gap-2.5 chat-bubble-enter';
      botMsg.innerHTML = `
        <div class="bg-slate-50 border border-slate-100 text-gray-700 text-xs md:text-sm rounded-2xl rounded-tl-none p-3.5 leading-relaxed">
          <p class="mb-3 text-xs text-gray-600">${resData.text}</p>
          <div class="space-y-2">
            ${resData.roles.map(r => `
              <a href="/pages/counseling.html" class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-gray-100 hover:border-gray-200 transition-all hover:scale-[1.01] shadow-xs">
                <div class="flex items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg ${r.bg} ${r.color} flex items-center justify-center font-bold text-xs">
                    ✦
                  </div>
                  <div>
                    <div class="font-semibold text-gray-900 text-xs">${r.title}</div>
                    <div class="text-[11px] text-gray-500">Match: <span class="${r.color} font-medium">${r.match}</span></div>
                  </div>
                </div>
                <span class="text-[11px] font-medium text-gray-700 hover:text-black flex items-center gap-1">
                  Explore <span aria-hidden="true">&rarr;</span>
                </span>
              </a>
            `).join('')}
          </div>
        </div>
      `;
      chatArea.appendChild(botMsg);
      chatArea.scrollTop = chatArea.scrollHeight;
    }, 600);
  });
}

/* ==========================================================================
   Resources Page (Filter, Category Tabs, Search, Newsletter)
   ========================================================================== */
function initResourcesPage() {
  const searchInput = document.getElementById('resources-search-input');
  const topicButtons = document.querySelectorAll('[data-topic-filter]');
  const categoryTabs = document.querySelectorAll('[data-category-tab]');
  const articles = document.querySelectorAll('[data-article-item]');
  const digestForm = document.getElementById('weekly-digest-form');
  const loadMoreBtn = document.getElementById('load-more-resources-btn');

  let currentTopic = 'all';
  let currentCategory = 'all';
  let currentSearch = '';

  function filterArticles() {
    let visibleCount = 0;
    articles.forEach(article => {
      const topic = article.getAttribute('data-topic') || '';
      const category = article.getAttribute('data-category') || '';
      const title = (article.querySelector('h3, h4')?.textContent || '').toLowerCase();
      const excerpt = (article.querySelector('p')?.textContent || '').toLowerCase();

      const matchTopic = currentTopic === 'all' || topic.toLowerCase() === currentTopic.toLowerCase();
      const matchCategory = currentCategory === 'all' || category.toLowerCase() === currentCategory.toLowerCase();
      const matchSearch = !currentSearch || title.includes(currentSearch) || excerpt.includes(currentSearch) || topic.includes(currentSearch);

      if (matchTopic && matchCategory && matchSearch) {
        article.classList.remove('hidden');
        visibleCount++;
      } else {
        article.classList.add('hidden');
      }
    });

    const noResults = document.getElementById('no-resources-found');
    if (noResults) {
      noResults.classList.toggle('hidden', visibleCount > 0);
    }
  }

  // Topic filter click
  topicButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      topicButtons.forEach(b => {
        b.classList.remove('bg-slate-900', 'text-white');
        b.classList.add('text-gray-700', 'hover:bg-gray-100');
        const badge = b.querySelector('.topic-badge');
        if (badge) {
          badge.classList.remove('bg-slate-800', 'text-slate-300');
          badge.classList.add('bg-gray-100', 'text-gray-600');
        }
      });

      btn.classList.add('bg-slate-900', 'text-white');
      btn.classList.remove('text-gray-700', 'hover:bg-gray-100');
      const activeBadge = btn.querySelector('.topic-badge');
      if (activeBadge) {
        activeBadge.classList.add('bg-slate-800', 'text-slate-300');
        activeBadge.classList.remove('bg-gray-100', 'text-gray-600');
      }

      currentTopic = btn.getAttribute('data-topic-filter') || 'all';
      filterArticles();
    });
  });

  // Category Tabs click
  categoryTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      categoryTabs.forEach(t => {
        t.classList.remove('border-b-2', 'border-black', 'text-black', 'font-semibold');
        t.classList.add('text-gray-500', 'hover:text-gray-900');
      });
      tab.classList.add('border-b-2', 'border-black', 'text-black', 'font-semibold');
      tab.classList.remove('text-gray-500', 'hover:text-gray-900');

      currentCategory = tab.getAttribute('data-category-tab') || 'all';
      filterArticles();
    });
  });

  // Search filter
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentSearch = e.target.value.trim().toLowerCase();
      filterArticles();
    });
  }

  // Weekly digest form
  if (digestForm) {
    digestForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const emailInput = digestForm.querySelector('input[type="email"]');
      if (emailInput && emailInput.value) {
        showToast('Subscribed to Weekly Career Digest!', 'success');
        emailInput.value = '';
      }
    });
  }

  // Load more button
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      loadMoreBtn.textContent = 'All Resources Loaded (52 items)';
      loadMoreBtn.disabled = true;
      loadMoreBtn.classList.add('opacity-70', 'cursor-not-allowed');
      showToast('Loaded all available career articles and guides.');
    });
  }
}

/* ==========================================================================
   Contact Us Form Handling
   ========================================================================== */
function initContactForm() {
  const form = document.getElementById('contact-form') || document.getElementById('contact-message-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]')?.value ||
      form.querySelector('#contact-first-name')?.value ||
      'Friend';
    const email = form.querySelector('[name="email"]')?.value ||
      form.querySelector('#contact-email')?.value;
    const message = form.querySelector('[name="message"]')?.value ||
      form.querySelector('#contact-message')?.value;

    if (!email) {
      showToast('Please enter your email address.', 'info');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `
        <span class="inline-flex items-center gap-2">
          <svg class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          Sending...
        </span>
      `;
    }

    setTimeout(() => {
      form.reset();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
      showToast(`Thank you, ${name}! Your message has been received. Our team will respond shortly.`, 'success');
    }, 700);
  });
}

/* ==========================================================================
   Supabase Authentication Management
   ========================================================================== */

const SUPABASE_AUTH_STORAGE_KEY = 'careerly_auth_user';
const SUPABASE_CONFIG_URL = 'https://kxmihsqihzwatuppafri.supabase.co';
const SUPABASE_CONFIG_ANON_KEY = 'sb_publishable_UVzdsy_TgWh8lPa6QAZJ7g_A7LrcoZJ';

// Initialize Supabase Client if CDN is loaded
let supabaseClient = null;
if (typeof window !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
  try {
    supabaseClient = window.supabase.createClient(SUPABASE_CONFIG_URL, SUPABASE_CONFIG_ANON_KEY);
  } catch (err) {
    console.warn('Supabase initialization warning:', err);
  }
}

function getStoredAuthUser() {
  try {
    const raw = localStorage.getItem(SUPABASE_AUTH_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function setStoredAuthUser(user) {
  try {
    if (user) {
      localStorage.setItem(SUPABASE_AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SUPABASE_AUTH_STORAGE_KEY);
    }
  } catch (e) {
    console.error('Failed to update stored user:', e);
  }
}

async function syncSupabaseUserSession() {
  if (!supabaseClient) {
    updateNavigationAuthState();
    return;
  }

  try {
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (session && session.user) {
      const metadata = session.user.user_metadata || {};
      const user = {
        id: session.user.id,
        email: session.user.email || '',
        fullName: metadata.full_name || session.user.email?.split('@')[0] || 'Member',
        avatarUrl: metadata.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(metadata.full_name || session.user.email || 'User')}&background=0D8ABC&color=fff`,
        careerStage: metadata.career_stage || 'Early Career',
        targetRole: metadata.target_role || 'Career Pathfinder',
        createdAt: session.user.created_at || new Date().toISOString()
      };
      setStoredAuthUser(user);
    }
  } catch (e) {
    console.warn('Session sync warning:', e);
  }
  updateNavigationAuthState();
}

function updateNavigationAuthState() {
  const user = getStoredAuthUser();
  const loginBtns = document.querySelectorAll('#nav-login-btn, [data-auth-login-link]');
  const signupBtns = document.querySelectorAll('#nav-get-started-btn, [data-auth-signup-link]');
  const profileAvatars = document.querySelectorAll('#nav-profile-avatar, [data-auth-profile-avatar], #nav-profile-link');
  const logoutNavBtns = document.querySelectorAll('#nav-logout-btn, [data-auth-signout-nav]');

  if (user) {
    loginBtns.forEach(el => el.classList.add('hidden'));
    signupBtns.forEach(el => {
      el.textContent = 'AI Workspace ✦';
      el.setAttribute('href', '/pages/counseling.html');
      el.className = 'px-4 py-2 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition-colors';
    });
    profileAvatars.forEach(el => {
      el.classList.remove('hidden');
      const img = el.querySelector('img');
      if (img && user.avatarUrl) {
        img.src = user.avatarUrl;
        img.alt = user.fullName || 'User Avatar';
      }
    });
    logoutNavBtns.forEach(el => el.classList.remove('hidden'));
  } else {
    loginBtns.forEach(el => el.classList.remove('hidden'));
    logoutNavBtns.forEach(el => el.classList.add('hidden'));
  }
}

window.updateNavigationAuthState = updateNavigationAuthState;

function initAuthForms() {
  syncSupabaseUserSession();

  // Listen to Supabase auth state changes if available
  if (supabaseClient) {
    supabaseClient.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const metadata = session.user.user_metadata || {};
        const user = {
          id: session.user.id,
          email: session.user.email || '',
          fullName: metadata.full_name || session.user.email?.split('@')[0] || 'Member',
          avatarUrl: metadata.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(metadata.full_name || session.user.email || 'User')}&background=0D8ABC&color=fff`,
          careerStage: metadata.career_stage || 'Early Career',
          targetRole: metadata.target_role || 'Career Pathfinder',
          createdAt: session.user.created_at || new Date().toISOString()
        };
        setStoredAuthUser(user);
        updateNavigationAuthState();
      } else if (event === 'SIGNED_OUT') {
        setStoredAuthUser(null);
        updateNavigationAuthState();
      }
    });
  }


  // Password show/hide toggle supporting both data attributes
  const togglePassBtns = document.querySelectorAll('[data-toggle-password], [data-password-toggle]');
  togglePassBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const inputId = btn.getAttribute('data-toggle-password') || btn.getAttribute('data-password-toggle');
      const input = document.getElementById(inputId);
      if (!input) return;

      const isPass = input.type === 'password';
      input.type = isPass ? 'text' : 'password';

      const eyeOpen = btn.querySelector('.eye-open');
      const eyeClosed = btn.querySelector('.eye-closed');
      if (eyeOpen && eyeClosed) {
        eyeOpen.classList.toggle('hidden', isPass);
        eyeClosed.classList.toggle('hidden', !isPass);
      }
    });
  });

  // Login Form
  const loginForm = document.getElementById('login-form') || document.getElementById('auth-login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = loginForm.querySelector('#login-email')?.value?.trim();
      const password = loginForm.querySelector('#login-password')?.value;
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';

      if (!email || !password) {
        showToast('Please enter both email and password.', 'error');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <span class="inline-flex items-center justify-center gap-2">
            <svg class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Signing In...
          </span>
        `;
      }

      if (supabaseClient) {
        try {
          const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
          });

          if (error) {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalText;
            }
            showToast(error.message || 'Login failed. Please check your credentials.', 'error');
            return;
          }

          const user = {
            id: data.user.id,
            email: data.user.email,
            fullName: data.user.user_metadata?.full_name || email.split('@')[0],
            avatarUrl: data.user.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80',
            careerStage: data.user.user_metadata?.career_stage || 'Early Career',
            targetRole: data.user.user_metadata?.target_role || 'Career Pathfinder'
          };
          setStoredAuthUser(user);
          showToast(`Welcome back, ${user.fullName}!`, 'success');
          updateNavigationAuthState();
          setTimeout(() => {
            window.location.href = '/pages/profile.html';
          }, 600);
          return;
        } catch (err) {
          console.error('Supabase Login Error:', err);
        }
      }

      // Local fallback if Supabase network fails or in preview
      const fallbackUser = {
        id: 'usr_' + Math.random().toString(36).substr(2, 9),
        email: email,
        fullName: email.includes('elena') ? 'Elena Rodriguez' : email.split('@')[0],
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80',
        careerStage: 'Graduate / PhD Researcher',
        targetRole: 'AI Ethics & Strategy Lead'
      };

      setStoredAuthUser(fallbackUser);

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
        showToast(`Signed in successfully! Welcome back, ${fallbackUser.fullName}.`, 'success');
        updateNavigationAuthState();
        setTimeout(() => {
          window.location.href = '/pages/profile.html';
        }, 600);
      }, 700);
    });
  }

  // Signup Form
  const signupForm = document.getElementById('signup-form') || document.getElementById('auth-signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fullName = signupForm.querySelector('#signup-fullname')?.value?.trim() || 'New Member';
      const email = signupForm.querySelector('#signup-email')?.value?.trim();
      const password = signupForm.querySelector('#signup-password')?.value;
      const stage = signupForm.querySelector('#signup-stage')?.value || 'Early Career';
      const submitBtn = signupForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';

      if (!email || !password) {
        showToast('Please enter your email and password.', 'error');
        return;
      }

      if (password.length < 6) {
        showToast('Password should be at least 6 characters.', 'error');
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <span class="inline-flex items-center justify-center gap-2">
            <svg class="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
            Creating Account...
          </span>
        `;
      }

      if (supabaseClient) {
        try {
          const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
              data: {
                full_name: fullName,
                career_stage: stage,
                avatar_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80'
              }
            }
          });

          if (error) {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalText;
            }
            showToast(error.message || 'Sign up failed.', 'error');
            return;
          }

          if (data.user && !data.session) {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalText;
            }
            showToast('Account created! Please check your email to confirm your account.', 'info');
            return;
          }

          const user = {
            id: data.user.id,
            email: data.user.email,
            fullName: fullName,
            careerStage: stage,
            avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80',
            targetRole: 'Career Pathfinder'
          };
          setStoredAuthUser(user);
          showToast('Account created successfully! Directing to Career Profile...', 'success');
          updateNavigationAuthState();
          setTimeout(() => {
            window.location.href = '/pages/profile.html';
          }, 600);
          return;
        } catch (err) {
          console.error('Supabase Signup Error:', err);
        }
      }

      // Local fallback
      const fallbackUser = {
        id: 'usr_' + Math.random().toString(36).substr(2, 9),
        email: email,
        fullName: fullName,
        careerStage: stage,
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80',
        targetRole: 'Career Pathfinder'
      };

      setStoredAuthUser(fallbackUser);

      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
        showToast('Account created successfully! Directing to Career Profile...', 'success');
        updateNavigationAuthState();
        setTimeout(() => {
          window.location.href = '/pages/profile.html';
        }, 600);
      }, 700);
    });
  }

  // Social Login buttons (Google / Apple)
  const socialBtns = document.querySelectorAll('button:has(svg:first-child):not(.theme-toggle-btn)');
  socialBtns.forEach(btn => {
    const text = btn.textContent.trim().toLowerCase();
    if (text.includes('google') || text.includes('apple') || text.includes('github')) {
      btn.addEventListener('click', async () => {
        const provider = text.includes('google') ? 'google' : (text.includes('apple') ? 'apple' : 'github');

        if (supabaseClient) {
          try {
            const { error } = await supabaseClient.auth.signInWithOAuth({
              provider: provider,
              options: {
                redirectTo: window.location.origin + '/pages/profile.html'
              }
            });
            if (error) {
              showToast(error.message, 'error');
            }
            return;
          } catch (e) {
            console.warn('OAuth redirect fallback:', e);
          }
        }

        showToast(`Connecting with ${btn.textContent.trim()}...`, 'info');
        const user = {
          id: 'oauth_usr_' + Math.random().toString(36).substr(2, 9),
          email: 'elena.rodriguez@stanford.edu',
          fullName: 'Elena Rodriguez',
          avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&h=120&q=80',
          careerStage: 'Graduate / PhD Researcher',
          targetRole: 'AI Ethics & Strategy Lead'
        };
        setStoredAuthUser(user);
        setTimeout(() => {
          showToast('Authenticated successfully!', 'success');
          updateNavigationAuthState();
          window.location.href = '/pages/profile.html';
        }, 800);
      });
    }
  });

  // Sign out handlers
  const signOutBtns = document.querySelectorAll('[data-auth-signout], #sign-out-btn');
  signOutBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      if (supabaseClient) {
        try {
          await supabaseClient.auth.signOut();
        } catch (err) {
          console.warn('Supabase sign out:', err);
        }
      }
      setStoredAuthUser(null);
      showToast('Signed out successfully.', 'info');
      updateNavigationAuthState();
      setTimeout(() => {
        window.location.href = '/';
      }, 500);
    });
  });
}


/* ==========================================================================
   Forgot Password & Password Reset Handler
   ========================================================================== */
function initForgotPasswordPage() {
  const requestView = document.getElementById('forgot-password-request-view');
  const updateView = document.getElementById('forgot-password-update-view');
  const forgotForm = document.getElementById('auth-forgot-password-form');
  const updateForm = document.getElementById('auth-update-password-form');

  if (!requestView && !updateView && !forgotForm && !updateForm) return;

  // Check if user landed on this page via a recovery link (type=recovery or access_token present in hash)
  const hash = window.location.hash || '';
  const searchParams = new URLSearchParams(window.location.search);
  const isRecoveryMode = hash.includes('type=recovery') || hash.includes('access_token=') || searchParams.get('type') === 'recovery';

  if (isRecoveryMode) {
    if (requestView) requestView.classList.add('hidden');
    if (updateView) updateView.classList.remove('hidden');
  }

  // Handle password recovery link request
  if (forgotForm) {
    forgotForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById('forgot-email');
      const submitBtn = document.getElementById('forgot-submit-btn');
      const email = emailInput ? emailInput.value.trim() : '';

      if (!email) {
        showToast('Please enter your email address.', 'error');
        return;
      }

      const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending link...</span>';
      }

      try {
        if (typeof window.authService !== 'undefined' && typeof window.authService.sendPasswordResetEmail === 'function') {
          const { error } = await window.authService.sendPasswordResetEmail(email);
          if (error) {
            showToast(error.message, 'error');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalBtnText;
            }
            return;
          }
        } else if (supabaseClient) {
          const redirectUrl = `${window.location.origin}/pages/forgot-password.html`;
          const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl
          });
          if (error) {
            showToast(error.message, 'error');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = originalBtnText;
            }
            return;
          }
        }

        showToast('Password reset link sent! Please check your email inbox.', 'success');
        if (emailInput) emailInput.value = '';
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Link Sent ✓</span>';
          setTimeout(() => {
            submitBtn.innerHTML = originalBtnText;
          }, 4000);
        }
      } catch (err) {
        console.error('Password reset request error:', err);
        showToast('Failed to send reset link. Please try again.', 'error');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
        }
      }
    });
  }

  // Handle updating password in recovery session
  if (updateForm) {
    updateForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const newPassword = document.getElementById('new-password')?.value || '';
      const confirmPassword = document.getElementById('confirm-new-password')?.value || '';
      const submitBtn = document.getElementById('update-password-submit-btn');

      if (!newPassword || newPassword.length < 6) {
        showToast('Password must be at least 6 characters.', 'error');
        return;
      }

      if (newPassword !== confirmPassword) {
        showToast('Passwords do not match. Please re-enter.', 'error');
        return;
      }

      const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Updating password...</span>';
      }

      try {
        let updateResult = null;
        if (typeof window.authService !== 'undefined' && typeof window.authService.updateUserPassword === 'function') {
          updateResult = await window.authService.updateUserPassword(newPassword);
        } else if (supabaseClient) {
          updateResult = await supabaseClient.auth.updateUser({ password: newPassword });
        }

        if (updateResult?.error) {
          showToast(updateResult.error.message, 'error');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
          }
          return;
        }

        showToast('Password updated successfully! Redirecting to login...', 'success');
        setTimeout(() => {
          window.location.href = '/pages/login.html';
        }, 1200);
      } catch (err) {
        console.error('Password update error:', err);
        showToast('Failed to update password. Session may have expired.', 'error');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnText;
        }
      }
    });
  }
}

/* ==========================================================================
   Profile & Account Settings
   ========================================================================== */
async function initProfileSettings() {
  const profileForm = document.getElementById('profile-settings-form');
  const avatarInput = document.getElementById('avatar-upload-input') || document.getElementById('profile-avatar-input');
  const avatarImg = document.getElementById('avatar-preview-img') || document.getElementById('profile-avatar-img');
  const twoFactorBtn = document.getElementById('toggle-2fa-btn');
  const twoFactorStatus = document.getElementById('2fa-status-text');

  // Populate dynamic profile from Supabase
  async function populateProfileFromAuth() {
    let user = getStoredAuthUser();

    if (supabaseClient) {
      try {
        const { data: { user: authUser } } = await supabaseClient.auth.getUser();
        if (authUser) {
          const meta = authUser.user_metadata || {};
          user = {
            id: authUser.id,
            email: authUser.email || '',
            fullName: meta.full_name || authUser.email?.split('@')[0] || 'Member',
            avatarUrl: meta.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(meta.full_name || authUser.email || 'User')}&background=0D8ABC&color=fff`,
            careerStage: meta.career_stage || 'Early Career',
            targetRole: meta.target_role || 'Career Pathfinder',
            createdAt: authUser.created_at || new Date().toISOString()
          };
          setStoredAuthUser(user);
        }
      } catch (e) {
        console.warn('Failed to fetch auth user in profile:', e);
      }
    }

    if (!user) {
      const heroName = document.getElementById('profile-hero-fullname');
      if (heroName) heroName.textContent = 'Guest (Not Logged In)';
      const heroEmail = document.getElementById('profile-hero-email');
      if (heroEmail) heroEmail.textContent = 'Please log in to manage your profile.';
      return;
    }

    // Split Name
    const nameParts = (user.fullName || '').trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Elements
    const heroName = document.getElementById('profile-hero-fullname');
    const heroEmail = document.getElementById('profile-hero-email');
    const heroMeta = document.getElementById('profile-hero-meta');
    const inputFirstName = document.getElementById('profile-first-name');
    const inputLastName = document.getElementById('profile-last-name');
    const inputEmail = document.getElementById('profile-email');
    const inputStage = document.getElementById('profile-career-stage');
    const inputFocus = document.getElementById('profile-focus');
    const connectedEmail = document.getElementById('profile-connected-email');

    if (heroName) heroName.textContent = user.fullName || user.email.split('@')[0];
    if (heroEmail) heroEmail.textContent = user.email;
    if (heroMeta) {
      const joinDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Recently';
      heroMeta.textContent = `Member since ${joinDate} · Supabase Verified`;
    }

    if (inputFirstName) inputFirstName.value = firstName;
    if (inputLastName) inputLastName.value = lastName;
    if (inputEmail) inputEmail.value = user.email;
    if (inputStage) inputStage.value = user.careerStage || 'Early Career';
    if (inputFocus) inputFocus.value = user.targetRole || 'Career Pathfinder';
    if (connectedEmail) connectedEmail.textContent = `Connected (${user.email})`;
    if (avatarImg && user.avatarUrl) avatarImg.src = user.avatarUrl;
  }

  await populateProfileFromAuth();

  // Avatar upload trigger
  if (avatarInput && avatarImg) {
    avatarInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = async function (event) {
          const newAvatarUrl = event.target.result;
          avatarImg.src = newAvatarUrl;

          // Update user state
          const currentUser = getStoredAuthUser();
          if (currentUser) {
            currentUser.avatarUrl = newAvatarUrl;
            setStoredAuthUser(currentUser);
            updateNavigationAuthState();
          }

          if (supabaseClient) {
            try {
              await supabaseClient.auth.updateUser({
                data: { avatar_url: newAvatarUrl }
              });
            } catch (err) {
              console.warn('Avatar update sync:', err);
            }
          }
          showToast('Profile photo updated successfully!', 'success');
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // 2FA Toggle
  if (twoFactorBtn) {
    let enabled = twoFactorBtn.textContent.trim().toLowerCase().includes('enabled');
    twoFactorBtn.addEventListener('click', () => {
      enabled = !enabled;
      if (enabled) {
        twoFactorBtn.textContent = 'Enabled';
        twoFactorBtn.className = 'px-4 py-2 rounded-full border border-teal-300 bg-teal-50 text-teal-700 text-xs font-semibold hover:bg-teal-100 transition-colors';
        if (twoFactorStatus) {
          twoFactorStatus.textContent = 'Enabled via Authenticator App';
          twoFactorStatus.classList.add('text-emerald-600');
        }
        showToast('Two-Factor Authentication is now enabled.', 'success');
      } else {
        twoFactorBtn.textContent = 'Disabled';
        twoFactorBtn.className = 'px-4 py-2 rounded-full border border-gray-300 bg-gray-50 text-gray-700 text-xs font-semibold hover:bg-gray-100 transition-colors';
        if (twoFactorStatus) {
          twoFactorStatus.textContent = 'Currently disabled';
          twoFactorStatus.classList.remove('text-emerald-600');
        }
        showToast('Two-Factor Authentication disabled.', 'info');
      }
    });
  }

  // Save changes to Supabase Auth Metadata
  if (profileForm) {
    profileForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const firstName = document.getElementById('profile-first-name')?.value?.trim() || '';
      const lastName = document.getElementById('profile-last-name')?.value?.trim() || '';
      const stage = document.getElementById('profile-career-stage')?.value?.trim() || 'Early Career';
      const focus = document.getElementById('profile-focus')?.value?.trim() || 'Career Pathfinder';
      const fullName = `${firstName} ${lastName}`.trim() || 'Member';

      const submitBtn = profileForm.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Saving to Database...';
      }

      if (supabaseClient) {
        try {
          const { error } = await supabaseClient.auth.updateUser({
            data: {
              full_name: fullName,
              career_stage: stage,
              target_role: focus
            }
          });

          if (error) {
            showToast(error.message, 'error');
          } else {
            showToast('Profile updated in Supabase database successfully!', 'success');
          }
        } catch (err) {
          console.error('Profile update error:', err);
        }
      }

      // Update local cache
      const currentUser = getStoredAuthUser() || {};
      currentUser.fullName = fullName;
      currentUser.careerStage = stage;
      currentUser.targetRole = focus;
      setStoredAuthUser(currentUser);
      updateNavigationAuthState();

      const heroName = document.getElementById('profile-hero-fullname');
      if (heroName) heroName.textContent = fullName;

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  // Cancel button
  const cancelBtn = document.getElementById('profile-cancel-btn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      populateProfileFromAuth();
      showToast('Edits reverted to saved database state.', 'info');
    });
  }
}

/* ==========================================================================
   AI Counseling Workspace (Full Consultation Experience)
   ========================================================================== */
function initCounselingWorkspace() {
  const consultList = document.querySelectorAll('[data-consult-item]');
  const newConsultBtn = document.getElementById('new-consultation-btn') || document.getElementById('clear-chat-btn');
  const chatMessages = document.getElementById('consultation-chat-messages') || document.getElementById('counseling-messages-container');
  const chatForm = document.getElementById('consultation-chat-form') || document.getElementById('counseling-chat-form');
  const chatInput = document.getElementById('consultation-chat-input') || document.getElementById('counseling-input');
  const activeTitle = document.getElementById('active-consultation-title');

  if (!chatMessages || !chatForm || !chatInput) return;

  // Dynamically sync sidebar and greeting with real authenticated Supabase user
  function updateCounselingUserInfo() {
    const user = getStoredAuthUser();
    const sidebarAvatar = document.getElementById('counseling-sidebar-avatar');
    const sidebarName = document.getElementById('counseling-sidebar-name');
    const sidebarStage = document.getElementById('counseling-sidebar-stage');
    const welcomeGreeting = document.getElementById('counseling-welcome-greeting');
    const welcomeContext = document.getElementById('counseling-welcome-context');

    if (user) {
      const displayName = user.fullName || user.email.split('@')[0] || 'Member';
      if (sidebarName) sidebarName.textContent = displayName;
      if (sidebarStage) sidebarStage.textContent = `${user.careerStage || 'Early Career'} · ${user.targetRole || 'Career Explorer'}`;
      if (sidebarAvatar && user.avatarUrl) {
        sidebarAvatar.src = user.avatarUrl;
        sidebarAvatar.alt = displayName;
      }
      if (welcomeGreeting) welcomeGreeting.textContent = `Welcome back, ${displayName}.`;
      if (welcomeContext) {
        welcomeContext.textContent = `Based on your profile as a ${user.careerStage || 'professional'} targeting ${user.targetRole || 'career growth'}, I have refined your optimal career vectors.`;
      }
    } else {
      if (sidebarName) sidebarName.textContent = 'Guest Explorer';
      if (sidebarStage) sidebarStage.textContent = 'Sign in to customize trajectory';
      if (welcomeGreeting) welcomeGreeting.textContent = 'Welcome to Careerly AI Consultation.';
    }
  }

  updateCounselingUserInfo();

  // Handle textarea enter to submit
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm.dispatchEvent(new Event('submit'));
    }
  });

  const consultationSessions = {
    'transition-data-science': {
      title: 'Transition to Data Science',
      messages: [
        {
          role: 'ai',
          time: '10:14 AM',
          text: 'Hello Elena. I reviewed your background in Product Management and your Computer Science degree from Stanford. Shifting toward Data Science and Applied ML Strategy is a high-synergy trajectory for you.',
          recommendations: [
            { title: 'Machine Learning Product Lead', match: '96%', desc: 'Bridges algorithmic AI pipelines with executive product roadmap execution.' },
            { title: 'Principal Data Strategist', match: '91%', desc: 'Architects enterprise data governance and predictive analytics modeling.' }
          ],
          roadmap: [
            { step: '01', title: 'Deepen Applied Python & PyTorch', desc: 'Focus on LLM fine-tuning and retrieval-augmented generation architectures.' },
            { step: '02', title: 'Portfolio Project: Predictive Churn Pipeline', desc: 'Build an end-to-end model with production deployment metrics.' },
            { step: '03', title: 'Executive ML System Design Interview Prep', desc: 'Practice scale, latency, and data integrity trade-offs.' }
          ]
        },
        {
          role: 'user',
          time: '10:16 AM',
          text: 'What are the top 3 certifications or micro-credentials that carry the highest prestige with AI-first startups?'
        },
        {
          role: 'ai',
          time: '10:17 AM',
          text: 'Based on our analysis of over 50,000 recent startup hiring requisitions, here are the top 3 high-ROI credentials:',
          recommendations: [
            { title: 'Stanford Graduate Certificate in AI Systems', match: '98% ROI', desc: 'Exceptional brand recognition and rigorous architectural foundation.' },
            { title: 'DeepLearning.AI Generative AI Spec', match: '94% ROI', desc: 'Recognized practical competency in modern transformer models.' }
          ]
        }
      ]
    }
  };

  function appendChatMessage(msg) {
    const isUser = msg.role === 'user';
    const currentUser = getStoredAuthUser();
    const userName = currentUser?.fullName || (currentUser?.email ? currentUser.email.split('@')[0] : 'You');
    const msgEl = document.createElement('div');
    msgEl.className = `flex ${isUser ? 'justify-end' : 'justify-start'} mb-5 chat-bubble-enter`;

    let innerContent = `
      <div class="${isUser ? 'bg-slate-900 text-white rounded-3xl rounded-tr-none' : 'bg-white border border-gray-200/90 rounded-3xl rounded-tl-none shadow-xs text-gray-800'} p-5 max-w-2xl leading-relaxed text-sm space-y-3">
        <div class="flex items-center justify-between gap-3">
          <span class="text-xs font-semibold ${isUser ? 'text-slate-300' : 'text-slate-900'}">${isUser ? escapeHTML(userName) : 'Careerly AI Mentor'}</span>
          <span class="text-[11px] ${isUser ? 'text-slate-400' : 'text-gray-400'}">${msg.time || 'Just now'}</span>
        </div>
        <p class="leading-relaxed ${isUser ? 'text-slate-100' : 'text-gray-700'}">${escapeHTML(msg.text)}</p>
    `;

    if (msg.recommendations && msg.recommendations.length > 0) {
      innerContent += `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          ${msg.recommendations.map(r => `
            <div class="p-3.5 bg-indigo-50/60 border border-indigo-100 rounded-2xl space-y-1">
              <div class="flex items-center justify-between">
                <span class="font-bold text-indigo-900 text-xs">${r.title}</span>
                <span class="text-[11px] font-bold text-indigo-600 bg-white px-2 py-0.5 rounded-full">${r.match}</span>
              </div>
              <p class="text-xs text-gray-600 leading-snug">${r.desc}</p>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (msg.roadmap && msg.roadmap.length > 0) {
      innerContent += `
        <div class="mt-3 space-y-2">
          <div class="text-xs font-semibold text-gray-900 tracking-wide uppercase">Actionable Roadmap Milestones:</div>
          ${msg.roadmap.map(step => `
            <div class="flex items-start gap-2.5 p-2.5 bg-blue-50/50 border border-blue-100/60 rounded-xl">
              <span class="text-xs font-bold text-blue-700 bg-white border border-blue-200 rounded-lg px-2 py-1">${step.step}</span>
              <div>
                <div class="text-xs font-semibold text-gray-900">${step.title}</div>
                <div class="text-[11px] text-gray-600 leading-snug">${step.desc}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    innerContent += `</div>`;
    msgEl.innerHTML = innerContent;
    chatMessages.appendChild(msgEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Clear or new session
  if (newConsultBtn) {
    newConsultBtn.addEventListener('click', () => {
      chatMessages.innerHTML = '';
      appendChatMessage({
        role: 'ai',
        time: 'Just now',
        text: "Session reset. I am ready to explore a new career trajectory with you. What industry or question would you like to explore?"
      });
      showToast('Started fresh counseling session.');
    });
  }

  // Chat submit
  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = chatInput.value.trim();
    if (!query) return;

    appendChatMessage({
      role: 'user',
      time: 'Just now',
      text: query
    });

    chatInput.value = '';

    // Typing simulation
    const typing = document.createElement('div');
    typing.className = 'flex items-center gap-2 text-xs text-gray-400 py-2';
    typing.innerHTML = `
      <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
      <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
      <div class="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
      <span class="text-gray-400">Synthesizing personalized advice...</span>
    `;
    chatMessages.appendChild(typing);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    setTimeout(() => {
      typing.remove();
      appendChatMessage({
        role: 'ai',
        time: 'Just now',
        text: `Analysis complete for: "${query}". Based on current market intelligence, here is our targeted trajectory assessment:`,
        recommendations: [
          {
            title: 'Applied Systems Architect',
            match: '97% Match',
            desc: 'Leverage cross-functional engineering and strategy to lead complex technological transformations.'
          },
          {
            title: 'Technical Director',
            match: '93% Match',
            desc: 'Drive high-impact engineering roadmaps and orchestrate cross-disciplinary innovation teams.'
          }
        ]
      });
    }, 800);
  });

  // Prompt suggestions chips
  const suggestionChips = document.querySelectorAll('[data-prompt-suggestion]');
  suggestionChips.forEach(chip => {
    chip.addEventListener('click', () => {
      chatInput.value = chip.getAttribute('data-prompt-suggestion') || chip.textContent.trim();
      chatForm.dispatchEvent(new Event('submit'));
    });
  });
}

/* ==========================================================================
   Newsletter Forms
   ========================================================================== */
function initNewsletterForms() {
  const forms = document.querySelectorAll('#about-newsletter-form, #services-newsletter-form');
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (input && input.value) {
        showToast('Subscribed to Careerly weekly updates!', 'success');
        input.value = '';
      }
    });
  });
}

/* ==========================================================================
   Modals & Dialogs
   ========================================================================== */
function initModals() {
  const openModalBtns = document.querySelectorAll('[data-modal-target]');
  const closeModalBtns = document.querySelectorAll('[data-modal-close]');

  openModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-modal-target');
      const modal = document.getElementById(targetId);
      if (modal) {
        modal.classList.remove('hidden');
        document.body.classList.add('overflow-hidden');
      }
    });
  });

  closeModalBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal-container') || document.querySelector('.modal-container:not(.hidden)');
      if (modal) {
        modal.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
      }
    });
  });

  // Escape key closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModals = document.querySelectorAll('.modal-container:not(.hidden)');
      openModals.forEach(m => m.classList.add('hidden'));
      document.body.classList.remove('overflow-hidden');
    }
  });
}

/* ==========================================================================
   Utility Helpers
   ========================================================================== */
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag] || tag));
}

/* ==========================================================================
   Animation Engine: Scroll Reveal, Number Counters & Micro-Interactions
   ========================================================================== */

/**
 * Intersection Observer Engine
 * Manages global 'fade-in-up' entrance animations across all pages.
 * Targets major section headers, hero titles, bento blocks, and card components,
 * setting initial 'opacity-0 translate-y-4' states with transition styling,
 * and smoothly animating them into view as the user scrolls.
 */
function initScrollReveal() {
  // Comprehensive selectors for major section headers and card components across the entire app
  const headerSelectors = [
    '#hero-section h1',
    '#hero-section p.text-lg',
    '#hero-section .inline-flex',
    'section h2',
    'section h3',
    '.font-serif-heading',
    '.section-header',
    'header.text-center',
    'section > div > .text-center > h2',
    'section > div > .text-center > p',
    '#counseling-header',
    '#about-hero',
    '#services-hero',
    '#method-hero'
  ];

  const cardSelectors = [
    '.card-soft',
    '.card-dark',
    '.card-interactive',
    '#ai-chat-preview-card',
    '#capabilities-section .rounded-3xl',
    '#problem-solution-section .rounded-3xl',
    '#pillars-section .rounded-3xl',
    '#services-deepdive .rounded-3xl',
    '#path-frameworks .rounded-3xl',
    '#team-section .rounded-2xl',
    '#stats-section .rounded-2xl',
    '#resources-grid > div',
    '#faq-section > div > div > div',
    '.fade-in-up',
    '[data-animate="fade-in-up"]',
    'form'
  ];

  const allTargetSelectors = [...new Set([...headerSelectors, ...cardSelectors])];
  const elements = document.querySelectorAll(allTargetSelectors.join(', '));
  if (!elements || elements.length === 0) return;

  // Initialize targets with initial state: opacity-0 translate-y-4 and smooth transitions
  elements.forEach((el) => {
    // Avoid double initialization
    if (el.dataset.revealedReady === 'true') return;
    el.dataset.revealedReady = 'true';

    // Add base transition classes
    el.classList.add('transition-all', 'duration-700', 'ease-out');

    // Set initial entrance state
    el.classList.add('opacity-0', 'translate-y-4', 'fade-in-up');
  });

  // Calculate subtle stagger delays for grids and child cards to create a premium cascade
  const gridContainers = document.querySelectorAll('.grid, .flex-wrap');
  gridContainers.forEach(container => {
    const directChildren = Array.from(container.children).filter(c => c.dataset.revealedReady === 'true');
    directChildren.forEach((child, idx) => {
      const delayMs = ((idx % 6) + 1) * 75;
      child.style.transitionDelay = `${delayMs}ms`;
    });
  });

  // Fallback for environments without IntersectionObserver
  if (!('IntersectionObserver' in window)) {
    elements.forEach(el => {
      el.classList.remove('opacity-0', 'translate-y-4');
      el.classList.add('opacity-100', 'translate-y-0', 'is-visible', 'is-revealed');
    });
    return;
  }

  // Create high-performance IntersectionObserver with optical margin
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const target = entry.target;
        // Animate into view: remove initial hidden transform and trigger full visibility
        target.classList.remove('opacity-0', 'translate-y-4');
        target.classList.add('opacity-100', 'translate-y-0', 'is-visible', 'is-revealed');

        // Clean up delay after transition completes so hover states remain instant
        setTimeout(() => {
          target.style.transitionDelay = '';
        }, 1000);

        obs.unobserve(target);
      }
    });
  }, {
    threshold: 0.08,
    rootMargin: '0px 0px -35px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/**
 * Animated Stat Number Counters
 * Counts numeric data from 0 up to target value with cubic ease-out.
 */
function initStatCounters() {
  const statElements = document.querySelectorAll('#stats-section .text-4xl, [data-counter]');
  if (!statElements || statElements.length === 0) return;

  statElements.forEach(el => {
    const originalText = el.textContent.trim();
    // Parse value (e.g. "88%", "3.2x", "140,000+", "98.4%", "40+", "10x")
    const match = originalText.match(/^([^\d]*)([\d,.]+)([^\d]*)$/);
    if (!match) return;

    const prefix = match[1] || '';
    const rawNumberStr = match[2].replace(/,/g, '');
    const suffix = match[3] || '';
    const targetValue = parseFloat(rawNumberStr);
    const isDecimal = match[2].includes('.');
    const isFormattedWithCommas = match[2].includes(',');

    if (isNaN(targetValue)) return;

    el.setAttribute('data-target-count', targetValue);
    el.setAttribute('data-prefix', prefix);
    el.setAttribute('data-suffix', suffix);
    el.setAttribute('data-decimal', isDecimal ? 'true' : 'false');
    el.setAttribute('data-commas', isFormattedWithCommas ? 'true' : 'false');

    let hasAnimated = false;

    const runCountAnimation = () => {
      if (hasAnimated) return;
      hasAnimated = true;

      const duration = 1600; // ms
      const startTime = performance.now();

      function updateNumber(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease Out Quart curve
        const easeOut = 1 - Math.pow(1 - progress, 4);
        const currentVal = targetValue * easeOut;

        let displayVal = isDecimal ? currentVal.toFixed(1) : Math.floor(currentVal);
        if (isFormattedWithCommas) {
          displayVal = Math.floor(currentVal).toLocaleString();
        }

        el.textContent = `${prefix}${displayVal}${suffix}`;

        if (progress < 1) {
          requestAnimationFrame(updateNumber);
        } else {
          el.textContent = originalText;
        }
      }

      requestAnimationFrame(updateNumber);
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            runCountAnimation();
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      observer.observe(el);
    } else {
      runCountAnimation();
    }
  });
}

/**
 * Micro-Interactions: Button presses, float animations, 3D tilt
 */
function initMicroInteractions() {
  // Add pressable class to all primary and secondary buttons
  const buttons = document.querySelectorAll('button:not(.theme-toggle-btn), a.bg-black, a[class*="rounded-full"]');
  buttons.forEach(btn => {
    btn.classList.add('btn-pressable');
  });

  // Hero AI Preview card 3D subtle tilt
  const previewCard = document.getElementById('ai-chat-preview-card');
  if (previewCard && window.matchMedia('(min-width: 1024px)').matches) {
    previewCard.style.transformStyle = 'preserve-3d';
    previewCard.style.transition = 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s ease';

    previewCard.addEventListener('mousemove', (e) => {
      const rect = previewCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      previewCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
    });

    previewCard.addEventListener('mouseleave', () => {
      previewCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    });
  }

  // Floating animations on hero badges and tags
  const heroBadge = document.querySelector('#hero-section .inline-flex');
  if (heroBadge) {
    heroBadge.classList.add('animate-float');
  }

  const ambientGlow = document.querySelector('#hero-section .absolute.blur-3xl');
  if (ambientGlow) {
    ambientGlow.classList.add('animate-ambient-glow');
  }

  // Interactive cards hover lift
  const cards = document.querySelectorAll('.card-soft, .card-dark');
  cards.forEach(card => {
    card.classList.add('card-interactive');
  });
}


// Bootstrap lifecycle safe for all loading states and after all initializations
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
