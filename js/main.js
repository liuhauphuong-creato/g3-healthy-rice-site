/* =========================================================
   第三組「健康稻理－食在永續」互動元件
   每個元件都會先檢查頁面上有沒有對應的區塊，沒有就跳過，
   所以所有頁面可以共用這一個檔案。
   ========================================================= */

function loadData(key, fallback) {
  try { var v = JSON.parse(localStorage.getItem(key)); return v === null ? fallback : v; } catch (e) { return fallback; }
}
function saveData(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 瀏覽器不允許儲存時就略過 */ }
}

/* ---------- 全站石虎帶路 ---------- */
var farmMapLink = document.createElement('a');
farmMapLink.className = 'farm-map-link';
farmMapLink.href = 'https://www.google.com/maps/search/?api=1&query=' +
  encodeURIComponent('No. 24-10號, Ren\'ai Rd, Ruitian Village, Lugu Township, Nantou County, 558');
farmMapLink.target = '_blank';
farmMapLink.rel = 'noopener noreferrer';
farmMapLink.setAttribute('aria-label', '石虎帶路，於 Google 地圖查看鹿光米農場位置');
farmMapLink.innerHTML =
  '<svg class="farm-map-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<circle cx="32" cy="32" r="30" fill="var(--color-gold)"/>' +
    '<path d="M13 28 16 11l14 9h4l14-9 3 17c3 15-6 24-19 24S10 43 13 28Z" fill="var(--color-main)"/>' +
    '<path d="m19 17 8 5-9 3Zm26 0-8 5 9 3Z" fill="var(--color-soft)"/>' +
    '<path d="M19 34c4-5 8-5 12 0m2 0c4-5 8-5 12 0" fill="none" stroke="var(--color-gold)" stroke-width="3" stroke-linecap="round"/>' +
    '<ellipse cx="24" cy="33" rx="2" ry="3" fill="var(--color-bg)"/>' +
    '<ellipse cx="40" cy="33" rx="2" ry="3" fill="var(--color-bg)"/>' +
    '<path d="M27 41q5-4 10 0l-5 4Z" fill="var(--color-gold)"/>' +
    '<path d="M32 45v2m-5-1q5 4 10 0" fill="none" stroke="var(--color-bg)" stroke-width="1.8" stroke-linecap="round"/>' +
    '<circle cx="17" cy="36" r="1.4" fill="var(--color-gold)"/>' +
    '<circle cx="47" cy="36" r="1.4" fill="var(--color-gold)"/>' +
  '</svg>' +
  '<span>石虎帶路</span>';
document.body.appendChild(farmMapLink);

/* ---------- 全站展覽背景音 ---------- */
(function () {
  var PLAYER_KEY = 'g3-exhibit-music';
  var playerState = loadData(PLAYER_KEY, { playing: false, volume: 0.3 });
  var player = document.createElement('aside');
  player.className = 'exhibit-player';
  player.setAttribute('aria-label', '展覽背景音樂');
  player.innerHTML =
    '<audio id="exhibit-music" loop preload="metadata">' +
      '<source src="audio/jiji-qingshui-creek.mp3" type="audio/mpeg">' +
      '您的瀏覽器不支援音訊播放。' +
    '</audio>' +
    '<button class="exhibit-player-toggle" type="button" aria-pressed="false">播放展覽音樂</button>' +
    '<label class="exhibit-player-volume">音量' +
      '<input type="range" min="0" max="100" value="' + Math.round(playerState.volume * 100) + '" aria-label="展覽背景音量">' +
    '</label>' +
    '<span class="exhibit-player-status" aria-live="polite"></span>';
  document.body.appendChild(player);

  var audio = player.querySelector('#exhibit-music');
  var toggle = player.querySelector('.exhibit-player-toggle');
  var volume = player.querySelector('input[type="range"]');
  var status = player.querySelector('.exhibit-player-status');
  audio.volume = playerState.volume;

  function setPlaying(isPlaying) {
    toggle.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    toggle.textContent = isPlaying ? '暫停展覽音樂' : '播放展覽音樂';
    status.textContent = isPlaying ? '展覽背景音播放中' : '展覽背景音已暫停';
  }

  toggle.addEventListener('click', function () {
    if (!audio.paused) {
      audio.pause();
      playerState.playing = false;
      saveData(PLAYER_KEY, playerState);
      setPlaying(false);
      return;
    }
    audio.play().then(function () {
      playerState.playing = true;
      saveData(PLAYER_KEY, playerState);
      setPlaying(true);
    }).catch(function () {
      status.textContent = '瀏覽器未允許播放，請再按一次播放。';
    });
  });

  volume.addEventListener('input', function () {
    playerState.volume = Number(volume.value) / 100;
    audio.volume = playerState.volume;
    saveData(PLAYER_KEY, playerState);
  });

  audio.addEventListener('error', function () {
    toggle.disabled = true;
    status.textContent = '背景音載入失敗，請稍後再試。';
  });

  if (playerState.playing) {
    audio.play().then(function () {
      setPlaying(true);
    }).catch(function () {
      playerState.playing = false;
      saveData(PLAYER_KEY, playerState);
      setPlaying(false);
      status.textContent = '點擊播放，開始聆聽展覽背景音。';
    });
  } else {
    setPlaying(false);
  }
})();

