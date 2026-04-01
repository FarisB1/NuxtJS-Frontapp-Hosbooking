<script setup lang="ts">
const props = defineProps<{
  url: string
}>()

const iframeRef = ref<HTMLIFrameElement | null>(null)
const iframeUrl = ref(props.url)

const handleMessage = (event: MessageEvent) => {
  if (event.data?.message === 'css' && iframeRef.value) {
    const height = Number(event.data.height || 0) + 100
    iframeRef.value.style.height = `${height}px`
  }
}

onMounted(() => {
  if (import.meta.client) {
    const separator = props.url.includes('?') ? '&' : '?'
    iframeUrl.value = `${props.url}${separator}t=${Date.now()}`
    window.addEventListener('message', handleMessage)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('message', handleMessage)
  }
})
</script>

<template>
  <iframe
    ref="iframeRef"
    :src="iframeUrl"
    name="fields-card-number"
    class="w-full rounded-[28px] border-0 bg-white"
    style="min-height: 450px;"
    scrolling="no"
  />
</template>
