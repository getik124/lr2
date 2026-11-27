<script setup>
import { reactive, computed, ref } from 'vue'

// Форма оформлення замовлення з перевіркою полів.
// Ключі надсилаються на email, тому email обов'язковий.
const props = defineProps({
  total: { type: Number, required: true },
})
const emit = defineEmits(['submit', 'cancel'])

const form = reactive({ name: '', email: '', emailRepeat: '', payment: 'card', agree: false })
const touched = ref(false)

const errors = computed(() => {
  const e = {}
  if (form.name.trim().length < 2) e.name = "Вкажіть ім'я (щонайменше 2 символи)"
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Вкажіть коректний email — на нього прийдуть ключі'
  if (form.emailRepeat.trim() !== form.email.trim()) e.emailRepeat = 'Email не збігається'
  if (!form.agree) e.agree = 'Потрібна згода з умовами'
  return e
})
const isValid = computed(() => Object.keys(errors.value).length === 0)

function onSubmit() {
  touched.value = true
  if (isValid.value) emit('submit', { ...form, email: form.email.trim() })
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <label class="field">
      <span>Ім'я *</span>
      <input v-model="form.name" type="text" autocomplete="name" :class="{ invalid: touched && errors.name }" />
      <small v-if="touched && errors.name" class="error">{{ errors.name }}</small>
    </label>

    <label class="field">
      <span>Email для отримання ключів *</span>
      <input v-model="form.email" type="email" autocomplete="email" :class="{ invalid: touched && errors.email }" />
      <small v-if="touched && errors.email" class="error">{{ errors.email }}</small>
    </label>

    <label class="field">
      <span>Повторіть email *</span>
      <input v-model="form.emailRepeat" type="email" autocomplete="off" :class="{ invalid: touched && errors.emailRepeat }" />
      <small v-if="touched && errors.emailRepeat" class="error">{{ errors.emailRepeat }}</small>
    </label>

    <fieldset class="field field--radio">
      <legend>Спосіб оплати</legend>
      <label><input v-model="form.payment" type="radio" value="card" /> Картка</label>
      <label><input v-model="form.payment" type="radio" value="gpay" /> Google Pay</label>
      <label><input v-model="form.payment" type="radio" value="apple" /> Apple Pay</label>
    </fieldset>

    <label class="check">
      <input v-model="form.agree" type="checkbox" />
      <span>Я розумію, що ключ активується в Steam і після отримання не повертається</span>
    </label>
    <small v-if="touched && errors.agree" class="error">{{ errors.agree }}</small>

    <div class="form__actions">
      <button type="button" class="btn" @click="emit('cancel')">Назад до кошика</button>
      <button type="submit" class="btn btn--primary">Оплатити · {{ props.total }} ₴</button>
    </div>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
}
.field input[type='text'],
.field input[type='email'] {
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: var(--r-sm);
  min-height: 48px;
  font: inherit;
  background: var(--surface);
  color: inherit;
}
.field input:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.field input.invalid {
  border-color: var(--danger);
}
.field--radio {
  border: none;
  padding: 0;
  margin: 0;
  flex-direction: row;
  flex-wrap: wrap;
  gap: 16px;
}
.field--radio legend {
  margin-bottom: 4px;
  width: 100%;
}
.check {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-size: 13px;
  color: var(--muted);
}
.check input {
  margin-top: 3px;
  accent-color: var(--accent);
}
input[type='radio'] {
  accent-color: var(--accent);
}
.error {
  color: var(--danger);
  font-size: 13px;
}
.form__actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.form__actions .btn--primary {
  flex: 1;
}
</style>