/* ---------- 1. 滑動閱讀：捲到畫面時淡入（所有展區）---------- */
var reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { threshold: 0.15 });
  reveals.forEach(function (el) { io.observe(el); });
} else {
  reveals.forEach(function (el) { el.classList.add('is-in'); });
}

/* ---------- 首頁：米飯來源 3D 開關故事 ---------- */
var originToggle = document.getElementById('origin-toggle');
if (originToggle) {
  var originStory = document.getElementById('origin-story');
  originToggle.addEventListener('click', function () {
    var isOpen = originToggle.getAttribute('aria-expanded') === 'true';
    originToggle.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
    if (isOpen) {
      originStory.hidden = true;
      originStory.classList.remove('is-playing');
    } else {
      originStory.hidden = false;
      originStory.classList.remove('is-playing');
      void originStory.offsetWidth;
      originStory.classList.add('is-playing');
    }
  });
}

/* ---------- 2. 首頁策展命題輪播 ---------- */
var motto = document.getElementById('motto');
if (motto) {
  var MOTTOS = [
    '走過千山萬水，不如吃得「一鹿健康」',
    '吃一口無毒純淨，遇見身體與土地的「鹿（綠）光」',
    '吃對每一口，讓身體「鹿」出健康，讓土地「米」上自然'
  ];
  var dots = document.getElementById('motto-dots');
  var mi = 0;
  MOTTOS.forEach(function (t, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', '第 ' + (i + 1) + ' 句命題');
    b.addEventListener('click', function () { showMotto(i); stopAuto(); });
    dots.appendChild(b);
  });
  function showMotto(i) {
    mi = i;
    motto.textContent = MOTTOS[i];
    dots.querySelectorAll('button').forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
  }
  var timer = setInterval(function () { showMotto((mi + 1) % MOTTOS.length); }, 4500);
  function stopAuto() { clearInterval(timer); }
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) stopAuto();
  showMotto(0);
}

