<template>
  <main class="auth-page">
    <section class="auth-card">
      <h1>{{ ctx.t('Welcome') }}</h1>
      <p class="intro">{{ ctx.t('Sign in to your account to continue') }}</p>
      <nav v-if="phone && email" :aria-label="ctx.t('Authorization')">
        <button v-for="name in methods" :key="name" type="button" :aria-pressed="method === name"
          @click="method = name">{{ ctx.t(name === 'phone' ? 'Phone' : 'Email') }}</button>
      </nav>
      <AuthForm v-if="phone || email" :key="method" :method="method" :password="password"
        :back="back" />
      <a v-if="telegramUrl" class="telegram" :href="telegramUrl">{{ ctx.t('Sign in with Telegram') }}</a>
      <a class="system" :href="systemLogin">{{ ctx.t('Standard sign-in') }}</a>
    </section>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import AuthForm from './AuthForm.vue'

const props = defineProps<{
  email: boolean
  phone: boolean
  password: boolean
  telegramUrl?: string
  back: string
  systemLogin: string
}>()
const methods = ['phone', 'email'] as const
const method = ref<'phone' | 'email'>(props.phone ? 'phone' : 'email')
</script>

<style>
.auth-page { min-height: 100vh; box-sizing: border-box; display: grid; place-items: center; padding: 1rem; background: linear-gradient(135deg,#667eea,#764ba2); color: #1f2937; font: 1rem/1.5 system-ui,sans-serif; }
.auth-card { box-sizing: border-box; width: min(100%,28rem); padding: 2rem; border-radius: 1rem; background: rgba(255,255,255,.96); box-shadow: 0 24px 48px #28234940; }
.auth-card h1, .auth-card .intro { text-align: center; }
.auth-card h1 { margin: 0; font-size: 1.6rem; }
.auth-card .intro { margin: .25rem 0 1.75rem; color: #4b5563; }
.auth-card nav { display: flex; padding: .25rem; margin-bottom: 1rem; background: #f0f1f5; border-radius: .6rem; }
.auth-card button, .auth-card input { font: inherit; }
.auth-card button { cursor: pointer; border: 0; border-radius: .5rem; padding: .5rem; }
.auth-card nav button { flex: 1; background: transparent; }
.auth-card nav button[aria-pressed=true] { background: white; color: #1d4ed8; box-shadow: 0 1px 3px #0002; }
.auth-card form { display: grid; gap: .75rem; }
.auth-card input:not([type=checkbox]) { box-sizing: border-box; width: 100%; padding: .75rem; border: 1px solid #aaaeb9; border-radius: .5rem; }
.auth-card .primary, .auth-card .telegram { display: block; padding: .75rem; background: #2252bc; color: white; text-align: center; border-radius: .5rem; text-decoration: none; }
.auth-card .telegram { margin-top: 1rem; background: #096f9c; }
.auth-card .system { display: block; margin-top: 1rem; text-align: center; }
.auth-card .error { color: #a02121; }
.auth-card button:disabled { opacity: .6; cursor: default; }
</style>
