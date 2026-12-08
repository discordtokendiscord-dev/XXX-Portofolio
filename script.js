/* =====================================================
   KENZO METGY PORTFOLIO - SCRIPT
   ===================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ── Remove no-js flag ──
  document.documentElement.classList.remove('no-js');

  // ── Initialize Lucide Icons ──
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ── Global: reduced motion preference (reactive) ──
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  reducedMotionQuery.addEventListener('change', (e) => {
    if (e.matches) {
      document.querySelectorAll('.reveal-item').forEach(el => {
        el.classList.add('revealed');
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
    }
  });
  
  // ── Custom Cursor ──
  let cursor = document.querySelector('.cursor-follow');
  
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && cursor) {
    document.body.classList.add('js-custom-cursor');

    let cursorX = 0, cursorY = 0, rafId = null;
    document.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
      cursor.style.opacity = '1';
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          cursor.style.left = cursorX + 'px';
          cursor.style.top = cursorY + 'px';
          rafId = null;
        });
      }
    }, { passive: true });

    // Hide cursor when mouse leaves the window
    document.addEventListener('mouseleave', () => {
      cursor.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursor.style.opacity = '1';
    });

    // Grow cursor on interactive elements (delegation for dynamic elements)
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest('a, button, [role="button"]')) {
        cursor.style.width = '20px';
        cursor.style.height = '20px';
      }
    }, { passive: true });
    document.addEventListener('mouseout', (e) => {
      const interactive = e.target.closest('a, button, [role="button"]');
      if (interactive && !interactive.contains(e.relatedTarget)) {
        cursor.style.width = '12px';
        cursor.style.height = '12px';
      }
    }, { passive: true });
  } else if (cursor) {
    cursor.remove();
    cursor = null;
    document.body.classList.remove('js-custom-cursor');
  }

  // ── Mobile Hamburger Menu ──
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');

  if (menuToggle && nav) {
    const navLinksMenu = nav.querySelectorAll('.nav-link');
    const navFocusable = nav.querySelectorAll('a[href], button, [tabindex]:not([tabindex="-1"])');
    const firstFocusable = navFocusable[0];
    const lastFocusable = navFocusable[navFocusable.length - 1];

    const closeMenu = (restoreFocus = true) => {
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Ouvrir le menu');
      document.body.classList.remove('menu-open');
      if (restoreFocus) menuToggle.focus();
    };

    const openMenu = () => {
      nav.classList.add('open');
      menuToggle.setAttribute('aria-expanded', 'true');
      menuToggle.setAttribute('aria-label', 'Fermer le menu');
      document.body.classList.add('menu-open');
      if (firstFocusable) firstFocusable.focus();
    };

    menuToggle.addEventListener('click', () => {
      nav.classList.contains('open') ? closeMenu() : openMenu();
    });

    // Close menu when a nav link is clicked
    navLinksMenu.forEach(link => {
      link.addEventListener('click', () => closeMenu());
    });

    // Close on click outside (on the overlay background)
    nav.addEventListener('click', (e) => {
      if (e.target === nav) closeMenu();
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        closeMenu();
      }
    });

    // Focus trap: cycle Tab within nav + menuToggle when open
    nav.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !nav.classList.contains('open')) return;
      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          e.preventDefault();
          menuToggle.focus();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          e.preventDefault();
          menuToggle.focus();
        }
      }
    });

    // Include menuToggle in focus trap when menu is open
    menuToggle.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !nav.classList.contains('open')) return;
      e.preventDefault();
      if (e.shiftKey) {
        lastFocusable.focus();
      } else {
        firstFocusable.focus();
      }
    });

    // Close menu if window resized past mobile breakpoint
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (window.innerWidth >= 900 && nav.classList.contains('open')) {
          closeMenu(false);
          document.activeElement?.blur();
        }
      }, 100);
    });
  }

  // ── Active Navigation on Scroll ──
  const sections = document.querySelectorAll('section[id], footer[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const visibleSections = new Set();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        visibleSections.add(entry.target);
      } else {
        visibleSections.delete(entry.target);
      }
    });

    // Pick the topmost visible section (DOM order)
    let activeSection = null;
    for (const section of sections) {
      if (visibleSections.has(section)) {
        activeSection = section;
        break;
      }
    }

    if (activeSection) {
      navLinks.forEach(link => link.classList.remove('active'));
      const id = activeSection.getAttribute('id');
      const activeLink = document.querySelector(`.nav-link[href="#${id}"]`);
      if (activeLink) activeLink.classList.add('active');
    }
  }, { threshold: 0, rootMargin: "-20% 0px -30% 0px" });

  sections.forEach(section => observer.observe(section));

  // ── Smooth Scroll for Anchor Links ──
  document.querySelectorAll('a[href^="#"]:not([download])').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetSection = document.querySelector(targetId);
      
      if (targetSection) {
        targetSection.scrollIntoView({
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
        });
      }
    });
  });

  // ── Dynamic Copyright Year ──
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ── Hero Text Rotator ──
  const rotatorEl = document.querySelector('.hero-rotator');
  if (rotatorEl) {
    const rotatorLines = rotatorEl.querySelectorAll('.hero-rotator-line');
    if (rotatorLines.length > 1 && !reducedMotionQuery.matches) {
      let currentLine = 0;
      let rotatorId = null;
      const advance = () => {
        const prev = currentLine;
        currentLine = (currentLine + 1) % rotatorLines.length;
        rotatorLines[prev].classList.remove('active');
        rotatorLines[prev].classList.add('out');
        rotatorLines[currentLine].classList.add('active');
        setTimeout(() => rotatorLines[prev].classList.remove('out'), 500);
      };
      const startRotator = () => { if (!rotatorId) rotatorId = setInterval(advance, 3000); };
      const stopRotator = () => { if (rotatorId) { clearInterval(rotatorId); rotatorId = null; } };
      startRotator();
      // Pause on hover/focus so users can finish reading
      rotatorEl.addEventListener('mouseenter', stopRotator);
      rotatorEl.addEventListener('mouseleave', startRotator);
      rotatorEl.addEventListener('focusin', stopRotator);
      rotatorEl.addEventListener('focusout', startRotator);
      // Pause when tab not visible
      document.addEventListener('visibilitychange', () => {
        document.hidden ? stopRotator() : startRotator();
      });
    }
  }

  // ── Copy Email to Clipboard ──
  const copyBtn = document.querySelector('.copy-email-btn');
  if (copyBtn) {
    let copyTimeoutId;
    copyBtn.addEventListener('click', () => {
      const email = copyBtn.dataset.email;
      if (!email) return;
      const tooltip = copyBtn.querySelector('.copy-tooltip');
      if (copyTimeoutId) clearTimeout(copyTimeoutId);
      const showTooltip = (msg) => {
        if (!tooltip) return;
        tooltip.textContent = msg;
        tooltip.classList.add('show');
        copyTimeoutId = setTimeout(() => {
          tooltip.classList.remove('show');
        }, 1500);
      };

      if (navigator.clipboard) {
        navigator.clipboard.writeText(email)
          .then(() => showTooltip('Copié !'))
          .catch(() => showTooltip('Erreur'));
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = email;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try {
          document.execCommand('copy');
          showTooltip('Copié !');
        } catch {
          showTooltip('Erreur');
        }
        document.body.removeChild(tmp);
      }
    });
  }

  // ── AJAX Contact Form ──
  const contactForm = document.querySelector('.contact-form');
  if (contactForm && contactForm.getAttribute('action')) {
    if (!window.fetch) {
      // No fetch support: let the form submit natively
    } else {
    const CONTACT_EMAIL = 'lorenzo.froidure1@gmail.com';
    // Zone de message sous le bouton (créée si absente)
    let statusEl = contactForm.querySelector('.form-status');
    if (!statusEl) {
      statusEl = document.createElement('p');
      statusEl.className = 'form-status';
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      contactForm.appendChild(statusEl);
    }
    const buildMailto = (fields) => {
      const subject = 'Message depuis le portfolio' + (fields.name ? ' : ' + fields.name : '');
      const body = (fields.message || '') + '\n\n' + (fields.name || '') + (fields.email ? ' (' + fields.email + ')' : '');
      return 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    };
    const showStatus = (type, text, mailto) => {
      statusEl.className = 'form-status is-' + type;
      statusEl.textContent = text;
      if (mailto) {
        const a = document.createElement('a');
        a.href = mailto;
        a.textContent = 'Envoyer avec ma messagerie →';
        statusEl.append(' ', a);
      }
    };

    function handleFormSubmit(e) {
      e.preventDefault();
      const btn = contactForm.querySelector('.form-submit');
      const btnSpan = btn ? btn.querySelector('span') : null;
      if (!btn || !btnSpan) return;
      const originalText = 'Envoyer';
      const fd = new FormData(contactForm);
      if (fd.get('_honey')) return; // robot
      const fields = Object.fromEntries(fd.entries());
      const mailto = buildMailto(fields);
      const done = (label) => {
        btnSpan.textContent = label;
        btn.disabled = false;
        setTimeout(() => { btnSpan.textContent = originalText; }, 3000);
      };

      // Ouvert depuis un fichier local : FormSubmit refuse l'envoi, on passe directement par la messagerie
      if (location.protocol === 'file:') {
        showStatus('warn', "L'envoi en ligne ne fonctionne que sur le site publié. Vous pouvez envoyer le message avec votre messagerie :", mailto);
        return;
      }

      btnSpan.textContent = 'Envoi...';
      btn.disabled = true;
      showStatus('info', '');

      // FormSubmit : endpoint AJAX /ajax/<email> (l'action du formulaire reste /<email> pour l'envoi classique)
      const ajaxUrl = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL;
      fetch(ajaxUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(fields)
      }).then(async (res) => {
        let data = null;
        try { data = await res.json(); } catch (_) {}
        const ok = String(data && data.success) === 'true';
        const msg = String((data && data.message) || '').toLowerCase();
        if (res.ok && ok) {
          contactForm.reset();
          showStatus('ok', 'Message envoyé, merci ! Je vous réponds au plus vite.');
          done('Envoyé ✓');
        } else if (msg.includes('activat')) {
          // Première utilisation : FormSubmit attend que le propriétaire active le formulaire
          showStatus('warn', "Le formulaire est en cours d'activation. En attendant, vous pouvez m'écrire directement :", mailto);
          done(originalText);
        } else {
          showStatus('error', "Le message n'a pas pu partir. Vous pouvez m'écrire directement :", mailto);
          done(originalText);
        }
      }).catch(() => {
        // Erreur réseau / service injoignable : repli vers la messagerie
        showStatus('error', "Connexion au service d'envoi impossible. Votre messagerie va s'ouvrir avec le message pré-rempli.", mailto);
        done(originalText);
        window.location.href = mailto;
      });
    }
    contactForm.addEventListener('submit', handleFormSubmit);
    } // end fetch check
  }

  // ── Image Lightbox ──
  let activeLightbox = null;

  document.querySelectorAll('[data-lightbox]').forEach(preview => {
    const img = preview.querySelector('img');
    if (!img) return;

    const openLightbox = () => {
      if (activeLightbox) return;
      const trigger = preview;
      const lb = document.createElement('div');
      lb.className = 'lightbox';
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.setAttribute('aria-label', img.alt || 'Image agrandie');

      const lbImg = document.createElement('img');
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbImg.className = 'lightbox-img';

      const closeBtn = document.createElement('button');
      closeBtn.className = 'lightbox-close';
      closeBtn.setAttribute('aria-label', 'Fermer');
      closeBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

      const caption = document.createElement('span');
      caption.className = 'lightbox-caption';
      caption.textContent = img.alt || '';

      lb.appendChild(lbImg);
      lb.appendChild(closeBtn);
      lb.appendChild(caption);
      document.body.appendChild(lb);
      document.body.style.overflow = 'hidden';
      if (cursor) cursor.style.visibility = 'hidden';
      const layoutEl = document.querySelector('.layout');
      if (layoutEl) layoutEl.setAttribute('aria-hidden', 'true');
      activeLightbox = lb;

      // Double rAF to trigger CSS transition
      requestAnimationFrame(() => requestAnimationFrame(() => lb.classList.add('lb-open')));
      closeBtn.focus();

      let isClosing = false;

      const closeLightbox = () => {
        if (isClosing) return;
        isClosing = true;
        activeLightbox = null;
        lb.classList.remove('lb-open');
        document.removeEventListener('keydown', onKey);
        setTimeout(() => {
          lb.remove();
          if (!document.body.classList.contains('menu-open')) {
            document.body.style.overflow = '';
          }
          if (cursor) cursor.style.visibility = '';
          const layoutEl = document.querySelector('.layout');
          if (layoutEl) layoutEl.removeAttribute('aria-hidden');
          if (trigger) trigger.focus();
        }, 320);
      };

      const onKey = (e) => {
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'Tab') { e.preventDefault(); e.stopPropagation(); closeBtn.focus(); }
      };

      closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeLightbox(); });
      lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
      document.addEventListener('keydown', onKey);
    };

    preview.addEventListener('click', openLightbox);
    preview.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(); }
    });
  });

  // ── Staggered Reveal Animations on Scroll ──
  const revealElements = document.querySelectorAll(
    '.skill-card, .project-card, .timeline-item, .contact-card, .contact-item, .section-label, .project-group-title, .course-track-title, .cv-intro, .cv3d-stage, .project-filters'
  );

  if (reducedMotionQuery.matches) {
    revealElements.forEach(el => {
      el.classList.remove('reveal-item');
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  } else {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (reducedMotionQuery.matches) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
            return;
          }
          const parent = entry.target.parentElement;
          const staggerKey = entry.target.dataset.stagger || entry.target.classList[0];
          let delay = 0;
          if (staggerKey && parent) {
            const siblings = Array.from(parent.children).filter(el =>
              (el.dataset.stagger || el.classList[0]) === staggerKey
            );
            const idx = siblings.indexOf(entry.target);
            delay = idx >= 0 ? idx * 100 : 0;
          }

          setTimeout(() => {
            entry.target.classList.add('revealed');
          }, delay);

          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    revealElements.forEach(el => {
      el.classList.add('reveal-item');
      revealObserver.observe(el);
    });
  }

  // ── ShardCards Logo 3D Tilt ──
  const scCard = document.querySelector('.sc-logo-card');
  if (scCard && !reducedMotionQuery.matches) {
    const maxTilt = 8;
    let tiltRafId = null;

    scCard.addEventListener('mouseenter', () => {
      scCard.style.transition = 'transform 0.15s ease-out, box-shadow 0.4s ease';
    });

    scCard.addEventListener('mousemove', (e) => {
      if (tiltRafId || activeLightbox) return;
      tiltRafId = requestAnimationFrame(() => {
        const rect = scCard.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - y) * maxTilt * 2;
        scCard.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        tiltRafId = null;
      });
    }, { passive: true });

    scCard.addEventListener('mouseleave', () => {
      if (tiltRafId) { cancelAnimationFrame(tiltRafId); tiltRafId = null; }
      if (!activeLightbox) {
        scCard.style.transition = 'transform 0.4s ease, box-shadow 0.4s ease';
        scCard.style.transform = '';
      }
    });
  }

  // ── Hero Avatar 3D Tilt (Pingu) ──
  const avatar = document.querySelector('.hero-avatar');
  if (avatar && !reducedMotionQuery.matches) {
    const maxTilt = 14;
    let avatarRaf = null;

    avatar.addEventListener('mouseenter', () => {
      avatar.classList.add('is-tilting');
      avatar.style.transition = 'transform 0.12s ease-out, box-shadow 0.3s ease';
    });

    avatar.addEventListener('mousemove', (e) => {
      if (avatarRaf || activeLightbox) return;
      avatarRaf = requestAnimationFrame(() => {
        const rect = avatar.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * maxTilt * 2;
        const rotateX = (0.5 - y) * maxTilt * 2;
        avatar.style.transform =
          `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.06)`;
        avatar.style.setProperty('--glare-x', `${x * 100}%`);
        avatar.style.setProperty('--glare-y', `${y * 100}%`);
        avatarRaf = null;
      });
    }, { passive: true });

    avatar.addEventListener('mouseleave', () => {
      if (avatarRaf) { cancelAnimationFrame(avatarRaf); avatarRaf = null; }
      avatar.classList.remove('is-tilting');
      avatar.style.transition = 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.45s ease';
      avatar.style.transform = 'perspective(600px) rotateX(0deg) rotateY(0deg)';
    });
  }

  // ── Sub-category toggle (one at a time per card)
  document.querySelectorAll('.skill-subcategory__toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.skill-card');
      const isOpen = btn.getAttribute('aria-expanded') === 'true';

      if (!isOpen) {
        card.querySelectorAll('.skill-subcategory__toggle[aria-expanded="true"]').forEach(other => {
          other.setAttribute('aria-expanded', 'false');
        });
      }

      btn.setAttribute('aria-expanded', !isOpen);
    });
  });

  // ── E-Bench Phase Tabs ──
  const ebenchTablist = document.querySelector('.ebench-tabs');
  if (ebenchTablist) {
    const tabs = Array.from(ebenchTablist.querySelectorAll('.ebench-tab'));

    const activateTab = (tab, setFocus = true) => {
      tabs.forEach(t => {
        const selected = t === tab;
        t.classList.toggle('active', selected);
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !selected;
      });
      if (setFocus) tab.focus();
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => activateTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        let target = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') target = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') target = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') target = tabs[0];
        else if (e.key === 'End') target = tabs[tabs.length - 1];
        if (target) { e.preventDefault(); activateTab(target); }
      });
    });
  }
});

// ── CV 3D : feuille A4 qui pivote au glisser (souris ou doigt) ──
(function () {
  function initCv3d() {
    const stage = document.querySelector('.cv3d-stage');
    const card = stage ? stage.querySelector('.cv3d-card') : null;
    if (!card) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const BASE_W = 794;
    let rx = 0, ry = 0;           // rotation actuelle
    let tx = 0, ty = 0;           // rotation visée
    let dragging = false, lastX = 0, lastY = 0, startX = 0, startY = 0, decided = false, horizontal = false;
    let raf = null;

    // Mise à l'échelle de la feuille selon la largeur disponible
    const fit = () => {
      const w = Math.min(stage.clientWidth, 620);
      stage.style.setProperty('--s', (w / BASE_W).toFixed(4));
    };
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage);
    else window.addEventListener('resize', fit);

    const render = () => {
      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    };
    const loop = () => {
      rx += (tx - rx) * 0.12;
      ry += (ty - ry) * 0.12;
      render();
      if (dragging || Math.abs(tx - rx) > 0.05 || Math.abs(ty - ry) > 0.05) {
        raf = requestAnimationFrame(loop);
      } else {
        rx = tx; ry = ty; render(); raf = null;
      }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const snap = () => {           // revient à la face la plus proche
      ty = Math.round(ty / 180) * 180;
      tx = 0;
      kick();
    };

    card.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true; decided = e.pointerType === 'mouse'; horizontal = decided;
      startX = lastX = e.clientX; startY = lastY = e.clientY;
      card.classList.add('is-dragging');
      if (decided) card.setPointerCapture(e.pointerId);
      kick();
    });
    card.addEventListener('pointermove', (e) => {
      if (dragging) {
        // Au doigt : on ne pivote que si le geste est plutôt horizontal (sinon on laisse défiler la page)
        if (!decided) {
          const dx = Math.abs(e.clientX - startX), dy = Math.abs(e.clientY - startY);
          if (dx + dy < 6) return;
          decided = true; horizontal = dx > dy;
          if (horizontal) card.setPointerCapture(e.pointerId);
          else { dragging = false; card.classList.remove('is-dragging'); return; }
        }
        ty += (e.clientX - lastX) * 0.5;
        tx = Math.max(-30, Math.min(30, tx - (e.clientY - lastY) * 0.3));
        lastX = e.clientX; lastY = e.clientY;
        kick();
      } else if (e.pointerType === 'mouse' && !reduce.matches) {
        // Inclinaison légère au survol
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        const face = Math.round(ty / 180) * 180;
        ty = face + px * 14;
        tx = -py * 10;
        kick();
      }
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      card.classList.remove('is-dragging');
      snap();
    };
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
    card.addEventListener('pointerleave', (e) => { if (!dragging && e.pointerType === 'mouse') snap(); });

    document.querySelectorAll('[data-cv3d]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.cv3d === 'flip') ty = Math.round(ty / 180) * 180 + 180;
        else ty = Math.round(ty / 360) * 360;
        tx = 0;
        kick();
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCv3d);
  else initCv3d();
})();


// ── Filtres des projets (Tous / Personnels / SISR / SLAM) ──
(function () {
  function initProjectFilters() {
    const bar = document.querySelector('.project-filters');
    if (!bar) return;
    const section = bar.closest('section');
    const groups = section.querySelectorAll('.project-group[data-cat]');
    const tracks = section.querySelectorAll('.course-track[data-cat]');
    const count = (sel) => section.querySelectorAll(sel).length;

    // Nombre de projets par catégorie (les cartes en commentaire ne comptent pas)
    const counts = {
      perso: count('.project-group[data-cat="perso"] .project-card'),
      sisr: count('.course-track[data-cat="sisr"] .project-card'),
      slam: count('.course-track[data-cat="slam"] .project-card')
    };
    counts.all = counts.perso + counts.sisr + counts.slam;
    bar.querySelectorAll('[data-count]').forEach((el) => { el.textContent = counts[el.dataset.count]; });

    const apply = (filter) => {
      bar.querySelectorAll('.project-filter').forEach((b) => {
        const on = b.dataset.filter === filter;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      let first = true;
      groups.forEach((g) => {
        const cat = g.dataset.cat;
        const show = filter === 'all' || cat === filter || (cat === 'cours' && (filter === 'sisr' || filter === 'slam'));
        g.classList.toggle('is-filtered-out', !show);
        g.classList.toggle('is-first-visible', show && first && filter !== 'all');
        if (show) first = false;
      });
      tracks.forEach((t) => {
        const show = filter === 'all' || t.dataset.cat === filter;
        t.classList.toggle('is-filtered-out', !show);
        t.style.marginTop = (show && filter !== 'all') ? '0' : '';
      });
      // Petite animation d'apparition + les éléments masqués au départ deviennent visibles
      section.querySelectorAll('.project-group:not(.is-filtered-out), .course-track:not(.is-filtered-out)').forEach((el) => {
        el.classList.remove('filter-in'); void el.offsetWidth; el.classList.add('filter-in');
        el.querySelectorAll('.reveal-item').forEach((r) => r.classList.add('revealed'));
      });
    };

    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('.project-filter');
      if (btn) apply(btn.dataset.filter);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initProjectFilters);
  else initProjectFilters();
})();
