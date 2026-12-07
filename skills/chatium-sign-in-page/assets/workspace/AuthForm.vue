<template>
  <form @submit.prevent="submit">
    <template v-if="!sent">
      <label for="identity">{{ ctx.t(email ? 'Email address' : 'Phone number') }}</label>
      <input id="identity" v-model.trim="identity" required :type="email ? 'email' : 'tel'"
        :autocomplete="email ? 'email' : 'tel'" :placeholder="email ? 'name@example.com' : '+7 999 123-45-67'" />
      <label v-if="password"><input type="checkbox" v-model="usePassword" /> {{ ctx.t('Sign in with password') }}</label>
    </template>
    <template v-else>
      <label for="code">{{ ctx.t(email ? 'Code sent to address' : 'Code sent to number') }} {{ identity }}</label>
      <input id="code" v-model.trim="code" required inputmode="numeric" autocomplete="one-time-code"
        pattern="[0-9]+" :placeholder="ctx.t('Enter code')" />
    </template>
    <button class="primary" :disabled="busy">{{ ctx.t(sent ? 'Confirm' : usePassword ? 'Sign in' : 'Send code') }}</button>
    <button v-if="sent" type="button" :disabled="busy" @click="reset">{{ ctx.t(email ? 'Change email' : 'Change number') }}</button>
    <p v-if="error" role="alert" class="error">{{ error }}</p>
  </form>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

const props = defineProps<{
  method: 'email' | 'phone'
  password: boolean
  back: string
}>()
const email = computed(() => props.method === 'email')
const identity = ref('')
const code = ref('')
const sent = ref(false)
const usePassword = ref(false)
const busy = ref(false)
const error = ref('')
let pending: AbortController | undefined
onBeforeUnmount(() => pending?.abort())

function reset() {
  sent.value = false
  code.value = ''
  error.value = ''
}

type AuthAction = { type: string; url?: string; modalResult?: string; toast?: string }

async function submit() {
  if (busy.value) return
  const key = email.value ? identity.value.toLowerCase() : identity.value.replace(/\D/g, '')
  if (usePassword.value) {
    const query = new URLSearchParams({ it: email.value ? 'Email' : 'Phone', ik: key, back: props.back })
    window.location.assign('/s/auth/password?' + query)
    return
  }
  const provider = email.value ? 'email' : 'sms'
  const operation = sent.value ? 'confirm' : 'send'
  const body: Record<string, string> = { [props.method]: key, back: props.back }
  if (sent.value) body[email.value ? 'code' : 'verificationCode'] = code.value
  busy.value = true
  error.value = ''
  pending = new AbortController()
  try {
    const response = await fetch('/s/auth/' + provider + '/' + operation, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: pending.signal,
    })
    const result = await response.json()
    const actions: AuthAction[] = Array.isArray(result.appAction) ? result.appAction : [result.appAction].filter(Boolean)
    if (response.ok && result.success) {
      if (sent.value && actions.some(a => a.type === 'goBack' && a.modalResult === 'authSuccessful')) {
        window.location.assign(props.back)
        return
      }
      if (!sent.value && actions.some(a => a.type === 'navigate' && a.url &&
        new URL(a.url, window.location.origin).pathname.replace(/\/$/, '') === '/s/auth/' + provider + '/confirm')) {
        sent.value = true
        return
      }
    }
    error.value = actions.find(a => a.type === 'showToast')?.toast ||
      (typeof result.error === 'string' ? result.error : ctx.t('Authentication error'))
  } catch {
    if (!pending.signal.aborted) error.value = ctx.t('Authentication error')
  } finally {
    busy.value = false
  }
}
</script>
