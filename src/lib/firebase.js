import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { firebaseConfig, missingFirebaseKeys } from '../config'

// Only Firebase Authentication is used on the client. Roles come from signed
// custom claims verified by the API — never from a client-writable database.
export const app = missingFirebaseKeys.length ? null : initializeApp(firebaseConfig)
export const auth = app ? getAuth(app) : null