/* ---------- 首頁田間小遊戲 ---------- */
var soundGame = document.getElementById('sound-game');
if (soundGame) {
  var soundChoices = soundGame.querySelectorAll('.sound-choice');
  var soundFeedback = document.getElementById('sound-feedback');
  var soundAudio = document.getElementById('sound-audio');
  var soundPlay = document.getElementById('sound-play');
  var soundProgress = document.getElementById('sound-progress');
  var soundTime = document.getElementById('sound-time');
  var SOUND_CLIP_SECONDS = 15;
  soundChoices.forEach(function (button) {
    button.addEventListener('click', function () {
      var selected = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  });
  soundPlay.addEventListener('click', function () {
    if (!soundAudio.paused) {
      soundAudio.pause();
      soundPlay.textContent = '繼續播放片段';
      soundPlay.setAttribute('aria-pressed', 'false');
      return;
    }
    if (soundAudio.currentTime >= SOUND_CLIP_SECONDS) {
      soundAudio.currentTime = 0;
      soundProgress.value = 0;
      soundTime.textContent = '0 / ' + SOUND_CLIP_SECONDS + ' 秒';
    }
    soundAudio.play().then(function () {
      soundPlay.textContent = '暫停片段';
      soundPlay.setAttribute('aria-pressed', 'true');
    }).catch(function () {
      soundFeedback.textContent = '音檔播放失敗，請重新載入頁面再試一次。';
    });
  });
  soundAudio.addEventListener('timeupdate', function () {
    var elapsed = Math.min(soundAudio.currentTime, SOUND_CLIP_SECONDS);
    soundProgress.value = elapsed;
    soundTime.textContent = Math.floor(elapsed) + ' / ' + SOUND_CLIP_SECONDS + ' 秒';
    if (soundAudio.currentTime >= SOUND_CLIP_SECONDS) {
      soundAudio.pause();
      soundAudio.currentTime = SOUND_CLIP_SECONDS;
      soundPlay.textContent = '再聽一次 15 秒片段';
      soundPlay.setAttribute('aria-pressed', 'false');
    }
  });
  soundAudio.addEventListener('error', function () {
    soundPlay.disabled = true;
    soundFeedback.textContent = '音檔載入失敗，請稍後再試。';
  });
  document.getElementById('sound-check').addEventListener('click', function () {
    var selected = 0;
    soundChoices.forEach(function (button) {
      if (button.getAttribute('aria-pressed') === 'true') selected++;
    });
    soundFeedback.textContent = '你在短片裡標記了 ' + selected + ' 種聲音。再聽一次，也可以改選。';
  });
}

var careMatch = document.getElementById('care-match');
if (careMatch) {
  var matchCards = careMatch.querySelectorAll('.match-card');
  var matchFeedback = document.getElementById('match-feedback');
  var matchReset = document.getElementById('match-reset');
  var selectedCards = [], matchedPairs = 0, matchLocked = false;
  matchCards.forEach(function (card) {
    card.addEventListener('click', function () {
      if (matchLocked || card.disabled || selectedCards.indexOf(card) !== -1) return;
      card.classList.add('is-selected');
      card.setAttribute('aria-pressed', 'true');
      selectedCards.push(card);
      if (selectedCards.length < 2) return;
      matchLocked = true;
      var first = selectedCards[0], second = selectedCards[1];
      if (first.dataset.pair === second.dataset.pair && first.dataset.side !== second.dataset.side) {
        selectedCards.forEach(function (selectedCard) {
          selectedCard.classList.remove('is-selected');
          selectedCard.classList.add('is-matched');
          selectedCard.disabled = true;
        });
        matchedPairs++;
        selectedCards = [];
        matchLocked = false;
        matchFeedback.textContent = '配對成功 ' + matchedPairs + ' / 4 組。';
        if (matchedPairs === 4) {
          matchFeedback.textContent = '全部配對成功！你找到農場照顧土地的四個方法。';
          matchReset.hidden = false;
        }
      } else {
        selectedCards.forEach(function (selectedCard) { selectedCard.classList.add('is-wrong'); });
        matchFeedback.textContent = '這兩張不太相配，再試試別組。';
        window.setTimeout(function () {
          selectedCards.forEach(function (selectedCard) {
            selectedCard.classList.remove('is-selected', 'is-wrong');
            selectedCard.setAttribute('aria-pressed', 'false');
          });
          selectedCards = [];
          matchLocked = false;
        }, 700);
      }
    });
  });
  matchReset.addEventListener('click', function () {
    matchCards.forEach(function (card) {
      card.disabled = false;
      card.classList.remove('is-selected', 'is-matched', 'is-wrong');
      card.setAttribute('aria-pressed', 'false');
    });
    selectedCards = [];
    matchedPairs = 0;
    matchLocked = false;
    matchFeedback.textContent = '配對成功 0 / 4 組。';
    matchReset.hidden = true;
  });
}

var animalHunt = document.getElementById('animal-hunt');
if (animalHunt) {
  var animalSpots = animalHunt.querySelectorAll('.animal-hide-spot');
  var animalHuntFeedback = document.getElementById('animal-hunt-feedback');
  var foundAnimals = 0;
  animalSpots.forEach(function (spot) {
    var card = spot.parentNode;
    var animalAudio = card.querySelector('.animal-call-audio');
    var animalQuiz = card.querySelector('.animal-quiz');
    var answerFeedback = card.querySelector('.animal-quiz-feedback');
    var answers = card.querySelectorAll('.animal-answer');
    spot.addEventListener('click', function () {
      if (spot.classList.contains('is-found')) {
        animalAudio.currentTime = 0;
        animalAudio.play().catch(function () {
          answerFeedback.textContent = '叫聲播放失敗，請使用下方的播放控制再試一次。';
        });
        return;
      }
      animalHunt.querySelectorAll('.animal-call-audio').forEach(function (audio) {
        if (audio !== animalAudio) audio.pause();
      });
      animalAudio.hidden = false;
      animalAudio.currentTime = 0;
      animalAudio.play().then(function () {
        animalQuiz.hidden = false;
        answerFeedback.textContent = '聽聽看，選一個答案。';
      }).catch(function () {
        animalQuiz.hidden = false;
        answerFeedback.textContent = '叫聲播放失敗，仍可試著猜猜看。';
      });
    });
    answers.forEach(function (answer) {
      answer.addEventListener('click', function () {
        if (spot.classList.contains('is-found') || answer.disabled) return;
        if (answer.dataset.choice === spot.dataset.animal) {
          spot.classList.add('is-found');
          spot.setAttribute('aria-pressed', 'true');
          spot.setAttribute('aria-label', '答對了，已找到動物；點擊重播叫聲');
          answers.forEach(function (option) { option.disabled = true; });
          card.querySelector('.animal-answers').hidden = true;
          answerFeedback.textContent = '答對了！你找到 ' + answer.textContent + '。';
          foundAnimals++;
          animalHuntFeedback.textContent = foundAnimals === animalSpots.length
            ? '全部猜對了！點動物圖片還能重播叫聲。'
            : '答對 ' + foundAnimals + ' / ' + animalSpots.length + ' 題，還有一隻動物等你猜。';
        } else {
          answer.classList.add('is-wrong');
          answer.disabled = true;
          answerFeedback.textContent = '還不是，再聽一次或換個選項。';
          window.setTimeout(function () {
            answer.classList.remove('is-wrong');
            answer.disabled = false;
          }, 600);
        }
      });
    });
  });
}

/* ---------- 3. 翻牌知識卡（02 和土地好好相處）---------- */
document.querySelectorAll('.flip').forEach(function (card) {
  card.addEventListener('click', function () {
    var flipped = card.classList.toggle('is-flipped');
    card.classList.add('is-visited');
    card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
  });
});

/* ---------- 田邊鄰居：動物 ICON 打招呼與眨眼 ---------- */
document.querySelectorAll('.ecology-icon-card').forEach(function (card) {
  var greetingTimer;
  card.addEventListener('click', function () {
    card.classList.remove('is-greeting');
    void card.offsetWidth;
    card.classList.add('is-greeting');
    window.clearTimeout(greetingTimer);
    greetingTimer = window.setTimeout(function () {
      card.classList.remove('is-greeting');
    }, 2800);
  });
});

/* ---------- 4. 稻穀的旅程（04 日光溫室曬穀）---------- */
var journey = document.getElementById('journey');
if (journey) {
  var journeySteps = [
    {
      title: '收割',
      detail: '稻穗由綠轉黃、飽滿以後，就可以收割了。',
      image: 'images/rice-harvested-field.jpg',
      alt: '收割後留有稻茬的田地',
      caption: '收割後的稻田。攝影：wanko，CC BY 2.0'
    },
    {
      title: '綁束倒掛',
      detail: '把割下的稻桿夾著稻粒綁成一束一束，倒掛在架子上自然風乾，大約要 10～15 天。這是參考日式垂吊工序改良的方法。',
      image: 'images/rice-hanging-drying.jpg',
      alt: '農人將綁成束的稻穗掛在架上風乾',
      caption: '圖：日晒米屋－鹿光米提供（旅奇傳媒報導）'
    },
    {
      title: '日光溫室翻曬',
      detail: '在農田旁搭起日光溫室，配合季節的日照長短和濕度，定時翻動稻穀，讓它曬得均勻。',
      image: 'images/farm-sun-drying.jpg',
      alt: '農人在日光溫室中翻動鋪在地上的稻穀',
      caption: '圖片來源：日晒米屋－鹿光米 Facebook 公開封面圖'
    },
    {
      title: '風選',
      detail: '用風把空殼和雜質吹走，留下飽滿的稻穀。',
      image: 'images/rice-colors.jpg',
      alt: '不同顏色的米粒近照，作為稻米顆粒示意',
      caption: '稻米顆粒意象圖，非風選過程實拍。攝影：Earth100，CC BY-SA 3.0'
    },
    {
      title: '碾米',
      detail: '稻穀去殼就是糙米；再把米糠、胚芽碾掉，就成了白米。',
      image: 'images/米的秘密.jpeg',
      alt: '圖解稻穀脫殼、碾磨成糙米與白米的過程',
      caption: '稻米加工步驟圖解。'
    },
    {
      title: '煮成米飯',
      detail: '稻米經過加工、烹煮，終於來到你的碗裡！',
      image: 'images/5-4.png',
      alt: '木桌上擺著一碗白飯、魚料理與配菜',
      caption: '一碗白飯與家常料理。'
    }
  ];
  var journeyImage = document.getElementById('journey-image');
  var journeyCaption = document.getElementById('journey-caption');
  var journeyCount = document.getElementById('journey-count');
  var journeyTitle = document.getElementById('journey-title');
  var journeyDetail = document.getElementById('journey-detail');
  var journeyNote = document.getElementById('journey-note');
  var journeyStepButtons = document.querySelectorAll('.journey-pagination [data-step]');
  var journeyPrevious = document.getElementById('journey-prev');
  var journeyNext = document.getElementById('journey-next');
  var bar = document.getElementById('journey-bar');
  var currentJourneyStep = 0;
  function goToJourneyStep(stepIndex) {
    var step = journeySteps[stepIndex];
    if (!step) return;

    currentJourneyStep = stepIndex;
    journeyImage.src = step.image;
    journeyImage.alt = step.alt;
    journeyCaption.textContent = step.caption;
    journeyCount.textContent = '第 ' + (stepIndex + 1) + ' 步／共 ' + journeySteps.length + ' 步';
    journeyTitle.textContent = step.title;
    journeyDetail.textContent = step.detail;
    journeyNote.textContent = stepIndex < journeySteps.length - 1
      ? '下一步：' + journeySteps[stepIndex + 1].title
      : '旅程完成！這碗飯，走了好長一段路。';
    journeyStepButtons.forEach(function (button, buttonIndex) {
      if (buttonIndex === stepIndex) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    journeyPrevious.disabled = stepIndex === 0;
    journeyNext.disabled = stepIndex === journeySteps.length - 1;
    bar.style.width = ((stepIndex + 1) / journeySteps.length * 100) + '%';
  }

  journeyStepButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      goToJourneyStep(Number(button.dataset.step));
    });
  });
  journeyPrevious.addEventListener('click', function () {
    goToJourneyStep(currentJourneyStep - 1);
  });
  journeyNext.addEventListener('click', function () {
    goToJourneyStep(currentJourneyStep + 1);
  });
  goToJourneyStep(0);
}

