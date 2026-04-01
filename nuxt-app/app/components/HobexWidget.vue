<script setup lang="ts">
const props = defineProps<{
  widgetUrl: string
  brands: string
  redirectUrl: string
}>()

const formRef = ref<HTMLFormElement | null>(null)
let script: HTMLScriptElement | null = null

onMounted(() => {
  if (!import.meta.client || !props.widgetUrl || !props.brands || !formRef.value) return

  const oldScript = document.querySelector('script[data-hobex-script]')
  if (oldScript) {
    oldScript.remove()
  }

  script = document.createElement('script')
  script.src = props.widgetUrl
  script.async = true
  script.setAttribute('data-hobex-script', 'true')
  document.body.appendChild(script)
})

onBeforeUnmount(() => {
  script?.remove()
})
</script>

<template>
  <div
    class="rounded-[30px] bg-white p-4 shadow-[0_18px_44px_rgba(15,23,42,0.08)]"
    style="color-scheme: light;"
  >
    <form
      ref="formRef"
      :action="redirectUrl"
      class="paymentWidgets block"
      :data-brands="brands"
      style="all: initial; font-family: inherit; display: block;"
    />
  </div>
</template>
