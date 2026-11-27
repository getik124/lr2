# KeyZone — магазин ключів Steam на Vue 3

## 👉 [Відкрити сайт: getik124.github.io/lr2](https://getik124.github.io/lr2/)

[![Відкрити сайт](https://img.shields.io/badge/%D0%92%D1%96%D0%B4%D0%BA%D1%80%D0%B8%D1%82%D0%B8_%D1%81%D0%B0%D0%B9%D1%82-22e8ff?style=for-the-badge&logo=githubpages&logoColor=white)](https://getik124.github.io/lr2/)

Лабораторна робота: каталог з кошиком на Vue 3 + Vite. Сайт публікується на GitHub Pages з гілки `gh-pages` командою `npm run deploy`.

## Запуск

```
npm install
npm run dev
```

Відкрийте http://localhost:5173. Збірка: `npm run build`.

## Як виконано вимоги

| Вимога | Де |
|---|---|
| 1. Каталог 14 ігор (назва, ціна, обкладинка, жанр), JSON через `fetch` | `public/products.json`, `onMounted` у `src/App.vue` |
| 2. Фільтр за категорією і пошук через `computed` | `filteredProducts`, `categories` у `App.vue` |
| 3. Кошик: додати, +/−, видалити; лічильник і сума в шапці | `addToCart`, `increase`, `decrease`, `removeItem`, `cartCount`, `total` |
| 4. Власні компоненти, props + emit | `ProductCard.vue` (`add`), `CartItem.vue` (`increase`/`decrease`/`remove`), `CheckoutForm.vue` (`submit`/`cancel`) |
| 5. Кошик у localStorage через `watch` | `watch(cart, ..., { deep: true })` |
| 6. Повідомлення «кошик порожній» і «нічого не знайдено» | шаблон `App.vue` |
| 7. Адаптивна верстка без горизонтальної прокрутки | `src/style.css`, медіазапити 900px і 600px, `ProductCard.vue`, `CartItem.vue` (480px) |

Обкладинки ігор завантажуються зі Steam; без інтернету показуються локальні SVG з `public/images` (директива `v-fallback` у `src/main.js`). Іконки — компонент `AppIcon.vue`.

**Додатково:** сортування за ціною і за знижкою, промокоди `GAMER10` (−10%) і `STEAM20` (−20%), оформлення з перевіркою полів (ім'я, email + повтор email, згода з умовами), після оплати показуються демо-ключі у форматі XXXXX-XXXXX-XXXXX.