/* ---------- 5. 小測驗（05 回到自己的生活）---------- */
var QUIZ = [
  { q: '鹿光米農場在哪裡？', opts: ['南投鹿谷鄉瑞田村', '臺東池上鄉', '宜蘭三星鄉'], a: 0, ex: '瑞田村是濁水溪與清水溝溪的合流處，被稱為「鹿谷穀倉」。' },
  { q: '農場用什麼方法趕麻雀？', opts: ['撒毒餌', '拉防鳥線', '放鞭炮'], a: 1, ex: '用棉線拉陣，麻雀以為是陷阱就不敢下來，驅鳥而不傷鳥。' },
  { q: '收割的稻子倒掛風乾大約幾天？', opts: ['1～2 天', '10～15 天', '60 天'], a: 1, ex: '參考日式垂吊工序改良，讓米粒慢慢自然風乾。' },
  { q: '田埂預留多寬的草，讓小動物有地方住？', opts: ['3 公分', '30 公分', '3 公尺'], a: 1, ex: '留草 30 公分，山羌、野兔等動物就多一點棲地。' },
  { q: '同樣一碗飯，哪一種的膳食纖維比較多？', opts: ['白米', '糙米', '差不多'], a: 1, ex: '一碗糙米約 3.2 公克，白米約 0.6 公克（國健署資料）。' }
];
var quizBox = document.getElementById('quiz');
if (quizBox) {
  var qi = 0, score = 0;
  var qText = document.getElementById('quiz-q');
  var qOpts = document.getElementById('quiz-opts');
  var qFeed = document.getElementById('quiz-feed');
  var qNext = document.getElementById('quiz-next');
  var qCount = document.getElementById('quiz-count');
  function renderQ() {
    var item = QUIZ[qi];
    qCount.textContent = '第 ' + (qi + 1) + ' / ' + QUIZ.length + ' 題';
    qText.textContent = item.q;
    qOpts.innerHTML = '';
    qFeed.textContent = '';
    qNext.disabled = true;
    item.opts.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = o;
      b.addEventListener('click', function () {
        qOpts.querySelectorAll('button').forEach(function (x, j) {
          x.disabled = true;
          if (j === item.a) x.classList.add('right');
        });
        if (i === item.a) { score++; qFeed.innerHTML = '<span class="ok">答對了！</span>' + item.ex; }
        else { b.classList.add('wrong'); qFeed.innerHTML = '再想想～' + item.ex; }
        qNext.disabled = false;
      });
      qOpts.appendChild(b);
    });
    qNext.textContent = qi === QUIZ.length - 1 ? '看結果' : '下一題';
  }
  qNext.addEventListener('click', function () {
    if (qi < QUIZ.length - 1) { qi++; renderQ(); return; }
    qCount.textContent = '測驗完成';
    qText.textContent = '你答對了 ' + score + ' / ' + QUIZ.length + ' 題！';
    qOpts.innerHTML = '';
    qFeed.textContent = score >= 4 ? '你已經是鹿光米小專家了！' : '回到前面的展區再逛逛，答案都在裡面喔。';
    qNext.textContent = '再玩一次';
    qNext.disabled = false;
    qi = -1; score = 0;   /* 再按一次就從第 1 題重新開始 */
  });
  renderQ();
}

