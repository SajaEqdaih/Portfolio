/* ================================================================
   MAHMOUD PHOTOGRAPHY — script.js
   Vanilla JavaScript — No frameworks used
   ================================================================ */

'use strict';

/* ----------------------------------------------------------------
   LANGUAGE SYSTEM
   ----------------------------------------------------------------
   All translatable elements use data-ar and data-en attributes.
   setLang() reads those attributes and applies the correct text.
   Selected language is saved to localStorage.
   ---------------------------------------------------------------- */

/**
 * Apply a language to the entire page.
 * @param {'ar'|'en'} lang - Language code
 */
function setLang(lang) {
  const isAr = lang === 'ar';

  // 1. Update <html> attributes for direction and language
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', isAr ? 'rtl' : 'ltr');
  document.body.setAttribute('dir', isAr ? 'rtl' : 'ltr');

  // 2. Toggle font class on body
  document.body.classList.toggle('lang-en', !isAr);

  // 3. Update all translatable elements
  document.querySelectorAll('[data-ar][data-en]').forEach(function(el) {
    el.textContent = isAr ? el.dataset.ar : el.dataset.en;
  });

  // 4. Update language toggle button active states
  document.getElementById('btnAr').classList.toggle('active', isAr);
  document.getElementById('btnEn').classList.toggle('active', !isAr);

  // 5. Update page title
  document.title = isAr
    ? 'محمود — مصور فوتوغرافي وصانع محتوى بصري'
    : 'MAHMOUD Photography — Photographer & Visual Storyteller';

  // 6. Update meta description
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', isAr
      ? 'محمود — مصور فوتوغرافي وصانع محتوى بصري في عُمان والخليج'
      : 'Mahmoud — Professional Photographer & Visual Storyteller in Oman and the Gulf'
    );
  }

  // 7. Save selected language to localStorage
  try { localStorage.setItem('mahmoud_lang', lang); } catch(e) {}
}

/**
 * Load the saved language from localStorage on page load.
 * Defaults to Arabic.
 */
function initLang() {
  var saved = 'ar';
  try { saved = localStorage.getItem('mahmoud_lang') || 'ar'; } catch(e) {}
  setLang(saved);
}


/* ----------------------------------------------------------------
   NAVIGATION
   ---------------------------------------------------------------- */

var navbar    = document.getElementById('navbar');
var hamburger = document.getElementById('hamburger');
var mobileMenu= document.getElementById('mobileMenu');

/**
 * Add "scrolled" class to navbar when user scrolls past 60px.
 * This triggers the opaque background and shadow.
 */
