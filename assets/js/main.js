/**
 * Chopp Germânia Moema - Novo Layout de Alta Conversão
 * Scripts principais: Calculadora Inteligente, Catálogo, Orçamento (<dialog>) e WhatsApp CRO
 */

const WHATSAPP_NUMBER = '5511940386990';

// Estado do Orçamento / Pedido Rápido
const quoteCart = [
  {
    id: 'chopp-claro-pilsen-30L',
    name: 'Chopp Claro Pilsen Puro Malte',
    size: 'Barril 30L',
    qty: 1,
    category: 'Barril de Chopp'
  }
];

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNav();
  initRangeSliders();
  initHeroExpressQuote();
  initChoppCalculator();
  initProductCatalog();
  initQuoteDialog();
  initContactFormValidation();
  renderCartUI();
});

/**
 * 1. Header pegajoso com transição suave no scroll
 */
function initStickyHeader() {
  const header = document.getElementById('site-header');
  if (!header) return;

  const toggleScrolled = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  toggleScrolled();
  window.addEventListener('scroll', toggleScrolled, { passive: true });
}

/**
 * 2. Menu Mobile acessível
 */
function initMobileNav() {
  const btn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('main-nav');
  if (!btn || !nav) return;

  const closeMenu = () => {
    btn.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  };

  btn.addEventListener('click', () => {
    const isExpanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!isExpanded));
    nav.classList.toggle('is-open', !isExpanded);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('click', (event) => {
    if (!nav.classList.contains('is-open')) return;
    if (!nav.contains(event.target) && !btn.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      closeMenu();
      btn.focus();
    }
  });
}

/**
 * 3. Sincronização de Range Sliders nativos (--attr-min, --attr-max, --control-value)
 */
function initRangeSliders() {
  const sliders = document.querySelectorAll('input[type="range"]');
  sliders.forEach((slider) => {
    const syncSlider = () => {
      slider.style.setProperty('--attr-min', slider.min || 0);
      slider.style.setProperty('--attr-max', slider.max || 100);
      slider.style.setProperty('--control-value', slider.value);
    };
    syncSlider();
    slider.addEventListener('input', syncSlider);
  });
}

/**
 * 4. Simulador Express na Dobra Principal (Hero)
 */
function initHeroExpressQuote() {
  const form = document.getElementById('hero-express-form');
  if (!form) return;

  const guestsInput = document.getElementById('express-guests');
  const styleInput = document.getElementById('express-style');
  const previewValue = document.getElementById('express-preview-value');

  const computeExpressSuggestion = () => {
    const guests = Number(guestsInput?.value || 30);
    const eventTypeInput = form.querySelector('input[name="express_event"]:checked');
    const factor = Number(eventTypeInput?.dataset.factor || 1.5);
    const rawLiters = Math.max(10, Math.ceil((guests * factor) / 5) * 5);

    const barrels = formatBestBarrelCombo(rawLiters);
    if (previewValue) {
      previewValue.textContent = `${rawLiters}L (${barrels.summary})`;
    }
    return { guests, rawLiters, barrels, style: styleInput?.value || 'Chopp Claro Pilsen' };
  };

  form.addEventListener('input', computeExpressSuggestion);
  form.addEventListener('change', computeExpressSuggestion);
  computeExpressSuggestion();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { guests, rawLiters, barrels, style } = computeExpressSuggestion();
    const eventTypeInput = form.querySelector('input[name="express_event"]:checked');
    const eventName = eventTypeInput?.value || 'Festa / Churrasco';

    const message = [
      `Olá, equipe *Chopp Germânia Moema*! 🍺`,
      `Fiz uma simulação rápida no site e gostaria de cotar:`,
      ``,
      `• *Evento:* ${eventName} (${guests} pessoas)`,
      `• *Estilo preferido:* ${style}`,
      `• *Litragem sugerida:* ${rawLiters} Litros (${barrels.summary})`,
      `• *Incluso:* Chopeira elétrica em comodato + instalação`,
      ``,
      `Podem me passar os valores e disponibilidade de entrega?`
    ].join('\n');

    openWhatsApp(message);
  });
}

/**
 * 5. Calculadora Inteligente de Chopp para Festas e Eventos
 */