/* ---------- 6. 投票：你家最常吃哪種米？（05）---------- */
/* 票數只存在這個瀏覽器。要全班共享，請改用 Google 表單。 */
var voteBox = document.getElementById('vote');
if (voteBox) {
  var VOTE_KEY = 'g3-vote';
  var SEED = { '白米': 9, '糙米': 3, '胚芽米': 2, '混合米': 4 }; /* 示範用的起始票數 */
  var votes = loadData(VOTE_KEY, null) || { counts: SEED, mine: null };
  var result = document.getElementById('vote-result');
  function renderVote() {
    var total = 0;
    Object.keys(votes.counts).forEach(function (k) { total += votes.counts[k]; });
    result.innerHTML = '';
    Object.keys(votes.counts).forEach(function (k) {
      var pct = total ? Math.round(votes.counts[k] / total * 100) : 0;
      var row = document.createElement('div');
      row.className = 'vote-bar';
      row.innerHTML = '<span>' + k + '</span><div class="bar"><span style="width:' + pct + '%"></span></div><span>' + pct + '%</span>';
      result.appendChild(row);
    });
    voteBox.querySelectorAll('.vote-btn').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === votes.mine ? 'true' : 'false'); });
  }
  voteBox.querySelectorAll('.vote-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      if (votes.mine) votes.counts[votes.mine]--;
      votes.mine = b.dataset.v;
      votes.counts[votes.mine]++;
      saveData(VOTE_KEY, votes);
      renderVote();
    });
  });
  renderVote();
}

