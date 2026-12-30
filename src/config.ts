/** Which app this build is: 's' = Spacely (seeker), 'p' = Spacely Partner (host). */
type AppId = 's' | 'p'

export const APP: { id: AppId; name: string; partnerUrl?: string } = {
  id: 'p',
  name: 'Spacely Partner',
  partnerUrl: import.meta.env.VITE_PARTNER_APP_URL || undefined,
}
