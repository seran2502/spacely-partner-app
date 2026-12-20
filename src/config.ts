import type { AppId } from './engine/types'

export const APP: { id: AppId; name: string; partnerUrl?: string } = {
  id: 'p',
  name: 'Spacely Partner',
  partnerUrl: import.meta.env.VITE_PARTNER_APP_URL || undefined,
}
