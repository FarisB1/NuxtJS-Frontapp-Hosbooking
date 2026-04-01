import { content } from '~~/utils/content'
import { useKioskStore } from '~~/stores/kiosk'

export const useKioskContent = () => {
  const store = useKioskStore()
  return computed(() => content[store.language])
}
