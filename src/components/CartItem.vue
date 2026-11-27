<script setup>
import AppIcon from './AppIcon.vue'

// Рядок кошика: props — позиція, події — зміна кількості і видалення
defineProps({
  item: { type: Object, required: true },
})
const emit = defineEmits(['increase', 'decrease', 'remove'])
</script>

<template>
  <li class="item">
    <img class="item__img" :src="item.image" v-fallback="item.fallback" :alt="item.name" />
    <div class="item__info">
      <span class="item__name">{{ item.name }}</span>
      <span class="item__price">{{ item.price }} ₴ × {{ item.qty }} = <b>{{ item.price * item.qty }} ₴</b></span>
    </div>
    <div class="item__qty">
      <button class="icon-btn" :aria-label="`Зменшити кількість ${item.name}`" @click="emit('decrease', item.id)">
        <AppIcon name="minus" :size="16" />
      </button>
      <span aria-live="polite">{{ item.qty }}</span>
      <button class="icon-btn" :aria-label="`Збільшити кількість ${item.name}`" @click="emit('increase', item.id)">
        <AppIcon name="plus" :size="16" />
      </button>
    </div>
    <button class="icon-btn icon-btn--ghost item__remove" :aria-label="`Видалити ${item.name} з кошика`" @click="emit('remove', item.id)">
      <AppIcon name="trash" :size="18" />
    </button>
  </li>
</template>

<style scoped>
.item {
  display: grid;
  grid-template-columns: 86px 1fr auto auto;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}
.item__img {
  width: 86px;
  height: 40px;
  border-radius: var(--r-xs);
  object-fit: cover;
}
.item__info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.item__name {
  font-weight: 600;
  overflow-wrap: anywhere;
}
.item__price {
  font-size: 13px;
  color: var(--muted);
}
.item__qty {
  display: flex;
  align-items: center;
  gap: 8px;
}
.item__qty span {
  min-width: 20px;
  text-align: center;
  font-weight: 700;
}
.item__remove:hover {
  color: var(--danger);
}
@media (max-width: 480px) {
  .item {
    grid-template-columns: 70px 1fr auto;
  }
  .item__img {
    width: 70px;
    height: 33px;
  }
  .item__qty {
    grid-column: 2;
  }
  .item__remove {
    grid-row: 1;
    grid-column: 3;
  }
}
</style>