/* ---------- 7. 餐桌情境（05）---------- */
document.querySelectorAll('.meal-btn').forEach(function (b, _, all) {
  b.addEventListener('click', function () {
    all.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    document.getElementById('meal-tip').textContent = b.dataset.tip;
  });
});

/* ---------- 回到生活：米飯回家路 ---------- */
var lifeJourney = document.getElementById('life-journey');
if (lifeJourney) {
  var lifeStops = lifeJourney.querySelectorAll('.life-stop');
  var lifeStepCount = document.getElementById('life-step-count');
  var lifeProgressBar = document.getElementById('life-progress-bar');
  lifeStops.forEach(function (stop, index) {
    stop.addEventListener('click', function () {
      lifeStops.forEach(function (item, itemIndex) {
        var active = itemIndex === index;
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
        lifeJourney.querySelector('#life-story-' + itemIndex).hidden = !active;
      });
      lifeStepCount.textContent = '第 ' + (index + 1) + ' 站，共 ' + lifeStops.length + ' 站';
      lifeProgressBar.style.width = ((index + 1) / lifeStops.length * 100) + '%';
    });
  });
}

/* ---------- 回到生活：餐桌珍惜任務 ---------- */
var tableGame = document.getElementById('table-game');
if (tableGame) {
  var gameStages = tableGame.querySelectorAll('.table-game-stage');
  var gameStatus = document.getElementById('table-game-status');
  var gameProgressBar = document.getElementById('table-game-progress-bar');
  var gameComplete = document.getElementById('table-game-complete');
  var completedGameStages = 0;
  var gameRestart = tableGame.querySelector('.table-game-restart');

  gameStages.forEach(function (stage, stageIndex) {
    var choices = stage.querySelectorAll('.table-game-choice');
    var story = stage.querySelector('.table-game-story');
    stage.hidden = stageIndex !== 0;
    story.hidden = true;
    choices.forEach(function (choice) {
      choice.addEventListener('click', function () {
        choices.forEach(function (item) {
          item.disabled = true;
          item.setAttribute('aria-pressed', item === choice ? 'true' : 'false');
        });
        completedGameStages++;
        story.hidden = false;
        gameStatus.textContent = '完成 ' + completedGameStages + ' / ' + gameStages.length + ' 個任務';
        gameProgressBar.style.width = (completedGameStages / gameStages.length * 100) + '%';
      });
    });

    stage.querySelector('.table-game-next').addEventListener('click', function () {
      stage.hidden = true;
      if (stageIndex + 1 < gameStages.length) {
        gameStages[stageIndex + 1].hidden = false;
        gameStatus.textContent = '完成 ' + completedGameStages + ' / ' + gameStages.length + ' 個任務，繼續下一關';
      } else {
        gameComplete.hidden = false;
        gameStatus.textContent = '完成 ' + completedGameStages + ' / ' + gameStages.length + ' 個任務，全部過關！';
      }
    });
  });

  gameRestart.addEventListener('click', function () {
    completedGameStages = 0;
    gameStages.forEach(function (stage, index) {
      stage.hidden = index !== 0;
      stage.querySelector('.table-game-story').hidden = true;
      stage.querySelectorAll('.table-game-choice').forEach(function (choice) {
        choice.disabled = false;
        choice.removeAttribute('aria-pressed');
      });
    });
    gameComplete.hidden = true;
    gameProgressBar.style.width = '0';
    gameStatus.textContent = '還沒開始，完成 0 / ' + gameStages.length + ' 個任務';
  });
}

