<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import ProductCard from './components/ProductCard.vue'
import CartItem from './components/CartItem.vue'
import CheckoutForm from './components/CheckoutForm.vue'
import AppIcon from './components/AppIcon.vue'

const STORAGE_KEY = 'keyzone-cart'
const PROMO_CODES = { GAMER10: 10, STEAM20: 20 } // код → знижка у %

// ---------- Каталог (завантаження через fetch) ----------
const products = ref([])
const loading = ref(true)
const loadError = ref('')

onMounted(async () => {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}products.json`)
    if (!res.ok) throw new Error(res.status)
    products.value = await res.json()
    // оновлюємо картинки й ціни в кошику, збереженому раніше
    cart.value.forEach((item) => {
      const p = products.value.find((x) => x.id === item.id)
      if (p) Object.assign(item, { name: p.name, price: p.price, image: p.image, fallback: p.fallback })
    })
  } catch (e) {
    loadError.value = 'Не вдалося завантажити каталог. Спробуйте оновити сторінку.'
  } finally {
    loading.value = false
  }
})

// ---------- Фільтр, пошук, сортування (computed) ----------
const search = ref('')
const category = ref('Усі')
const sort = ref('default')

const categories = computed(() => ['Усі', ...new Set(products.value.map((p) => p.category))])
const countIn = (c) => (c === 'Усі' ? products.value.length : products.value.filter((p) => p.category === c).length)

const filteredProducts = computed(() => {
  const q = search.value.trim().toLowerCase()
  const list = products.value.filter(
    (p) => (category.value === 'Усі' || p.category === category.value) && p.name.toLowerCase().includes(q),
  )
  if (sort.value === 'asc') return [...list].sort((a, b) => a.price - b.price)
  if (sort.value === 'desc') return [...list].sort((a, b) => b.price - a.price)
  if (sort.value === 'sale') {
    const off = (p) => (p.oldPrice ? 1 - p.price / p.oldPrice : 0)
    return [...list].sort((a, b) => off(b) - off(a))
  }
  return list
})

function resetFilters() {
  search.value = ''
  category.value = 'Усі'
  sort.value = 'default'
}

// ---------- Дані для hero: знижки рахуються з каталогу ----------
const offOf = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0)
const saleProducts = computed(() => products.value.filter((p) => p.oldPrice).sort((a, b) => offOf(b) - offOf(a)))
const maxDiscount = computed(() => (saleProducts.value.length ? offOf(saleProducts.value[0]) : 0))
const heroCovers = computed(() => saleProducts.value.slice(0, 3))

function showSales() {
  resetFilters()
  sort.value = 'sale'
  document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })
}

// ---------- Кошик (localStorage + watch) ----------
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}
const cart = ref(loadCart())

watch(
  cart,
  (value) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    } catch {
      /* сховище недоступне — кошик працює лише в межах сесії */
    }
  },
  { deep: true },
)

const cartCount = computed(() => cart.value.reduce((sum, i) => sum + i.qty, 0))
const subtotal = computed(() => cart.value.reduce((sum, i) => sum + i.price * i.qty, 0))
const qtyInCart = (id) => cart.value.find((i) => i.id === id)?.qty ?? 0

function addToCart(product) {
  const item = cart.value.find((i) => i.id === product.id)
  if (item) item.qty++
  else {
    const { id, name, price, image, fallback } = product
    cart.value.push({ id, name, price, image, fallback, qty: 1 })
  }
  showToast(`«${product.name}» додано в кошик`)
}
function increase(id) {
  const item = cart.value.find((i) => i.id === id)
  if (item) item.qty++
}
function decrease(id) {
  const item = cart.value.find((i) => i.id === id)
  if (!item) return
  if (item.qty > 1) item.qty--
  else removeItem(id)
}
function removeItem(id) {
  cart.value = cart.value.filter((i) => i.id !== id)
}
function clearCart() {
  cart.value = []
}

// ---------- Промокод ----------
const promoInput = ref('')
const promo = ref(null) // { code, percent }
const promoMessage = ref('')

function applyPromo() {
  const code = promoInput.value.trim().toUpperCase()
  if (PROMO_CODES[code]) {
    promo.value = { code, percent: PROMO_CODES[code] }
    promoMessage.value = `Промокод ${code} застосовано: −${PROMO_CODES[code]}%`
  } else {
    promo.value = null
    promoMessage.value = 'Такого промокоду не існує'
  }
}
const discount = computed(() => (promo.value ? Math.round((subtotal.value * promo.value.percent) / 100) : 0))
const total = computed(() => subtotal.value - discount.value)

// ---------- Панель кошика і оформлення ----------
const cartOpen = ref(false)
const step = ref('cart') // cart | checkout | done
const lastOrder = ref(null)

function openCart() {
  cartOpen.value = true
  if (step.value === 'done') step.value = 'cart'
}
function closeCart() {
  cartOpen.value = false
}
// демо-генерація ключа у форматі Steam: XXXXX-XXXXX-XXXXX
function fakeKey() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const part = () => Array.from({ length: 5 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
  return `${part()}-${part()}-${part()}`
}
function submitOrder(customer) {
  const keys = cart.value.flatMap((item) => Array.from({ length: item.qty }, () => ({ name: item.name, key: fakeKey() })))
  lastOrder.value = { customer, keys, total: total.value, number: Math.floor(100000 + Math.random() * 900000) }
  clearCart()
  promo.value = null
  promoInput.value = ''
  promoMessage.value = ''
  step.value = 'done'
}
// якщо кошик спорожнів під час оформлення — повертаємось до кошика
watch(cartCount, (n) => {
  if (n === 0 && step.value === 'checkout') step.value = 'cart'
})
// блокуємо прокрутку сторінки під відкритою панеллю
watch(cartOpen, (open) => document.body.classList.toggle('no-scroll', open))

// ---------- Сповіщення ----------
const toast = ref('')
let toastTimer
function showToast(text) {
  toast.value = text
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = ''), 1800)
}
</script>

<template>
  <a class="skip-link" href="#catalog">Перейти до каталогу</a>

  <header class="header">
    <div class="container header__inner">
      <a href="#" class="logo" aria-label="KeyZone — на головну">
        <span class="logo__mark"><AppIcon name="key" :size="18" /></span>
        Key<span class="logo__accent">Zone</span>
      </a>
      <button class="cart-btn" @click="openCart" :aria-label="`Відкрити кошик, ключів: ${cartCount}`">
        <AppIcon name="cart" :size="20" />
        <span class="cart-btn__label">Кошик</span>
        <span class="cart-btn__total" v-if="cartCount">{{ total }} ₴</span>
        <span class="badge" :class="{ 'badge--empty': !cartCount }">{{ cartCount }}</span>
      </button>
    </div>
  </header>

  <section class="hero">
    <div class="container hero__inner">
      <div class="hero__text">
        <span v-if="maxDiscount" class="hero__tag m-enter" style="--d: 0">
          <AppIcon name="tag" :size="15" /> {{ saleProducts.length }} ігор зі знижкою до {{ maxDiscount }}%
        </span>
        <h1 class="m-enter" style="--d: 1">Ключі <span class="neon-text">Steam</span> на ігри для ПК</h1>
        <p class="hero__lead m-enter" style="--d: 2">
          Оплачуєте — ключ одразу приходить на email. Вводите його в Steam і завантажуєте гру.
        </p>
        <div class="hero__actions m-enter" style="--d: 3">
          <a href="#catalog" class="btn btn--primary btn--lg">Переглянути каталог <AppIcon name="arrow" :size="18" /></a>
          <button class="btn btn--lg" @click="showSales">Показати знижки</button>
        </div>
        <ul class="hero__perks m-enter" style="--d: 4">
          <li><AppIcon name="zap" :size="18" /> Ключ на email після оплати</li>
          <li><AppIcon name="globe" :size="18" /> Регіон Global</li>
          <li><AppIcon name="card" :size="18" /> Картка, Google Pay, Apple Pay</li>
        </ul>
      </div>

      <div v-if="heroCovers.length" class="hero__art m-enter" style="--d: 2">
        <img v-for="p in heroCovers" :key="p.id" :src="p.image" v-fallback="p.fallback" :alt="p.name" />
      </div>
    </div>
  </section>

  <main id="catalog" class="container main" tabindex="-1">
    <div class="catalog-head">
      <h2 class="section-title">Каталог <span class="neon-text">ігор</span></h2>
      <span v-if="!loading && !loadError" class="found">Знайдено: <b>{{ filteredProducts.length }}</b></span>
    </div>

    <div class="filters">
    <div class="toolbar">
      <label class="search">
        <AppIcon name="search" :size="18" />
        <input v-model="search" type="search" placeholder="Пошук гри за назвою" aria-label="Пошук гри за назвою" />
      </label>
      <select v-model="sort" class="sort" aria-label="Сортування">
        <option value="default">Без сортування</option>
        <option value="asc">Ціна: за зростанням</option>
        <option value="desc">Ціна: за спаданням</option>
        <option value="sale">Найбільша знижка</option>
      </select>
    </div>

    <div class="chips" role="group" aria-label="Жанр">
      <button
        v-for="c in categories"
        :key="c"
        class="chip"
        :class="{ 'chip--active': c === category }"
        :aria-pressed="c === category"
        @click="category = c"
      >
        {{ c }}
        <span class="chip__count">{{ countIn(c) }}</span>
      </button>
    </div>
    </div>

    <p v-if="loading" class="state">Завантаження каталогу…</p>
    <p v-else-if="loadError" class="state state--error">{{ loadError }}</p>

    <div v-else-if="filteredProducts.length === 0" class="state">
      <span class="state__icon"><AppIcon name="search" :size="28" /></span>
      <p class="state__title">Нічого не знайдено</p>
      <p>
        За запитом «{{ search }}»{{ category !== 'Усі' ? ` у жанрі «${category}»` : '' }} ігор немає.
      </p>
      <button class="btn" @click="resetFilters">Скинути фільтри</button>
    </div>

    <template v-else>
      <div class="grid">
        <ProductCard
          v-for="p in filteredProducts"
          :key="p.id"
          :product="p"
          :in-cart="qtyInCart(p.id)"
          @add="addToCart"
        />
      </div>
    </template>
  </main>

  <footer class="footer">
    <div class="container footer__inner">
      <span class="logo logo--small">Key<span class="logo__accent">Zone</span></span>
      <span>Навчальний проєкт · ключі на сайті демонстраційні · © 2026</span>
    </div>
  </footer>

  <!-- Панель кошика -->
  <Transition name="fade">
    <div v-if="cartOpen" class="overlay" @click.self="closeCart">
      <aside class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
        <div class="drawer__head">
          <h2 id="drawer-title">{{ step === 'checkout' ? 'Оформлення замовлення' : step === 'done' ? 'Замовлення оплачено' : 'Кошик' }}</h2>
          <button class="icon-btn icon-btn--ghost" aria-label="Закрити кошик" @click="closeCart">
            <AppIcon name="close" :size="20" />
          </button>
        </div>

        <div v-if="step === 'done'" class="state">
          <span class="state__icon state__icon--ok"><AppIcon name="check" :size="28" /></span>
          <p class="state__title">Дякуємо, {{ lastOrder.customer.name }}!</p>
          <p>Замовлення №{{ lastOrder.number }} на {{ lastOrder.total }} ₴. Ключі надіслано на <b>{{ lastOrder.customer.email }}</b>:</p>
          <ul class="keys">
            <li v-for="(k, i) in lastOrder.keys" :key="i">
              <span>{{ k.name }}</span>
              <code>{{ k.key }}</code>
            </li>
          </ul>
          <p class="muted">Активація: Steam → Ігри → Активувати продукт у Steam.</p>
          <button class="btn btn--primary" @click="closeCart">Повернутися до каталогу</button>
        </div>

        <div v-else-if="cart.length === 0" class="state">
          <span class="state__icon"><AppIcon name="cart" :size="28" /></span>
          <p class="state__title">Ваш кошик порожній</p>
          <p>Оберіть гру в каталозі — ключ прийде на email одразу після оплати.</p>
          <button class="btn btn--primary" @click="closeCart">Перейти до каталогу</button>
        </div>

        <template v-else-if="step === 'cart'">
          <ul class="cart-list">
            <CartItem
              v-for="item in cart"
              :key="item.id"
              :item="item"
              @increase="increase"
              @decrease="decrease"
              @remove="removeItem"
            />
          </ul>

          <form class="promo" @submit.prevent="applyPromo">
            <input v-model="promoInput" type="text" placeholder="Промокод, напр. GAMER10" aria-label="Промокод" />
            <button class="btn" type="submit">Застосувати код</button>
          </form>
          <p v-if="promoMessage" class="promo__msg" :class="{ 'promo__msg--ok': promo }">{{ promoMessage }}</p>

          <div class="summary">
            <div><span>Ключів</span><span>{{ cartCount }} шт.</span></div>
            <div><span>Сума</span><span>{{ subtotal }} ₴</span></div>
            <div v-if="discount"><span>Знижка ({{ promo.percent }}%)</span><span>−{{ discount }} ₴</span></div>
            <div class="summary__total"><span>Разом</span><span>{{ total }} ₴</span></div>
          </div>

          <div class="drawer__actions">
            <button class="btn" @click="clearCart">Очистити кошик</button>
            <button class="btn btn--primary" @click="step = 'checkout'">Оформити замовлення</button>
          </div>
        </template>

        <CheckoutForm v-else :total="total" @submit="submitOrder" @cancel="step = 'cart'" />
      </aside>
    </div>
  </Transition>

  <Transition name="toast">
    <div v-if="toast" class="toast" role="status">{{ toast }}</div>
  </Transition>
</template>
