(() => {
  const app = document.getElementById('app');
  const pages = [...document.querySelectorAll('.page')];
  const embedded = window.self !== window.top;
  const carouselTrack = document.getElementById('carouselTrack');
  const slides = [...document.querySelectorAll('.slide')];
  const dots = [...document.querySelectorAll('.dot')];
  const slideIndex = document.getElementById('slideIndex');
  const carousel = document.getElementById('carousel');

  const mapOverlay = document.getElementById('mapOverlay');
  const detailOverlay = document.getElementById('detailOverlay');
  const systemAlert = document.getElementById('systemAlert');
  const alertMessage = document.getElementById('alertMessage');
  const shareOverlay = document.getElementById('shareOverlay');
  const successOverlay = document.getElementById('successOverlay');
  const toast = document.getElementById('toast');

  const guests = [
    {
      name: '邬贺铨',
      role: '中国工程院院士<br>光纤传送网与宽带信息网专家',
      avatar: './assets/guest1.jpg',
      bio: '中国工程院院士，光纤传送网与宽带信息网专家，重庆邮电大学名誉校长，曾任中国工程院副院长、中国电信科学技术研究院副院长兼总工程师、中国互联网协会理事长。据公开报道，他在大会开幕式上作了题为《5G模式创新再出发》的主旨报告，并发布了2023年度“5G十大应用案例”。',
      topic: '主旨报告《5G模式创新再出发》',
      topicLabel: '大会发言',
      bioTitle: '公开报道'
    },
    {
      name: '楼阳生',
      role: '河南省委书记<br>在开幕式上致辞',
      avatar: './assets/guest2.jpg',
      bio: '据河南日报公开报道，2023年12月6日，2023世界5G大会在郑州国际会展中心开幕，河南省委书记楼阳生出席开幕式并致辞（来源：河南日报，2023-12-06）。',
      topic: '出席开幕式并致辞',
      topicLabel: '大会发言',
      bioTitle: '公开报道'
    },
    {
      name: '邬江兴',
      role: '中国工程院院士<br>通信与信息系统专家',
      avatar: './assets/guest3.jpg',
      bio: '中国工程院院士，通信与信息系统专家，中国国家数字交换系统工程技术研究中心（NDSC）主任。据公开报道，他出席了2023世界5G大会并就网络安全创新模式等问题接受采访。',
      topic: '网络安全创新模式',
      topicLabel: '公开报道',
      bioTitle: '公开报道'
    }
  ];

  function scrollToPage(pageNumber) {
    const target = document.getElementById(`page${pageNumber}`);
    if (!target) return;
    app.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
  }
  function getCurrentPage() {
    const mid = app.scrollTop + app.clientHeight / 2;
    let best = 1;
    let distance = Infinity;
    pages.forEach((p, i) => {
      const center = p.offsetTop + p.offsetHeight / 2;
      const d = Math.abs(center - mid);
      if (d < distance) { distance = d; best = i + 1; }
    });
    return best;
  }

  document.querySelectorAll('[data-scroll-to]').forEach(btn => {
    btn.addEventListener('click', () => scrollToPage(Number(btn.dataset.scrollTo)));
  });

  // Carousel: dots + horizontal drag/swipe
  let currentSlide = 0;
  let dragStartX = null;
  let dragDeltaX = 0;

  function setSlide(index) {
    currentSlide = (index + slides.length) % slides.length;
    carouselTrack.style.transform = `translateX(${-currentSlide * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('on', i === currentSlide));
    slideIndex.textContent = `2023世界5G大会 ${String(currentSlide + 1).padStart(2, '0')} / 03`;
  }

  dots.forEach(dot => dot.addEventListener('click', () => setSlide(Number(dot.dataset.slide))));

  carousel.addEventListener('pointerdown', e => {
    if (e.target.closest('.carousel-dots')) return;
    dragStartX = e.clientX;
    dragDeltaX = 0;
    carousel.setPointerCapture?.(e.pointerId);
  });
  carousel.addEventListener('pointermove', e => {
    if (dragStartX === null) return;
    dragDeltaX = e.clientX - dragStartX;
  });
  function finishSwipe() {
    if (dragStartX === null) return;
    if (Math.abs(dragDeltaX) > 36) setSlide(currentSlide + (dragDeltaX < 0 ? 1 : -1));
    dragStartX = null;
    dragDeltaX = 0;
  }
  carousel.addEventListener('pointerup', finishSwipe);
  carousel.addEventListener('pointercancel', finishSwipe);
  // Touch fallback for carousel when nested in restrictive iframes
  let touchSlideX = null;
  let touchSlideY = null;
  carousel.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    touchSlideX = e.touches[0].clientX;
    touchSlideY = e.touches[0].clientY;
  }, { passive: true });
  carousel.addEventListener('touchend', e => {
    if (touchSlideX === null || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - touchSlideX;
    const dy = e.changedTouches[0].clientY - touchSlideY;
    if (Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy)) {
      setSlide(currentSlide + (dx < 0 ? 1 : -1));
    }
    touchSlideX = null;
    touchSlideY = null;
  }, { passive: true });

  // Generic overlays
  function openOverlay(el) {
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeOverlay(el) {
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.overlay.open, .success-overlay.open, .system-alert.open')) document.body.style.overflow = '';
  }

  // iVX embeds this H5 inside an iframe that can suppress native swipe scrolling.
  // In embedded mode, convert vertical swipes into explicit page navigation.
  if (embedded) {
    let navStartX = null;
    let navStartY = null;
    let navStartPage = 1;
    let navIgnore = false;
    app.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) { navIgnore = true; return; }
      if (document.querySelector('.overlay.open, .success-overlay.open, .system-alert.open') || e.target.closest('.carousel, input, textarea, select')) {
        navIgnore = true; return;
      }
      navIgnore = false;
      navStartX = e.touches[0].clientX;
      navStartY = e.touches[0].clientY;
      navStartPage = getCurrentPage();
    }, { passive: true });
    app.addEventListener('touchmove', e => {
      if (navIgnore || navStartY === null || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - navStartX;
      const dy = e.touches[0].clientY - navStartY;
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) e.preventDefault();
    }, { passive: false });
    app.addEventListener('touchend', e => {
      if (navIgnore || navStartY === null || !e.changedTouches.length) {
        navStartX = navStartY = null; navIgnore = false; return;
      }
      const dx = e.changedTouches[0].clientX - navStartX;
      const dy = e.changedTouches[0].clientY - navStartY;
      if (Math.abs(dy) > 46 && Math.abs(dy) > Math.abs(dx)) {
        const next = dy < 0 ? navStartPage + 1 : navStartPage - 1;
        scrollToPage(Math.max(1, Math.min(pages.length, next)));
      }
      navStartX = navStartY = null;
    }, { passive: true });
    app.addEventListener('touchcancel', () => {
      navStartX = navStartY = null; navIgnore = false;
    }, { passive: true });
  }
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeOverlay(document.getElementById(btn.dataset.close)));
  });

  // Map page
  document.getElementById('openMap').addEventListener('click', () => openOverlay(mapOverlay));
  document.getElementById('locateBtn').addEventListener('click', () => {
    const pin = document.getElementById('mapPin');
    pin.classList.add('located');
    showToast('已定位到郑州国际会展中心');
    setTimeout(() => pin.classList.remove('located'), 1600);
  });
  mapOverlay.addEventListener('click', e => {
    if (e.target === mapOverlay) closeOverlay(mapOverlay);
  });

  // Baidu Baike external link
  document.getElementById('openNews').addEventListener('click', () => {
    const link = document.createElement('a');
    link.href = 'https://baike.baidu.com/item/5G%E8%8A%AF%E7%89%87';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  // Guest detail object group
  const detailAvatar = document.getElementById('detailAvatar');
  const detailName = document.getElementById('detailName');
  const detailRole = document.getElementById('detailRole');
  const detailBio = document.getElementById('detailBio');
  const detailTopic = document.getElementById('detailTopic');
  const detailTopicLabel = document.getElementById('detailTopicLabel');
  document.querySelectorAll('[data-guest]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = guests[Number(btn.dataset.guest)];
      detailAvatar.src = g.avatar;
      detailAvatar.alt = g.name;
      detailName.textContent = g.name;
      detailRole.innerHTML = g.role;
      detailBio.textContent = g.bio;
      detailTopic.textContent = g.topic;
      detailTopicLabel.textContent = g.topicLabel;
      document.getElementById('detailBioTitle').textContent = g.bioTitle;
      openOverlay(detailOverlay);
    });
  });
  detailOverlay.addEventListener('click', e => {
    if (e.target === detailOverlay) closeOverlay(detailOverlay);
  });

  // System prompt used by form validation
  let alertResolve = null;
  function systemPrompt(message) {
    alertMessage.textContent = message;
    systemAlert.classList.add('open');
    systemAlert.setAttribute('aria-hidden', 'false');
    return new Promise(resolve => { alertResolve = resolve; });
  }
  function hideSystemPrompt() {
    systemAlert.classList.remove('open');
    systemAlert.setAttribute('aria-hidden', 'true');
    if (alertResolve) { alertResolve(); alertResolve = null; }
  }
  document.getElementById('alertOk').addEventListener('click', hideSystemPrompt);
  systemAlert.addEventListener('click', e => {
    if (e.target === systemAlert) hideSystemPrompt();
  });

  // Form validation follows the iVX conditional branches
  const form = document.getElementById('signupForm');
  const fields = {
    name: document.getElementById('name'),
    phone: document.getElementById('phone'),
    count: document.getElementById('count'),
    invite: document.getElementById('invite')
  };
  function markInvalid(name) {
    Object.entries(fields).forEach(([key, input]) => {
      input.closest('.field').classList.toggle('invalid', key === name);
    });
    fields[name].focus({ preventScroll: true });
  }
  function clearInvalid() {
    Object.values(fields).forEach(input => input.closest('.field').classList.remove('invalid'));
  }
  Object.values(fields).forEach(input => {
    input.addEventListener('input', () => input.closest('.field').classList.remove('invalid'));
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    clearInvalid();
    const name = fields.name.value.trim();
    const phone = fields.phone.value.trim();
    const count = fields.count.value.trim();
    const invite = fields.invite.value.trim();

    if (!name) {
      markInvalid('name');
      await systemPrompt('请输入您的姓名!');
      return;
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      markInvalid('phone');
      await systemPrompt('手机号填写错误，请重新填写!');
      return;
    }
    if (!/^[1-9]\d*$/.test(count)) {
      markInvalid('count');
      await systemPrompt('请输入正确的人数');
      return;
    }
    if (!invite) {
      markInvalid('invite');
      await systemPrompt('邀请码不能为空，请填写!');
      return;
    }
    // Course-design demo: show a local success layer, nothing is sent to a server.
    const family = name.slice(0, 1) + (name.length > 1 ? '女士' : '先生');
    document.getElementById('successName').textContent = name.length > 1 ? family : name;
    document.getElementById('successCount').textContent = count + ' 人';
    openOverlay(successOverlay);
  });

  // Success layer + share prompt
  document.getElementById('successShare').addEventListener('click', () => { closeOverlay(successOverlay); openOverlay(shareOverlay); });
  document.getElementById('successBack').addEventListener('click', () => { closeOverlay(successOverlay); scrollToPage(1); });
  successOverlay.addEventListener('click', e => { if (e.target === successOverlay) closeOverlay(successOverlay); });
  document.getElementById('shareOk').addEventListener('click', () => closeOverlay(shareOverlay));
  document.getElementById('shareBack').addEventListener('click', () => {
    closeOverlay(shareOverlay);
    scrollToPage(1);
  });

  // Toast
  let toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  // Escape closes topmost layer
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.system-alert.open, .share-overlay.open, .success-overlay.open, .detail-overlay.open, .map-overlay.open');
    if (!open) return;
    if (open === systemAlert) hideSystemPrompt();
    else closeOverlay(open);
  });

  // Prevent page scroll while horizontally swiping the carousel
  carousel.addEventListener('touchmove', e => {
    if (dragStartX !== null && Math.abs(dragDeltaX) > Math.abs((e.touches[0]?.clientY || 0) - (e.changedTouches?.[0]?.clientY || 0))) {
      e.preventDefault();
    }
  }, { passive: false });
})();
