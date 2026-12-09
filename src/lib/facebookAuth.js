export async function signInWithFacebookPopup(getAuthUrl, exchangeTicket) {
  const { url } = await getAuthUrl();
  if (!url) {
    throw new Error('Impossible de démarrer la connexion Facebook');
  }

  const popup = window.open(url, 'facebook_oauth_popup', 'width=600,height=700');
  if (!popup) {
    const err = new Error('Veuillez autoriser les fenêtres pop-up pour vous connecter avec Facebook.');
    err.code = 'auth/popup-blocked';
    throw err;
  }

  const ticket = await new Promise((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      window.removeEventListener('message', handleMessage);
      clearInterval(closeTimer);
    };

    const handleMessage = (event) => {
      const origin = event.origin || '';
      const allowedOrigin =
        origin === window.location.origin ||
        origin.endsWith('.run.app') ||
        origin.includes('localhost');
      if (!allowedOrigin) return;

      const data = event.data;
      if (!data || typeof data !== 'object') return;

      if (data.type === 'FACEBOOK_AUTH_SUCCESS' && data.ticket) {
        settled = true;
        cleanup();
        resolve(data.ticket);
      } else if (data.type === 'FACEBOOK_AUTH_CANCELLED') {
        settled = true;
        cleanup();
        const cancelErr = new Error('Connexion Facebook annulée');
        cancelErr.code = 'auth/popup-closed-by-user';
        reject(cancelErr);
      } else if (data.type === 'FACEBOOK_AUTH_ERROR') {
        settled = true;
        cleanup();
        reject(new Error(data.error || 'Échec de la connexion Facebook'));
      }
    };

    const closeTimer = setInterval(() => {
      if (popup.closed && !settled) {
        settled = true;
        cleanup();
        const cancelErr = new Error('Connexion Facebook annulée');
        cancelErr.code = 'auth/popup-closed-by-user';
        reject(cancelErr);
      }
    }, 400);

    window.addEventListener('message', handleMessage);
  });

  return exchangeTicket(ticket);
}
