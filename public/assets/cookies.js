/* Consentement cookies + Google Analytics 4 — egicore.fr
 *
 * Tant que GA_ID vaut null : ce fichier ne fait RIEN (aucun bandeau, aucun cookie).
 * Pour brancher Google Analytics : remplacer null par l'identifiant de mesure,
 * par exemple 'G-ABCDE12345'. Rien d'autre à modifier.
 *
 * Google Analytics n'est chargé qu'après « Accepter ». « Refuser » a le même poids.
 * Choix gardé 6 mois (cookie egi_consent) ; cookies GA limités à 13 mois.
 * Rouvrir le bandeau : lien « Gérer les cookies » ajouté au pied de page,
 * ou tout lien href="#gerer-cookies", ou window.egiCookies.open().
 */
(function () {
  var GA_ID = 'G-BWY58MH7FF';
  if (!GA_ID) return;

  var KEY = 'egi_consent', SIX_MOIS = 15552000, charge = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };

  function lire() {
    var m = document.cookie.match(/(?:^|; )egi_consent=([^;]+)/);
    return m ? decodeURIComponent(m[1]).split('|')[0] : null;
  }
  function ecrire(v) {
    document.cookie = KEY + '=' + encodeURIComponent(v + '|' + new Date().toISOString().slice(0, 10)) +
      ';path=/;max-age=' + SIX_MOIS + ';SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : '');
  }
  function chargerGA() {
    if (charge) return; charge = true;
    window['ga-disable-' + GA_ID] = false;
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { cookie_expires: 34128000 });
  }
  function effacerGA() {
    window['ga-disable-' + GA_ID] = true;
    var h = location.hostname.replace(/^www\./, '');
    document.cookie.split('; ').forEach(function (c) {
      var n = c.split('=')[0];
      if (/^_ga|^_gid$|^_gat/.test(n)) {
        ['', '.' + h, h, '.www.' + h].forEach(function (d) {
          document.cookie = n + '=;path=/;max-age=0' + (d ? ';domain=' + d : '');
        });
      }
    });
  }

  if (lire() === 'oui') chargerGA();

  var CSS =
    '#egi-ck{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:430px;margin-left:auto;' +
    'background:#0b0c0e;color:#f3f3ef;border:1px solid #2b2c31;border-radius:20px;padding:18px 18px 16px;' +
    "box-shadow:0 24px 48px -16px rgba(11,12,14,.55);font:15px/1.5 'Plus Jakarta Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}" +
    '#egi-ck p{margin:0 0 14px;color:#c3c4bd;font-size:14px;line-height:1.5}' +
    '#egi-ck strong{display:block;color:#f3f3ef;font-size:15px;margin-bottom:4px}' +
    '#egi-ck a{color:#f3f3ef;text-decoration:underline;text-decoration-color:#aaff00;text-underline-offset:3px}' +
    '#egi-ck .egi-ck-b{display:flex;gap:10px}' +
    '#egi-ck button{flex:1;min-height:44px;border-radius:999px;font-family:inherit;font-weight:700;font-size:14px;line-height:1;cursor:pointer}' +
    '#egi-ck .egi-ck-non{background:transparent;color:#f3f3ef;border:1px solid #737479}' +
    '#egi-ck .egi-ck-oui{background:#aaff00;color:#0b0c0e;border:1px solid #aaff00}' +
    '#egi-ck button:focus-visible{outline:2px solid #aaff00;outline-offset:3px}' +
    '@media (max-width:560px){#egi-ck{left:10px;right:10px;bottom:10px;padding:16px}}';

  function afficher() {
    if (document.getElementById('egi-ck')) return;
    if (!document.getElementById('egi-ck-css')) {
      var st = document.createElement('style'); st.id = 'egi-ck-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    var d = document.createElement('div');
    d.id = 'egi-ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.innerHTML =
      '<p><strong>Mesure d’audience</strong>Avec votre accord, nous utilisons Google Analytics pour compter les visites et améliorer le site. Vous pouvez changer d’avis à tout moment. <a href="/confidentialite#cookies-et-traceurs">En savoir plus</a></p>' +
      '<div class="egi-ck-b"><button type="button" class="egi-ck-non">Refuser</button><button type="button" class="egi-ck-oui">Accepter</button></div>';
    document.body.appendChild(d);
    d.querySelector('.egi-ck-non').onclick = function () { ecrire('non'); effacerGA(); d.remove(); };
    d.querySelector('.egi-ck-oui').onclick = function () { ecrire('oui'); chargerGA(); d.remove(); };
  }

  function lienPied() {
    document.querySelectorAll('p.ftlg').forEach(function (p) {
      if (p.querySelector('.egi-ck-lien')) return;
      var conf = p.querySelector('a[href$="confidentialite"]');
      if (!conf) return;
      var a = document.createElement('a');
      a.href = '#gerer-cookies'; a.className = 'egi-ck-lien'; a.textContent = 'Gérer les cookies';
      conf.parentNode.insertBefore(document.createTextNode(' · '), conf.nextSibling);
      conf.parentNode.insertBefore(a, conf.nextSibling.nextSibling);
    });
  }

  window.egiCookies = { open: afficher, etat: lire };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#gerer-cookies"]');
    if (a) { e.preventDefault(); afficher(); }
  }, true);

  function init() { lienPied(); if (!lire()) afficher(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
