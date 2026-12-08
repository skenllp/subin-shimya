/* -----------------------------------------------------------------
   SUBIN & SHIMYA — Gallery album interactions + lightbox + blessings
   ----------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  /* ---- Scrapbook reveal ---- */
  const albumPhotos = document.querySelectorAll('.album-photo');

  albumPhotos.forEach((photo) => {
    const rot = photo.getAttribute('data-rot') || '0';
    photo.style.setProperty('--rot', rot + 'deg');
  });

  if (albumPhotos.length && 'IntersectionObserver' in window) {
    const albumObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.18
      }
    );

    albumPhotos.forEach((photo) => albumObserver.observe(photo));
  } else {
    albumPhotos.forEach((photo) => photo.classList.add('is-in'));
  }

  /* ---- Lightbox ---- */
  const frames = document.querySelectorAll('.album-frame');
  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  if (frames.length && lightboxModal && lightboxImg) {
    frames.forEach((frame) => {
      const img = frame.querySelector('img');
      if (!img) return;

      frame.addEventListener('click', () => {
        lightboxImg.src = img.currentSrc || img.src;
        lightboxImg.alt = img.alt || 'Gallery detail view';
        lightboxModal.classList.add('active');
        lightboxModal.setAttribute('aria-hidden', 'false');
      });
    });

    const closeLightbox = () => {
      lightboxModal.classList.remove('active');
      lightboxModal.setAttribute('aria-hidden', 'true');
    };

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightboxModal.classList.contains('active')) {
        closeLightbox();
      }
    });
  }

  /* ---- Blessings → WhatsApp (wa.me) ---- */
  const blessingsForm = document.getElementById('blessings-form');
  // WhatsApp number (country code + number, digits only). If emptied, the blessing is copied to the clipboard instead.
  const WHATSAPP_NUMBER = '971547662293'; // +971 54 766 2293

  if (blessingsForm) {
    blessingsForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('blessing-name');
      const msgInput = document.getElementById('blessing-msg');
      const name = nameInput ? nameInput.value.trim() : '';
      const message = msgInput ? msgInput.value.trim() : '';

      if (!name || !message) return;

      // Build a warm WhatsApp message with the guest's name signed at the end
      let fullMessage = message;
      if (!/with love and prayers/i.test(message) || !message.trim().endsWith(name)) {
        // If they left the template ending, append their name; otherwise add a sign-off
        if (/with love and prayers,?\s*$/i.test(message)) {
          fullMessage = message.replace(/\s*$/, '') + '\n' + name;
        } else if (!message.toLowerCase().includes(name.toLowerCase())) {
          fullMessage = message + '\n\n— ' + name;
        }
      }

      const statusEl = document.getElementById('blessing-status');
      const setStatus = (t) => { if (statusEl) statusEl.textContent = t; };

      if (WHATSAPP_NUMBER) {
        const waUrl =
          'https://wa.me/' +
          WHATSAPP_NUMBER +
          '?text=' +
          encodeURIComponent(fullMessage);
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      } else {
        const done = () => setStatus('Your blessing is copied — please share it with the couple. Thank you!');
        const fallback = () => {
          const ta = document.createElement('textarea');
          ta.value = fullMessage;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand('copy'); done(); }
          catch (err) { setStatus('Please copy your message from the box above to share it.'); }
          document.body.removeChild(ta);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(fullMessage).then(done, fallback);
        } else {
          fallback();
        }
      }

      // Also show it locally in the blessings feed
      const blessingsFeed = document.getElementById('blessings-feed');
      if (blessingsFeed) {
        const newItem = document.createElement('div');
        newItem.className = 'blessing-item';
        newItem.innerHTML = `
          <p class="blessing-author">${escapeHtml(name)}</p>
          <p class="blessing-text">“${escapeHtml(message)}”</p>
        `;
        blessingsFeed.prepend(newItem);
      }
    });
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
});