function initChoppCalculator() {
  const guestsSlider = document.getElementById('calc-guests');
  const hoursSlider = document.getElementById('calc-hours');
  const guestsBadge = document.getElementById('calc-guests-val');
  const hoursBadge = document.getElementById('calc-hours-val');

  const totalLitersEl = document.getElementById('calc-total-liters');
  const totalCupsEl = document.getElementById('calc-total-cups');
  const barrelsComboEl = document.getElementById('calc-barrels-combo');
  const chopeiraTypeEl = document.getElementById('calc-chopeira-type');
  const mixSummaryEl = document.getElementById('calc-mix-summary');

  const btnWhatsappCalc = document.getElementById('btn-calc-whatsapp');
  const btnAddKitCalc = document.getElementById('btn-calc-add-kit');

  if (!guestsSlider || !hoursSlider) return;

  let currentRecommendation = null;

  const updateCalculation = () => {
    const guests = Number(guestsSlider.value);
    const hours = Number(hoursSlider.value);

    guestsBadge.textContent = `${guests} pessoas`;
    guestsSlider.setAttribute('aria-valuetext', `${guests} pessoas que bebem chopp`);

    hoursBadge.textContent = `${hours} horas`;
    hoursSlider.setAttribute('aria-valuetext', `${hours} horas de festa`);

    const profileInput = document.querySelector('input[name="calc_profile"]:checked');
    const litersPerPersonBase = Number(profileInput?.value || 1.5);
    const profileLabel = profileInput?.dataset.label || 'Churrasco / Dia Quente';

    const mixInput = document.querySelector('input[name="calc_mix"]:checked');
    const mixMode = mixInput?.value || 'pilsen-only';

    // Ajuste progressivo pela duração da festa (base 4h)
    const durationMultiplier = 1 + (hours - 4) * 0.11;
    const estimatedLiters = guests * litersPerPersonBase * Math.max(0.75, durationMultiplier);

    // Arredondar para múltiplos comerciais de barril (mínimo 10L)
    const roundedLiters = Math.max(10, Math.ceil(estimatedLiters / 5) * 5);
    const barrelCombo = formatBestBarrelCombo(roundedLiters);
    const cupsCount = Math.round((roundedLiters * 1000) / 330);

    let chopeiraText = 'Chopeira Elétrica 1 Torneira (Comodato)';
    if (roundedLiters >= 50 || mixMode !== 'pilsen-only') {
      chopeiraText = 'Chopeira Elétrica 2 Vias / 2 Torneiras (Comodato)';
    }

    let mixText = '100% Chopp Claro Pilsen Puro Malte';
    if (mixMode === 'pilsen-escuro') {
      const secondary = roundedLiters >= 30 ? 15 : 10;
      const primary = Math.max(10, roundedLiters - secondary);
      mixText = `${primary}L Claro Pilsen + ${secondary}L Chopp Escuro`;
    } else if (mixMode === 'pilsen-vinho') {
      const secondary = roundedLiters >= 30 ? 15 : 10;
      const primary = Math.max(10, roundedLiters - secondary);
      mixText = `${primary}L Claro Pilsen + ${secondary}L Chopp com Vinho`;
    } else if (mixMode === 'pilsen-ipa') {
      const secondary = roundedLiters >= 40 ? 20 : 15;
      const primary = Math.max(15, roundedLiters - secondary);
      mixText = `${primary}L Claro Pilsen + ${secondary}L Chopp IPA`;
    }

    totalLitersEl.textContent = `${roundedLiters} Litros`;
    totalCupsEl.textContent = `Rende aprox. ${cupsCount} chopps de 330ml`;
    barrelsComboEl.textContent = barrelCombo.summary;
    chopeiraTypeEl.textContent = chopeiraText;
    mixSummaryEl.textContent = mixText;

    currentRecommendation = {
      guests,
      hours,
      profileLabel,
      roundedLiters,
      barrelCombo,
      chopeiraText,
      mixText
    };
  };

  guestsSlider.addEventListener('input', updateCalculation);
  hoursSlider.addEventListener('input', updateCalculation);
  document.querySelectorAll('input[name="calc_profile"], input[name="calc_mix"]').forEach((radio) => {
    radio.addEventListener('change', updateCalculation);
  });

  updateCalculation();

  btnWhatsappCalc?.addEventListener('click', () => {
    if (!currentRecommendation) return;
    const r = currentRecommendation;
    const msg = [
      `Olá, *Chopp Germânia Moema*! 🍻`,
      `Usei a *Calculadora de Chopp* do site e quero reservar este kit:`,
      ``,
      `• *Convidados:* ${r.guests} pessoas (${r.hours}h de duração)`,
      `• *Estilo de Evento:* ${r.profileLabel}`,
      `• *Volume Ideal:* ${r.roundedLiters} Litros (${r.barrelCombo.summary})`,
      `• *Sugestão de Sabores:* ${r.mixText}`,
      `• *Equipamento:* ${r.chopeiraText}`,
      ``,
      `Gostaria de confirmar disponibilidade e valores para minha data!`
    ].join('\n');
    openWhatsApp(msg);
  });

  btnAddKitCalc?.addEventListener('click', () => {
    if (!currentRecommendation) return;
    const r = currentRecommendation;
    addToQuoteCart({
      id: `kit-calc-${r.roundedLiters}L-${Date.now()}`,
      name: `Kit Festa Calculadora (${r.mixText})`,
      size: `${r.roundedLiters}L (${r.barrelCombo.summary}) + Chopeira`,
      qty: 1,
      category: 'Kit Recomendado'
    });
    openQuoteModal();
  });
}

