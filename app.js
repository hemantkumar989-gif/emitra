/**
 * Hemant E-Mitra & Mobile Store - Application Scripts 2026
 * Bento Grid, Dynamic Status, Search, Rate Tabs & WhatsApp Generator
 */

document.addEventListener('DOMContentLoaded', () => {
  initLanguagePersistence();
  initStoreStatus();
  initMobileMenu();
  updateFooterYear();
  initSearchInput();
});

// 0. Bilingual Language Persistence (Hindi <-> English across all pages)
function setSiteLang(lang) {
  try {
    localStorage.setItem('hemant_site_lang', lang);
  } catch (e) {}
}

function initLanguagePersistence() {
  const currentLang = document.documentElement.lang === 'en' ? 'en' : 'hi';
  try {
    localStorage.setItem('hemant_site_lang', currentLang);
  } catch (e) {}

  // Ensure any dynamic internal links on English pages stay on -en versions
  if (currentLang === 'en') {
    const pageMap = {
      'index.html': 'en.html',
      'services.html': 'services-en.html',
      'forms.html': 'forms-en.html',
      'documents.html': 'documents-en.html',
      'about.html': 'about-en.html',
      'contact.html': 'contact-en.html'
    };
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.dataset.langSwitch === 'true') return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('tel:') || href.startsWith('mailto:') || href.startsWith('#')) return;
      const [base, hash] = href.split('#');
      if (pageMap[base]) {
        link.setAttribute('href', pageMap[base] + (hash ? '#' + hash : ''));
      }
    });
  }
}

// 1. Dynamic Store Open / Closed Status (9:00 AM to 9:00 PM IST)
function initStoreStatus() {
  const statusEl = document.getElementById('store-status');
  if (!statusEl) return;

  const now = new Date();
  const options = { timeZone: 'Asia/Kolkata', hour12: false, hour: 'numeric', minute: 'numeric' };
  const istTimeStr = now.toLocaleTimeString('en-US', options);
  const [hourStr, minuteStr] = istTimeStr.split(':');
  const currentHour = parseInt(hourStr, 10);
  const currentMinute = parseInt(minuteStr, 10);

  const totalMinutes = currentHour * 60 + currentMinute;
  const openTime = 9 * 60;   // 9:00 AM
  const closeTime = 21 * 60; // 9:00 PM

  const isHindi = document.documentElement.lang === 'hi';

  if (totalMinutes >= openTime && totalMinutes <= closeTime) {
    statusEl.innerHTML = isHindi ? 'दुकान खुली है (9:00 AM - 9:00 PM)' : 'Store Open (9:00 AM - 9:00 PM)';
  } else {
    statusEl.innerHTML = isHindi ? 'दुकान बंद है (सुबह 9:00 बजे खुलेगी)' : 'Store Closed (Opens at 9:00 AM)';
    const badge = statusEl.closest('span');
    if (badge) {
      badge.classList.remove('bg-emerald-500/15', 'text-emerald-400', 'border-emerald-500/30');
      badge.classList.add('bg-amber-500/20', 'text-amber-400', 'border-amber-500/40');
      const dot = badge.querySelector('.bg-emerald-400');
      if (dot) {
        dot.classList.remove('bg-emerald-400');
        dot.classList.add('bg-amber-400');
      }
    }
  }
}

// 2. Mobile Menu Toggle
function initMobileMenu() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIcon = document.getElementById('menu-icon');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  if (!menuBtn || !mobileMenu) return;

  menuBtn.addEventListener('click', () => {
    const isExpanded = !mobileMenu.classList.contains('hidden');
    if (isExpanded) {
      mobileMenu.classList.add('hidden');
      if (menuIcon) menuIcon.classList.replace('fa-xmark', 'fa-bars');
    } else {
      mobileMenu.classList.remove('hidden');
      if (menuIcon) menuIcon.classList.replace('fa-bars', 'fa-xmark');
    }
  });

  mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      if (menuIcon) menuIcon.classList.replace('fa-xmark', 'fa-bars');
    });
  });
}

// 3. Quick Filter Helper from Hero Tags
function quickFilter(type) {
  const map = {
    'jan-aadhaar': { tab: 'tab-jan-aadhaar', scrollId: 'checklist-section' },
    'pension': { tab: 'tab-pension', scrollId: 'checklist-section' },
    'mobile-accessories': { tab: null, scrollId: 'mobile-section' },
    'pan-card': { tab: 'tab-pan', scrollId: 'checklist-section' },
    'money-transfer': { tab: null, scrollId: 'services-bento' }
  };

  const target = map[type];
  if (target) {
    if (target.tab) {
      showDocTab(target.tab);
    }
    const element = document.getElementById(target.scrollId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

// 4. Hero Live Search
function handleHeroSearch() {
  const input = document.getElementById('hero-service-search');
  if (!input) return;

  const query = input.value.trim().toLowerCase();
  if (!query) {
    showToast('कृपया खोजने के लिए शब्द लिखें (Please enter a search term)');
    return;
  }

  const cards = document.querySelectorAll('.bento-card');
  let firstMatch = null;
  let matchCount = 0;

  cards.forEach(card => {
    const text = card.textContent.toLowerCase();
    if (text.includes(query)) {
      card.classList.remove('opacity-40');
      card.classList.add('ring-2', 'ring-amber-500');
      matchCount++;
      if (!firstMatch) firstMatch = card;
    } else {
      card.classList.remove('ring-2', 'ring-amber-500');
      card.classList.add('opacity-40');
    }
  });

  if (firstMatch) {
    firstMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast(`${matchCount} परिणाम मिले (${matchCount} results found)`);
  } else {
    showToast('माफ कीजिए, कोई सीधा परिणाम नहीं मिला। कृपया सीधे संपर्क करें।');
    cards.forEach(card => card.classList.remove('opacity-40', 'ring-2', 'ring-amber-500'));
  }
}

function initSearchInput() {
  const input = document.getElementById('hero-service-search');
  if (input) {
    input.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') {
        handleHeroSearch();
      } else if (input.value.trim() === '') {
        document.querySelectorAll('.bento-card').forEach(card => {
          card.classList.remove('opacity-40', 'ring-2', 'ring-amber-500');
        });
      }
    });
  }
}

