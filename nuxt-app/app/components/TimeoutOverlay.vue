<script setup lang="ts">
defineProps<{
  visible: boolean
  remainingSeconds: number
}>()

defineEmits<{
  continueSession: []
  resetNow: []
}>()
</script>

<template>
  <transition name="fade">
    <div
      v-if="visible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-blue-950/20 px-4 backdrop-blur-sm sm:px-6"
    >
      <div class="kiosk-panel w-full max-w-2xl rounded-[32px] p-8 text-center sm:p-10">
        <p class="text-sm uppercase tracking-[0.32em] text-amber-600">Session timeout</p>
        <h2 class="mt-4 text-3xl font-semibold text-slate-900 sm:text-4xl">Still using the kiosk?</h2>
        <p class="mt-4 text-lg text-slate-600 sm:text-xl">
          Your session will reset in {{ remainingSeconds }} seconds to protect guest privacy.
        </p>
        <div class="mt-8 flex flex-col gap-4 md:flex-row md:justify-center">
          <KioskButton variant="primary" @click="$emit('continueSession')">
            Continue session
          </KioskButton>
          <KioskButton variant="ghost" @click="$emit('resetNow')">
            Return to welcome
          </KioskButton>
        </div>
      </div>
    </div>
  </transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