/**
 * Calcula a melhor combinação de barris oficiais Germânia (50L, 30L, 20L, 15L, 10L)
 */
function formatBestBarrelCombo(totalLiters) {
  const sizes = [50, 30, 20, 15, 10];
  let remaining = totalLiters;
  const counts = {};

  for (const s of sizes) {
    while (remaining >= s) {
      counts[s] = (counts[s] || 0) + 1;
      remaining -= s;
    }
  }
  if (remaining > 0) {
    counts[10] = (counts[10] || 0) + 1;
  }

  const parts = Object.entries(counts)
    .sort((a, b) => Number(b[0]) - Number(a[0]))
    .map(([size, count]) => `${count}x Barril ${size}L`);

  return {
    counts,
    summary: parts.join(' + ')
  };
}

/**
 * 6. Catálogo de Produtos com Filtro e Seleção de Litragem
 */
function initProductCatalog() {
  const filterButtons = document.querySelectorAll('.filter-btn');
  const productItems = document.querySelectorAll('.product-card-wrapper');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';

      filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));

      productItems.forEach((item) => {
        const categories = (item.dataset.category || '').split(' ');
        const matches = filter === 'all' || categories.includes(filter);
        item.hidden = !matches;
      });
    });
  });

  // Botões de "Adicionar ao Orçamento" e "Pedir no WhatsApp" em cada card
  document.querySelectorAll('.product-card').forEach((card) => {
    const productName = card.dataset.productName || 'Produto Germânia';
    const productCategory = card.dataset.productCategory || 'Chopp Germânia';
    const productId = card.dataset.productId || 'prod';

    const addBtn = card.querySelector('.js-add-to-quote');
    const waBtn = card.querySelector('.js-order-whatsapp');

    const getSelectedSize = () => {
      const checked = card.querySelector('input[type="radio"]:checked');
      return checked ? checked.value : 'Barril 30L';
    };

    addBtn?.addEventListener('click', () => {
      const selectedSize = getSelectedSize();
      addToQuoteCart({
        id: `${productId}-${selectedSize}`,
        name: productName,
        size: selectedSize,
        qty: 1,
        category: productCategory
      });

      const originalText = addBtn.textContent;
      addBtn.textContent = '✓ Adicionado!';
      setTimeout(() => {
        addBtn.textContent = originalText;
      }, 1100);
    });

    waBtn?.addEventListener('click', () => {
      const selectedSize = getSelectedSize();
      const msg = [
        `Olá, *Chopp Germânia Moema*! 🍺`,
        `Gostaria de pedir / cotar o seguinte produto pelo site:`,
        ``,
        `• *Produto:* ${productName}`,
        `• *Opção/Litragem:* ${selectedSize}`,
        ``,
        `Podem me informar o valor e prazo de entrega na região?`
      ].join('\n');
      openWhatsApp(msg);
    });
  });
}

/**
 * 7. Modal de Orçamento (<dialog id="quote-modal" closedby="any">)
 */
function initQuoteDialog() {
  const dialog = document.getElementById('quote-modal');
  const openBtns = document.querySelectorAll('.js-open-quote-modal');
  const sendWaBtn = document.getElementById('modal-send-whatsapp');

  if (!dialog) return;

  // Fallback para light-dismiss (closedby="any") onde não suportado nativamente (ex: Safari)
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dlg) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dlg of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dlg.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, dlg);
      });
      dlg.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dlg)) dlg.close();
      });
    }
  }

  openBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      openQuoteModal();
    });
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  sendWaBtn?.addEventListener('click', () => {
    const clientName = document.getElementById('quote-client-name')?.value.trim() || '';
    const neighborhood = document.getElementById('quote-neighborhood')?.value.trim() || 'Moema / Zona Sul';
    const eventDate = document.getElementById('quote-event-date')?.value || 'A combinar';

    const itemsLines = quoteCart.length
      ? quoteCart.map((item) => `• ${item.qty}x *${item.name}* (${item.size})`).join('\n')
      : '• Gostaria de auxílio para escolher o barril ideal';

    const message = [
      `Olá, *Chopp Germânia Moema*! 🍻`,
      `Monte meu orçamento pelo novo site:`,
      ``,
      `*Itens Selecionados:*`,
      itemsLines,
      ``,
      `*Dados da Entrega:*`,
      clientName ? `• *Nome:* ${clientName}` : null,
      `• *Bairro/Região:* ${neighborhood}`,
      `• *Data do Evento:* ${eventDate}`,
      ``,
      `Aguardo o retorno com valores e condições!`
    ]
      .filter(Boolean)
      .join('\n');

    openWhatsApp(message);
  });
}

