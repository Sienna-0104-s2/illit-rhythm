(() => {
  const arrangementTempo = { bpm: 145.976, phase: 0.085047 };
  const officialVideo = { bpm: 146, phase: .092 };
  const names = ['BRIEFING', 'BILLIARDS', 'DIGITAL PURSUIT', 'CAPTURE', 'CAFE STAKEOUT'];
  const sceneTimes = [[0,0],[10,4],[45,2],[82,4],[92,1],[117,4],[132,0],[144,2],[157,3]];
  const patterns = [
    [[4,1],[8,2],[12,1]],
    [[0,1],[4,2],[8,1],[11,1],[14,2]],
    [[0,1],[3,1],[6,2],[10,1],[14,2]],
    [[0,2],[4,1],[7,2],[10,1],[14,2]],
  ];

  const cutStart = 82;
  const cutLength = 48;
  const pianoSong = {
    seconds: 129.45,
    file: 'audio-tuning/illit-fm-pure-synth-piano-ending.mp3',
    name: 'ILLIT《我要逮捕你》8-bit · 电钢琴收尾',
    notes: [
      // Opening whistle attacks and FM accents.
      [1.824], [2.488], [3.467, 3.796],
      [5.111], [5.776], [6.757, 7.082], [8.400, 8.719],
      [10.043], [10.707], [11.687, 12.005], [12.945],
      // Whistle attacks and selected bass accents on the edited audio time line.
      [17.031, 17.441], [18.675, 19.085], [23.606, 24.016], [25.250, 25.661], [27.637], [29.286],
      [30.911], [32.258], [34.209], [36.345], [37.985], [39.632],
      [41.275], [42.916], [44.562], [46.205], [47.850], [49.495],
      [51.136], [52.787], [53.608], [54.431, 54.844], [55.664], [60.181],
      [61.825], [66.756], [68.400], [70.249], [73.537], [80.112],
      [88.643], [90.594], [92.231], [94.181], [99.305], [100.948],
      [105.880], [107.524], [109.372], [112.662], [115.948], [119.237],
      // Electric piano attacks in the new ending.
      [123.145], [124.009], [125.245], [126.482], [127.306], [128.206], [129.108],
    ],
  };

  function pianoSourceTime(time) {
    return time < cutStart ? time : time + cutLength;
  }

  function rhythmObstacles(notes) {
    const clearanceDelay = 60 / arrangementTempo.bpm / 2;
    return notes.map(([pressAt, secondAt = null]) => ({
      pressAt,
      secondAt,
      time: (secondAt ?? pressAt) + clearanceDelay,
      type: secondAt === null ? 1 : 2,
    }));
  }

  function timing(imported = false) {
    const { bpm, phase } = imported ? officialVideo : arrangementTempo;
    return { beatSeconds: 60 / bpm, phase };
  }

  function chapter(time, imported = false) {
    const { beatSeconds, phase } = timing(imported);
    let index = 0;
    let start = 0;
    for (let i = 1; i < sceneTimes.length; i++) {
      const at = phase + Math.round((sceneTimes[i][0] - phase) / beatSeconds) * beatSeconds;
      if (time < at) break;
      index = i;
      start = at;
    }
    const scene = sceneTimes[index][1];
    return { index, scene, start, label: names[scene] };
  }

  function pianoChapter(time) {
    const scene = chapter(pianoSourceTime(time));
    if (time < cutStart) return scene;
    return { ...scene, start: Math.max(cutStart, scene.start - cutLength) };
  }

  function obstacles(length, imported = false) {
    const { beatSeconds, phase } = timing(imported);
    const notes = [];
    for (let bar = 0; bar * beatSeconds < length - 2; bar += 16) {
      const pattern = patterns[Math.min(bar / 16, 1 + Math.floor(bar / 64) % 3)];
      for (const [at, type] of pattern) {
        const pressAt = phase + (bar + at) * beatSeconds;
        if (pressAt < 1.5 || pressAt > length - 1.25) continue;
        const previous = notes.at(-1);
        if (previous?.type === 2 && pressAt - previous.pressAt < .80) continue;
        const secondAt = type === 2 ? pressAt + beatSeconds / 2 : null;
        notes.push({ pressAt, secondAt, time: (secondAt ?? pressAt) + beatSeconds / 2, type });
      }
    }
    return notes;
  }

  window.MvTimeline = {
    timing, obstacles, pianoSong, pianoSourceTime, pianoChapter, chapter, rhythmObstacles,
  };
})();
