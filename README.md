# Шаблон демо-сайта для автомайстерні (Україна)

Сайт українською мовою: гривня, київський час, Telegram/Viber, карта OpenStreetMap. Три варианта дизайна на нейтральных образцах. Чистые HTML, CSS и JS, без сборки и зависимостей.

| Адрес | Что это |
|---|---|
| `/` | выбор варианта |
| `/graphite/` | A «Графіт і золото» |
| `/navy/` | B «Синій і срібло» |
| `/emerald/` | C «Смарагд і шампань» (третий вариант; в ТЗ назывался `/light`, адрес оставлен `/emerald/`) |
| `/privacy/`, `/offer/`, `/terms/` | страницы-заглушки: политика конфиденциальности, оферта, условия |

## Как отправлять демо

Ссылку можно слать всем как есть. Чтобы в плашке было имя, добавьте `?for=Имя`:
`https://<сайт>.netlify.app/?for=Андрея`

Имя пишите так, как оно должно читаться после «Демо-версія для» (родовой падеж: «для Андрія» → `Андрія`): скрипт его не склоняет.

Имя обрезается до 60 символов и сохраняется при переходах между страницами.

В демо ничего не отправляется: кнопки звонка и мессенджеров показывают окно-заглушку, форма — демо-сообщение. Карта — настоящая (OpenStreetMap) с точкой в центре Киева.

## Язык

Все тексты лежат в `shared/content.js`, в разделе `SITE_LOCALES.uk`. Язык берётся из `<html lang>`. Чтобы добавить другой язык, добавьте рядом раздел с такой же структурой (переключателя языков на сайте нет). Суммы форматирует `Intl.NumberFormat('uk-UA')` (знак ₴), множественное число — `Intl.PluralRules('uk')`.

## Посмотреть локально

```bash
python3 -m http.server 8000
```

Откройте http://localhost:8000. Двойным кликом по файлу сайт не откроется: пути начинаются от корня.

## Подключить шаблон в Netlify

1. https://app.netlify.com → **Add new site → Import an existing project → GitHub** → этот репозиторий.
2. Ветка для деплоя — та, что есть в репозитории (`template` или `main`). Build command пустой, Publish directory `.` (задано в `netlify.toml`). **Deploy**.
3. **Site configuration → Change site name** → `autoservice-template`.

Если имя занято, замените `https://autoservice-template.netlify.app` в тегах `og:url` и `og:image` во всех четырёх `index.html`, иначе в мессенджере не будет картинки.

## Как сделать сайт под нового клиента

### 1. Клонировать

```bash
git clone https://github.com/<ваш-логин>/autoservice-template.git client-site
cd client-site
git remote rename origin template
```

Дальше создайте для клиента отдельный репозиторий.

### 2. Тексты и данные: `shared/content.js`

Пройдите по всем блокам с комментарием `// ЗАМЕНИТЬ под клиента`. Пометки «образец» у отзывов убираются вместе с `reviews.sampleTag` (и `· ${cfg.sampleTag}` в `renderReviews` в `shared/app.js`).
Плашку выключает `demo.showBanner: false`.

Часть текстов продублирована в HTML, чтобы первый экран был виден сразу: поправьте заголовок, город и номер в `index.html` каждого варианта, а также `title`, `description` и Open Graph (их мессенджеры читают только из HTML).

### 3. Логотип и фото

- Логотип: замените `assets/logo.svg` (около 150×32, светлый для тёмного фона) или поменяйте путь в `contacts.logo`. В HTML поправьте `alt` и `src`.
- Значки: `assets/favicon.svg`, `assets/apple-touch-icon.png`, картинка для мессенджеров `assets/og-image.png`.
- Фото: положите в `assets/` (WebP или JPG, до 1600px) и поменяйте пути в `content.js`.

| Что | Где в content.js | Пропорции |
|---|---|---|
| Фон первого экрана A и B | `hero.graphite.image`, `hero.navy.image` | 16:10 |
| Арка первого экрана C | `hero.emerald.image` | 4:5 |
| Галерея | `works.items[].image` | 4:3 |
| До и после | `works.compare.before.image`, `after.image` | 16:10 |
| Команда | `team.items[].image` | 4:5 |

