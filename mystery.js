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
      link: 'Copy link', more: 'More', again: 'Ready! Tap again',
      postTo: 'Post it on {a}', save: '1. Save the picture', savePhone: 'Then tap Save Image. Or press and hold the picture above.', saveComputer: 'It goes to your Downloads.',
      copy: '2. Copy the caption', open: '3. Open {a}', openPhone: 'Tap +, pick the picture, then paste the caption.', openComputer: 'Create a new post, pick the picture, then paste the caption.', openTikTok: 'If TikTok only accepts a video here, post it from your phone.',
      noApp: 'No app? Use the website', close: 'Close', playFree: 'Play free at modtokapp.com/mystery', answerSoon: 'The answer comes tomorrow!', copied: 'Copied!', shareGuess: '🤫 I made my guess. The answer comes tomorrow. What’s yours?',
      shareWon: '✅ I guessed it!', shareLost: '❌ I got it wrong. Would you have known?', myRating: 'My rating', tomorrow: 'Answer tomorrow', every: 'A new mystery every day', from1: 'Source: {a}',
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
      link: 'Copier le lien', more: 'Plus', again: 'Prêt ! Touchez encore',
      postTo: 'Publier sur {a}', save: '1. Enregistrer l’image', savePhone: 'Touchez ensuite Enregistrer l’image. Ou gardez le doigt sur l’image ci-dessus.', saveComputer: 'Elle va dans vos Téléchargements.',
      copy: '2. Copier la légende', open: '3. Ouvrir {a}', openPhone: 'Touchez +, choisissez l’image, puis collez la légende.', openComputer: 'Créez une publication, choisissez l’image, puis collez la légende.', openTikTok: 'Si TikTok n’accepte qu’une vidéo ici, publiez depuis votre téléphone.',
      noApp: 'Pas l’appli ? Utilisez le site', close: 'Fermer', playFree: 'Jouez gratuitement sur modtokapp.com/mystery', answerSoon: 'La réponse arrive demain !', copied: 'Copié !', shareGuess: '🤫 J’ai donné ma réponse. La solution arrive demain. Et la vôtre ?',
      shareWon: '✅ J’ai trouvé !', shareLost: '❌ Raté ! Et vous, auriez-vous trouvé ?', myRating: 'Ma note', tomorrow: 'Réponse demain', every: 'Un nouveau mystère chaque jour', from1: 'Source : {a}',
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
  function copy(text, button, label) {
    var done = function () {
      button.textContent = t('copied');
      setTimeout(function () { button.textContent = label; }, 1800);
    };
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(done).catch(function () { window.prompt(label, text); });
  }
  /** The words to paste under the picture on Instagram or TikTok. */
  function caption(look) {
    var w = words(look), title = t(look.kind === 'when' ? 'when' : 'who') + ' 👀';
    if (look.revealed) title = t(look.kind === 'when' ? 'from' : 'wore', { a: w.answer });
    return [title, GAME + ' #' + look.look_number, look.revealed ? w.story : w.clue, t('playFree') + (look.revealed ? '' : '. ' + t('answerSoon')), '#ModMystery #ModTok #FashionTrivia #OOTD #GuessWho'].filter(Boolean).join('\n');
  }

  /**
   * A 1080 x 1350 post for Instagram, Facebook or anywhere else, with your stars.
   * The first day it shows the clothes and the four names; the next day it shows the answer,
   * with the free-licence photo and its credit when there is one, or the source's address when there isn't.
   */
  function picture(look) {
    var W = 1080, H = 1350, w = words(look), canvas = el('canvas'); canvas.width = W; canvas.height = H;
    var c = canvas.getContext('2d'), family = '"Archivo","Helvetica Neue",Arial,sans-serif';
    var load = function (url) {
      return new Promise(function (resolve, reject) {
        var image = new Image(); image.crossOrigin = 'anonymous';
        image.onload = function () { resolve(image); }; image.onerror = reject; image.src = url;
      });
    };
    var draw = function (image, x, y, width, height, fill) {
      var scale = (fill ? Math.max : Math.min)(width / image.width, height / image.height);
      c.save(); c.beginPath(); c.rect(x, y, width, height); c.clip();
      c.drawImage(image, x + (width - image.width * scale) / 2, y + (height - image.height * scale) / 2, image.width * scale, image.height * scale);
      c.restore();
    };
    // One centred line, made smaller until it fits.
    var line = function (text, y, weight, size, color, max) {
      c.fillStyle = color; c.textAlign = 'center';
      do { c.font = weight + ' ' + size + 'px ' + family; size -= 2; } while (size > 16 && c.measureText(text).width > (max || 960));
      c.fillText(text, W / 2, y);
    };
    var wrap = function (text, width) {
      var lines = [''];
      text.split(' ').forEach(function (word) {
        var last = lines[lines.length - 1], next = last ? last + ' ' + word : word;
        if (last && c.measureText(next).width > width) lines.push(word); else lines[lines.length - 1] = next;
      });
      return lines;
    };
    var photo = look.revealed && look.reveal_image_url;
    var urls = look.image_urls.slice(0, 4);
    return Promise.all([load('/images/logo.png'), photo ? load(look.reveal_image_url) : null, document.fonts ? document.fonts.ready : null].concat(urls.map(load))).then(function (all) {
      var logo = all[0], face = all[1], pieces = all.slice(3);
      c.fillStyle = '#F5F0EB'; c.fillRect(0, 0, W, H);
      c.drawImage(logo, W / 2 - logo.width * 84 / logo.height / 2, 36, logo.width * 84 / logo.height, 84);
      line(GAME.toUpperCase() + ' #' + look.look_number + (look.revealed ? ' · ' + t('answer') : ''), 166, '700', 28, '#B4483F');
      line(look.revealed ? t(look.kind === 'when' ? 'from' : 'wore', { a: w.answer }) : t(look.kind === 'when' ? 'when' : 'who'), 232, '800', 64, '#1A1A1A');

      var top = 268, gap = 8, bottom;
      if (face) {
        var height = 830, width = Math.round(height / 1.05), left = (W - width) / 2, side = Math.round((width - gap) / 2.7);
        draw(face, left, top, width - side - gap, height, true);
        var each = (height - gap * (pieces.length - 1)) / pieces.length;
        pieces.forEach(function (image, i) { draw(image, left + width - side, top + i * (each + gap), side, each, look.art); });
        bottom = top + height;
      } else {
        var wide = 820, tall = 682, columns = pieces.length === 1 ? 1 : 2, rows = Math.ceil(pieces.length / columns);
        var across = (wide - gap * (columns - 1)) / columns, down = (tall - gap * (rows - 1)) / rows;
        pieces.forEach(function (image, i) {
          var alone = pieces.length === 3 && i === 2;
          draw(image, (W - wide) / 2 + (alone ? 0 : (i % columns) * (across + gap)), top + Math.floor(i / columns) * (down + gap), alone ? wide : across, down);
        });
        bottom = top + tall;
      }

      if (!look.revealed) {
        if (w.clue) line(w.clue, bottom + 44, '500', 28, '#6A615B', 920);
        w.choices.forEach(function (name, i) {
          var x = 130 + (i % 2) * 415, y = bottom + 66 + Math.floor(i / 2) * 78;
          c.fillStyle = '#fff'; c.fillRect(x, y, 405, 68);
          c.save(); c.translate(x + 202 - W / 2, 0); line(name, y + 45, '700', 32, '#1A1A1A', 375); c.restore();
        });
      } else {
        var source = !photo && isLink(look.reveal_link) ? new URL(look.reveal_link).hostname.replace(/^www\./, '') : '';
        var small = [look.credit, source && t('from1', { a: source })].filter(Boolean).join(' ');
        if (!photo && w.story) {
          c.font = '500 28px ' + family;
          wrap(w.story, 820).slice(0, 5).forEach(function (text, i) { line(text, bottom + 50 + i * 37, '500', 28, '#1A1A1A'); });
        }
        c.font = '500 19px ' + family;
        var notes = wrap(small, 860), start = photo ? bottom + 32 : 1236 - notes.length * 25;
        notes.forEach(function (text, i) { line(text, start + i * 25, '500', 19, '#6A615B'); });
      }
      if (look.my_stars) line(t('myRating') + ' ' + '★★★★★'.slice(0, look.my_stars) + '☆☆☆☆☆'.slice(look.my_stars), 1266, '700', 34, '#B4483F');
      line((look.revealed ? t('every') : t('tomorrow')) + ' · modtokapp.com/mystery', 1318, '800', 34, '#1A1A1A');
      return new Promise(function (resolve, reject) { canvas.toBlob(function (blob) { if (blob) resolve(blob); else reject(new Error('no picture')); }, 'image/jpeg', 0.92); });
    });
  }
  /**
   * The picture is made before anyone taps Share, because iPhones only open the share sheet right after a tap.
   * It is made again when the stars or the language change.
   */
  function prepare(look) {
    var key = [look.id, look.revealed, look.my_stars, lang].join();
    if (look.post && look.post.key === key) return look.post;
    var post = look.post = { key: key, file: null };
    post.ready = picture(look).then(function (blob) {
      post.file = new File([blob], 'mod-mystery-' + look.look_number + (look.revealed ? '-answer' : '') + '.jpg', { type: 'image/jpeg' });
      return post.file;
    });
    post.ready.catch(function () { if (look.post === post) look.post = null; }); // try again at the next tap
    return post;
  }
  var APPS = {
    instagram: { name: 'Instagram', app: 'instagram://', site: 'https://www.instagram.com/' },
    tiktok: { name: 'TikTok', app: 'snssdk1233://', site: 'https://www.tiktok.com/upload' }
  };
  var IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
  var PHONE = IPHONE || /Android/.test(navigator.userAgent);
  function canShare(file) { return Boolean(PHONE && navigator.canShare && navigator.canShare({ files: [file] })); }

  function download(file) {
    var link = el('a', { href: URL.createObjectURL(file), download: file.name });
    document.body.appendChild(link); link.click(); link.remove();
  }
  /** On a phone, opens the share sheet with the picture alone (it has Save Image). On a computer, downloads it. */
  function sharePicture(look, button, label) {
    var send = function (file) {
      if (!canShare(file)) { download(file); return; }
      return navigator.share({ files: [file] }).then(function () { button.textContent = label; }).catch(function (error) {
        if (error.name === 'NotAllowedError') button.textContent = t('again'); // the tap was too long ago
      });
    };
    var post = prepare(look);
    if (post.file) { send(post.file); return; }
    button.disabled = true;
    post.ready.then(send).catch(function () { look.problem = true; render(); }).then(function () { button.disabled = false; });
  }

  /**
   * A web page can't hand a picture straight to Instagram or TikTok, and the share sheet doesn't always list them.
   * So each has its own three steps: save the picture, copy the caption, open the app.
   */
  function postSteps(look) {
    var app = APPS[look.posting], image = el('img', { alt: '' }), copyLabel = t('copy'), saveLabel = t('save');
    prepare(look).ready.then(function (file) { image.src = URL.createObjectURL(file); }).catch(function () { image.remove(); });
    return el('div', { class: 'post', id: 'post-' + look.id, role: 'group', 'aria-label': t('postTo', { a: app.name }) }, [
      el('div', { class: 'postTop' }, [
        el('h3', { text: t('postTo', { a: app.name }) }),
        el('button', { class: 'pill', type: 'button', text: t('close'), onclick: function () { look.posting = null; render(); } })
      ]),
      image,
      el('button', { class: 'main', type: 'button', text: saveLabel, onclick: function () { sharePicture(look, this, saveLabel); } }),
      el('p', { class: 'muted', text: t(PHONE ? 'savePhone' : 'saveComputer') }),
      el('button', { class: 'main', type: 'button', text: copyLabel, onclick: function () { copy(caption(look), this, copyLabel); } }),
      el('p', { class: 'muted caption', text: caption(look) }),
      el('a', { class: 'main', href: IPHONE ? app.app : app.site, target: IPHONE ? null : '_blank', rel: 'noopener', text: t('open', { a: app.name }) }),
      el('p', { class: 'muted', text: t(PHONE ? 'openPhone' : 'openComputer') + (!PHONE && look.posting === 'tiktok' ? ' ' + t('openTikTok') : '') }),
      IPHONE ? el('p', { class: 'muted' }, [el('a', { href: app.site, target: '_blank', rel: 'noopener', text: t('noApp') })]) : null
    ]);
  }

  function showSteps(look) {
    var steps = byId('post-' + look.id);
    if (steps) steps.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
    return el('div', { class: 'pics ' + (n > 4 ? 'many' : 'n' + n) + ' contain' + (look.art ? ' art' : '') }, look.image_urls.map(function (url, i) {
      return el('img', { src: url, alt: t('clue').replace(/\s*:$/, '') + ' ' + (i + 1) });
    }));
  }

  /** The title of an answer. The name is a link to where the look comes from. */
  function answerTitle(look, name) {
    var parts = t(look.kind === 'when' ? 'from' : 'wore', { a: '\n' }).split('\n');
    return [document.createTextNode(parts[0]),
      isLink(look.reveal_link) ? el('a', { href: look.reveal_link, target: '_blank', rel: 'noopener', text: name }) : document.createTextNode(name),
      document.createTextNode(parts[1])];
  }
  function creditLine(text) {
    return el('p', { class: 'credit' }, text.split(/(commons\.wikimedia\.org\/\?curid=\d+)/).map(function (part, i) {
      return i % 2 ? el('a', { href: 'https://' + part, target: '_blank', rel: 'noopener', text: part }) : document.createTextNode(part);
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
      if (look.credit) body.push(creditLine(look.credit));
      if (isLink(look.reveal_link)) body.push(el('p', {}, [el('a', { href: look.reveal_link, target: '_blank', rel: 'noopener', text: t(look.reveal_image_url && !look.star ? 'source' : 'real') })]));
    }
    if (look.problem) body.push(el('p', { class: 'msg bad', role: 'alert', text: t('failed') }));
    var stars = el('div', { class: 'stars' }, [1, 2, 3, 4, 5].map(function (n) {
      return el('button', { type: 'button', 'aria-label': count(n, 'star1', 'stars'), 'aria-pressed': String(look.my_stars === n), 'data-key': look.id + 's' + n, onclick: function () { rate(look, n); } }, [star(n <= (look.my_stars || 0))]);
    }));
    body.push(el('div', { class: 'foot' }, [
      el('div', {}, [el('p', { class: 'muted', text: look.my_stars ? t('average', { a: Number(look.rating_average).toFixed(1) }) : t('rate') }), stars]),
      el('div', { class: 'share' }, Object.keys(APPS).map(function (key) {
        return el('button', { class: 'pill dark', type: 'button', text: APPS[key].name, 'aria-expanded': String(look.posting === key), 'data-key': look.id + key, onclick: function () { look.posting = look.posting === key ? null : key; render(); showSteps(look); } });
      }).concat([
        PHONE && navigator.canShare ? el('button', { class: 'pill', type: 'button', text: t('more'), onclick: function () { sharePicture(look, this, t('more')); } }) : null,
        el('button', { class: 'pill', type: 'button', text: t('link'), onclick: function () { copy(shareText(look) + '\n' + PAGE, this, t('link')); } })
      ]))
    ]));
    if (look.posting) body.push(postSteps(look));
    return el('article', { class: 'card' }, [
      el('div', { class: 'top' }, [
        el('div', {}, [
          el('p', { class: 'kicker', text: GAME.toUpperCase() + ' #' + look.look_number + (look.revealed ? ' · ' + t('answer') : '') }),
          look.revealed ? el(first ? 'h1' : 'h2', {}, answerTitle(look, w.answer)) : el(first ? 'h1' : 'h2', { text: t(look.kind === 'when' ? 'when' : 'who') })
        ]),
        run > 1 ? el('span', { class: 'streak', text: '🔥 ' + run }) : null
      ]),
      // Our own mysteries: the person on the left, the pieces stacked on the right, like in the app.
      look.revealed && look.reveal_image_url && look.art ? el('div', { class: 'pair' }, [
        el('img', { src: look.reveal_image_url, alt: w.answer }),
        el('div', {}, look.image_urls.map(function (url) { return el('img', { src: url, alt: '' }); }))
      ]) : look.revealed && look.reveal_image_url ? el('div', { class: 'who' }, [el('img', { src: look.reveal_image_url, alt: w.answer })]) : pictures(look),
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
    looks.forEach(prepare);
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
          // Our own mysteries have one picture with every piece: art/ for today's stars, past/ for history.
          look.star = look.image_urls.every(function (url) { return /\/images\/mystery\/art\//.test(url); });
          look.art = look.star || look.image_urls.every(function (url) { return /\/images\/mystery\/past\//.test(url); });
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