/* ---------- 8. 我的一碗飯：白米與糙米混煮（06 健康區）---------- */
/* 數值：一碗 160 g，國健署資料 */
var RICE = {
  brown: { kcal: 290, fiber: 3.2, b1: 0.28 },
  white: { kcal: 283, fiber: 0.6, b1: 0.06 }
};
var mix = document.getElementById('mix');
if (mix) {
  function updateMix() {
    var p = parseInt(mix.value, 10) / 100;
    function v(k) { return RICE.brown[k] * p + RICE.white[k] * (1 - p); }
    document.getElementById('mix-label').textContent = '糙米 ' + Math.round(p * 100) + '%　白米 ' + Math.round((1 - p) * 100) + '%';
    document.getElementById('mix-kcal').textContent = Math.round(v('kcal'));
    document.getElementById('mix-fiber').textContent = v('fiber').toFixed(1);
    document.getElementById('mix-b1').textContent = v('b1').toFixed(2);
    document.getElementById('bowl-brown').setAttribute('height', String(60 * p));
    document.getElementById('bowl-brown').setAttribute('y', String(110 - 60 * p));
    document.getElementById('mix-msg').innerHTML = p >= 1 / 3
      ? '<span class="ok">達標！</span>糙米佔了三分之一以上，符合「每天主食至少 1/3 未精製全穀雜糧」的建議。'
      : '再多加一點糙米吧！建議每天主食至少 1/3 是未精製的全穀雜糧。';
  }
  mix.addEventListener('input', updateMix);
  updateMix();
}