Для первого экрана замените путь и в `src` внутри `index.html` варианта. Превью на странице выбора (`assets/preview-*.jpg`) — скриншоты, их стоит переснять.

### 4. Цвета

CSS-переменные в блоке `:root` в начале `graphite/style.css`, `navy/style.css`, `emerald/style.css`: `--bg`, `--card`, `--accent`, `--accent-text`, `--btn-bg`, `--btn-text`, `--text`, `--muted`, `--line`. `--tint` тонирует только SVG-заглушки.

## Где лежат заглушки и как вернуть боевые функции

| Заглушка | Где в коде | Как вернуть |
|---|---|---|
| Телефон и мессенджеры | `contacts.phoneHref`, `contacts.messengers.*` в `shared/content.js`; окно — `initStub` в `shared/app.js`, ссылки `href="#stub"` в HTML | заполнить поля |
| Форма | `renderForm` в `shared/app.js`, ветка `!window.SITE_SEND` | раздел ниже |
| Карта | `contactsSection.map` (lat, lng, zoom) в `shared/content.js`; `renderMap` в `shared/app.js` | вписать координаты клиента |
| Реквизиты и юр. страницы | `footer.requisites`, `footer.links`, `legal.pages` в `shared/content.js`; папки `privacy/`, `offer/`, `terms/` | заменить текстами от юриста |

### Телефон и мессенджеры

```js
phoneHref: 'tel:+380XXXXXXXXX',
messengers: {
  telegram: 'https://t.me/имя_мастерской',
  viber: 'viber://chat?number=%2B380XXXXXXXXX',
  whatsapp: 'https://wa.me/380XXXXXXXXX',
  instagram: 'https://instagram.com/имя_мастерской',
},
desktopMessenger: 'telegram', // telegram | viber | whatsapp
```

Пустое поле = окно-заглушка. На телефонах кнопка «Зателефонувати» открывает `tel:`, на компьютере — выбранный `desktopMessenger` с подписью «Написати в Telegram». Там же поменяйте `phone`, `email`, `address`, `city`.

### График и «Зараз відчинено»

`contacts.hours` — текст, `contacts.schedule.days` — часы работы по дням (1 — понедельник, нет дня — выходной). Статус считается по `Europe/Kyiv` независимо от часового пояса посетителя.

### Карта

Карта — Leaflet (лежит в `shared/vendor/leaflet/`, подгружается только когда блок «Контакти» приближается к экрану) и плитки OpenStreetMap. Поменяйте `contactsSection.map.lat/lng`. Кнопка «Прокласти маршрут» ведёт в Google Maps по этим же координатам. Подпись «© учасники OpenStreetMap» нужна по лицензии, не убирайте её. Публичные плитки OSM рассчитаны на небольшую нагрузку (https://operations.osmfoundation.org/policies/tiles/); для боевого сайта с большим трафиком возьмите провайдера плиток.

### Вернуть приём заявок (Netlify Forms)

1. В трёх `index.html` вариантов добавьте рядом с `app.js`:
   ```html
   <script src="/shared/send-netlify.js" defer></script>
   ```
2. Туда же, перед `</body>`, скрытое описание формы. Netlify находит формы только в статическом HTML:
   ```html
   <form name="zapis" method="POST" data-netlify="true" netlify-honeypot="bot-field" hidden>
     <input name="bot-field"><input name="design"><input name="calculation">
     <input name="name"><input name="phone" type="tel"><input name="car">
     <input name="service"><input name="time"><textarea name="comment"></textarea>
   </form>
   ```
3. В Netlify: **Forms → Enable form detection**, затем **Deploys → Trigger deploy**. Заявки: **Forms → zapis**, письма — **Form notifications**.
4. Отправьте тестовую заявку. Уведомления в Telegram Netlify сам не шлёт, нужна отдельная интеграция.

## Перед запуском сайта клиента

- Заменить все образцы: цены, условия оплаты и запчастей, отзывы, команду, показатели, ответы FAQ.
- Форма собирает имя и телефон: нужны политика конфиденциальности и согласие по закону Украины «Про захист персональних даних». Тексты `privacy/`, `offer/`, `terms/` и реквизиты ФОП в футере (`footer.requisites`) — заглушки, их составляет юрист.
- Убрать `noindex` (в HTML и `netlify.toml`) и `Disallow: /` в `robots.txt`.
