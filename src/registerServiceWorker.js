/* eslint-disable no-console */

import { register } from 'register-service-worker'

export async function updateServiceWorker () {
  if (!('serviceWorker' in navigator)) return

  const registration = await navigator.serviceWorker.getRegistration()
  if (!registration) return

  let controllerChanged = false
  let resolveControllerChange
  const controllerChange = new Promise(resolve => {
    resolveControllerChange = resolve
  })
  const handleControllerChange = () => {
    controllerChanged = true
    resolveControllerChange()
  }

  navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange)
  try {
    await registration.update()

    const hasUpdate = registration.installing || registration.waiting || controllerChanged
    if (registration.waiting) {
      registration.waiting.postMessage({ type: 'SKIP_WAITING' })
    }
    if (hasUpdate && !controllerChanged) {
      await controllerChange
    }
  } finally {
    navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange)
  }
}

if (process.env.NODE_ENV === 'production') {
  register(`${process.env.BASE_URL}service-worker.js`, {
    ready () {
      console.log(
        'App is being served from cache by a service worker.\n' +
        'For more details, visit https://goo.gl/AFskqB'
      )
    },
    registered () {
      console.log('Service worker has been registered.')
    },
    cached () {
      console.log('Content has been cached for offline use.')
    },
    updatefound () {
      console.log('New content is downloading.')
    },
    updated () {
      console.log('New content is available; please refresh.')
    },
    offline () {
      console.log('No internet connection found. App is running in offline mode.')
    },
    error (error) {
      console.error('Error during service worker registration:', error)
    }
  })
}
