/** Post-login redirect target. Only same-site relative paths — prevents open-redirect abuse. */
export function safeNext(from) {
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') && !from.includes('\\') ? from : '/'
}

/** Embedded browsers (Facebook/Instagram/Messenger…) often block Google's sign-in popup. */
export const isInAppBrowser = () =>
  typeof navigator !== 'undefined' && /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|MicroMessenger/i.test(navigator.userAgent)