function openQuoteModal() {
  const dialog = document.getElementById('quote-modal');
  if (!dialog) return;
  renderCartUI();
  if (!dialog.open) {
    dialog.showModal();
  }
}

function addToQuoteCart(newItem) {
  const existing = quoteCart.find((item) => item.id === newItem.id);
  if (existing) {
    existing.qty += newItem.qty;
  } else {
    quoteCart.push({ ...newItem });
  }
  renderCartUI();
}

function renderCartUI() {
  const countBadges = document.querySelectorAll('.js-cart-count');
  const totalItems = quoteCart.reduce((acc, item) => acc + item.qty, 0);
  countBadges.forEach((badge) => {
    badge.textContent = String(totalItems);
  });

  const listEl = document.getElementById('quote-cart-list');
  if (!listEl) return;

  listEl.replaceChildren();

  if (quoteCart.length === 0) {
    const emptyMsg = document.createElement('p');
    emptyMsg.textContent = 'Seu orçamento ainda está vazio. Adicione barris, chopps especiais ou kits do catálogo!';
    emptyMsg.style.color = 'var(--color-text-muted)';
    listEl.appendChild(emptyMsg);
    return;
  }

  quoteCart.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const info = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = item.name;
    title.style.display = 'block';

    const meta = document.createElement('span');
    meta.textContent = item.size;
    meta.style.fontSize = '0.82rem';
    meta.style.color = 'var(--color-text-muted)';

    info.append(title, meta);

    const controls = document.createElement('div');
    controls.className = 'cart-item__qty-controls';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'qty-btn';
    minusBtn.textContent = '−';
    minusBtn.setAttribute('aria-label', `Diminuir quantidade de ${item.name}`);
    minusBtn.addEventListener('click', () => {
      if (item.qty > 1) {
        item.qty -= 1;
      } else {
        quoteCart.splice(index, 1);
      }
      renderCartUI();
    });

    const qtySpan = document.createElement('span');
    qtySpan.textContent = String(item.qty);
    qtySpan.style.fontWeight = '700';
    qtySpan.style.minInlineSize = '1.5rem';
    qtySpan.style.textAlign = 'center';

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'qty-btn';
    plusBtn.textContent = '+';
    plusBtn.setAttribute('aria-label', `Aumentar quantidade de ${item.name}`);
    plusBtn.addEventListener('click', () => {
      item.qty += 1;
      renderCartUI();
    });

    controls.append(minusBtn, qtySpan, plusBtn);
    row.append(info, controls);
    listEl.appendChild(row);
  });
}

/**
 * 8. Validação Acessível do Formulário de Contato (blur valida, input limpa)
 */
function initContactFormValidation() {
  const form = document.getElementById('contact-quote-form');
  if (!form) return;

  const fields = form.querySelectorAll('input[required], select[required], textarea[required]');

  const validateField = (field) => {
    const errorEl = document.getElementById(`${field.id}-error`);
    if (!field.checkValidity()) {
      field.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.textContent = field.dataset.errorMsg || 'Por favor, preencha este campo corretamente.';
      }
      return false;
    }
    field.removeAttribute('aria-invalid');
    if (errorEl) {
      errorEl.textContent = '';
    }
    return true;
  };

  fields.forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      field.setCustomValidity('');
      if (field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let firstInvalid = null;
    fields.forEach((field) => {
      const valid = validateField(field);
      if (!valid && !firstInvalid) {
        firstInvalid = field;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const formData = new FormData(form);
    const name = formData.get('full_name') || '';
    const phone = formData.get('phone') || '';
    const neighborhood = formData.get('neighborhood') || '';
    const details = formData.get('message') || '';

    const waMessage = [
      `Olá, *Chopp Germânia Moema*! 🍺`,
      `Enviei uma solicitação de orçamento pelo site:`,
      ``,
      `• *Nome:* ${name}`,
      `• *WhatsApp/Telefone:* ${phone}`,
      `• *Bairro/Local do Evento:* ${neighborhood}`,
      details ? `• *Detalhes do Pedido:* ${details}` : null
    ]
      .filter(Boolean)
      .join('\n');

    openWhatsApp(waMessage);
  });
}

/**
 * Utilitário para abrir WhatsApp oficial da distribuidora Moema
 */
function openWhatsApp(text) {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

