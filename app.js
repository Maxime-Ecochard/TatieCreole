/**
 * Tatie Créole — Interactions & Prise de commande / devis
 */

(() => {
  const WHATSAPP_NUMBER = '590690000000';
  const CONTACT_EMAIL = 'contact@tatiecreole.gp';

  // 1. Année dynamique dans le footer
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // 2. Date minimale = aujourd'hui sur le sélecteur de date
  const dateInput = document.getElementById('desiredDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }

  // 3. Menu mobile (hamburger)
  const navToggle = document.getElementById('navToggle');
  const primaryNav = document.getElementById('primaryNav');
  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 4. Filtrage de la carte par catégorie
  const filterPills = document.querySelectorAll('.filter-pill');
  const menuCards = document.querySelectorAll('.menu-card');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const category = pill.dataset.filter;

      filterPills.forEach((btn) => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-selected', 'false');
      });
      pill.classList.add('is-active');
      pill.setAttribute('aria-selected', 'true');

      menuCards.forEach((card) => {
        const matches = category === 'all' || card.dataset.category === category;
        card.classList.toggle('is-hidden', !matches);
      });
    });
  });

  // 5. Sélection interactive des plats pour le devis
  const selectedDishes = new Set();
  const addDishButtons = document.querySelectorAll('.btn-add-dish');
  const selectedDishesList = document.getElementById('selectedDishesList');
  const clearDishesBtn = document.getElementById('clearDishesBtn');

  function renderSelectedDishes() {
    if (!selectedDishesList || !clearDishesBtn) return;

    selectedDishesList.innerHTML = '';

    if (selectedDishes.size === 0) {
      const emptyItem = document.createElement('li');
      emptyItem.className = 'empty-selection';
      emptyItem.textContent =
        "Aucun plat ajouté depuis la carte — vous pouvez en choisir ci-dessous ou cliquer « + Ajouter » sur la carte.";
      selectedDishesList.appendChild(emptyItem);
      clearDishesBtn.hidden = true;
    } else {
      clearDishesBtn.hidden = false;
      selectedDishes.forEach((dish) => {
        const li = document.createElement('li');
        const span = document.createElement('span');
        span.textContent = `• ${dish}`;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-dish-btn';
        removeBtn.setAttribute('aria-label', `Retirer ${dish}`);
        removeBtn.textContent = '×';
        removeBtn.addEventListener('click', () => {
          selectedDishes.delete(dish);
          syncDishButtons();
          renderSelectedDishes();
        });

        li.append(span, removeBtn);
        selectedDishesList.appendChild(li);
      });
    }
  }

  function syncDishButtons() {
    addDishButtons.forEach((btn) => {
      const dish = btn.dataset.dish;
      const isSelected = selectedDishes.has(dish);
      btn.classList.toggle('is-selected', isSelected);
      btn.textContent = isSelected ? '✓ Ajouté à ma demande' : '+ Ajouter à ma demande';
    });
  }

  addDishButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const dish = btn.dataset.dish;
      if (!dish) return;

      if (selectedDishes.has(dish)) {
        selectedDishes.delete(dish);
      } else {
        selectedDishes.add(dish);
      }
      syncDishButtons();
      renderSelectedDishes();
    });
  });

  if (clearDishesBtn) {
    clearDishesBtn.addEventListener('click', () => {
      selectedDishes.clear();
      syncDishButtons();
      renderSelectedDishes();
    });
  }

  // 6. Formulaire de commande / devis (WhatsApp & E-mail)
  const quoteForm = document.getElementById('quoteForm');
  const sendEmailBtn = document.getElementById('sendEmailBtn');
  const formError = document.getElementById('formError');
  const formConfirmation = document.getElementById('formConfirmation');

  function getValidatedFormData() {
    const name = document.getElementById('clientName')?.value.trim() || '';
    const phone = document.getElementById('clientPhone')?.value.trim() || '';
    const date = document.getElementById('desiredDate')?.value || '';
    const guests = document.getElementById('guestCount')?.value || '1';
    const needType = document.getElementById('needType')?.value || '';
    const deliveryMode = document.getElementById('deliveryMode')?.value || '';
    const notes = document.getElementById('dishChoice')?.value.trim() || '';

    if (!name || !phone || !date) {
      if (formError) {
        formError.textContent =
          'Merci de renseigner votre nom, votre téléphone et la date souhaitée.';
        formError.hidden = false;
      }
      return null;
    }

    if (formError) {
      formError.hidden = true;
    }

    return { name, phone, date, guests, needType, deliveryMode, notes };
  }

  function buildMessageBody(data) {
    const dishesText =
      selectedDishes.size > 0
        ? Array.from(selectedDishes)
            .map((d) => `  - ${d}`)
            .join('\n')
        : '  (à définir ensemble)';

    return [
      'Bonjour Tatie Créole (Sylvie) !',
      '',
      'Voici ma demande de commande / devis :',
      `• Nom : ${data.name}`,
      `• Téléphone : ${data.phone}`,
      `• Date souhaitée : ${data.date}`,
      `• Type de besoin : ${data.needType}`,
      `• Nombre de personnes : ${data.guests}`,
      `• Réception : ${data.deliveryMode}`,
      `• Plats sélectionnés :\n${dishesText}`,
      data.notes ? `• Précisions : ${data.notes}` : '',
      '',
      'Merci beaucoup !',
    ]
      .filter(Boolean)
      .join('\n');
  }

  function showConfirmation(channelLabel) {
    if (!formConfirmation) return;
    formConfirmation.innerHTML = `
      <strong>Demande prête (${channelLabel}) !</strong>
      Si l'application ne s'est pas ouverte automatiquement, vous pouvez contacter Sylvie directement au
      <strong>0690 00 00 00</strong> ou à <strong>${CONTACT_EMAIL}</strong>.
    `;
    formConfirmation.hidden = false;
  }

  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = getValidatedFormData();
      if (!data) return;

      const message = encodeURIComponent(buildMessageBody(data));
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showConfirmation('WhatsApp');
    });
  }

  if (sendEmailBtn) {
    sendEmailBtn.addEventListener('click', () => {
      const data = getValidatedFormData();
      if (!data) return;

      const subject = encodeURIComponent(
        `Demande de devis / commande - ${data.name} (${data.date})`
      );
      const body = encodeURIComponent(buildMessageBody(data));
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      showConfirmation('E-mail');
    });
  }

  // 7. Animation douce à l'apparition (IntersectionObserver)
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();

