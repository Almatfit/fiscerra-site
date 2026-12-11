/*
 * Fiscerra website analytics: Google Analytics 4, Meta Pixel and (optional) Microsoft Clarity.
 *
 * To turn a tool on, paste its ID between the quotes below. Leave it empty ('') to keep it off.
 *   GA4_ID      Google Analytics > Admin > Data streams > your web stream > Measurement ID (G-XXXXXXXXXX)
 *   META_PIXEL  Meta Events Manager > Data sources > your dataset (Pixel) > Dataset ID (15-16 digits)
 *   CLARITY_ID  clarity.microsoft.com > Settings > Overview > Project ID (about 10 letters/numbers)
 *
 * Tracking only runs on fiscerra.com (not on Vercel previews or your own computer).
 * If a visitor's browser sends Global Privacy Control, the Meta Pixel and Clarity are not loaded.
 * No names, emails, phone numbers or messages are ever sent to these tools.
 */
(function () {
  var GA4_ID = 'G-3JV08433GS';
  var META_PIXEL = '2215716222672207';
  var CLARITY_ID = '';

  var live = /(^|\.)fiscerra\.com$/.test(location.hostname);
  var gpc = navigator.globalPrivacyControl === true;
  var useGA = live && GA4_ID;
  var useMeta = live && META_PIXEL && !gpc;
  var useClarity = live && CLARITY_ID && !gpc;

  function load(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  // Google Analytics 4
  if (useGA) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA4_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    load('https://www.googletagmanager.com/gtag/js?id=' + GA4_ID);
  }

  // Meta Pixel
  if (useMeta) {
    var n = window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = n;
    n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
    load('https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', META_PIXEL);
    fbq('track', 'PageView');
  }

  // Microsoft Clarity (heatmaps and session recordings, form fields masked)
  if (useClarity) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    load('https://www.clarity.ms/tag/' + CLARITY_ID);
  }

  // One place to record a conversion in every tool.
  //   ga:   GA4 event name     meta: [standard event] or [null, custom event]
  var EVENTS = {
    quote_submit:  { ga: 'generate_lead',    meta: ['Lead'] },
    booking_done:  { ga: 'book_appointment', meta: ['Schedule'] },
    booking_open:  { ga: 'booking_open',     meta: [null, 'BookingOpen'] },
    phone_click:   { ga: 'phone_click',      meta: ['Contact'] },
    email_click:   { ga: 'email_click',      meta: ['Contact'] }
  };
  var sent = {};
  window.fTrack = function (name, params) {
    var e = EVENTS[name];
    if (!e) return;
    params = params || {};
    params.page_path = location.pathname;
    if (useGA) gtag('event', e.ga, params);
    if (useMeta) {
      if (e.meta[0]) fbq('track', e.meta[0], { content_name: name });
      else fbq('trackCustom', e.meta[1], { page_path: location.pathname });
    }
    if (useClarity) window.clarity('event', name);
  };

  // Clicks on phone, email and "Book a free call" links, anywhere on the page.
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) fTrack('phone_click');
    else if (href.indexOf('mailto:') === 0) fTrack('email_click');
    else if (a.hasAttribute('data-booking')) fTrack('booking_open', { link_text: (a.textContent || '').trim().slice(0, 60) });
  }, true);

  // The GoHighLevel booking calendar (in the pop-up) tells the page when a call is booked.
  window.addEventListener('message', function (ev) {
    var d = ev.data;
    if (Array.isArray(d) && d[0] === 'msgsndr-booking-complete' && !sent.booking) {
      sent.booking = true;
      fTrack('booking_done');
    }
  });
})();
