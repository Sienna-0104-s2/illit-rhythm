(() => {
  const glyphs = {
    A:[14,17,17,31,17,17,17], B:[30,17,17,30,17,17,30], C:[14,17,16,16,16,17,14],
    D:[30,17,17,17,17,17,30], E:[31,16,16,30,16,16,31], F:[31,16,16,30,16,16,16],
    G:[14,17,16,23,17,17,15], H:[17,17,17,31,17,17,17], I:[14,4,4,4,4,4,14],
    J:[7,2,2,2,2,18,12], K:[17,18,20,24,20,18,17], L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17], N:[17,25,21,19,17,17,17], O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16], Q:[14,17,17,17,21,18,13], R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4], W:[17,17,17,21,21,21,10], X:[17,17,10,4,10,17,17],
    Y:[17,17,10,4,4,4,4], Z:[31,1,2,4,8,16,31],
    0:[14,17,19,21,25,17,14], 1:[4,12,4,4,4,4,14], 2:[14,17,1,2,4,8,31],
    3:[30,1,1,14,1,1,30], 4:[2,6,10,18,31,2,2], 5:[31,16,16,30,1,1,30],
    6:[14,16,16,30,17,17,14], 7:[31,1,2,4,8,8,8], 8:[14,17,17,14,17,17,14],
    9:[14,17,17,15,1,1,14], '!':[4,4,4,4,4,0,4], ':':[0,4,4,0,4,4,0],
    '/':[1,1,2,4,8,16,16], '+':[0,4,4,31,4,4,0], '×':[0,17,10,4,10,17,0],
  };
  const canvas = document.querySelector('#stage');
  const ctx = canvas.getContext('2d', { alpha: false });
  const speed = 112;
  const lead = 131;
  const ground = 202;

  function box(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function type(text, x, y, scale, color, align = 'left', shade = '') {
    if (align === 'right') x -= text.length * 6 * scale - scale;
    else if (align === 'center') x -= (text.length * 6 * scale - scale) / 2;
    if (shade) type(text, x + scale, y + scale, scale, shade);
    ctx.fillStyle = color;
    for (const [index, char] of [...text].entries()) {
      const glyph = glyphs[char];
      if (!glyph) continue;
      for (const [row, mask] of glyph.entries()) {
        for (let col = 0; col < 5; col++) {
          if (mask & (16 >> col)) {
            ctx.fillRect(Math.round(x) + (index * 6 + col) * scale, Math.round(y) + row * scale, scale, scale);
          }
        }
      }
    }
  }

  function diamond(x, y, color, glow = true) {
    if (glow) box('#1c1529', x - 5, y, 11, 7);
    box(color, x - 2, y - 2, 5, 11);
    box(color, x - 4, y, 9, 7);
    box('#fff1dc', x - 1, y, 2, 3);
  }

  function oneJump(x, time, close) {
    const flash = close ? '#fff3b2' : '#edb97c';
    box('#221c32', x - 13, ground - 22, 27, 22);
    box('#3f3346', x - 11, ground - 20, 23, 20);
    box('#866053', x - 11, ground - 20, 23, 3);
    box(flash, x - 8, ground - 15, 17, 3);
    box('#d58068', x - 8, ground - 5, 17, 2);
    for (let i = -7; i <= 6; i += 4) box('#cc9d77', x + i, ground - 8, 3, 2);
    diamond(x, 159 + Math.round(Math.sin(time * 11) * 3), flash);
  }

  function twoJumps(x, time, close) {
    const flash = close ? '#ffaad9' : '#f380bb';
    for (const side of [-1, 1]) {
      box('#1b152c', x + side * 9 - 3, ground - 67, 7, 67);
      box('#563252', x + side * 9 - 2, ground - 64, 5, 64);
      box(flash, x + side * 9, ground - 58, 2, 56);
    }
    box('#30233b', x - 12, ground - 67, 25, 8);
    box(flash, x - 8, ground - 65, 17, 2);
    for (let i = 0; i < 4; i++) {
      const y = ground - 54 + i * 12 + Math.floor(time * 15) % 3;
      box(i % 2 ? '#c94d86' : flash, x - 7, y, 15, 2);
    }
    diamond(x - 6, 107 + Math.round(Math.sin(time * 10) * 3), flash);
    diamond(x + 6, 100 + Math.round(Math.sin(time * 10 + .8) * 3), flash);
  }

  function hazard(note, time) {
    const x = lead + (note.time - time) * speed;
    if (x < -25 || x > 511) return;
    const close = note.pressAt - time < .56 && note.time > time;
    const style = note.type === 1 ? '#fff1b2' : '#ffd0e9';
    if (note.hit === true) {
      const age = time - note.time;
      if (age > .25) return;
      for (let i = 0; i < 4; i++) {
        box(style, x - 10 + i * 7, 162 - age * (28 + i * 16), 2, 2);
      }
      return;
    }
    if (note.type === 1) oneJump(x, time, close);
    else twoJumps(x, time, close);
    if (note.time >= time - .09) {
      const y = note.type === 1 ? 138 : 78;
      box(close ? '#1e1729' : '#271d31', x - 16, y - 3, 33, 20);
      box(style, x - 14, y - 3, 29, 1);
      type('×' + note.type, x, y, 2, style, 'center');
    }
  }

  function hud(chapter, data) {
    box('#171321eb', 0, 0, 480, 28);
    box('#a36189', 0, 28, 480, 1);
    diamond(14, 11, '#f898c1');
    type('ILLIT', 25, 8, 1, '#ffe9e2');
    type(chapter.label, 243, 8, 1, '#ffd5e5', 'center');
    type(String(data.score).padStart(5, '0'), 469, 7, 2, '#fff2c8', 'right');
    if (data.chain >= 2) type('COMBO ' + data.chain, 469, 231, 1, '#fdb7db', 'right', '#180f22');
  }

  function jumpTrails(x, y, double, beat) {
    const shade = double ? '#ed89c0' : '#ffe3ac';
    const gap = double ? 13 : 8;
    for (let i = 0; i < (double ? 5 : 3); i++) {
      box(i % 2 ? '#fff4d5' : shade, x - 15 - i * 6, y - 6 + i * gap / 2 + Math.sin(beat * 13 + i), 4 - (i > 2 ? 2 : 0), 2);
    }
  }

  function jumpGuide(data, time) {
    const note = data.notes.find(item => item.time >= time && item.pressAt - time < .58);
    if (!note) return;
    const second = note.secondAt !== null && time > note.pressAt + .105;
    const cue = second ? note.secondAt : note.pressAt;
    const distance = cue - time;
    if (distance < -.10 || distance > .43) return;
    const focus = Math.abs(distance) < .087;
    const x = lead;
    const y = 47;
    const edge = second ? '#fab9db' : '#ffe9a8';
    box('#22192bcc', x - 27, y - 4, 55, 16);
    box(focus ? edge : '#ae788f', x - 26, y + 11, 53, 1);
    if (focus) box(edge, x - 26, y - 4, 53, 1);
    const width = Math.max(0, Math.min(53, Math.round(53 * (1 - Math.max(0, distance) / .43))));
    box(focus ? '#fff2d0' : edge, x - 26, y + 9, width, 2);
    type(note.type === 2 ? (second ? 'JUMP 2' : 'JUMP 1') : 'JUMP', x, y, 1, focus ? '#fff5e6' : edge, 'center');
  }

  function textFeedback(data, time) {
    const { feedback } = data;
    const age = feedback ? time - feedback.time : 2;
    if (age > .68) return;
    const line = feedback.type === 0 ? 'MISS' : feedback.type === 2 ? 'DOUBLE!' : 'JUMP!';
    const color = feedback.type === 0 ? '#f07b95' : feedback.type === 2 ? '#ffbde3' : '#fff5bf';
    type(line, lead + 1, 77 - age * 13, 2, color, 'center', '#32243a');
  }

  function draw(data) {
    const { time, chapter } = data;
    const { phase, beatSeconds } = window.MvTimeline.timing(data.full);
    const beat = Math.max(0, (data.beatTime ?? time) - phase) / beatSeconds;
    const camera = time * speed;
    const impact = data.feedback
      ? Math.max(0, 1 - (time - data.feedback.time) * 5) : 0;
    const j = data.jump;
    ctx.save();
    if (window.PixelLevel) window.PixelLevel.draw(ctx, { scene: chapter.scene, camera, time, beat, intensity: .57 + impact * .43 });
    else box('#272035', 0, 0, 480, 270);
    for (const note of data.notes) {
      if (note.time >= time - 1.7 && note.time <= time + 3.85) hazard(note, time);
    }
    if (j.height > 12) jumpTrails(lead, ground - j.height, j.double, beat);
    if (window.PixelActors) {
      window.PixelActors.draw(ctx, {
        x: lead, y: ground, jump: j.height, duck: false, hit: impact, finish: data.finish,
        scene: chapter.scene === 4 ? 0 : chapter.scene, time, beat,
        dancing: data.finish || (chapter.scene === 3 && j.height < 5 && beat % 8 < 2) || data.idle,
      });
    }
    if (!data.idle) {
      hud(chapter, data);
      textFeedback(data, time);
      jumpGuide(data, time);
      const sinceCut = time - chapter.start;
      if (chapter.index > 0 && sinceCut >= 0 && sinceCut < .22) {
        ctx.globalAlpha = (.22 - sinceCut) * 2.2;
        for (let y = 30; y < 230; y += 8) {
          box(y % 16 ? '#ffd5ed' : '#8176ab', 0, y, 480, 2 + Math.floor((.22 - sinceCut) * 11));
        }
      }
    }
    ctx.restore();
    if (data.finish) {
      box('#2a1b2c', 177, 222, 124, 23);
      box('#f294be', 177, 222, 124, 1);
      type('CASE CLOSED', 239, 227, 2, '#fff0d7', 'center', '#5b3656');
    }
    if (data.paused) {
      box('#191322a6', 0, 29, 480, 241);
      type('PAUSE', 240, 110, 3, '#ffcee3', 'center', '#3e243c');
    }
  }

  window.MvStage = { draw };
})();
