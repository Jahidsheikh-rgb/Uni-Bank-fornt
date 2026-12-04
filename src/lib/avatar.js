import { API_BASE } from '../config'

/** Photo to show for the signed-in user: uploaded avatar → provider photo (Google/Facebook) → null (initials). */
export function myPhoto(me, user) {
  if (me?.avatar) return `${API_BASE}/avatars/${me.avatar}`
  return user?.photoURL || null
}

/** Public photo for someone else (only photos they uploaded themselves are public). */
export const publicPhoto = (avatar) => (avatar ? `${API_BASE}/avatars/${avatar}` : null)