// 5. Documents Checklist Tab Switcher
function showDocTab(tabId) {
  const contents = document.querySelectorAll('.doc-tab-content');
  const buttons = document.querySelectorAll('.doc-tab-btn');

  contents.forEach(content => {
    content.classList.add('hidden');
    content.classList.remove('animate-fade-in');
  });

  buttons.forEach(btn => {
    btn.classList.remove('active', 'bg-slate-900', 'text-white');
    btn.classList.add('bg-white', 'text-slate-700', 'border-slate-200');
  });

  const targetContent = document.getElementById(tabId);
  if (targetContent) {
    targetContent.classList.remove('hidden');
    targetContent.classList.add('animate-fade-in');
  }

  const activeBtn = Array.from(buttons).find(b => b.getAttribute('onclick')?.includes(`'${tabId}'`));
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.classList.remove('bg-white', 'text-slate-700', 'border-slate-200');
  }
}

function openChecklist(type) {
  const map = {
    'jan-aadhaar': 'tab-jan-aadhaar',
    'caste-domicile': 'tab-caste-domicile',
    'pension': 'tab-pension',
    'ration-card': 'tab-ration',
  };
  const targetId = map[type];
  if (targetId) {
    showDocTab(targetId);
    const sec = document.getElementById('checklist-section');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// 6. Rate Card Category Switcher
function showRateCategory(cat) {
  const tables = document.querySelectorAll('.rate-category-table');
  const buttons = document.querySelectorAll('.rate-tab-btn');

  tables.forEach(t => t.classList.add('hidden'));
  buttons.forEach(b => b.classList.remove('active'));

  const targetTable = document.getElementById(`rate-cat-${cat}`);
  if (targetTable) {
    targetTable.classList.remove('hidden');
    targetTable.classList.add('animate-fade-in');
  }

  const activeBtn = Array.from(buttons).find(b => b.getAttribute('onclick')?.includes(`'${cat}'`));
  if (activeBtn) activeBtn.classList.add('active');
}

// 7. Contact Form WhatsApp Message Generator
function handleInquirySubmit(event) {
  event.preventDefault();

  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const service = document.getElementById('cust-service').value.trim();
  const message = document.getElementById('cust-message').value.trim();

  if (!name || !phone || !service) {
    showToast('कृपया सभी जरूरी फ़ील्ड भरें!');
    return;
  }

  const isHindi = document.documentElement.lang === 'hi';
  let text = isHindi ? `*नमस्ते हेमंत जी (Hemant E-Mitra & Mobile)*,\n\n` : `*Hello Hemant Ji (Hemant E-Mitra & Mobile)*,\n\n`;
  text += isHindi ? `नाम: *${name}*\n` : `Name: *${name}*\n`;
  text += isHindi ? `मोबाइल नंबर: *${phone}*\n` : `Phone: *${phone}*\n`;
  text += isHindi ? `आवश्यक सेवा: *${service}*\n` : `Service: *${service}*\n`;
  if (message) {
    text += isHindi ? `विवरण: _${message}_\n\n` : `Details: _${message}_\n\n`;
  } else {
    text += `\n`;
  }
  text += isHindi ? `कृपया प्रक्रिया एवं शुल्क की जानकारी दें। धन्यवाद!` : `Please share details, fees and procedure. Thank you!`;

  const encoded = encodeURIComponent(text);
  window.open(`https://wa.me/919829611435?text=${encoded}`, '_blank');
  showToast(isHindi ? 'व्हाट्सएप चैट खोली जा रही है...' : 'Opening WhatsApp...');
  document.getElementById('inquiry-form').reset();
}

// 8. Copy Contact Number
function copyNumber() {
  navigator.clipboard.writeText('+919829611435').then(() => {
    const textEl = document.getElementById('copy-btn-text');
    if (textEl) textEl.textContent = 'Copied!';
    showToast('नंबर कॉपी हो गया: 9829611435');
    setTimeout(() => {
      if (textEl) textEl.textContent = 'कॉपी';
    }, 2500);
  });
}

// 9. Toast Notification
function showToast(msg) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = msg;
  toast.classList.remove('opacity-0', 'pointer-events-none');
  toast.classList.add('opacity-100');

  setTimeout(() => {
    toast.classList.remove('opacity-100');
    toast.classList.add('opacity-0', 'pointer-events-none');
  }, 3000);
}

// 10. Footer Year
function updateFooterYear() {
  const yearEl = document.getElementById('current-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}
