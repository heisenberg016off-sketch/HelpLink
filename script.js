/* HELPLINK frontend interactions. Data submission/authentication still requires the backend. */
(function () {
  'use strict';
  let toastTimer;

  function showToast(message) {
    let toast = document.getElementById('toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'toast'; toast.className = 'toast'; toast.setAttribute('role', 'status');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3200);
  }
  window.showToast = showToast;

  // Main calls now take visitors to the relevant working page instead of a dead toast.
  window.openModal = function (type) {
    const destinations = { help: 'find-help.html', volunteer: 'volunteers.html', login: 'login.html', signup: 'signup.html' };
    const target = destinations[type];
    if (target) window.location.href = target;
    else showToast('Please choose an option from the HELPLINK menu.');
  };

  window.categoryAction = function (name) {
    if (!name) return;
    window.location.href = 'find-help.html?category=' + encodeURIComponent(name);
  };

  window.demoSubmit = function (event) {
    event.preventDefault();
    showToast('Demo only: your request has not been sent or saved. Backend connection is needed to submit it.');
  };
  window.demoDonationSubmit = function (event) {
    event.preventDefault();
    showToast('Preview only: your donation has not been uploaded. Admin review and secure storage require the backend.');
  };
  window.demoRequest = function (item) {
    showToast('Preview listing: “' + item + '”. Item requests will be enabled after backend integration.');
  };

  window.setLang = function (button) {
    document.querySelectorAll('.lang').forEach(el => {
      el.classList.toggle('active', el === button);
      el.setAttribute('aria-pressed', el === button ? 'true' : 'false');
    });
    showToast(button.textContent.trim() + ' selected. Interface translation is not connected yet.');
  };

  window.aiReply = function (message) {
    const reply = document.getElementById('botReply');
    if (reply) reply.textContent = 'You selected: ' + message + '. This assistant is a preview; live AI matching and local results will be connected with the backend.';
    const input = document.getElementById('chatInput');
    if (input) input.value = '';
  };
  window.sendChat = function (event) {
    event.preventDefault();
    const input = document.getElementById('chatInput');
    if (!input || !input.value.trim()) { showToast('Please type a message first.'); return; }
    window.aiReply(input.value.trim());
  };

  // Voice accessibility: browser speech synthesis + optional browser speech recognition.
  const voiceLocales = {
    en: { label: 'English', locale: 'en-IN' }, ta: { label: 'தமிழ்', locale: 'ta-IN' }, hi: { label: 'हिन्दी', locale: 'hi-IN' },
    te: { label: 'తెలుగు', locale: 'te-IN' }, ml: { label: 'മലയാളം', locale: 'ml-IN' }, kn: { label: 'ಕನ್ನಡ', locale: 'kn-IN' },
    bn: { label: 'বাংলা', locale: 'bn-IN' }, mr: { label: 'मराठी', locale: 'mr-IN' }
  };
  let voiceLanguage = 'en', touchReadEnabled = true, recognition = null;
  function speakText(value) {
    const text = String(value || '').replace(/\s+/g, ' ').trim();
    if (!text || !('speechSynthesis' in window)) { showToast('Speech playback is not supported in this browser. Try an updated Chrome or Edge browser.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voiceLocales[voiceLanguage].locale;
    const voices = window.speechSynthesis.getVoices();
    const prefix = utterance.lang.toLowerCase();
    const match = voices.find(v => v.lang.toLowerCase() === prefix) || voices.find(v => v.lang.toLowerCase().startsWith(prefix.split('-')[0]));
    if (match) utterance.voice = match;
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }
  function announce(message) { const status = document.getElementById('voiceAccessStatus'); if (status) status.textContent = message; }
  function navigateByVoice(command) {
    const q = String(command || '').toLowerCase();
    const routes = [
      { words: ['home','homepage','முகப்பு','होम'], url: 'index.html', label: 'Home' },
      { words: ['about','about us','எங்களை பற்றி'], url: 'about.html', label: 'About Us' },
      { words: ['categories','category','வகைகள்'], url: 'categories.html', label: 'Categories' },
      { words: ['find help','need help','உதவி தேவை'], url: 'find-help.html', label: 'Find Help' },
      { words: ['volunteer','volunteers','தன்னார்வலர்'], url: 'volunteers.html', label: 'Volunteers' },
      { words: ['organizations','organisation','அமைப்புகள்'], url: 'organizations.html', label: 'Organizations' },
      { words: ['community','சமூகம்'], url: 'community.html', label: 'Community' },
      { words: ['donation marketplace','marketplace','donations','நன்கொடை'], url: 'marketplace.html', label: 'Donation Marketplace' },
      { words: ['login','log in','உள்நுழை'], url: 'login.html', label: 'Login' },
      { words: ['sign up','signup','register','பதிவு'], url: 'signup.html', label: 'Sign Up' },
      { words: ['post donation','donate item'], url: 'post-donation.html', label: 'Post Donation' },
      { words: ['help centre','help center'], url: 'help-centre.html', label: 'Help Centre' }
    ];
    const route = routes.find(r => r.words.some(w => q.includes(w)));
    if (route) { speakText('Opening ' + route.label); window.location.href = route.url; return; }
    if (q.includes('read page') || q.includes('read this page') || q.includes('read all')) { readPage(); return; }
    if (q.includes('stop') || q.includes('quiet')) { window.speechSynthesis && window.speechSynthesis.cancel(); announce('Speech stopped.'); return; }
    speakText('Sorry, I did not recognise that command. Try saying Home, Find Help, Volunteers, Marketplace, or Read Page.');
  }
  function readPage() {
    const main = document.querySelector('main') || document.querySelector('.hero')?.parentElement || document.body;
    const copy = Array.from(main.querySelectorAll('h1,h2,h3,p,a,button,label'))
      .filter(el => !el.closest('.voice-access-panel') && !el.closest('.ai-widget') && el.offsetParent !== null)
      .map(el => el.innerText || el.getAttribute('aria-label') || '').filter(Boolean).join('. ');
    speakText(copy.slice(0, 12000));
  }
  function addVoicePanel() {
    if (document.getElementById('helplinkVoicePanel')) return;
    const panel = document.createElement('div'); panel.className = 'voice-access-panel'; panel.id = 'helplinkVoicePanel'; panel.setAttribute('aria-label','HELPLINK voice accessibility controls');
    panel.innerHTML = '<span class="voice-access-status" id="voiceAccessStatus" role="status" aria-live="polite">Voice accessibility is ready. Tap text to hear it.</span><label class="sr-only" for="voiceAccessLanguage">Voice language</label><select id="voiceAccessLanguage" aria-label="Voice language"><option value="en">English</option><option value="ta">தமிழ்</option><option value="hi">हिन्दी</option><option value="te">తెలుగు</option><option value="ml">മലയാളം</option><option value="kn">ಕನ್ನಡ</option><option value="bn">বাংলা</option><option value="mr">मराठी</option></select><button type="button" class="primary" id="voiceReadPage">🔊 Read page</button><button type="button" id="voiceToggleTouch" aria-pressed="true">Touch to read: On</button><button type="button" id="voiceMic">🎙 Voice command</button><button type="button" id="voiceStop">■ Stop</button>';
    document.body.appendChild(panel);
    panel.querySelector('#voiceAccessLanguage').addEventListener('change', e => { voiceLanguage = e.target.value; announce(voiceLocales[voiceLanguage].label + ' voice selected.'); speakText(voiceLocales[voiceLanguage].label + ' selected'); });
    panel.querySelector('#voiceReadPage').addEventListener('click', readPage);
    panel.querySelector('#voiceStop').addEventListener('click', () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); announce('Speech stopped.'); });
    panel.querySelector('#voiceToggleTouch').addEventListener('click', e => { touchReadEnabled = !touchReadEnabled; e.currentTarget.textContent = 'Touch to read: ' + (touchReadEnabled ? 'On' : 'Off'); e.currentTarget.setAttribute('aria-pressed', String(touchReadEnabled)); announce('Touch to read ' + (touchReadEnabled ? 'enabled' : 'disabled')); });
    panel.querySelector('#voiceMic').addEventListener('click', () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) { announce('Voice commands are not supported by this browser. You can still use Read Page and touch-to-read.'); speakText('Voice commands are not supported by this browser.'); return; }
      recognition = new SR(); recognition.lang = voiceLocales[voiceLanguage].locale; recognition.interimResults = false; recognition.maxAlternatives = 1;
      announce('Listening. Say a page name or Read Page.'); recognition.onresult = e => navigateByVoice(e.results[0][0].transcript); recognition.onerror = () => announce('Could not hear that. Please try again.'); recognition.onend = () => { if (recognition) announce('Voice command finished.'); }; recognition.start();
    });
  }
  document.addEventListener('focusin', function (event) {
    if (!touchReadEnabled || event.target.closest('.voice-access-panel') || event.target.closest('.ai-widget') || event.target.closest('.ai-float')) return;
    const target = event.target.closest('h1,h2,h3,p,a,button,label,li,td,th');
    if (target) speakText(target.getAttribute('aria-label') || target.innerText || target.textContent);
  });
  document.addEventListener('click', function (event) {
    if (!touchReadEnabled || event.target.closest('.voice-access-panel') || event.target.closest('.ai-widget') || event.target.closest('.ai-float')) return;
    const target = event.target.closest('h1,h2,h3,p,a,button,label,li,td,th');
    if (!target || target.closest('form') && target.matches('input,textarea,select')) return;
    const spoken = target.getAttribute('aria-label') || target.innerText || target.textContent;
    if (spoken && spoken.trim()) speakText(spoken.trim());
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    const menu = document.getElementById('menuBtn');
    const nav = document.getElementById('navlinks');
    if (menu && nav) {
      menu.setAttribute('aria-expanded', 'false');
      menu.addEventListener('click', function () {
        const isOpen = nav.classList.toggle('open');
        menu.setAttribute('aria-expanded', String(isOpen));
        menu.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
      });
      nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
        nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false');
      }));
    }

    // Homepage photo carousel: dots, automatic rotation and pause when hidden.
    const slides = Array.from(document.querySelectorAll('.hero-photo-slide'));
    const dots = Array.from(document.querySelectorAll('.hero-photo-dots button'));
    let current = 0, carouselTimer;
    function showSlide(index) {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => slide.classList.toggle('active', i === current));
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === current);
        dot.setAttribute('aria-current', i === current ? 'true' : 'false');
      });
    }
    function restartCarousel() {
      window.clearInterval(carouselTimer);
      if (slides.length > 1) carouselTimer = window.setInterval(() => showSlide(current + 1), 5500);
    }
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); restartCarousel(); }));
    restartCarousel();

    // Floating AI preview opens/closes on every page that contains it.
    const launcher = document.getElementById('helplinkAiLauncher');
    const widget = document.getElementById('helplinkAiWidget');
    const closer = document.getElementById('helplinkAiClose');
    if (launcher && widget) {
      launcher.addEventListener('click', () => {
        widget.hidden = !widget.hidden;
        launcher.setAttribute('aria-expanded', String(!widget.hidden));
      });
      if (closer) closer.addEventListener('click', () => {
        widget.hidden = true; launcher.setAttribute('aria-expanded', 'false');
      });
    }
    document.querySelectorAll('[data-ai]').forEach(button => button.addEventListener('click', () => {
      const input = document.getElementById('helplinkAiInput');
      if (input) { input.value = button.dataset.ai || ''; input.focus(); }
    }));
    const aiForm = document.getElementById('helplinkAiForm');
    if (aiForm) aiForm.addEventListener('submit', event => {
      event.preventDefault();
      const input = document.getElementById('helplinkAiInput');
      if (!input || !input.value.trim()) { showToast('Please enter a question.'); return; }
      showToast('AI preview: live answers will be available after AI service integration.');
      input.value = '';
    });

    // Marketplace search and category filtering.
    const search = document.getElementById('donationSearch');
    const filter = document.getElementById('donationCategory');
    function filterDonations() {
      const query = (search && search.value || '').trim().toLowerCase();
      const category = filter && filter.value || 'all';
      document.querySelectorAll('.donation-card').forEach(card => {
        const name = (card.dataset.name || card.textContent || '').toLowerCase();
        const cardCategory = card.dataset.category || '';
        const matches = name.includes(query) && (category === 'all' || cardCategory === category);
        card.hidden = !matches;
      });
      const empty = document.getElementById('noDonationsMessage');
      const cards = Array.from(document.querySelectorAll('.donation-card'));
      if (empty) empty.hidden = cards.some(card => !card.hidden);
    }
    if (search) search.addEventListener('input', filterDonations);
    if (filter) filter.addEventListener('change', filterDonations);

    // Preselect category when arriving from a category card.
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get('category');
    const helpCategory = document.getElementById('helpCategory');
    if (requestedCategory && helpCategory) {
      const option = Array.from(helpCategory.options).find(item => item.value.toLowerCase() === requestedCategory.toLowerCase() || item.textContent.toLowerCase() === requestedCategory.toLowerCase());
      if (option) helpCategory.value = option.value;
    }
    addVoicePanel();
    document.querySelectorAll('h1,h2,h3,p,a,button,label,li').forEach(el => { if (!el.closest('.voice-access-panel')) { el.classList.add('voice-readable'); if (!el.hasAttribute('tabindex') && !/^(A|BUTTON)$/.test(el.tagName)) el.setAttribute('tabindex','0'); } });
  });
})();
