import { createApp } from 'vue'
import './style.css'
import App from './App.vue'

const app = createApp(App)

// v-fallback="'images/x.svg'" — якщо обкладинка зі Steam не завантажилась (немає інтернету),
// показуємо локальну картинку
app.directive('fallback', {
  mounted(el, binding) {
    el._fallback = binding.value
    el.addEventListener('error', () => {
      if (el._fallback && !el.src.endsWith(el._fallback)) el.src = el._fallback
    })
  },
  updated(el, binding) {
    el._fallback = binding.value
  },
})

app.mount('#app')
