(() => {
  const $ = id => document.getElementById(id);
  const {
    chapter, obstacles, pianoSong, pianoSourceTime, pianoChapter, rhythmObstacles,
  } = window.MvTimeline;
  const stage = window.MvStage;
  const machine = $('machine');
  const media = $('audio-file');
  const demo = $('demo-audio');
  if (demo.getAttribute('src') !== pianoSong.file) demo.src = pianoSong.file;
  const gravity = 1030;
  const firstSpeed = 315;
  const secondSpeed = 253;
  const secondGravity = 1120;
  const firstWindow = .110;
  const secondWindow = .105;
  let film = null;
  let imported = null;
  let importing = false;
  let state = 'idle';
  let mode = 'watch';
  let muted = false;
  let request = 0;
  let frame = 0;
  let audio = null;
  let mix = null;

  function setState(value) {
    state = value;
    machine.dataset.state = value;
    $('opening').hidden = value !== 'idle';
    $('completed').hidden = value !== 'done';
    $('tap').hidden = value !== 'playing' || mode !== 'play';
    $('pause').disabled = !['playing', 'paused'].includes(value);
    $('pause').title = value === 'paused' ? '继续' : '暂停';
    $('pause').setAttribute('aria-label', $('pause').title);
    $('pause').firstElementChild.textContent = value === 'paused' ? '▶' : 'Ⅱ';
    $('restart').disabled = value === 'idle';
    $('import').disabled = importing || value !== 'idle';
    $('watch').disabled = importing;
    $('play').disabled = importing;
  }

  function formatTime(value) {
    const seconds = Math.floor(Math.max(0, value));
    return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  }

  function setAmount(time, length) {
    const pct = Math.min(100, Math.max(0, time / length * 100));
    $('clock').textContent = formatTime(time);
    $('duration').textContent = formatTime(length);
    $('progress').firstElementChild.style.width = pct + '%';
    $('progress').setAttribute('aria-valuenow', Math.round(pct));
  }

  function prepareAudio() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!audio && Audio) {
      audio = new Audio();
      mix = audio.createGain();
      mix.gain.value = muted ? 0 : .45;
      mix.connect(audio.destination);
    }
    return audio;
  }

  function unlockEffects() {
    try {
      const context = prepareAudio();
      if (context?.state === 'suspended') void context.resume().catch(() => {});
    } catch {
      // The native music player can work without Web Audio effects.
    }
  }

  function hitSound(kind) {
    if (!imported || !audio || audio.state !== 'running' || muted) return;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const at = audio.currentTime;
    tone.type = kind === 3 ? 'triangle' : 'square';
    tone.frequency.setValueAtTime(kind === 2 ? 394 : kind === 3 ? 620 : 218, at);
    tone.frequency.exponentialRampToValueAtTime(kind === 2 ? 785 : kind === 3 ? 1000 : 410, at + .067);
    volume.gain.setValueAtTime(kind === 3 ? .06 : .055, at);
    volume.gain.exponentialRampToValueAtTime(.001, at + .084);
    tone.connect(volume).connect(mix);
    tone.start(at);
    tone.stop(at + .084);
  }

  function track() {
    return imported ? media : demo;
  }

  function showHints() {
    const scoredTrack = !imported;
    $('single-hint').textContent = scoredTrack ? '听到口哨或重音按一次' : '跟鼓点跳';
    $('double-hint').textContent = scoredTrack ? '跟着两声短音各按一次' : '空中跟下一记短拍再跳';
  }

  function showTrack(label) {
    $('source-info').textContent = label + ' · ' + (imported?.name ?? pianoSong.name);
  }

  function clock() {
    return track().currentTime;
  }

  function altitude(time) {
    if (!film || film.jump === null) return { height: 0, double: false };
    const { first, second, base } = film.jump;
    const double = second !== null && time >= second;
    const airTime = time - (double ? second : first);
    if (airTime < 0) return { height: 0, double: false };
    const height = Math.max(0, (double ? base : 0) + (double ? secondSpeed : firstSpeed) * airTime - (double ? secondGravity : gravity) / 2 * airTime * airTime);
    return { height, double: double && height > 0 };
  }

  function jump(at) {
    const air = altitude(at);
    const justJumped = film.jump && at - film.jump.first < .07;
    if (justJumped) return;
    if (air.height <= 1) {
      film.jump = { first: at, second: null, base: 0 };
      hitSound(1);
    } else if (!air.double) {
      film.jump.second = at;
      film.jump.base = air.height;
      hitSound(2);
    }
  }

  function judge(note) {
    const air = altitude(note.time);
    const launch = film.jump;
    const firstOnBeat = launch && Math.abs(launch.first - note.pressAt) <= firstWindow;
    const secondOnBeat = launch && launch.second !== null && Math.abs(launch.second - note.secondAt) <= secondWindow;
    const cleared = Boolean(firstOnBeat && (note.type === 1
      ? air.height >= 24
      : secondOnBeat && air.double && air.height >= 67));
    note.hit = cleared;
    film.feedback = { type: cleared ? note.type : 0, time: note.time };
    film.chain = cleared ? film.chain + 1 : 0;
    if (cleared) {
      film.hits++;
      film.score += note.type === 1 ? 100 : 200;
      film.maxCombo = Math.max(film.maxCombo, film.chain);
      hitSound(3);
    }
    machine.dataset.hits = film.hits;
    machine.dataset.score = film.score;
    machine.dataset.lastJump = String(film.feedback.type);
  }

  function advance(time) {
    while (true) {
      const planned = film.plan[film.planIndex] ?? Infinity;
      const target = film.notes[film.noteIndex]?.time ?? Infinity;
      const next = Math.min(planned, target);
      if (next > time) return;
      if (planned <= target) {
        jump(planned);
        film.planIndex++;
      } else judge(film.notes[film.noteIndex++]);
    }
  }

  function draw(time) {
    const hasPianoTrack = !imported;
    stage.draw({
      time, beatTime: hasPianoTrack ? pianoSourceTime(time) : time,
      chapter: hasPianoTrack ? pianoChapter(time) : chapter(time, Boolean(imported)),
      jump: altitude(time), notes: film.notes, full: Boolean(imported),
      score: film.score, chain: film.chain, feedback: film.feedback, finish: state === 'done',
      idle: false, paused: state === 'paused',
    });
    setAmount(time, film.length);
  }

  function title() {
    request++;
    cancelAnimationFrame(frame);
    track().pause();
    film = null;
    for (const key of ['hits', 'score', 'lastJump']) delete machine.dataset[key];
    setState('idle');
    showHints();
    showTrack('当前音轨');
    stage.draw({
      time: 2.2, chapter: { scene: 1 }, notes: [], jump: { height: 0, double: false },
      feedback: null, idle: true, finish: false, paused: false,
    });
    setAmount(0, imported?.length ?? pianoSong.seconds);
  }

  function tick() {
    if (state !== 'playing') return;
    const time = Math.min(film.length, Math.max(0, clock()));
    advance(time);
    if (time >= film.length - .02 || track().ended) {
      complete();
      return;
    }
    draw(time);
    frame = requestAnimationFrame(tick);
  }

  async function play(token) {
    try {
      await track().play();
      if (request !== token) return;
      setState('playing');
      showTrack('正在播放');
      frame = requestAnimationFrame(tick);
    } catch {
      if (request !== token) return;
      title();
      $('source-info').textContent = imported ? '这个文件暂时无法播放，可以换一个文件再试。' :
        '8-bit 音轨加载失败。请刷新页面后再试。';
    }
  }

  function start(nextMode) {
    if (!['idle', 'done'].includes(state) || importing) return;
    const token = ++request;
    mode = nextMode;
    const length = imported?.length ?? pianoSong.seconds;
    const notes = imported ? obstacles(length, true) : rhythmObstacles(pianoSong.notes);
    const plan = mode === 'watch'
      ? notes.flatMap(note => note.secondAt === null ? [note.pressAt] : [note.pressAt, note.secondAt])
      : [];
    film = { length, notes, plan, jump: null, feedback: null, score: 0,
      hits: 0, maxCombo: 0, chain: 0, planIndex: 0, noteIndex: 0 };
    machine.dataset.hits = '0';
    machine.dataset.score = '0';
    delete machine.dataset.lastJump;
    track().currentTime = 0;
    setState('starting');
    void play(token);
    unlockEffects();
  }

  function pause() {
    if (state !== 'playing') return;
    const elapsed = Math.min(film.length, Math.max(0, clock()));
    advance(elapsed);
    track().pause();
    cancelAnimationFrame(frame);
    setState('paused');
    showTrack('已暂停');
    draw(elapsed);
  }

  function resume() {
    if (state !== 'paused') return;
    const token = ++request;
    setState('starting');
    void play(token);
    unlockEffects();
  }

  function complete() {
    if (state !== 'playing') return;
    advance(film.length);
    cancelAnimationFrame(frame);
    track().pause();
    setState('done');
    showTrack('播放完毕');
    draw(film.length);
    $('end-title').textContent = mode === 'watch' ? '演出结束!' : '挑战结束!';
    $('end-stats').textContent = mode === 'watch'
      ? '横版像素演出完成'
      : '越过 ' + film.hits + ' / ' + film.notes.length + ' 个障碍 · 最高连击 ' + film.maxCombo + ' · ' + film.score + ' 分';
  }

  function input() {
    if (state !== 'playing' || mode !== 'play') return;
    const time = Math.max(0, clock());
    advance(time);
    jump(time);
  }

  function readMedia(url) {
    return new Promise((resolve, reject) => {
      function clean() {
        clearTimeout(timeout);
        media.removeEventListener('loadedmetadata', loaded);
        media.removeEventListener('error', failed);
      }
      function loaded() { clean(); resolve(media.duration); }
      function failed() { clean(); reject(new Error('浏览器无法读取这个文件。')); }
      const timeout = setTimeout(failed, 8000);
      media.addEventListener('loadedmetadata', loaded);
      media.addEventListener('error', failed);
      media.src = url;
    });
  }

  async function importFile(file) {
    if (!file || state !== 'idle' || importing) return;
    importing = true;
    setState(state);
    const url = URL.createObjectURL(file);
    $('source-info').textContent = '正在读取音轨…';
    try {
      const length = await readMedia(url);
      if (!Number.isFinite(length) || length < 5) throw new Error('请选择至少 5 秒的音频或视频。');
      if (imported) URL.revokeObjectURL(imported.url);
      imported = { url, length, name: file.name };
      $('source-info').textContent = '当前音轨 · ' + file.name + ' · 使用官方 MV 的 146 BPM 时间线';
      showHints();
      setAmount(0, length);
    } catch (error) {
      URL.revokeObjectURL(url);
      if (imported) media.src = imported.url;
      else media.removeAttribute('src');
      $('source-info').textContent = error.message;
    } finally {
      importing = false;
      setState(state);
    }
  }

  $('watch').addEventListener('click', () => void start('watch'));
  $('play').addEventListener('click', () => void start('play'));
  $('replay').addEventListener('click', () => void start(mode));
  $('restart').addEventListener('click', title);
  $('return').addEventListener('click', title);
  $('pause').addEventListener('click', () => { if (state === 'paused') void resume(); else pause(); });
  $('sound').addEventListener('click', () => {
    muted = !muted;
    $('sound').setAttribute('aria-pressed', String(!muted));
    $('sound-label').textContent = muted ? '声音关' : '声音开';
    demo.muted = muted;
    media.muted = muted;
    if (mix) mix.gain.value = muted ? 0 : .45;
  });
  $('import').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', event => {
    void importFile(event.target.files[0]);
    event.target.value = '';
  });
  $('tap').addEventListener('pointerdown', event => {
    event.preventDefault();
    input();
  });
  $('tap').addEventListener('click', event => { if (event.detail === 0) input(); });
  document.addEventListener('keydown', event => {
    if (event.code !== 'Space' || state !== 'playing' || mode !== 'play') return;
    event.preventDefault();
    if (!event.repeat) input();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  for (const item of [demo, media]) {
    item.addEventListener('ended', () => { if (item === track()) complete(); });
    item.addEventListener('waiting', () => {
      if (state === 'playing' && item === track()) showTrack('正在加载');
    });
    item.addEventListener('playing', () => {
      if (state === 'playing' && item === track()) showTrack('正在播放');
    });
  }
  title();
})();
