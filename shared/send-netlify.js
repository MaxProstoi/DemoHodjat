/*
 * Отправка заявок через Netlify Forms. В демо-шаблоне НЕ подключено.
 * Как включить — в README, раздел «Вернуть приём заявок».
 * Пока window.SITE_SEND не задан, форма только показывает демо-сообщение.
 */
(function () {
  'use strict';

  const TIMEOUT_MS = 12000;

  window.SITE_SEND = async function (form, extra) {
    const body = new URLSearchParams(new FormData(form));
    body.set('form-name', 'zapis'); // имя скрытой формы в HTML
    body.set('design', extra.design);
    body.set('calculation', extra.calculation);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(window.location.pathname, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } finally {
      clearTimeout(timer);
    }
  };
})();