window.addEventListener('scroll', function() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

/**
 * Toggle mobile menu open/close.
 */
hamburger.addEventListener('click', function() {
  var isOpen = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

/**
 * Close mobile menu (called from onclick in HTML anchor tags).
 */
function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', false);
}

/**
 * Close mobile menu when clicking outside of it.
 */
document.addEventListener('click', function(e) {
  if (!navbar.contains(e.target)) {
    closeMobileMenu();
  }
});


/* ----------------------------------------------------------------
   PORTFOLIO FILTER
   ----------------------------------------------------------------
   Clicking a filter button shows only items matching the
   data-category attribute. "all" shows everything.
   ---------------------------------------------------------------- */

var filterButtons = document.querySelectorAll('.filter-btn');
var galleryItems  = document.querySelectorAll('.gallery-item');

filterButtons.forEach(function(btn) {
  btn.addEventListener('click', function() {
    var filter = this.dataset.filter;

    // Update active button
    filterButtons.forEach(function(b) { b.classList.remove('active'); });
    this.classList.add('active');

    // Show/hide gallery items with a smooth transition
    galleryItems.forEach(function(item) {
      var category = item.dataset.category;
      var matches  = (filter === 'all') || (category === filter);

      if (matches) {
        item.classList.remove('hidden');
        // Animate in
        item.style.opacity = '0';
        item.style.transform = 'scale(0.96)';
        setTimeout(function() {
          item.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
        }, 20);
      } else {
        item.classList.add('hidden');
        item.style.opacity = '';
        item.style.transform = '';
        item.style.transition = '';
      }
    });
  });
});


/* ----------------------------------------------------------------
   LIGHTBOX
   ----------------------------------------------------------------
   Clicking any gallery image opens the lightbox with that image.
   Arrow keys and buttons navigate between visible images.
   ---------------------------------------------------------------- */

var lightbox     = document.getElementById('lightbox');
var lightboxImg  = document.getElementById('lightboxImg');
var lightboxClose= document.getElementById('lightboxClose');
var lightboxPrev = document.getElementById('lightboxPrev');
var lightboxNext = document.getElementById('lightboxNext');

var currentLightboxIndex = 0;
var visibleImages = [];

/**
 * Build the list of currently-visible gallery images.
 */
function getVisibleImages() {
  visibleImages = [];
  document.querySelectorAll('.gallery-item:not(.hidden) img').forEach(function(img) {
    visibleImages.push(img.src);
  });
}

/**
 * Open the lightbox showing a specific image by index.
 */
function openLightbox(index) {
  getVisibleImages();
  currentLightboxIndex = index;
  lightboxImg.src = visibleImages[index];
  lightboxImg.alt = 'Photo ' + (index + 1);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
  updateLightboxArrows();
}

/**
 * Close the lightbox.
 */
function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
  lightboxImg.src = '';
}

/**
 * Navigate to the previous or next image.
 */
function navigateLightbox(direction) {
  currentLightboxIndex += direction;
  if (currentLightboxIndex < 0) currentLightboxIndex = visibleImages.length - 1;
  if (currentLightboxIndex >= visibleImages.length) currentLightboxIndex = 0;
  lightboxImg.src = visibleImages[currentLightboxIndex];
  updateLightboxArrows();
}

/**
 * Show/hide prev/next arrows if only 1 image.
 */
function updateLightboxArrows() {
  var show = visibleImages.length > 1;
  lightboxPrev.style.display = show ? '' : 'none';
  lightboxNext.style.display = show ? '' : 'none';
}

// Attach click events to gallery items
galleryItems.forEach(function(item, index) {
  item.addEventListener('click', function() {
    // Get the index among VISIBLE items
    var visibleItems = Array.from(document.querySelectorAll('.gallery-item:not(.hidden)'));
    var visibleIndex = visibleItems.indexOf(this);
    if (visibleIndex >= 0) openLightbox(visibleIndex);
  });
});

lightboxClose.addEventListener('click', closeLightbox);
lightboxPrev.addEventListener('click', function() { navigateLightbox(-1); });
lightboxNext.addEventListener('click', function() { navigateLightbox(1); });

// Close lightbox when clicking the dark backdrop
lightbox.addEventListener('click', function(e) {
  if (e.target === lightbox) closeLightbox();
});

// Keyboard navigation
document.addEventListener('keydown', function(e) {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')     closeLightbox();
  if (e.key === 'ArrowLeft')  navigateLightbox(-1);
  if (e.key === 'ArrowRight') navigateLightbox(1);
});


/* ----------------------------------------------------------------
   CONTACT FORM
   ----------------------------------------------------------------
   Simple client-side validation and WhatsApp redirect.
   Replace this with a real backend or service (Formspree, etc.)
   ---------------------------------------------------------------- */

/**
 * Handle form submission.
 * Validates fields, then opens WhatsApp with the form content.
 * To connect a real backend, replace the body of this function.
 */
function submitForm() {
  var lang    = document.documentElement.getAttribute('lang') || 'ar';
  var isAr    = lang === 'ar';

  var name    = document.getElementById('formName').value.trim();
  var phone   = document.getElementById('formPhone').value.trim();
  var email   = document.getElementById('formEmail').value.trim();
  var message = document.getElementById('formMessage').value.trim();

  // Validation messages
  var errName = isAr ? 'الرجاء إدخال اسمك.' : 'Please enter your name.';
  var errMsg  = isAr ? 'الرجاء كتابة رسالتك.' : 'Please enter your message.';

  if (!name) {
    alert(errName);
    document.getElementById('formName').focus();
    return;
  }

  if (!message) {
    alert(errMsg);
    document.getElementById('formMessage').focus();
    return;
  }

  // Build WhatsApp message
  var waText = isAr
    ? 'مرحباً محمود،\n\nالاسم: ' + name
      + '\nرقم الهاتف: ' + (phone || '—')
      + '\nالبريد الإلكتروني: ' + (email || '—')
      + '\n\nالرسالة:\n' + message
    : 'Hello Mahmoud,\n\nName: ' + name
      + '\nPhone: ' + (phone || '—')
      + '\nEmail: ' + (email || '—')
      + '\n\nMessage:\n' + message;

  // Open WhatsApp with pre-filled message
  var waURL = 'https://wa.me/970597054487?text=' + encodeURIComponent(waText);
  window.open(waURL, '_blank', 'noopener,noreferrer');

  // Show success message
  var successEl = document.getElementById('formSuccess');
  successEl.style.display = 'block';

  // Clear form
  document.getElementById('formName').value    = '';
  document.getElementById('formPhone').value   = '';
  document.getElementById('formEmail').value   = '';
  document.getElementById('formMessage').value = '';

  // Hide success message after 5 seconds
  setTimeout(function() {
    successEl.style.display = 'none';
  }, 5000);
}


/* ----------------------------------------------------------------
   SCROLL REVEAL ANIMATION
   ----------------------------------------------------------------
   Adds "visible" class to elements with class "reveal" when they
   enter the viewport. Used for soft fade-in on scroll.
   ---------------------------------------------------------------- */

function initScrollReveal() {
  var revealEls = document.querySelectorAll(
    '.feature-card, .service-card, .stat, .about-text, .section-header, ' +
    '.insta-item, .contact-item, .gallery-item'
  );

  revealEls.forEach(function(el) {
    el.classList.add('reveal');
  });

  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(function(el) {
    observer.observe(el);
  });
}


/* ----------------------------------------------------------------
   SMOOTH SCROLLING FOR ANCHOR LINKS
   ---------------------------------------------------------------- */

document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
  anchor.addEventListener('click', function(e) {
    var target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    var offset = 72; // navbar height
    var top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: top, behavior: 'smooth' });
  });
});


/* ----------------------------------------------------------------
   ACTIVE NAV LINK HIGHLIGHT ON SCROLL
   ---------------------------------------------------------------- */

function initActiveNav() {
  var sections = document.querySelectorAll('section[id], footer[id]');
  var navAnchors = document.querySelectorAll('.nav-links a, .mobile-menu a');

  window.addEventListener('scroll', function() {
    var scrollPos = window.scrollY + 80;

    sections.forEach(function(section) {
      var top    = section.offsetTop;
      var height = section.offsetHeight;
      var id     = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navAnchors.forEach(function(a) {
          var href = a.getAttribute('href').replace('#', '');
          a.classList.toggle('nav-active', href === id);
        });
      }
    });
  }, { passive: true });
}


/* ----------------------------------------------------------------
   INIT — Run everything on DOM ready
   ---------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', function() {
  initLang();           // Apply saved language preference
  initScrollReveal();   // Start IntersectionObserver for reveal animations
  initActiveNav();      // Highlight active nav link on scroll

  // Trigger scroll check in case page loads mid-scroll
  window.dispatchEvent(new Event('scroll'));
});
