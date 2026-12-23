/* Логіка всіх варіантів: розмітка секцій будується з shared/content.js */
(function () {
  'use strict';

  const C = window.SITE;
  if (!C) return;

  const ROOT = '/';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STUB = '#stub'; // посилання-заглушка замість дзвінка та месенджера
  const DESKTOP_QUERY = '(min-width: 1024px)';

  const ICONS = {
    shield: '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/>',
    pulse: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M6 11h3l1.5-3 3 6 1.5-3h3M9 21h6M12 17v4"/>',
    camera: '<path d="M4 7h4l1.5-2.5h5L16 7h4v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    star: '<path fill="currentColor" stroke="none" d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1-4.5-4.3 6.1-.8z"/>',
    arrows: '<path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    card: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>',
    cash: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><circle cx="12" cy="12" r="2.5"/>',
  };

  /* ---------- Утиліти ---------- */

  function h(tag, props, ...children) {
    const el = document.createElement(tag);
    Object.entries(props || {}).forEach(([key, value]) => {
      if (value === false || value === null || value === undefined) return;
      if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
      else el.setAttribute(key, value === true ? '' : value);
    });
    el.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
    return el;
  }

  function icon(name, className) {
    const wrap = h('span', { class: className || 'icon', 'aria-hidden': 'true' });
    // Лише статичні рядки з ICONS, зовнішніх даних тут немає
    wrap.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false">${ICONS[name] || ''}</svg>`;
    return wrap;
  }

  const lookup = (path) => path.split('.').reduce((node, key) => (node ? node[key] : undefined), C);
  const asset = (path) => (/^(https?:)?\/\//.test(path) || path.startsWith('/') ? path : ROOT + path);
  // Гривня за стандартом uk-UA: «1 250 ₴»
  const moneyFormat = new Intl.NumberFormat(C.locale, { style: 'currency', currency: C.currency, maximumFractionDigits: 0 });
  const numberFormat = new Intl.NumberFormat(C.locale, { maximumFractionDigits: 0 });
  // Старіші браузери пишуть «грн» замість знака гривні, тому підставляємо ₴ самі
  const money = (value) => moneyFormat.formatToParts(value).map((part) => (part.type === 'currency' ? '₴' : part.value)).join('');
  const priceFrom = (value) => `${C.services.pricePrefix} ${money(value)}`;
  // Множина за правилами української: 1 послуга, 2 послуги, 5 послуг
  const pluralRules = new Intl.PluralRules(C.locale);
  const plural = (count, forms) => `${numberFormat.format(count)} ${forms[pluralRules.select(count)] || forms.many}`;

  function picture(src, alt, width, height, className) {
    // SVG-заглушки отримують клас, щоб дизайн міг їх тонувати; справжні фото не тонуються
    const placeholder = src.endsWith('.svg') ? ' is-placeholder' : '';
    return h('span', { class: `media${placeholder} ${className || ''}`.trim() },
      h('img', { src: asset(src), alt, width, height, loading: 'lazy', decoding: 'async' }));
  }

  function sectionHead(data, id, lead) {
    return h('header', { class: 'section-head', 'data-reveal': true },
      h('p', { class: 'eyebrow' }, data.eyebrow),
      h('h2', { class: 'section-title', id: `${id}-title`, tabindex: '-1' }, data.title),
      lead ? h('p', { class: 'section-lead' }, lead) : null);
  }

  function scrollToElement(el) {
    el.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'start' });
  }

  const prefill = (detail) => document.dispatchEvent(new CustomEvent('demo:prefill', { detail }));

  /* ---------- Статична розмітка (шапка, hero) синхронізується з content.js ---------- */

  function bindStatic() {
    document.querySelectorAll('[data-text]').forEach((el) => {
      const value = lookup(el.dataset.text);
      if (typeof value === 'string' && el.textContent !== value) el.textContent = value;
    });
    document.querySelectorAll('[data-aria-label]').forEach((el) => {
      const value = lookup(el.dataset.ariaLabel);
      if (typeof value === 'string') el.setAttribute('aria-label', value);
    });
    document.querySelectorAll('[data-tel]').forEach((el) => el.setAttribute('href', C.contacts.phoneHref || STUB));
    document.querySelectorAll('[data-src]').forEach((el) => {
      const value = lookup(el.dataset.src);
      if (!value) return;
      if (el.getAttribute('src') !== asset(value)) el.setAttribute('src', asset(value));
    });
    document.querySelectorAll('[data-metrics] > li').forEach((li, index) => {
      const metric = C.metrics[index];
      if (!metric) return;
      li.querySelector('strong').textContent = metric.value;
      li.querySelector('span').textContent = metric.label;
    });
    if (!C.demo.showBanner) document.querySelectorAll('[data-banner]').forEach((el) => el.remove());
  }

  /* ---------- Секції ---------- */

  function renderAdvantages(root) {
    root.append(h('div', { class: 'container' },
      sectionHead(C.advantages, root.id),
      h('ul', { class: 'advantages-list' }, C.advantages.items.map((item) =>
        h('li', { class: 'advantage', 'data-reveal': true }, icon(item.icon, 'advantage-icon'), h('p', {}, item.title))))));
  }

  function renderServices(root) {
    root.append(h('div', { class: 'container' },
      sectionHead(C.services, root.id, C.services.note),
      h('ul', { class: 'services-list' }, C.services.items.map((s) =>
        h('li', { class: 'service', 'data-reveal': true },
          h('h3', { class: 'service-name' }, s.name),
          h('p', { class: 'service-text' }, s.text),
          h('p', { class: 'service-price' }, priceFrom(s.price),
            h('span', { class: 'price-note' }, [s.priceNote, C.services.estimateTag].filter(Boolean).join(' · '))),
          h('button', { type: 'button', class: 'btn btn--ghost service-btn', 'aria-label': `${C.ui.book}: ${s.name}`, onclick: () => prefill({ serviceId: s.id }) }, C.ui.book))))));
  }

  function estimate(classId, serviceIds) {
    const cfg = C.calculator;
    const carClass = cfg.classes.find((c) => c.id === classId);
    const chosen = C.services.items.filter((s) => serviceIds.includes(s.id));
    const low = chosen.reduce((sum, s) => sum + s.price, 0) * carClass.coefficient;
    const round = (v) => Math.round(v / cfg.roundTo) * cfg.roundTo;
    const range = cfg.resultText
      .replace('{from}', numberFormat.format(round(low)))
      .replace('{to}', money(round(low * cfg.upperFactor)));
    return { carClass, chosen, range };
  }

  function calcChoice(type, name, value, label, extra) {
    return h('label', { class: 'choice' },
      h('input', { type, name, value }),
      h('span', { class: 'choice-body' }, h('span', { class: 'choice-label' }, label), h('span', { class: 'choice-extra' }, extra)));
  }

  function calcPanels(result) {
    const cfg = C.calculator;
    return [
      h('fieldset', { class: 'calc-panel' },
        h('legend', { tabindex: '-1' }, cfg.classQuestion),
        h('div', { class: 'choices choices--class' }, cfg.classes.map((c) => calcChoice('radio', 'car-class', c.id, c.name, c.examples)))),
      h('fieldset', { class: 'calc-panel' },
        h('legend', { tabindex: '-1' }, cfg.servicesQuestion),
        h('p', { class: 'calc-hint' }, cfg.servicesHint),
        h('div', { class: 'choices choices--services' }, C.services.items.map((s) => calcChoice('checkbox', 'calc-service', s.id, s.name, priceFrom(s.price))))),
      h('div', { class: 'calc-panel' }, result),
    ];
  }

  function calcResult(state, onRestart) {
    const cfg = C.calculator;
    const data = estimate(state.classId, state.serviceIds);
    const summary = `${data.carClass.name}; ${data.chosen.map((s) => s.name).join(', ')}; ${data.range}`;
    const serviceId = data.chosen.length === 1 ? data.chosen[0].id : 'many';
    return [
      h('h3', { class: 'calc-result-title', tabindex: '-1' }, cfg.resultTitle),
      h('p', { class: 'calc-sum' }, data.range),
      h('p', { class: 'calc-disclaimer' }, cfg.disclaimer),
      h('p', { class: 'calc-hint' }, cfg.chosenText.replace('{count}', plural(data.chosen.length, C.plurals.service))),
      h('ul', { class: 'calc-summary' },
        h('li', {}, h('span', {}, data.carClass.name)),
        data.chosen.map((s) => h('li', {}, h('span', {}, s.name), h('span', {}, priceFrom(s.price))))),
      h('div', { class: 'calc-result-actions' },
        h('button', { type: 'button', class: 'btn btn--primary', onclick: () => prefill({ serviceId, calc: summary }) }, cfg.send),
        h('button', { type: 'button', class: 'btn btn--ghost', onclick: onRestart }, cfg.restart)),
    ];
  }

  function renderCalculator(root) {
    const cfg = C.calculator;
    const initial = { step: 0, classId: null, serviceIds: [] };
    let state = initial;

    const progressText = h('p', { class: 'calc-progress-text', 'aria-live': 'polite' });
    const dots = cfg.stepNames.map((name, i) => h('li', {}, h('span', { class: 'calc-dot' }, String(i + 1)), h('span', { class: 'calc-dot-name' }, name)));
    const error = h('p', { class: 'field-error calc-error', role: 'alert' });
    const result = h('div', { class: 'calc-result' });
    const panels = calcPanels(result);
    const back = h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => go(state.step - 1) }, cfg.back);
    const nav = h('div', { class: 'calc-nav' }, back, h('button', { type: 'submit', class: 'btn btn--primary calc-next' }, cfg.next));
    const form = h('form', { class: 'calc', novalidate: true, 'data-reveal': true },
      h('div', { class: 'calc-progress' }, progressText, h('ol', { class: 'calc-dots' }, dots)),
      panels, error, nav);

    function paint() {
      panels.forEach((panel, i) => { panel.hidden = i !== state.step; });
      dots.forEach((dot, i) => {
        dot.classList.toggle('is-done', i < state.step);
        if (i === state.step) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
      });
      progressText.textContent = `${cfg.stepLabel} ${state.step + 1} ${cfg.of} ${panels.length}`;
      error.textContent = '';
      back.hidden = state.step === 0;
      nav.hidden = state.step === panels.length - 1;
    }

    function go(step) {
      state = { ...state, step };
      if (step === panels.length - 1) result.replaceChildren(...calcResult(state, restart));
      paint();
      panels[step].querySelector('legend, .calc-result-title').focus({ preventScroll: true });
      if (form.getBoundingClientRect().top < 0) scrollToElement(form);
    }

    function restart() {
      form.reset();
      state = initial;
      go(0);
    }

    form.addEventListener('change', () => {
      const picked = form.querySelector('input[name="car-class"]:checked');
      state = {
        ...state,
        classId: picked ? picked.value : null,
        serviceIds: [...form.querySelectorAll('input[name="calc-service"]:checked')].map((i) => i.value),
      };
      error.textContent = '';
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (state.step === 0 && !state.classId) { error.textContent = cfg.errorClass; return; }
      if (state.step === 1 && !state.serviceIds.length) { error.textContent = cfg.errorServices; return; }
      if (state.step < panels.length - 1) go(state.step + 1);
    });

    paint();
    root.append(h('div', { class: 'container' }, sectionHead(cfg, root.id, cfg.lead), form));
  }

  function renderProcess(root) {
    root.append(h('div', { class: 'container' },
      sectionHead(C.process, root.id),
      h('ol', { class: 'steps' }, C.process.steps.map((step, i) =>
        h('li', { class: 'step', 'data-reveal': true },
          h('span', { class: 'step-num', 'aria-hidden': 'true' }, String(i + 1).padStart(2, '0')),
          h('h3', {}, step.title),
          h('p', {}, step.text))))));
  }

  function renderPayment(root) {
    const cfg = C.payment;
    root.append(h('div', { class: 'container' },
      sectionHead(cfg, root.id),
      h('ul', { class: 'payment-list' }, cfg.items.map((item) =>
        h('li', { class: 'payment-item', 'data-reveal': true },
          icon(item.icon, 'payment-icon'),
          h('div', {}, h('h3', {}, item.title), h('p', {}, item.text))))),
      h('div', { class: 'parts', 'data-reveal': true },
        h('h3', {}, cfg.parts.title),
        h('p', {}, cfg.parts.text)),
      h('p', { class: 'sample-note' }, cfg.sampleNote)));
  }

  function buildCompare(cfg) {
    const box = h('div', { class: 'compare' });
    const range = h('input', {
      type: 'range', min: '0', max: '100', value: '50', class: 'compare-range', 'aria-label': cfg.sliderLabel,
      oninput: (event) => box.style.setProperty('--pos', `${event.target.value}%`),
    });
    box.append(
      picture(cfg.after.image, cfg.after.alt, 1200, 750, 'compare-after'),
      picture(cfg.before.image, cfg.before.alt, 1200, 750, 'compare-before'),
      h('span', { class: 'compare-tag compare-tag--before', 'aria-hidden': 'true' }, cfg.beforeLabel),
      h('span', { class: 'compare-tag compare-tag--after', 'aria-hidden': 'true' }, cfg.afterLabel),
      h('span', { class: 'compare-line', 'aria-hidden': 'true' }, icon('arrows', 'compare-knob')),
      range);
    return h('figure', { class: 'compare-wrap', 'data-reveal': true }, box,
      h('figcaption', {}, h('strong', {}, cfg.title), h('span', {}, cfg.hint)));
  }

  function renderWorks(root) {
    const cfg = C.works;
    root.append(h('div', { class: 'container' },
      sectionHead(cfg, root.id, cfg.lead),
      buildCompare(cfg.compare),
      h('ul', { class: 'gallery' }, cfg.items.map((item) =>
        h('li', { class: 'work', 'data-reveal': true },
          h('figure', {}, picture(item.image, item.alt, 800, 600), h('figcaption', {}, item.title)))))));
  }

  function renderReviews(root) {
    const cfg = C.reviews;
    root.append(h('div', { class: 'container' },
      sectionHead(cfg, root.id, cfg.note),
      h('ul', { class: 'reviews-list' }, cfg.items.map((r) =>
        h('li', { class: 'review', 'data-reveal': true },
          h('p', { class: 'stars', role: 'img', 'aria-label': cfg.ratingLabel.replace('{n}', r.rating) },
            Array.from({ length: r.rating }, () => icon('star', 'star'))),
          h('blockquote', {}, h('p', {}, r.text)),
          h('p', { class: 'review-author' }, h('strong', {}, r.name), h('span', {}, `${r.car} · ${cfg.sampleTag}`)))))));
  }

  // Якщо список прокручується по горизонталі, він має бути доступний з клавіатури
  function initScrollers() {
    document.querySelectorAll('.reviews-list').forEach((list) => {
      const update = () => {
        if (list.scrollWidth > list.clientWidth + 1) list.setAttribute('tabindex', '0');
        else list.removeAttribute('tabindex');
      };
      update();
      window.addEventListener('resize', update);
    });
  }

  function renderTeam(root) {
    const cfg = C.team;
    root.append(h('div', { class: 'container' },
      sectionHead(cfg, root.id),
      h('ul', { class: 'team-list' }, cfg.items.map((m) =>
        h('li', { class: 'member', 'data-reveal': true },
          picture(m.image, `${m.name}, ${m.role.toLowerCase()}`, 600, 750),
          h('div', { class: 'member-info' },
            h('h3', {}, m.name),
            h('p', { class: 'member-role' }, m.role),
            h('p', { class: 'member-exp' }, `${cfg.experienceLabel}: ${plural(m.years, C.plurals.year)}`)))))));
  }

  function faqItem(item, i) {
    const panelId = `faq-panel-${i}`;
    const buttonId = `faq-button-${i}`;
    const button = h('button', { type: 'button', class: 'faq-button', id: buttonId, 'aria-expanded': 'false', 'aria-controls': panelId },
      h('span', {}, item.q), h('span', { class: 'faq-sign', 'aria-hidden': 'true' }));
    const wrap = h('div', { class: 'faq-item', 'data-reveal': true },
      h('h3', {}, button),
      h('div', { class: 'faq-panel', id: panelId, role: 'region', 'aria-labelledby': buttonId },
        h('div', { class: 'faq-panel-inner' }, h('p', {}, item.a))));
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(open));
      wrap.classList.toggle('is-open', open);
    });
    return wrap;
  }

  function renderFaq(root) {
    root.append(h('div', { class: 'container' }, sectionHead(C.faq, root.id), h('div', { class: 'faq-list' }, C.faq.items.map(faqItem))));
  }

  /* ---------- Форма ---------- */

  // Розбирає введений номер: +380XXXXXXXXX, 380…, 0XXXXXXXXX або без коду. Повертає цифри після +380
  function parsePhone(value) {
    const text = value.trim();
    const all = text.replace(/\D/g, '');
    if (!all) return { national: '', foreign: false, touched: false };
    if (all.startsWith('380')) return { national: all.slice(3, 12), foreign: false, touched: true };
    if ('380'.startsWith(all)) return { national: '', foreign: false, touched: true, typingPrefix: all }; // ще вводять код країни
    if (all.startsWith('0')) return { national: all.slice(1, 10), foreign: false, touched: true };
    // Номер з іншим кодом країни не підганяємо під +380: він просто не пройде перевірку
    if (text.startsWith('+')) return { national: all.slice(0, 15), foreign: true, touched: true };
    return { national: all.slice(0, 9), foreign: false, touched: true };
  }

  function formatPhone(value) {
    const { national: d, foreign, touched, typingPrefix } = parsePhone(value);
    if (!touched) return '';
    if (typingPrefix) return `+${typingPrefix}`; // «+3», «+38»: не добудовуємо префікс, поки його вводять
    if (foreign) return `+${d}`;
    return [
      '+380',
      d.length ? ` ${d.slice(0, 2)}` : '',
      d.length > 2 ? ` ${d.slice(2, 5)}` : '',
      d.length > 5 ? ` ${d.slice(5, 7)}` : '',
      d.length > 7 ? ` ${d.slice(7, 9)}` : '',
    ].join('');
  }

  // Мобільні коди (39, 50, 63, 66, 67, 68, 73, 9X) і міські номери: дев’ять цифр після +380
  const isValidPhone = (value) => {
    const { national, foreign } = parsePhone(value);
    return !foreign && /^([3-6]\d|73|9\d)\d{7}$/.test(national);
  };

  // Маска +380 зі збереженням позиції курсора. Стирання останньої цифри прибирає й префікс
  function applyMask(input, event) {
    const erasing = event && /^delete/.test(event.inputType || '');
    if (erasing && !parsePhone(input.value).national) { input.value = ''; return; }
    const caret = input.selectionStart;
    const atEnd = caret === input.value.length;
    const digitsBefore = input.value.slice(0, caret).replace(/\D/g, '').length;
    input.value = formatPhone(input.value);
    if (atEnd) return;
    let position = 0;
    for (let seen = 0; position < input.value.length && seen < digitsBefore; position += 1) {
      if (/\d/.test(input.value[position])) seen += 1;
    }
    input.setSelectionRange(position, position);
  }

  function field(id, label, control, note) {
    return h('div', { class: `field field--${id}` },
      h('label', { for: id }, label, note ? h('span', { class: 'field-note' }, ` — ${note}`) : null),
      control,
      h('p', { class: 'field-error', id: `${id}-error` }));
  }

  function setError(control, message) {
    const errorEl = document.getElementById(`${control.id}-error`);
    errorEl.textContent = message;
    control.setAttribute('aria-invalid', String(Boolean(message)));
    if (message) control.setAttribute('aria-describedby', errorEl.id);
    else control.removeAttribute('aria-describedby');
  }

  function formControls() {
    const cfg = C.form;
    return {
      name: h('input', { id: 'f-name', name: 'name', type: 'text', autocomplete: 'name', placeholder: cfg.namePlaceholder, required: true, maxlength: '60' }),
      phone: h('input', { id: 'f-phone', name: 'phone', type: 'tel', inputmode: 'tel', autocomplete: 'tel', placeholder: cfg.phonePlaceholder, required: true }),
      car: h('input', { id: 'f-car', name: 'car', type: 'text', placeholder: cfg.carPlaceholder, maxlength: '80' }),
      service: h('select', { id: 'f-service', name: 'service' },
        h('option', { value: '' }, cfg.serviceEmpty),
        C.services.items.map((s) => h('option', { value: s.name }, s.name)),
        h('option', { value: cfg.serviceMany }, cfg.serviceMany),
        h('option', { value: cfg.serviceOther }, cfg.serviceOther)),
      time: h('select', { id: 'f-time', name: 'time' }, cfg.times.map((t) => h('option', { value: t }, t))),
      comment: h('textarea', { id: 'f-comment', name: 'comment', rows: '4', placeholder: cfg.commentPlaceholder, maxlength: '1000' }),
    };
  }

  // Блок «Ваш розрахунок» над полями форми
  function calcAttachment() {
    let value = '';
    const text = h('p', {});
    const set = (next) => {
      value = next;
      text.textContent = next;
      box.hidden = !next;
    };
    const box = h('div', { class: 'form-calc', hidden: true },
      h('strong', {}, C.form.calcTitle), text,
      h('button', { type: 'button', class: 'link-button', onclick: () => set('') }, C.form.calcRemove));
    return { box, set, get: () => value };
  }

  function renderForm(root) {
    const cfg = C.form;
    const controls = formControls();
    const { name, phone, service } = controls;
    const calc = calcAttachment();
    const submit = h('button', { type: 'submit', class: 'btn btn--primary form-submit' }, cfg.submit);
    const failure = h('div', { class: 'form-failure', role: 'alert' });
    const success = h('div', { class: 'form-success', role: 'status', tabindex: '-1' });

    const form = h('form', { class: 'form', novalidate: true, 'data-reveal': true },
      calc.box,
      field('f-name', cfg.name, name),
      field('f-phone', cfg.phone, phone),
      field('f-car', cfg.car, controls.car, cfg.optional),
      field('f-service', cfg.service, service),
      field('f-time', cfg.time, controls.time),
      field('f-comment', cfg.comment, controls.comment, cfg.optional),
      failure, submit);

    phone.addEventListener('input', (event) => { applyMask(phone, event); if (isValidPhone(phone.value)) setError(phone, ''); });
    name.addEventListener('input', () => { if (name.value.trim()) setError(name, ''); });

    function validate() {
      setError(name, name.value.trim() ? '' : cfg.errorName);
      setError(phone, isValidPhone(phone.value) ? '' : cfg.errorPhone);
      return [name, phone].find((c) => c.getAttribute('aria-invalid') === 'true');
    }

    function showForm() {
      success.replaceChildren();
      form.hidden = false;
    }

    function showResult(message) {
      success.replaceChildren(
        icon('check', 'success-icon'),
        h('p', {}, message),
        h('button', { type: 'button', class: 'btn btn--ghost', onclick: () => { showForm(); name.focus(); } }, cfg.again));
      form.reset();
      calc.set('');
      form.hidden = true;
      success.focus({ preventScroll: true });
      scrollToElement(root);
    }

    function showFailure() {
      failure.replaceChildren(h('p', {}, cfg.error), h('a', { href: C.contacts.phoneHref || STUB, class: 'form-failure-phone' }, C.contacts.phone));
    }

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      failure.replaceChildren();
      const invalid = validate();
      if (invalid) { invalid.focus(); return; }
      // Демо: дані нікуди не надсилаються й не зберігаються. Відправлення дає shared/send-netlify.js
      if (!window.SITE_SEND) { showResult(cfg.demoMessage); return; }
      submit.disabled = true;
      submit.textContent = cfg.sending;
      try {
        await window.SITE_SEND(form, { design: document.body.dataset.variant || '', calculation: calc.get() });
        showResult(cfg.success);
      } catch (error) {
        console.error('Не вдалося надіслати заявку:', error);
        showFailure();
      } finally {
        submit.disabled = false;
        submit.textContent = cfg.submit;
      }
    });

    document.addEventListener('demo:prefill', (event) => {
      const { serviceId, calc: summary } = event.detail;
      const found = C.services.items.find((s) => s.id === serviceId);
      showForm();
      service.value = found ? found.name : cfg.serviceMany;
      calc.set(summary || '');
      scrollToElement(root);
      root.querySelector('.section-title').focus({ preventScroll: true });
    });

    root.append(h('div', { class: 'container form-layout' },
      sectionHead(cfg, root.id, cfg.lead),
      h('div', { class: 'form-box' }, form, success)));
  }

  /* ---------- Контакти, карта й футер ---------- */

  const MESSENGER_KEYS = ['telegram', 'viber', 'whatsapp', 'instagram'];

  function messengerLink(key, className) {
    const href = C.contacts.messengers[key];
    return h('a', { class: className, href: href || STUB, target: href ? '_blank' : null, rel: href ? 'noopener' : null }, C.messengerNames[key]);
  }

  // Позначка «Зараз відчинено / зачинено» за київським часом
  function isOpenNow(now) {
    const { timeZone, days } = C.contacts.schedule;
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
    const get = (type) => parts.find((part) => part.type === type).value;
    const dayIndex = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 }[get('weekday')];
    const range = days[dayIndex];
    if (!range) return false;
    const minutes = Number(get('hour')) * 60 + Number(get('minute'));
    return minutes >= range[0] * 60 && minutes < range[1] * 60;
  }

  function paintOpenBadges() {
    const open = isOpenNow(new Date());
    document.querySelectorAll('[data-open-badge]').forEach((el) => {
      el.textContent = open ? C.openBadge.open : C.openBadge.closed;
      el.classList.toggle('is-open', open);
    });
  }

  function initOpenBadges() {
    paintOpenBadges();
    window.setInterval(paintOpenBadges, 60000);
  }

  function renderContacts(root) {
    const cfg = C.contactsSection;
    const info = C.contacts;
    const row = (label, value) => h('div', { class: 'contact-row' }, h('dt', {}, label), h('dd', {}, value));
    root.append(h('div', { class: 'container' },
      sectionHead(cfg, root.id),
      h('div', { class: 'contacts-grid' },
        h('div', { class: 'contacts-info', 'data-reveal': true },
          h('dl', {},
            row(cfg.addressLabel, `${info.city}, ${info.address}`),
            row(cfg.phoneLabel, h('a', { href: info.phoneHref || STUB }, info.phone)),
            row(cfg.emailLabel, h('a', { href: `mailto:${info.email}` }, info.email)),
            row(cfg.hoursLabel, h('span', {}, info.hours, ' ', h('span', { class: 'open-badge', 'data-open-badge': true })))),
          h('p', { class: 'contacts-label' }, cfg.messengersLabel),
          h('div', { class: 'contacts-actions' },
            MESSENGER_KEYS.map((key) => messengerLink(key, key === 'telegram' ? 'btn btn--primary' : 'btn btn--ghost')),
            h('a', { class: 'btn btn--ghost', href: info.phoneHref || STUB, 'data-call': 'duplicate' }, C.ui.call))),
        renderMap())));
  }

  /* Leaflet лежить у shared/vendor і вантажиться лише коли карта наближається до екрана */
  const LEAFLET_DIR = '/shared/vendor/leaflet/';
  const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  let leafletPromise = null;

  function loadLeaflet() {
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve, reject) => {
      const script = h('script', { src: `${LEAFLET_DIR}leaflet.js` });
      script.addEventListener('load', () => (window.L ? resolve(window.L) : reject(new Error('Leaflet не ініціалізовано'))));
      script.addEventListener('error', () => reject(new Error('Не вдалося завантажити Leaflet')));
      document.head.append(h('link', { rel: 'stylesheet', href: `${LEAFLET_DIR}leaflet.css` }), script);
    });
    return leafletPromise;
  }

  function mountMap(box, canvas, fallback) {
    const cfg = C.contactsSection;
    const { lat, lng, zoom } = cfg.map;
    loadLeaflet().then((L) => {
      canvas.hidden = false;
      const map = L.map(canvas, {
        center: [lat, lng], zoom, zoomControl: false, attributionControl: false, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false,
      });
      L.control.zoom({ zoomInTitle: cfg.zoomIn, zoomOutTitle: cfg.zoomOut }).addTo(map);
      L.tileLayer(TILES, { maxZoom: 19 }).addTo(map);
      const credit = h('a', { href: 'https://www.openstreetmap.org/copyright', target: '_blank', rel: 'noopener' }, cfg.attribution);
      L.control.attribution({ prefix: false }).addAttribution(credit.outerHTML).addTo(map);
      L.marker([lat, lng], {
        keyboard: false,
        icon: L.divIcon({ className: 'map-pin', html: '<span></span>', iconSize: [30, 38], iconAnchor: [15, 38] }),
      }).addTo(map);
      box.classList.add('is-ready');
      window.setTimeout(() => map.invalidateSize(), 0);
    }).catch((error) => {
      console.error('Карту не завантажено:', error);
      fallback.append(h('span', { class: 'map-fallback-note' }, cfg.mapFallback));
    });
  }

  function renderMap() {
    const cfg = C.contactsSection;
    const { lat, lng } = cfg.map;
    const fallback = h('p', { class: 'map-fallback' }, h('span', {}, `${C.contacts.city}, ${C.contacts.address}`));
    const canvas = h('div', { class: 'map-canvas', role: 'region', 'aria-label': cfg.mapTitle, hidden: true });
    const box = h('div', { class: 'map' }, fallback, canvas);
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        mountMap(box, canvas, fallback);
      }, { rootMargin: '300px 0px' });
      observer.observe(box);
    } else {
      window.addEventListener('load', () => mountMap(box, canvas, fallback), { once: true });
    }
    return h('div', { class: 'map-wrap', 'data-reveal': true }, box,
      h('a', { class: 'map-link', href: `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, target: '_blank', rel: 'noopener' }, cfg.route));
  }

  function renderFooter(root) {
    const info = C.contacts;
    root.append(h('div', { class: 'container footer-grid' },
      h('p', { class: 'footer-logo' }, h('img', { src: asset(info.logo), alt: info.name, width: 150, height: 32 })),
      h('address', {},
        h('span', {}, `${info.city}, ${info.address}`),
        h('a', { href: info.phoneHref || STUB }, info.phone),
        h('a', { href: `mailto:${info.email}` }, info.email),
        h('span', {}, info.hours)),
      h('nav', { class: 'footer-legal', 'aria-label': C.footer.legalLabel },
        C.footer.links.map((link) => h('a', { href: link.href }, link.text))),
      h('p', { class: 'footer-note' }, C.footer.note),
      h('p', { class: 'footer-requisites' }, C.footer.requisites)));
  }

  // Сторінки-заглушки правової частини (/privacy/, /offer/, /terms/)
  function renderLegal(root) {
    const page = C.legal.pages[root.dataset.page];
    if (!page) return;
    document.title = `${page.title} · ${C.contacts.name}`;
    root.append(h('div', { class: 'container legal' },
      h('h1', { id: 'legal-title' }, page.title),
      h('p', {}, page.text),
      h('p', { class: 'legal-note' }, C.legal.stubNote),
      h('a', { class: 'btn btn--ghost', href: '/' }, C.legal.back)));
  }

  function renderPicker(root) {
    root.querySelectorAll('[data-design]').forEach((card, i) => {
      const design = C.picker.designs[i];
      if (!design) return;
      card.querySelector('a').setAttribute('href', design.href);
      const img = card.querySelector('img');
      img.setAttribute('src', asset(design.image));
      img.setAttribute('alt', design.alt);
      ['letter', 'name', 'text'].forEach((key) => { card.querySelector(`[data-key="${key}"]`).textContent = design[key]; });
    });
  }

  const RENDERERS = {
    advantages: renderAdvantages,
    payment: renderPayment,
    legal: renderLegal,
    services: renderServices,
    calculator: renderCalculator,
    process: renderProcess,
    works: renderWorks,
    reviews: renderReviews,
    team: renderTeam,
    faq: renderFaq,
    form: renderForm,
    contacts: renderContacts,
    footer: renderFooter,
    picker: renderPicker,
  };

  /* ---------- Меню, поява блоків, нижня панель ---------- */

  function initMenu() {
    const toggle = document.querySelector('[data-menu-open]');
    const menu = document.getElementById('menu');
    if (!toggle || !menu) return;
    const root = document.documentElement;
    const outside = () => document.querySelectorAll('[data-banner], .logo, .header-call, .burger, main, footer, .mobile-bar');

    function setOpen(open) {
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      outside().forEach((el) => { el.inert = open; });
    }

    const closeAndRestore = () => { setOpen(false); toggle.focus(); };

    toggle.addEventListener('click', () => {
      setOpen(true);
      menu.querySelector('[data-menu-close]').focus({ preventScroll: true });
    });
    menu.querySelector('[data-menu-close]').addEventListener('click', closeAndRestore);
    menu.addEventListener('click', (event) => { if (event.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && root.classList.contains('menu-open')) closeAndRestore();
    });
    window.matchMedia(DESKTOP_QUERY).addEventListener('change', () => setOpen(false));
  }

  function initReveal() {
    if (REDUCED || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      entries.filter((e) => e.isIntersecting).forEach((entry, i) => {
        entry.target.style.setProperty('--delay', `${Math.min(i, 5) * 70}ms`);
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  // Ховаємо нижню панель, поки відкрита клавіатура
  function initMobileBar() {
    const bar = document.querySelector('.mobile-bar');
    if (!bar) return;
    const typing = 'input:not([type="radio"]):not([type="checkbox"]):not([type="range"]), textarea';
    document.addEventListener('focusin', (event) => bar.classList.toggle('is-hidden', event.target.matches(typing)));
    document.addEventListener('focusout', () => bar.classList.remove('is-hidden'));
  }

  /* ---------- Кнопки «Зателефонувати»: на комп’ютері ведуть у месенджер ---------- */

  const MOUSE_QUERY = '(hover: hover) and (pointer: fine)';

  function isDesktop() {
    const ua = navigator.userAgent;
    const isMobileUa = /Android|iPhone|iPad|iPod|Mobile|Tablet|Silk|Kindle|Opera Mini|IEMobile/i.test(ua);
    // iPad з iPadOS видає себе за Mac, відрізняємо його за сенсорним екраном
    const isIpad = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
    return window.matchMedia(MOUSE_QUERY).matches && !isMobileUa && !isIpad;
  }

  function applyCallMode() {
    const desktop = isDesktop();
    document.querySelectorAll('[data-call]').forEach((el) => {
      const label = el.querySelector('span') || el;
      const messenger = C.contacts.desktopMessenger;
      label.textContent = desktop ? C.ui.callDesktop.replace('{name}', C.messengerNames[messenger]) : C.ui.call;
      const target = desktop ? C.contacts.messengers[messenger] : C.contacts.phoneHref;
      el.setAttribute('href', target || STUB);
      if (desktop && target) {
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
      } else {
        el.removeAttribute('target');
        el.removeAttribute('rel');
      }
      // Поруч уже є кнопки месенджерів, друге таке саме посилання не показуємо
      if (el.dataset.call === 'duplicate') el.hidden = desktop;
    });
  }

  function initCallButtons() {
    applyCallMode();
    window.matchMedia(MOUSE_QUERY).addEventListener('change', applyCallMode);
  }

  /* ---------- Плашка з імʼям із ?for= ---------- */

  function readName() {
    const raw = new URLSearchParams(window.location.search).get(C.demo.nameParam) || '';
    const clean = raw.replace(/[\p{C}\s]+/gu, ' ').trim();
    return Array.from(clean).slice(0, C.demo.nameMaxLength).join('').trim();
  }

  function initBanner(name) {
    document.querySelectorAll('[data-banner]').forEach((banner) => {
      banner.classList.toggle('has-name', Boolean(name));
      banner.querySelector('[data-banner-text]').textContent = name ? C.demo.forText : C.demo.bannerText;
      const strong = banner.querySelector('[data-banner-name]');
      strong.textContent = name; // лише textContent: імʼя приходить з адреси
      strong.hidden = !name;
    });
  }

  // Переносимо ?for= на внутрішні посилання між сторінками
  function keepName(name) {
    if (!name) return;
    document.querySelectorAll('a[href^="/"]').forEach((link) => {
      const url = new URL(link.getAttribute('href'), window.location.origin);
      url.searchParams.set(C.demo.nameParam, name);
      link.setAttribute('href', url.pathname + url.search + url.hash);
    });
  }

  /* ---------- Вікно замість дзвінка та месенджера ---------- */

  function initStub() {
    const dialog = h('dialog', { class: 'stub', 'aria-labelledby': 'stub-text' },
      h('form', { method: 'dialog', class: 'stub-body' },
        h('p', { id: 'stub-text' }, C.stub.text),
        h('button', { class: 'btn btn--primary', autofocus: true }, C.stub.close)));
    document.body.append(dialog);
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
    document.addEventListener('click', (event) => {
      if (!event.target.closest(`a[href="${STUB}"]`)) return;
      event.preventDefault();
      if (!dialog.open) dialog.showModal();
    });
  }

  function init() {
    bindStatic();
    document.querySelectorAll('[data-render]').forEach((root) => {
      const render = RENDERERS[root.dataset.render];
      if (!render) return;
      try {
        render(root);
      } catch (error) {
        console.error(`Секцію «${root.dataset.render}» не відображено:`, error);
      }
    });
    initMenu();
    initReveal();
    initMobileBar();
    initScrollers();
    initCallButtons();
    initOpenBadges();
    initStub();
    const name = readName();
    initBanner(name);
    keepName(name);
    // Посилання виду /navy/#zapis: після відображення секцій повторюємо прокручування
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
  }

  init();
})();
