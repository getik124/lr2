<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

// Картка гри: дані приходять через props, дія "додати" — через emit
const props = defineProps({
  product: { type: Object, required: true },
  inCart: { type: Number, default: 0 },
})
const emit = defineEmits(['add'])

const discountPercent = computed(() =>
  props.product.oldPrice ? Math.round((1 - props.product.price / props.product.oldPrice) * 100) : 0,
)
</script>

<template>
  <article class="card" :class="{ 'card--incart': inCart }">
    <div class="card__media">
      <img class="card__img" :src="product.image" v-fallback="product.fallback" :alt="product.name" loading="lazy" />
      <span v-if="discountPercent" class="card__sale">−{{ discountPercent }}%</span>
      <span v-if="inCart" class="card__incart"><AppIcon name="cart" :size="14" /> {{ inCart }}</span>
    </div>
    <div class="card__body">
      <div class="card__tags">
        <span class="card__cat">{{ product.category }}</span>
        <span class="card__platform"><AppIcon name="key" :size="13" /> Steam · Global</span>
      </div>
      <h3 class="card__title">{{ product.name }}</h3>
      <p class="card__desc">{{ product.description }}</p>
      <div class="card__footer">
        <div class="card__prices">
          <s v-if="product.oldPrice" class="card__old">{{ product.oldPrice }} ₴</s>
          <span class="card__price">{{ product.price }} ₴</span>
        </div>
        <button class="btn btn--primary card__btn" :aria-label="`Додати ${product.name} в кошик`" @click="emit('add', product)">
          <AppIcon name="plus" :size="18" /> В кошик
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, rgb(24 24 46 / 0.85), rgb(12 12 24 / 0.9));
  backdrop-filter: blur(10px);
  border-radius: var(--r);
  isolation: isolate;
  transition: transform 0.25s var(--ease), box-shadow 0.25s var(--ease);
}
/* градієнтна неонова рамка */
.card::before {
  content: '';
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: linear-gradient(140deg, rgb(120 130 255 / 0.25), rgb(120 130 255 / 0.08) 50%, rgb(120 130 255 / 0.2));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  z-index: 2;
  transition: background 0.25s;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 0 24px rgb(34 232 255 / 0.18), 0 0 48px rgb(255 60 168 / 0.12), 0 18px 40px rgb(0 0 0 / 0.55);
}
.card:hover::before,
.card--incart::before {
  background: var(--neon-grad);
}

.card__media {
  position: relative;
  overflow: hidden;
  border-radius: var(--r) var(--r) 0 0;
}
.card__media::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  background: var(--neon-grad);
  opacity: 0;
  box-shadow: var(--glow-cyan);
  transition: opacity 0.25s;
}
.card:hover .card__media::after,
.card--incart .card__media::after {
  opacity: 1;
}
.card__img {
  width: 100%;
  aspect-ratio: 460 / 215;
  object-fit: cover;
  display: block;
  transition: transform 0.4s var(--ease);
}
.card:hover .card__img {
  transform: scale(1.03);
}

.card__sale,
.card__incart {
  position: absolute;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: var(--r-xs);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.04em;
}
.card__tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}
.card__cat {
  padding: 2px 8px;
  border-radius: var(--r-xs);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--accent);
  border: 1px solid rgb(34 232 255 / 0.45);
  box-shadow: 0 0 10px rgb(34 232 255 / 0.2);
}
.card__sale {
  top: 12px;
  left: 12px;
  background: var(--sale);
  color: var(--on-sale);
  font-size: 13px;
  box-shadow: 0 0 14px rgb(196 255 60 / 0.55);
}
.card__incart {
  top: 12px;
  right: 12px;
  background: var(--accent-2);
  color: #fff;
  box-shadow: var(--glow-pink);
}

.card__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 16px 16px;
  flex: 1;
}
.card__platform {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--muted);
}
.card__title {
  margin: 0;
  font-family: var(--font-head);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.25;
  overflow-wrap: anywhere;
}
.card__desc {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  flex: 1;
}
.card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 12px;
  padding-top: 14px;
  border-top: 1px solid rgb(120 130 255 / 0.12);
}
.card__prices {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}
.card__old {
  color: var(--muted);
  font-size: 13px;
}
.card__price {
  font-family: var(--font-head);
  font-size: 22px;
  font-weight: 700;
  color: #fff;
  text-shadow: 0 0 12px rgb(34 232 255 / 0.45);
}
</style>
