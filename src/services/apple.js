const SDK_URL = 'https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/es_ES/appleid.auth.js'

let sdkPromise = null

function loadSdk() {
  if (window.AppleID) return Promise.resolve(window.AppleID)
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SDK_URL
      script.async = true
      script.onload = () => resolve(window.AppleID)
      script.onerror = () => {
        sdkPromise = null
        reject(new Error('No se pudo cargar el inicio de sesión de Apple'))
      }
      document.head.appendChild(script)
    })
  }
  return sdkPromise
}

export function isAppleConfigured() {
  return !!import.meta.env.VITE_APPLE_CLIENT_ID
}

export async function requestAppleIdToken() {
  if (!isAppleConfigured()) throw new Error('El inicio de sesión con Apple aún no está configurado')
  const AppleID = await loadSdk()
  AppleID.auth.init({
    clientId: import.meta.env.VITE_APPLE_CLIENT_ID,
    scope: 'name email',
    redirectURI: `${window.location.origin}${import.meta.env.BASE_URL}`,
    usePopup: true,
  })
  let response
  try {
    response = await AppleID.auth.signIn()
  } catch (e) {
    if (e?.error === 'popup_closed_by_user' || e?.error === 'user_cancelled_authorize') {
      throw new Error('Cancelaste el inicio de sesión con Apple')
    }
    throw new Error('No se pudo iniciar sesión con Apple')
  }
  const name = [response.user?.name?.firstName, response.user?.name?.lastName].filter(Boolean).join(' ')
  return { idToken: response.authorization.id_token, name: name || null }
}
