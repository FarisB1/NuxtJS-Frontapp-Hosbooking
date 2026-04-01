<script setup lang="ts">
import { useInactivityTimeout } from '~~/composables/useInactivityTimeout'

const { showWarning, remainingSeconds, resetTimeout, forceReset } = useInactivityTimeout()
</script>

<template>
  <div class="kiosk-frame kiosk-mobile-safe relative">
    <div class="kiosk-orb -left-10 top-8 h-40 w-40 bg-emerald-200/70" />
    <div class="kiosk-orb right-0 top-0 h-48 w-48 bg-amber-200/60" />
    <div class="kiosk-orb bottom-10 left-1/3 h-32 w-32 bg-sky-200/55" />
    <div class="kiosk-grid-bg absolute inset-0" />
    <div class="pointer-events-none absolute inset-0 rounded-[24px] border border-white/60 bg-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] sm:rounded-[32px]" />
    <ClientOnly>
      <NuxtRouteAnnouncer />
    </ClientOnly>

    <main class="kiosk-shell-card relative z-10 min-h-full overflow-y-auto overflow-x-hidden rounded-[24px] sm:rounded-[32px]" @click="resetTimeout">
      <slot />
    </main>

    <TimeoutOverlay
      :visible="showWarning"
      :remaining-seconds="remainingSeconds"
      @continue-session="resetTimeout"
      @reset-now="forceReset"
    />
  </div>
</template>
