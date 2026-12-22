# Шаблон демо-сайта для автосервиса

Три варианта дизайна на нейтральных образцах. Чистые HTML, CSS и JS, без сборки и зависимостей.

| Адрес | Что это |
|---|---|
| `/` | выбор варианта |
| `/graphite/` | A «Графит и золото» |
| `/navy/` | B «Синий и серебро» |
| `/emerald/` | C «Изумруд и шампань» |

## Как отправлять демо

Ссылку можно слать всем как есть. Чтобы в плашке было имя, добавьте `?for=Имя`:
`https://<сайт>.netlify.app/?for=Андрея`

Имя пишите в родительном падеже («для кого?»): скрипт его не склоняет.

Имя обрезается до 60 символов и сохраняется при переходах между страницами.

В демо ничего не отправляется: кнопки звонка и WhatsApp показывают окно-заглушку, форма — демо-сообщение, вместо карты блок-заглушка.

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
| Телефон и WhatsApp | `contacts.phoneHref`, `contacts.whatsapp` в `shared/content.js`; окно — `initStub` в `shared/app.js`, ссылки `href="#stub"` в HTML | заполнить обе строки |
| Форма | `renderForm` в `shared/app.js`, ветка `!window.SITE_SEND` | раздел ниже |
| Карта | `contactsSection.mapQuery` в `shared/content.js`; `renderMap` в `shared/app.js` | вписать адрес |

### Телефон и WhatsApp

```js
phoneHref: 'tel:+7XXXXXXXXXX',
whatsapp: 'https://wa.me/7XXXXXXXXXX',
```

Скрипт сам подставит ссылки во все кнопки и уберёт окно-заглушку. На компьютере кнопки «Позвонить» станут «Написать в WhatsApp». Там же поменяйте `phone` (номер текстом).

### Карта

```js
mapQuery: 'Город, улица, дом',
```

Появятся виджет Яндекс Карт и ссылка «Построить маршрут». Бесплатный виджет может показывать рекламу.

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
4. Отправьте тестовую заявку. Уведомления в WhatsApp Netlify сам не шлёт, нужна отдельная интеграция.

## Перед запуском сайта клиента

- Заменить все образцы: цены, гарантию, отзывы, команду, показатели, ответы FAQ.
- Форма собирает имя и телефон: нужны согласие и политика по 152-ФЗ. Netlify хранит данные за пределами России, для рабочего сайта выберите другой приём заявок.
- Убрать `noindex` (в HTML и `netlify.toml`) и `Disallow: /` в `robots.txt`.
