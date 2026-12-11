(function () {
  'use strict';
  const baseUrl = 'https://bcnlwnieliqapwvxiqcl.supabase.co';
  const publicKey = 'sb_publishable_NjgluDTEGkHsNwnlNd9qIQ_oMqfWeyn';
  const turnstileSiteKey = '0x4AAAAAAGqbekvbAJPyUyYz';
  const section = document.getElementById('live-favorites');
  const list = document.getElementById('live-favorites-list');
  const notice = document.getElementById('live-favorites-status');
  const publishArea = document.getElementById('favorite-publish-area');
  const publishButton = document.getElementById('favorite-publish-button');
  const publishStatus = document.getElementById('favorite-publish-status');
  const challenge = document.getElementById('favorite-turnstile');
  const consent = document.getElementById('favorite-consent');
  let activeType = null, activeFavorite = '', session = 0, timer = null;
  let client = null, channel = null, widgetId = null, token = '', submitted = false;
  let turnstilePromise = null, debounce = null;

  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve();
    if (turnstilePromise) return turnstilePromise;
    turnstilePromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.onload = resolve;
      script.onerror = () => { turnstilePromise = null; reject(new Error('認証を読み込めませんでした。')); };
      document.head.append(script);
    });
    return turnstilePromise;
  }

  async function refresh(type, generation) {
    try {
      const params = new URLSearchParams({ select: 'id,favorite', style_type: 'eq.' + type, status: 'eq.approved', order: 'created_at.desc', limit: '30' });
      const res = await fetch(baseUrl + '/rest/v1/favorite_posts?' + params, { headers: { apikey: publicKey, Authorization: 'Bearer ' + publicKey } });
      if (!res.ok) throw new Error('読み込みに失敗');
      const rows = await res.json();
      if (generation !== session) return;
      list.replaceChildren();
      for (const row of rows) {
        const li = document.createElement('li');
        li.textContent = row.favorite;
        list.append(li);
      }
      notice.textContent = rows.length ? '' : 'まだ投稿はありません。';
    } catch (_) {
      if (generation === session) notice.textContent = '読み込めませんでした。通信状態をご確認ください。';
    }
  }

  async function connectRealtime(type, generation) {
    try {
      const library = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
      if (generation !== session) return;
      client = library.createClient(baseUrl, publicKey);
      channel = client.channel('favorite-posts-' + type).on('postgres_changes', {
        event: '*', schema: 'public', table: 'favorite_posts', filter: 'style_type=eq.' + type
      }, () => {
        clearTimeout(debounce);
        debounce = setTimeout(() => refresh(type, generation), 200);
      }).subscribe();
    } catch (_) {
      // Regular refresh remains available when the real-time connection cannot be loaded.
    }
  }

  async function prepareChallenge(generation) {
    try {
      await loadTurnstile();
      if (generation !== session || !consent.checked) return;
      if (widgetId !== null) window.turnstile.remove(widgetId);
      token = '';
      publishButton.disabled = true;
      widgetId = window.turnstile.render(challenge, {
        sitekey: turnstileSiteKey,
        callback: value => { if (generation === session) { token = value; publishButton.disabled = false; publishStatus.textContent = ''; } },
        'expired-callback': () => { token = ''; publishButton.disabled = true; publishStatus.textContent = '認証の有効期限が切れました。再度認証してください。'; },
        'error-callback': () => { token = ''; publishButton.disabled = true; publishStatus.textContent = '認証できませんでした。通信状態を確認して再度お試しください。'; }
      });
    } catch (_) {
      if (generation === session) publishStatus.textContent = '認証を読み込めませんでした。通信状態を確認してください。';
    }
  }

  async function publish() {
    if (!activeType || !consent.checked || !token || submitted) return;
    const generation = session;
    const payload = { style_type: activeType, favorite: activeFavorite, turnstile_token: token };
    publishButton.disabled = true;
    publishStatus.textContent = '公開しています…';
    try {
      const res = await fetch(baseUrl + '/functions/v1/submit-favorite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: publicKey, Authorization: 'Bearer ' + publicKey },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('投稿に失敗');
      if (generation !== session) return;
      submitted = true;
      token = '';
      publishStatus.textContent = '公開しました。';
      challenge.hidden = true;
      publishButton.hidden = true;
      refresh(activeType, generation);
    } catch (_) {
      if (generation !== session) return;
      publishStatus.textContent = '公開できませんでした。内容と通信状態を確認して、もう一度お試しください。';
      token = '';
      if (widgetId !== null && window.turnstile) window.turnstile.reset(widgetId);
    }
  }

  function stop() {
    session++;
    activeType = null;
    clearInterval(timer);
    clearTimeout(debounce);
    if (client && channel) client.removeChannel(channel);
    client = null; channel = null;
    if (widgetId !== null && window.turnstile) window.turnstile.remove(widgetId);
    widgetId = null; token = ''; submitted = false;
    section.hidden = true;
  }

  window.favoriteFeed = {
    start(type, favorite) {
      stop();
      activeType = type; activeFavorite = favorite;
      const generation = session;
      section.hidden = false;
      publishArea.hidden = !consent.checked;
      challenge.hidden = false;
      publishButton.hidden = false;
      publishButton.disabled = true;
      publishStatus.textContent = '';
      notice.textContent = '読み込み中…';
      list.replaceChildren();
      refresh(type, generation);
      connectRealtime(type, generation);
      timer = setInterval(() => refresh(type, generation), 15000);
      if (consent.checked) prepareChallenge(generation);
    },
    stop
  };
  publishButton.addEventListener('click', publish);
})();
