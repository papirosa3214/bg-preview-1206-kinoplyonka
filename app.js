/* Бизнесопора — Киноплёнка. Интерфейс и модальный маршрутизатор. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var flat = /[?&]flat\b/.test(window.location.search);
  if (flat) {
    document.documentElement.style.scrollBehavior = 'auto';
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-in'); });
  }
  var view = new URLSearchParams(window.location.search).get('view');
  if (view) {
    window.addEventListener('load', function () {
      var target = document.getElementById(view);
      if (!target) return;
      var y = target.getBoundingClientRect().top + window.pageYOffset - 60;
      if (flat) document.body.style.marginTop = (-y) + 'px';
      else window.scrollTo(0, y);
    });
  }

  /* ---------- header ---------- */
  var header = document.getElementById('header');
  function onScroll() {
    if (window.scrollY > 24) header.classList.add('is-scrolled');
    else header.classList.remove('is-scrolled');
    var sections = document.querySelectorAll('[data-theme]');
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      var rect = sections[i].getBoundingClientRect();
      if (rect.top <= 41 && rect.bottom > 41) { current = sections[i]; break; }
    }
    header.classList.toggle('is-light', !!(current && current.getAttribute('data-theme') === 'light'));
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobileMenu');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.hidden = !open;
    document.body.classList.toggle('is-locked', open);
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) setMenu(false);
  });

  /* ---------- reveal ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* ---------- hero video: pause off-screen ---------- */
  var video = document.getElementById('heroVideo');
  if (video && flat) {
    video.remove();
    video = null;
  }
  if (video) {
    if (reduceMotion) {
      video.removeAttribute('autoplay');
      video.pause();
    } else if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var p = video.play();
            if (p && p.catch) p.catch(function () {});
          } else {
            video.pause();
          }
        });
      }, { threshold: 0.05 });
      vio.observe(video);
    }
    video.addEventListener('error', function () { video.style.display = 'none'; });
  }

  /* ---------- router modal ---------- */
  var modal = document.getElementById('router');
  var steps = modal.querySelectorAll('.modal__step');
  var productName = document.getElementById('routerProduct');
  var productText = document.getElementById('routerText');
  var lastFocus = null;
  var currentProduct = 'guarantee';

  var data = {
    guarantee: {
      name: 'банковские гарантии',
      text: 'Гарантия закроет заявку, контракт и аванс, не вынимая деньги из оборота. Покажем 2–3 банка с ценой и сроком до подачи.'
    },
    rko: {
      name: 'расчётный счёт',
      text: 'Счёт под контракт: платежи в день обращения и менеджер, который понимает, когда заказчик заплатит. Откроем там, где удобнее вести тендеры.'
    },
    credit: {
      name: 'кредитование',
      text: 'Кредитная линия под подтверждённый контракт: транши по этапам и график под поступления, а не «средний по рынку».'
    },
    factoring: {
      name: 'факторинг',
      text: 'Отдаёте поставку — получаете деньги. Отсрочка заказчика перестаёт быть кассовой дырой, новый кредит не нужен.'
    }
  };

  function showStep(n) {
    steps.forEach(function (s) {
      s.hidden = s.getAttribute('data-step') !== String(n);
    });
    var active = modal.querySelector('.modal__step[data-step="' + n + '"]');
    if (active) {
      var focusable = active.querySelector('button, input, select');
      if (focusable) setTimeout(function () { focusable.focus({ preventScroll: true }); }, 60);
    }
  }

  function openRouter(product) {
    lastFocus = document.activeElement;
    currentProduct = product && data[product] ? product : 'guarantee';
    if (product && data[product]) applyProduct(product);
    showStep(product ? 2 : 1);
    modal.hidden = false;
    document.body.classList.add('is-locked');
  }

  function closeRouter() {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    modal.querySelectorAll('.form__status').forEach(function (s) { s.textContent = ''; });
    modal.querySelectorAll('form').forEach(function (f) { f.classList.remove('is-sent'); f.reset(); });
  }

  function applyProduct(key) {
    currentProduct = key;
    if (productName) productName.textContent = data[key].name;
    if (productText) productText.textContent = data[key].text;
  }

  document.querySelectorAll('[data-router]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (menu && !menu.hidden) setMenu(false);
      openRouter(btn.getAttribute('data-product'));
    });
  });

  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeRouter();
    var pick = e.target.closest('[data-pick]');
    if (pick) {
      applyProduct(pick.getAttribute('data-pick'));
      showStep(2);
    }
    if (e.target.closest('[data-back]')) showStep(1);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeRouter();
  });

  /* focus trap */
  modal.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var nodes = modal.querySelectorAll('button:not([hidden]), input, select, a[href]');
    var list = Array.prototype.filter.call(nodes, function (n) { return n.offsetParent !== null; });
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- forms ---------- */
  function bindForm(form, statusId, nextStep) {
    if (!form) return;
    var status = document.getElementById(statusId);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.querySelector('input[name="name"]');
      var phone = form.querySelector('input[name="phone"]');
      if (!name.value.trim()) { status.textContent = 'Напишите имя — так проще начать разговор.'; name.focus(); return; }
      if (phone.value.replace(/\D/g, '').length < 10) { status.textContent = 'Проверьте телефон: нужно не меньше 10 цифр.'; phone.focus(); return; }
      status.textContent = 'Это демонстрационный макет: данные не отправлены.';
      form.classList.add('is-sent');
      if (nextStep) setTimeout(function () { showStep(nextStep); }, 650);
    });
  }
  bindForm(document.getElementById('leadForm'), 'formStatus', null);
  bindForm(document.getElementById('routerForm'), 'routerStatus', 3);

  /* ---------- smooth anchors with header offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (menu && !menu.hidden) setMenu(false);
      var top = target.getBoundingClientRect().top + window.pageYOffset - 64;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
})();
