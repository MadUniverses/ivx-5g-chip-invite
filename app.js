(() => {
  const app = document.getElementById('app');
  const pages = [...document.querySelectorAll('.page')];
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
  const toast = document.getElementById('toast');

  const guests = [
    {
      name: '陈铭远',
      role: '国内头部通信芯片企业首席技术专家<br>5G射频芯片研发负责人',
      avatar: './assets/guest1.jpg',
      bio: '长期从事5G通信芯片架构与射频前端研发，参与多项行业标准制定，重点关注高能效芯片、终端协同与产业链合作。',
      topic: '5G芯片的演进路径：从基带、射频到先进封装'
    },
    {
      name: '林泽宇',
      role: '物联网芯片行业资深研究员<br>知名半导体研究院高级工程师',
      avatar: './assets/guest2.jpg',
      bio: '专注低功耗物联网芯片、模组集成与行业场景验证，参与多个智能制造与车联网项目，关注芯片与应用生态的协同。',
      topic: '5G芯片在物联网与智能制造中的应用'
    },
    {
      name: '高建明',
      role: '国家级半导体行业协会副会长<br>通信芯片领域资深学术带头人',
      avatar: './assets/guest3.jpg',
      bio: '长期从事通信芯片研究与行业标准化工作，参与产业政策、人才培养和产学研协同项目，致力于推动通信芯片产业高质量发展。',
      topic: '通信芯片产业协同与创新人才培养'
    }
  ];

  function scrollToPage(pageNumber) {
    const target = document.getElementById(`page${pageNumber}`);
    if (!target) return;
    app.scrollTo({ top: target.offsetTop, behavior: 'smooth' });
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
    slideIndex.textContent = `轮播页 ${String(currentSlide + 1).padStart(2, '0')} / 03`;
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

  // Generic overlays
  function openOverlay(el) {
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeOverlay(el) {
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.overlay.open, .system-alert.open')) document.body.style.overflow = '';
  }
  document.querySelectorAll('[data-close]').forEach(btn => {
    btn.addEventListener('click', () => closeOverlay(document.getElementById(btn.dataset.close)));
  });

  // Map page
  document.getElementById('openMap').addEventListener('click', () => openOverlay(mapOverlay));
  document.getElementById('locateBtn').addEventListener('click', () => {
    const pin = document.getElementById('mapPin');
    pin.classList.add('located');
    showToast('已定位到5G芯片开发者交流会主会场');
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
  document.querySelectorAll('[data-guest]').forEach(btn => {
    btn.addEventListener('click', () => {
      const g = guests[Number(btn.dataset.guest)];
      detailAvatar.src = g.avatar;
      detailAvatar.alt = g.name;
      detailName.textContent = g.name;
      detailRole.innerHTML = g.role;
      detailBio.textContent = g.bio;
      detailTopic.textContent = g.topic;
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
      await systemPrompt('邀请码不能为空，请填写');
      return;
    }
    openOverlay(shareOverlay);
  });

  // Share prompt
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
    const open = document.querySelector('.system-alert.open, .share-overlay.open, .detail-overlay.open, .map-overlay.open');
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
