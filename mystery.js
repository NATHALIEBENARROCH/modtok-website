// Mod Mystery on the web: play without an account. The questions, guesses and ratings come from
// the same place as the app; the answer is only sent the next day.
(function () {
  'use strict';
  var GAME = 'Mod Mystery'; // the game's name: change it here and in mystery.html
  var API = 'https://nfklspshcnthsoholtjc.supabase.co';
  var KEY = 'sb_publishable_M0QJjItq0AFbtjQaKPSdVw_VNpO0BoP'; // public key, the same one as in the app
  var PAGE = 'https://modtokapp.com/mystery';
  var APP_STORE = 'https://apps.apple.com/app/modtok/id6809963686';
  // Canada's anti-spam law asks for the sender's name and mailing address where people sign up.
  var COMPANY = 'Modtok Technologies Inc., 150 Elgin St, 8th Floor, c/o Taisei IP, Ottawa ON K2P 1L4';
  // On a preview (never on modtokapp.com) the page plays with examples and saves or sends nothing.
  var SAMPLE = !/(^|\.)modtokapp\.com$/.test(location.hostname);

  function read(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private browsing */ } }

  var lang = read('modmystery.lang') || (/^fr/i.test(navigator.language || '') ? 'fr' : 'en');
  var player = read('modmystery.player');
  if (!player) {
    player = window.crypto && crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, function (c) {
      return (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16);
    });
    write('modmystery.player', player);
  }

  var TEXT = {
    en: {
      other: 'Français', who: 'Guess who wore this?', when: 'Guess when this was worn?',
      wore: '{a} wore it!', from: 'It’s from {a}!', answer: 'THE ANSWER', clue: 'Clue:',
      pick: 'Pick an answer', lock: 'Lock in my guess', oneGuess: 'You get one guess. The answer comes tomorrow.',
      guessed: 'Your guess is in. Come back tomorrow for the answer!', count1: '{n} guess so far.', count: '{n} guesses so far.',
      won: '✅ You guessed it!', lost: 'Your guess: {a}', percent: '{n}% guessed right', source: 'Learn more', real: 'See the real look',
      rate: 'Rate this outfit', average: 'Average {a} out of 5', star1: '{n} star', stars: '{n} stars',
      share: 'Share', picture: 'Picture for Instagram', copied: 'Copied!', shareGuess: '🤫 I made my guess. The answer comes tomorrow. What’s yours?',
      shareWon: '✅ I guessed it!', shareLost: '❌ I got it wrong. Would you have known?', myRating: 'My rating', tomorrow: 'Answer tomorrow', similar: 'Similar pieces, not the originals', every: 'A new mystery every day',
      soon: 'The first mystery is coming soon.', error: 'The mystery could not load. Please check your connection and try again.', retry: 'Try again', failed: 'That was not saved. Please try again.',
      mailTitle: 'Get it every morning', mailText: 'We’ll email you the new mystery and the last answer. Free, no account needed.', email: 'Email address',
      agree: 'Yes, email me the daily ' + GAME + ' from ModTok (Modtok Technologies Inc.). I can unsubscribe at any time.',
      send: 'Send me the mystery', privacy: 'Privacy Policy', sending: 'One moment…', check: 'Almost done! Open the email we just sent you and tap Confirm.',
      needEmail: 'Please check your email address.', needAgree: 'Please tick the box to agree.', mailFail: 'That didn’t work. Please try again.',
      sampleMail: 'This is a preview, so no email was sent.',
      appTitle: 'Your own closet, in your pocket', appText: 'Sort, style, save, share and sell the clothes you own. Create a free ModTok account in the iPhone app and play ' + GAME + ' there too.', appButton: 'Get the free app',
      sample: 'Preview with examples. Your guesses aren’t saved and no emails are sent.',
      confirmTitle: 'Get ' + GAME + ' every morning?', confirmText: 'Tap the button to confirm your email address.', confirm: 'Confirm', confirmed: 'You’re in! Your first mystery arrives tomorrow morning.',
      stopTitle: 'Stop the daily emails?', stopText: 'You can still play here any time.', stop: 'Unsubscribe', stopped: 'Done. You won’t get any more emails.',
      fine: 'Just for fun. The people named in this game are not affiliated with ModTok and don’t endorse it.', terms: 'Terms', support: 'Support'
    },
    fr: {
      other: 'English', who: 'Devinez qui l’a porté ?', when: 'Devinez de quand ça date ?',
      wore: 'C’était {a} !', from: 'Époque : {a} !', answer: 'LA RÉPONSE', clue: 'Indice :',
      pick: 'Choisissez une réponse', lock: 'Valider ma réponse', oneGuess: 'Vous avez un seul essai. La réponse arrive demain.',
      guessed: 'Votre réponse est enregistrée. Revenez demain pour la solution !', count1: '{n} réponse pour l’instant.', count: '{n} réponses pour l’instant.',
      won: '✅ Vous avez trouvé !', lost: 'Votre réponse : {a}', percent: '{n} % ont trouvé', source: 'En savoir plus', real: 'Voir la vraie tenue',
      rate: 'Notez cette tenue', average: 'Moyenne : {a} sur 5', star1: '{n} étoile', stars: '{n} étoiles',
      share: 'Partager', picture: 'Image pour Instagram', copied: 'Copié !', shareGuess: '🤫 J’ai donné ma réponse. La solution arrive demain. Et la vôtre ?',
      shareWon: '✅ J’ai trouvé !', shareLost: '❌ Raté ! Et vous, auriez-vous trouvé ?', myRating: 'Ma note', tomorrow: 'Réponse demain', similar: 'Pièces similaires, pas les originales', every: 'Un nouveau mystère chaque jour',
      soon: 'Le premier mystère arrive bientôt.', error: 'Impossible de charger le mystère. Vérifiez votre connexion et réessayez.', retry: 'Réessayer', failed: 'Rien n’a été enregistré. Réessayez.',
      mailTitle: 'Recevez-le chaque matin', mailText: 'Nous vous enverrons le nouveau mystère et la dernière réponse. Gratuit, sans compte.', email: 'Adresse courriel',
      agree: 'Oui, envoyez-moi chaque jour ' + GAME + ' de ModTok (Modtok Technologies Inc.) par courriel. Je peux me désabonner à tout moment.',
      send: 'Envoyez-moi le mystère', privacy: 'Politique de confidentialité', sending: 'Un instant…', check: 'Presque fini ! Ouvrez le courriel que nous venons de vous envoyer et touchez Confirmer.',
      needEmail: 'Vérifiez votre adresse courriel.', needAgree: 'Cochez la case pour accepter.', mailFail: 'Ça n’a pas fonctionné. Réessayez.',
      sampleMail: 'Ceci est un aperçu : aucun courriel n’a été envoyé.',
      appTitle: 'Votre garde-robe dans votre poche', appText: 'Triez, stylez, enregistrez, partagez et vendez vos vêtements. Créez un compte ModTok gratuit dans l’app iPhone et jouez-y aussi à ' + GAME + '.', appButton: 'Télécharger l’app gratuite',
      sample: 'Aperçu avec des exemples. Vos réponses ne sont pas enregistrées et aucun courriel n’est envoyé.',
      confirmTitle: 'Recevoir ' + GAME + ' chaque matin ?', confirmText: 'Touchez le bouton pour confirmer votre adresse courriel.', confirm: 'Confirmer', confirmed: 'C’est fait ! Votre premier mystère arrive demain matin.',
      stopTitle: 'Arrêter les courriels ?', stopText: 'Vous pouvez toujours jouer ici.', stop: 'Se désabonner', stopped: 'C’est fait. Vous ne recevrez plus de courriels.',
      fine: 'Juste pour s’amuser. Les personnes nommées dans ce jeu ne sont pas affiliées à ModTok et n’en font pas la promotion.', terms: 'Conditions', support: 'Aide'
    }
  };
  function t(key, vars) {
    return TEXT[lang][key].replace(/\{(\w)\}/g, function (all, name) { return vars && name in vars ? vars[name] : all; });
  }
  function count(n, one, many) { return t((lang === 'fr' ? n < 2 : n === 1) ? one : many, { n: n }); }

  // Text goes in as text, never as HTML, because clues and answers come from the database.
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (name) {
      if (attrs[name] == null || attrs[name] === false) return;
      if (name === 'text') node.textContent = attrs[name];
      else if (name.slice(0, 2) === 'on') node.addEventListener(name.slice(2), attrs[name]);
      else if (name === 'disabled' || name === 'hidden') node[name] = true;
      else node.setAttribute(name, attrs[name]);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }
  function byId(id) { return document.getElementById(id); }
  function isLink(url) { return /^https:\/\//i.test(url || ''); }
  function wait(url, body) {
    var control = 'AbortController' in window ? new AbortController() : null;
    if (control) setTimeout(function () { control.abort(); }, 15000);
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: KEY },
      body: JSON.stringify(body),
      signal: control ? control.signal : undefined
    }).then(function (response) {
      return response.json().catch(function () { return null; }).then(function (data) {
        if (!response.ok) { var error = new Error('request failed'); error.status = response.status; throw error; }
        return data;
      });
    });
  }
  function rpc(name, body) { return wait(API + '/rest/v1/rpc/' + name, body); }
  function mailer(body) { return wait(API + '/functions/v1/mystery-email', body); }

  var looks = [];
  var state = 'loading';
  var selected = null;
  var busy = false;
  var emailOn = SAMPLE;

  function words(look) {
    var fr = lang === 'fr' ? look.fr || {} : {};
    var choices = fr.choices || look.choices;
    return {
      choices: choices,
      clue: fr.clue || look.clue,
      story: fr.text || look.reveal_text,
      answer: look.answer_index == null ? '' : choices[look.answer_index]
    };
  }
  function streak() {
    // Right answers in a row, counted in this browser.
    var saved = {};
    try { saved = JSON.parse(read('modmystery.streak') || '{}'); } catch (e) { saved = {}; }
    looks.slice().reverse().forEach(function (look) {
      if (!look.revealed || (saved.last && look.look_number <= saved.last)) return;
      var won = look.my_guess === look.answer_index;
      saved.run = won ? (saved.last === look.look_number - 1 ? saved.run || 0 : 0) + 1 : 0;
      saved.last = look.look_number;
    });
    if (!SAMPLE) write('modmystery.streak', JSON.stringify(saved));
    return saved.run || 0;
  }

  function guess(look) {
    if (selected == null || busy) return;
    busy = true; render();
    (SAMPLE ? Promise.resolve(selected) : rpc('play_mystery_web', { target_look_id: look.id, player: player, choice: selected }))
      .then(function (saved) { look.my_guess = saved; look.guess_count += 1; selected = null; })
      .catch(function () { look.problem = true; })
      .then(function () { busy = false; render(); });
  }
  function rate(look, stars) {
    var before = { my: look.my_stars, n: look.rating_count, a: look.rating_average };
    var sum = (look.rating_average || 0) * look.rating_count - (look.my_stars || 0) + stars;
    if (look.my_stars == null) look.rating_count += 1;
    look.my_stars = stars; look.rating_average = sum / look.rating_count; look.problem = false;
    render();
    if (SAMPLE) return;
    rpc('play_mystery_web', { target_look_id: look.id, player: player, new_stars: stars }).catch(function () {
      look.my_stars = before.my; look.rating_count = before.n; look.rating_average = before.a; look.problem = true; render();
    });
  }
  function shareText(look) {
    var lines = [GAME + ' #' + look.look_number + ': ' + t(look.kind === 'when' ? 'when' : 'who')];
    if (look.revealed && look.my_guess != null) lines.push(t(look.my_guess === look.answer_index ? 'shareWon' : 'shareLost'));
    else if (look.my_guess != null) lines.push(t('shareGuess'));
    if (look.my_stars) lines.push(t('myRating') + ': ' + new Array(look.my_stars + 1).join('⭐️'));
    return lines.join('\n');
  }
  function share(look, button) {
    var text = shareText(look);
    if (navigator.share) { navigator.share({ text: text + '\n' + PAGE }).catch(function () {}); return; }
    navigator.clipboard.writeText(text + '\n' + PAGE).then(function () {
      button.textContent = t('copied');
      setTimeout(function () { button.textContent = t('share'); }, 1800);
    }).catch(function () { window.prompt(t('share'), text + ' ' + PAGE); });
  }

  /** A 1080 x 1920 picture for an Instagram Story, with your stars. It never shows the answer. */
  function picture(look) {
    var canvas = el('canvas'); canvas.width = 1080; canvas.height = 1920;
    var c = canvas.getContext('2d');
    var load = function (url) {
      return new Promise(function (resolve, reject) {
        var image = new Image(); image.crossOrigin = 'anonymous';
        image.onload = function () { resolve(image); }; image.onerror = reject; image.src = url;
      });
    };
    var urls = look.image_urls.slice(0, 4);
    return Promise.all([load('/images/logo.png'), document.fonts ? document.fonts.ready : null].concat(urls.map(load))).then(function (all) {
      var logo = all[0], pictures = all.slice(2);
      c.fillStyle = '#F5F0EB'; c.fillRect(0, 0, 1080, 1920);
      var logoHeight = 150; c.drawImage(logo, 540 - logo.width * logoHeight / logo.height / 2, 130, logo.width * logoHeight / logo.height, logoHeight);
      var top = 340, height = 980, left = 70, width = 940, gap = 10;
      var columns = pictures.length === 1 ? 1 : 2, rows = Math.ceil(pictures.length / columns);
      pictures.forEach(function (image, i) {
        var last = pictures.length === 3 && i === 2;
        var w = last ? width : (width - gap * (columns - 1)) / columns, h = (height - gap * (rows - 1)) / rows;
        var x = left + (i % columns) * (w + gap), y = top + Math.floor(i / columns) * (h + gap);
        if (last) x = left;
        if (look.art) {
          // Studio pictures are all 4:5, so they sit side by side with no empty strips.
          w = Math.min((width - gap * (columns - 1)) / columns, h * 0.8);
          var tall = w / 0.8, across = last ? 1 : columns;
          x = 540 - (w * across + gap * (across - 1)) / 2 + (last ? 0 : i % columns) * (w + gap);
          y = top + (height - tall * rows - gap * (rows - 1)) / 2 + Math.floor(i / columns) * (tall + gap); h = tall;
        }
        // Photos of single pieces are shown whole; close-ups fill their space.
        var fill = look.detail ? Math.max(w / image.width, h / image.height) : Math.min(w / image.width, h / image.height);
        c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = look.art ? '#EFE7E0' : '#fff'; c.fillRect(x, y, w, h);
        c.drawImage(image, x + (w - image.width * fill) / 2, y + (h - image.height * fill) / 2, image.width * fill, image.height * fill);
        c.restore();
      });
      c.textAlign = 'center';
      if (look.art) { c.fillStyle = '#6A615B'; c.font = '500 28px "Archivo","Helvetica Neue",Arial,sans-serif'; c.fillText(t('similar'), 540, 1358); }
      c.fillStyle = '#1A1A1A';
      var family = '"Archivo","Helvetica Neue",Arial,sans-serif';
      c.font = '800 66px ' + family; c.fillText(GAME + ' #' + look.look_number, 540, 1430);
      c.font = '600 46px ' + family; c.fillText(t(look.kind === 'when' ? 'when' : 'who'), 540, 1500);
      if (look.my_stars) {
        c.fillStyle = '#E8736A'; c.font = '800 70px Arial,sans-serif';
        c.fillText('★★★★★'.slice(0, look.my_stars) + '☆☆☆☆☆'.slice(look.my_stars), 540, 1595);
        c.fillStyle = '#6A615B'; c.font = '600 34px ' + family; c.fillText(t('myRating'), 540, 1642);
      }
      c.fillStyle = '#6A615B'; c.font = '500 36px ' + family; c.fillText(t(look.revealed ? 'every' : 'tomorrow'), 540, 1705);
      c.fillStyle = '#1A1A1A'; c.font = '800 44px ' + family; c.fillText('modtokapp.com/mystery', 540, 1775);
      return new Promise(function (resolve, reject) { canvas.toBlob(function (blob) { if (blob) resolve(blob); else reject(new Error('no picture')); }, 'image/jpeg', 0.92); });
    });
  }
  function sharePicture(look, button) {
    button.disabled = true;
    picture(look).then(function (blob) {
      var file = new File([blob], 'mod-mystery-' + look.look_number + '.jpg', { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file] }).catch(function () {});
      var link = el('a', { href: URL.createObjectURL(blob), download: file.name });
      document.body.appendChild(link); link.click(); link.remove();
    }).catch(function () { look.problem = true; render(); }).then(function () { button.disabled = false; });
  }

  function star(on) {
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', 'M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.5l6.5-.9z');
    path.setAttribute('fill', on ? 'currentColor' : 'none'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '1.6'); path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path); return svg;
  }
  function pictures(look) {
    var n = look.image_urls.length;
    return el('div', { class: 'pics ' + (n > 4 ? 'many' : 'n' + n) + (look.detail ? '' : ' contain') + (look.art ? ' art' : '') }, look.image_urls.map(function (url, i) {
      return el('img', { src: url, alt: t('clue').replace(/\s*:$/, '') + ' ' + (i + 1) });
    }));
  }

  function card(look, first, run) {
    var w = words(look), guessed = look.my_guess != null, body = [];
    if (!look.revealed) {
      if (w.clue) body.push(el('p', {}, [el('b', { text: t('clue') + ' ' }), document.createTextNode(w.clue)]));
      body.push(el('div', { class: 'choices', role: 'group', 'aria-label': t(look.kind === 'when' ? 'when' : 'who') }, w.choices.map(function (name, i) {
        var on = guessed ? look.my_guess === i : selected === i;
        return el('button', { class: 'choice', type: 'button', 'aria-pressed': String(on), disabled: guessed || busy, text: name, 'data-key': 'c' + i, onclick: function () { selected = i; look.problem = false; render(); } });
      })));
      if (!guessed) body.push(el('button', { class: 'main', type: 'button', disabled: selected == null || busy, text: t(selected == null ? 'pick' : 'lock'), 'data-key': 'lock', onclick: function () { guess(look); } }));
      body.push(el('p', { class: 'muted', text: t(guessed ? 'guessed' : 'oneGuess') + (look.guess_count ? ' ' + count(look.guess_count, 'count1', 'count') : '') }));
    } else {
      if (guessed) body.push(el('p', { class: 'result' + (look.my_guess === look.answer_index ? ' won' : ''), text: look.my_guess === look.answer_index ? t('won') : t('lost', { a: w.choices[look.my_guess] }) }));
      if (look.guess_count) body.push(el('p', { class: 'muted', text: t('percent', { n: Math.round((look.correct_count || 0) / look.guess_count * 100) }) }));
      if (w.story) body.push(el('p', { text: w.story }));
      if (look.credit) body.push(el('p', { class: 'credit', text: look.credit }));
      if (isLink(look.reveal_link)) body.push(el('p', {}, [el('a', { href: look.reveal_link, target: '_blank', rel: 'noopener', text: t(look.reveal_image_url ? 'source' : 'real') })]));
    }
    if (look.problem) body.push(el('p', { class: 'msg bad', role: 'alert', text: t('failed') }));
    var stars = el('div', { class: 'stars' }, [1, 2, 3, 4, 5].map(function (n) {
      return el('button', { type: 'button', 'aria-label': count(n, 'star1', 'stars'), 'aria-pressed': String(look.my_stars === n), 'data-key': look.id + 's' + n, onclick: function () { rate(look, n); } }, [star(n <= (look.my_stars || 0))]);
    }));
    body.push(el('div', { class: 'foot' }, [
      el('div', {}, [el('p', { class: 'muted', text: look.my_stars ? t('average', { a: Number(look.rating_average).toFixed(1) }) : t('rate') }), stars]),
      el('div', { class: 'share' }, [
        el('button', { class: 'pill', type: 'button', text: t('picture'), onclick: function () { sharePicture(look, this); } }),
        el('button', { class: 'pill dark', type: 'button', text: t('share'), onclick: function () { share(look, this); } })
      ])
    ]));
    return el('article', { class: 'card' }, [
      el('div', { class: 'top' }, [
        el('div', {}, [
          el('p', { class: 'kicker', text: GAME.toUpperCase() + ' #' + look.look_number + (look.revealed ? ' · ' + t('answer') : '') }),
          el(first ? 'h1' : 'h2', { text: look.revealed ? t(look.kind === 'when' ? 'from' : 'wore', { a: w.answer }) : t(look.kind === 'when' ? 'when' : 'who') })
        ]),
        run > 1 ? el('span', { class: 'streak', text: '🔥 ' + run }) : null
      ]),
      look.revealed && look.reveal_image_url ? el('div', { class: 'who' }, [el('img', { src: look.reveal_image_url, alt: w.answer })]) : pictures(look),
      el('div', { class: 'body' }, body)
    ]);
  }

  function render() {
    var game = byId('game'), past = byId('past'), focused = document.activeElement && document.activeElement.getAttribute('data-key');
    document.documentElement.lang = lang;
    game.textContent = ''; past.textContent = '';
    if (state === 'error') game.appendChild(el('section', { class: 'box' }, [el('h1', { text: GAME }), el('p', { text: t('error') }), el('button', { class: 'main', type: 'button', text: t('retry'), onclick: load })]));
    else if (state === 'ready' && !looks.length) game.appendChild(el('section', { class: 'box' }, [el('h1', { text: GAME }), el('p', { text: t('soon') })]));
    else { var run = looks.length ? streak() : 0; looks.forEach(function (look, i) { (i ? past : game).appendChild(card(look, i === 0, i === 0 ? run : 0)); }); }
    if (focused) { var again = document.querySelector('[data-key="' + focused + '"]'); if (again && !again.disabled) again.focus({ preventScroll: true }); }
  }

  function renderMail() {
    var box = byId('mail'); box.hidden = !emailOn; box.textContent = '';
    if (!emailOn) return;
    var input = el('input', { type: 'email', autocomplete: 'email', inputmode: 'email', maxlength: '254', id: 'address' });
    var tick = el('input', { type: 'checkbox', id: 'agree' }); // never ticked in advance
    var message = el('p', { class: 'msg', role: 'status', hidden: true });
    var button = el('button', { class: 'main', type: 'submit', text: t('send') });
    var say = function (text, bad) { message.hidden = false; message.textContent = text; message.className = 'msg' + (bad ? ' bad' : ''); };
    var form = el('form', { novalidate: 'novalidate', onsubmit: function (event) {
      event.preventDefault();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim())) { say(t('needEmail'), true); input.focus(); return; }
      if (!tick.checked) { say(t('needAgree'), true); tick.focus(); return; }
      if (SAMPLE) { say(t('sampleMail')); return; }
      button.disabled = true; say(t('sending'));
      mailer({ action: 'subscribe', email: input.value.trim(), consent: true, language: lang })
        .then(function () { say(t('check')); input.value = ''; tick.checked = false; })
        .catch(function () { say(t('mailFail'), true); })
        .then(function () { button.disabled = false; });
    } }, []);
    form.style.display = 'grid'; form.style.gap = '12px';
    [el('label', { class: 'field' }, [el('span', { text: t('email') }), input]),
      el('label', { class: 'agree' }, [tick, el('span', { text: t('agree') })]), button, message,
      el('p', { class: 'credit' }, [el('a', { href: '/privacy.html', text: t('privacy') }), document.createTextNode(' · info@modtokapp.com')]),
      el('p', { class: 'credit', text: COMPANY })
    ].forEach(function (node) { form.appendChild(node); });
    box.appendChild(el('h2', { text: t('mailTitle') })); box.appendChild(el('p', { class: 'muted', text: t('mailText') })); box.appendChild(form);
  }

  /** The Confirm and Unsubscribe links in the emails. A button, so mail scanners can't press it. */
  function renderLink() {
    var query = new URLSearchParams(location.search), box = byId('link');
    var action = query.get('confirm') ? 'confirm' : query.get('unsubscribe') ? 'unsubscribe' : null;
    box.hidden = !action; if (!action) return;
    var stop = action === 'unsubscribe', button = byId('linkButton');
    byId('linkTitle').textContent = t(stop ? 'stopTitle' : 'confirmTitle');
    byId('linkText').textContent = t(stop ? 'stopText' : 'confirmText');
    button.textContent = t(stop ? 'stop' : 'confirm'); button.hidden = false; button.disabled = false;
    button.onclick = function () {
      button.disabled = true;
      (SAMPLE ? Promise.resolve() : mailer({ action: action, token: query.get(action) })).then(function () {
        byId('linkTitle').textContent = GAME; byId('linkText').textContent = t(stop ? 'stopped' : 'confirmed'); button.hidden = true;
        history.replaceState(null, '', location.pathname);
      }).catch(function () { byId('linkText').textContent = t('mailFail'); button.disabled = false; });
    };
  }

  function renderPage() {
    byId('lang').textContent = t('other'); byId('lang').lang = lang === 'fr' ? 'en' : 'fr';
    byId('sample').hidden = !SAMPLE; byId('sample').textContent = t('sample');
    var app = byId('app'); app.textContent = '';
    app.appendChild(el('h2', { text: t('appTitle') })); app.appendChild(el('p', { class: 'muted', text: t('appText') }));
    app.appendChild(el('a', { class: 'main', href: APP_STORE, text: t('appButton') }));
    var foot = byId('foot'); foot.textContent = '';
    foot.appendChild(el('p', { text: t('fine') }));
    foot.appendChild(el('p', {}, [
      el('a', { href: '/support.html', text: t('support') }), document.createTextNode(' · '),
      el('a', { href: '/privacy.html', text: t('privacy') }), document.createTextNode(' · '),
      el('a', { href: '/terms.html', text: t('terms') })
    ]));
    foot.appendChild(el('p', { text: '© 2026 Modtok Technologies Inc.' }));
    render(); renderMail(); renderLink();
  }

  function load() {
    state = 'loading'; render();
    (SAMPLE ? fetch('/images/mystery/sample.json').then(function (r) { return r.json(); }) : rpc('get_mystery_web', { player: player, max_results: 2 }))
      .then(function (rows) {
        looks = (rows || []).map(function (look) {
          // The history mysteries are close-ups of one picture; others are photos of whole pieces.
          look.detail = look.image_urls.every(function (url) { return /\/images\/mystery\/[^/]+$/.test(url); }); // close-ups of a painting
          look.art = look.image_urls.every(function (url) { return /\/images\/mystery\/art\//.test(url); }); // studio pictures of similar pieces
          return look;
        });
        state = 'ready';
      })
      // Before the game is turned on in Supabase, the function doesn't exist (404).
      .catch(function (error) { looks = []; state = error.status === 404 ? 'ready' : 'error'; })
      .then(render);
  }

  byId('lang').addEventListener('click', function () { lang = lang === 'fr' ? 'en' : 'fr'; write('modmystery.lang', lang); renderPage(); });
  renderPage(); load();
  if (!SAMPLE) mailer({ action: 'status' }).then(function (reply) { emailOn = Boolean(reply && reply.enabled); renderMail(); }).catch(function () {});
  // Left open overnight: get the new mystery when you come back to the page.
  var loadedOn = new Date().toDateString();
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && new Date().toDateString() !== loadedOn) { loadedOn = new Date().toDateString(); load(); }
  });
})();
