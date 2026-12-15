(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Header scroll separation + scroll progress + hero parallax */
  const header = document.getElementById('site-header');
  const progressBar = document.querySelector('.scroll-progress');
  const heroBg = document.querySelector('.hero-bg-image');

  const onScroll = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 36);
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (heroBg && !prefersReducedMotion && scrollY < window.innerHeight * 1.2) {
      heroBg.style.transform = `translate3d(0, ${scrollY * 0.14}px, 0) scale(1.03)`;
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 2. Interactive Arena Ember & Spotlight Canvas */
  const canvas = document.getElementById('arena-canvas');
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let pointerX = 0.5;
    const embers = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seedEmbers = () => {
      embers.length = 0;
      const count = Math.min(48, Math.max(20, Math.floor(width / 32)));
      for (let i = 0; i < count; i += 1) {
        embers.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: Math.random() * 1.8 + 0.6,
          vx: (Math.random() - 0.5) * 0.35,
          vy: -(Math.random() * 0.55 + 0.18),
          alpha: Math.random() * 0.55 + 0.15,
          gold: Math.random() > 0.58
        });
      }
    };

    resize();
    seedEmbers();
    window.addEventListener('resize', () => {
      resize();
      seedEmbers();
    });

    window.addEventListener(
      'pointermove',
      (e) => {
        pointerX = e.clientX / Math.max(1, window.innerWidth);
      },
      { passive: true }
    );

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const beamX = width * (0.35 + pointerX * 0.3);
      const beamGrad = ctx.createRadialGradient(beamX, height * 0.12, 10, beamX, height * 0.45, Math.max(width, height) * 0.58);
      beamGrad.addColorStop(0, 'rgba(225, 6, 0, 0.16)');
      beamGrad.addColorStop(0.45, 'rgba(212, 175, 55, 0.07)');
      beamGrad.addColorStop(1, 'rgba(6, 6, 8, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(0, 0, width, height);

      for (const p of embers) {
        p.x += p.vx + (pointerX - 0.5) * 0.25;
        p.y += p.vy;
        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(212, 175, 55, ${p.alpha})`
          : `rgba(255, 56, 36, ${p.alpha})`;
        ctx.fill();
      }

      requestAnimationFrame(draw);
    };

    requestAnimationFrame(draw);
  }

  /* 3. Scroll-linked Reveals & Tale of the Tape Bar Animation */
  const revealEls = document.querySelectorAll('.reveal');
  const barGroups = document.querySelectorAll('[data-animate-bars]');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => revealObs.observe(el));

    const barObs = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    barGroups.forEach((el) => barObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
    barGroups.forEach((el) => el.classList.add('is-visible'));
  }

  /* 4. Segmented Tab Controls (Main Event & Co-Main Event) */
  const tabButtons = document.querySelectorAll('[data-story-group]');
  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const group = btn.getAttribute('data-story-group');
      const targetKey = btn.getAttribute('data-story-tab');
      const groupButtons = document.querySelectorAll(`[data-story-group="${group}"]`);
      const containerId = group === 'main' ? 'main-story-content' : 'comain-story-content';
      const container = document.getElementById(containerId);

      groupButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      if (container) {
        const panels = container.querySelectorAll('[data-story-panel]');
        panels.forEach((panel) => {
          const match = panel.getAttribute('data-story-panel') === targetKey;
          panel.hidden = !match;
          panel.classList.toggle('is-active', match);
        });
      }
    });
  });

  /* 5. Octagon Film Room (YouTube Highlight Cinema) */
  const videos = [
    {
      id: 'iiWJvruy2ek',
      category: 'main',
      title: 'UFC 336 공식 프리뷰: 반 대 캅 & 프라테스 대 모랄레스',
      channel: 'UFC on Paramount+',
      duration: '5:50',
      desc: '토론토 더블 타이틀전을 앞두고 조슈아 반과 마넬 캅, 카를로스 프라테스와 마이클 모랄레스의 핵심 서사를 한눈에 짚어봅니다.'
    },
    {
      id: 'lCitiDouBPs',
      category: 'main',
      title: '조슈아 반 대 알렉산드레 판토자: 왕좌의 타임라인',
      channel: 'UFC 공식 채널',
      duration: '5:10',
      desc: '2000년대생 최초 UFC 챔피언 조슈아 반이 전 챔피언 판토자를 꺾고 플라이급 정상에 오른 결정적 여정을 담았습니다.'
    },
    {
      id: 'D4sVAEYMVyk',
      category: 'main',
      title: '마넬 캅의 번개 같은 사우스포 타격 피니시',
      channel: 'INSIDE THE FIGHT',
      duration: '2:55',
      desc: '15KO를 자랑하는 저격수 마넬 캅이 폭발적인 스피드와 카운터 펀치로 상대를 무너뜨리는 하이라이트입니다.'
    },
    {
      id: '4JHLdBsS4lI',
      category: 'co',
      title: '카를로스 프라테스 UFC 전 경기 녹아웃 모음',
      channel: 'UFC 공식 채널',
      duration: '15:18',
      desc: '브라질 파이팅 너즈의 간판 타격가 카를로스 프라테스가 옥타곤에서 터뜨린 날카로운 무에타이 KO 장면 모음입니다.'
    },
    {
      id: '2_cZdXZo4Gs',
      category: 'co',
      title: '아무도 막지 못한 19승 무패 괴물, 마이클 모랄레스',
      channel: 'UFC 공식 채널',
      duration: '1:15:46',
      desc: '201cm 리치와 압도적 피지컬로 웰터급 정상을 향해 돌진하는 에콰도르 무패 신성 마이클 모랄레스의 경기 모음입니다.'
    },
    {
      id: 'SBl9PB2kq3s',
      category: 'co',
      title: '올림픽 금메달리스트 게이블 스티븐슨의 옥타곤 입성기',
      channel: 'UFC on Paramount+',
      duration: '12:35',
      desc: '도쿄 올림픽 레슬링 금메달리스트 게이블 스티븐슨이 헤비급에서 보여준 압도적인 데뷔전과 가능성을 조명합니다.'
    }
  ];

  const cinemaStageEl = document.getElementById('cinema-stage');
  const cinemaTitleEl = document.getElementById('cinema-title');
  const cinemaDescEl = document.getElementById('cinema-desc');
  const cinemaQueueEl = document.getElementById('cinema-queue');

  let activeVideoFilter = 'all';
  let activeVideoId = videos[0].id;

  const mountVideoIframe = (video) => {
    if (!cinemaStageEl) return;
    cinemaStageEl.innerHTML = `
      <iframe
        class="cinema-iframe"
        src="https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0"
        title="${video.title}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen
      ></iframe>
    `;
  };

  const renderCinemaStage = (video, autoPlay = false) => {
    if (!cinemaStageEl || !video) return;
    if (cinemaTitleEl) cinemaTitleEl.textContent = video.title;
    if (cinemaDescEl) cinemaDescEl.textContent = video.desc;

    if (autoPlay) {
      mountVideoIframe(video);
      return;
    }

    cinemaStageEl.innerHTML = `
      <button type="button" class="cinema-facade" aria-label="${video.title} 영상 재생">
        <img
          class="cinema-poster"
          src="https://i.ytimg.com/vi/${video.id}/hqdefault.jpg"
          alt="${video.title}"
          referrerpolicy="no-referrer"
        />
        <div class="cinema-facade-scrim"></div>
        <span class="cinema-play-crest" aria-hidden="true">
          <span class="cinema-play-icon"></span>
        </span>
        <div class="cinema-facade-caption">
          <span class="cinema-channel">${video.channel}</span>
          <span class="cinema-duration">${video.duration}</span>
        </div>
      </button>
    `;

    const facadeBtn = cinemaStageEl.querySelector('.cinema-facade');
    if (facadeBtn) {
      facadeBtn.addEventListener('click', () => mountVideoIframe(video));
    }
  };

  const renderCinemaQueue = () => {
    if (!cinemaQueueEl) return;
    const filtered = activeVideoFilter === 'all' ? videos : videos.filter((v) => v.category === activeVideoFilter);
    if (!filtered.some((v) => v.id === activeVideoId) && filtered.length > 0) {
      activeVideoId = filtered[0].id;
      renderCinemaStage(filtered[0], false);
    }

    cinemaQueueEl.innerHTML = '';
    filtered.forEach((video) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `queue-item${video.id === activeVideoId ? ' is-active' : ''}`;
      btn.setAttribute('aria-pressed', String(video.id === activeVideoId));
      btn.innerHTML = `
        <span class="queue-thumb-wrap">
          <img
            class="queue-thumb"
            src="https://i.ytimg.com/vi/${video.id}/mqdefault.jpg"
            alt="${video.title}"
            loading="lazy"
            referrerpolicy="no-referrer"
          />
        </span>
        <span class="queue-info">
          <span class="queue-title">${video.title}</span>
          <span class="queue-sub">${video.channel} · ${video.duration}</span>
        </span>
      `;
      btn.addEventListener('click', () => {
        activeVideoId = video.id;
        renderCinemaStage(video, true);
        renderCinemaQueue();
      });
      cinemaQueueEl.appendChild(btn);
    });
  };

  renderCinemaStage(videos[0], false);
  renderCinemaQueue();

  const videoFilterButtons = document.querySelectorAll('[data-video-filter]');
  videoFilterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeVideoFilter = btn.getAttribute('data-video-filter') || 'all';
      videoFilterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderCinemaQueue();
    });
  });

  /* 6. Official UFC 336 9-Bout Fight Card Data with Real UFC Cutout Portraits */
  const fights = [
    {
      tier: 'main',
      isTitle: true,
      division: '플라이급 타이틀전',
      red: '조슈아 반',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-09/VAN_JOSHUA_L_BELT_09-19.png?itok=bbecsBBL',
      blue: '마넬 캅',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2025-12/KAPE_MANEL_R_12-13.png?itok=ohNPBhpu',
      meta: '5라운드 · 메인 이벤트 · 공식 배당 반 -125 / 캅 +105',
      note: '2000년대생 최초 UFC 챔피언 조슈아 반의 쉬지 않는 전진 복싱과 15KO 저격수 마넬 캅의 사우스포 카운터가 플라이급 왕좌를 놓고 정면 충돌한다.'
    },
    {
      tier: 'main',
      isTitle: true,
      division: '웰터급 잠정 타이틀전',
      red: '카를로스 프라테스',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2025-01/5/PRATES_CARLOS_L_08-17.png?itok=VY7BAjV5',
      blue: '마이클 모랄레스',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2025-11/MORALES_MICHAEL_R_11-15.png?itok=lhzHlqBV',
      meta: '5라운드 · 코메인 이벤트 · 공식 배당 프라테스 -160 / 모랄레스 +135',
      note: '파이팅 너즈의 무에타이 KO 머신 카를로스 프라테스와 19승 무패의 에콰도르 괴물 마이클 모랄레스가 잠정 왕좌와 통합 타이틀전 티켓을 다툰다.'
    },
    {
      tier: 'main',
      isTitle: false,
      division: '라이트급',
      red: '랜스 깁슨 주니어',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2025-12/GIBSON_JR_LANCE_R_12-13.png?itok=nWDVqON9',
      blue: '마이클 존슨',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-03/JOHNSON_MICHAEL_R_03-07.png?itok=XInNjFZr',
      meta: '3라운드 · 캐나다 대 미국',
      note: '캐나다 홈 관중의 응원을 등에 업은 신예 랜스 깁슨 주니어가 옥타곤의 산증인 베테랑 타격가 마이클 존슨을 상대로 세대교체를 시험한다.'
    },
    {
      tier: 'main',
      isTitle: false,
      division: '헤비급',
      red: '태너 보저',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-10/BOSER_TANNER_L_10-17.png?itok=QsIgnV2B',
      blue: '호세 몬타냐',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-08/MONTANHA_JOSE_R_08-08.png?itok=5qIPwdqW',
      meta: '3라운드 · 캐나다 대 브라질',
      note: '캐나다 출신 헤비급 베테랑 태너 보저가 묵직한 한 방을 지닌 브라질 거구 호세 몬타냐와 홈 아레나에서 정면 타격전을 벌인다.'
    },
    {
      tier: 'main',
      isTitle: false,
      division: '미들급',
      red: '마크-앙드레 바리오',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-10/BARRIAULT_MARC-ANDRE_L_10-17.png?itok=mVD5lhNC',
      blue: '트레션 고어',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-08/GORE_TRESEAN_R_08-15.png?itok=7NUG20w9',
      meta: '3라운드 · 캐나다 대 미국',
      note: "캐나다 팬들의 절대적인 지지를 받는 '파워바' 마크-앙드레 바리오가 폭발적인 피니시 능력을 갖춘 트레션 고어와 치열한 난타전을 예고한다."
    },
    {
      tier: 'main',
      isTitle: false,
      division: '헤비급',
      red: '게이블 스티븐슨',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-09/STEVESON_GABLE_L_09-19.png?itok=RyrTYpzb',
      blue: '테런스 챗먼',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-08/CHATMAN_TERRANCE_R_08-22.png?itok=mMQCOAIO',
      meta: '3라운드 · 미국 대 미국 · 올림픽 금메달리스트 설욕전',
      note: '도쿄 올림픽 레슬링 금메달리스트 게이블 스티븐슨(4승 1패)이 UFC 331 첫 패배의 아픔을 딛고 테런스 챗먼을 상대로 반등에 나선다.'
    },
    {
      tier: 'prelim',
      isTitle: false,
      division: '밴텀급',
      red: '세르히 사이디',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2024-10/SIDEY_SERHIY_L_11-02.png?itok=Jaig6dtG',
      blue: '루이스 리 스콧',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2025-08/SCOTT_LOUIS_LEE_R_08-19.png?itok=NgpOKRq9',
      meta: '3라운드 · 우크라이나 대 잉글랜드',
      note: '온타리오를 기반으로 활동하는 밴텀급 파이터 세르히 사이디가 토론토 홈 관중 앞에서 루이스 리 스콧을 상대로 랭킹 진입의 발판을 노린다.'
    },
    {
      tier: 'prelim',
      isTitle: false,
      division: '웰터급',
      red: '캠 넬슨',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-08/NELSON_CAM_R_08-29.png?itok=Sjvpig8N',
      blue: '션 클랜시 주니어',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-09/CLANCY_JR_SEAN_R_08-25.png?itok=XxMOc--1',
      meta: '3라운드 · 캐나다 대 스코틀랜드',
      note: '공격적인 페이스와 강한 피지컬을 앞세운 캐나다의 캠 넬슨과 스코틀랜드의 션 클랜시 주니어가 언더 카드의 열기를 끌어올린다.'
    },
    {
      tier: 'prelim',
      isTitle: false,
      division: '미들급',
      red: '줄리앙 르블랑',
      redImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-10/LEBLANC_JULIEN_L_10-17.png?itok=x0eqvSmS',
      blue: '블라스토 체포',
      blueImg: 'https://ufc.com/images/styles/event_fight_card_upper_body_of_standing_athlete/s3/2026-07/CEPO_VLASTO_L_08-01.png?itok=SVeLdmXO',
      meta: '3라운드 · 캐나다 대 슬로바키아',
      note: '유럽 무대에서 높은 KO 비율로 이름을 알린 블라스토 체포와 캐나다 기대주 줄리앙 르블랑의 화끈한 미들급 대결이다.'
    }
  ];

  const fightListEl = document.getElementById('fight-list');
  let activeFilter = 'all';

  const renderFights = () => {
    if (!fightListEl) return;
    const filtered = activeFilter === 'all' ? fights : fights.filter((f) => f.tier === activeFilter);
    fightListEl.innerHTML = '';

    filtered.forEach((fight, idx) => {
      const row = document.createElement('div');
      row.className = `fight-row${fight.isTitle ? ' is-title-bout' : ''}${idx === 0 ? ' is-open' : ''}`;

      const detailId = `fight-detail-${activeFilter}-${idx}`;
      row.innerHTML = `
        <button type="button" class="fight-trigger" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="${detailId}">
          <span class="fight-division">${fight.division}</span>
          <span class="fight-matchup">
            <span class="fight-side">
              <img class="fight-thumb" src="${fight.redImg}" alt="${fight.red}" loading="lazy" referrerpolicy="no-referrer" />
              <span>${fight.red}</span>
            </span>
            <span class="fight-vs" aria-hidden="true">VS</span>
            <span class="fight-side">
              <img class="fight-thumb" src="${fight.blueImg}" alt="${fight.blue}" loading="lazy" referrerpolicy="no-referrer" />
              <span>${fight.blue}</span>
            </span>
          </span>
          <span class="fight-chevron" aria-hidden="true">▼</span>
        </button>
        <div class="fight-detail" id="${detailId}" ${idx === 0 ? '' : 'hidden'}>
          <p class="fight-detail-meta">${fight.meta}</p>
          <p>${fight.note}</p>
        </div>
      `;

      const trigger = row.querySelector('.fight-trigger');
      const detail = row.querySelector('.fight-detail');
      trigger.addEventListener('click', () => {
        const isOpen = row.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
        detail.hidden = !isOpen;
      });

      fightListEl.appendChild(row);
    });
  };

  renderFights();

  const filterButtons = document.querySelectorAll('[data-card-filter]');
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-card-filter') || 'all';
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderFights();
    });
  });

  /* 6. Live Countdown to UFC 336 Main Card (2027-01-31 10:00 GMT+9 per kr.ufc.com) */
  const targetTime = new Date('2027-01-31T10:00:00+09:00').getTime();
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMins = document.getElementById('cd-mins');
  const cdSecs = document.getElementById('cd-secs');

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

  const updateCountdown = () => {
    const diff = Math.max(0, targetTime - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    if (cdDays) cdDays.textContent = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMins) cdMins.textContent = pad(mins);
    if (cdSecs) cdSecs.textContent = pad(secs);
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
