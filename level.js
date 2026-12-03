(() => {
  const W = 480;
  const H = 270;
  const colors = {
    silver: '#bac4cd', ash: '#70808f', ink: '#11141c', night: '#181c26',
    scarlet: '#ec435b', orange: '#ffd09e', aqua: '#75f6ef',
    lilac: '#c3adff', orchid: '#ff9ddf', white: '#fff2e2',
  };

  function rect(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function polygon(ctx, color, ...points) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => {
      if (i) ctx.lineTo(Math.round(x), Math.round(y));
      else ctx.moveTo(Math.round(x), Math.round(y));
    });
    ctx.closePath();
    ctx.fill();
  }

  function bands(ctx, shades, start, end) {
    const stride = (end - start) / shades.length;
    shades.forEach((shade, index) => {
      const y = Math.round(start + index * stride);
      rect(ctx, shade, 0, y, W, Math.round(y + stride) - y + 1);
    });
  }

  function tiled(spacing, offset, draw) {
    const phase = ((Math.floor(offset) % spacing) + spacing) % spacing;
    for (let x = -spacing - phase, i = 0; x < W + spacing; x += spacing, i++) {
      draw(x, i);
    }
  }

  function cross(ctx, color, x, y, span = 4) {
    rect(ctx, color, x - span, y, span * 2 + 1, 1);
    rect(ctx, color, x, y - span, 1, span * 2 + 1);
  }

  function diamond(ctx, color, x, y, size) {
    polygon(ctx, color, [x, y - size], [x + size, y], [x, y + size], [x - size, y]);
  }

  function panel(ctx, x, y, w, h, rim, body, shadow) {
    rect(ctx, shadow, x + 3, y + 4, w, h);
    rect(ctx, rim, x, y, w, h);
    rect(ctx, body, x + 2, y + 2, w - 4, h - 4);
    rect(ctx, shadow, x + 2, y + h - 3, w - 4, 1);
  }

  function heart(ctx, color, x, y, size = 1) {
    const rows = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
    rows.forEach((row, j) => {
      [...row].forEach((pixel, i) => {
        if (pixel === '1') rect(ctx, color, x + i * size, y + j * size, size, size);
      });
    });
  }

  function woodFloor(ctx, camera, palette) {
    bands(ctx, [palette[0], palette[1], palette[1], palette[2], palette[2], palette[3], palette[3]], 162, H);
    [167, 175, 186, 201, 221, 248, 269].forEach((y, index) => {
      rect(ctx, palette[3], 0, y, W, 1 + (index > 3));
      if (index < 4) rect(ctx, palette[4], 0, y + 1, W, 1);
      tiled(61 + 15 * index, camera * (0.7 + index * .07) + (index % 2) * 41, x => {
        rect(ctx, palette[3], x, y + 2, 1, 6 + index * 3);
        rect(ctx, palette[4], x + 6, y + 5, 9 + index, 1);
        rect(ctx, palette[4], x + 20, y + 10, 4, 1);
      });
    });
  }

  function damask(ctx, camera) {
    bands(ctx, ['#171a22', '#1b1e27', '#20242c', '#242932', '#2a2d36', '#30343d'], 0, 164);
    tiled(14, camera * .25, x => {
      rect(ctx, '#11141e65', x, 0, 2, 164);
      rect(ctx, '#69737d20', x + 2, 0, 1, 164);
    });
    tiled(28, camera * .25, x => {
      for (let y = 48; y < 157; y += 27) {
        const dx = x + (y % 2 === 0 ? 0 : 14);
        diamond(ctx, '#80818c36', dx, y, 4);
        diamond(ctx, '#242631', dx, y, 2);
        rect(ctx, '#b1afab47', dx, y, 1, 1);
        rect(ctx, '#8588922e', dx - 5, y - 5, 2, 2);
        rect(ctx, '#8588922e', dx + 4, y + 4, 2, 2);
      }
    });
    rect(ctx, '#13161f', 0, 153, W, 11);
    rect(ctx, '#555a63', 0, 153, W, 2);
    rect(ctx, '#3d414a', 0, 161, W, 1);
  }

  function noirWindow(ctx, x, y, beat) {
    panel(ctx, x - 7, y - 6, 84, 90, '#686d75', '#131820', '#11141d');
    rect(ctx, '#6e8191', x, y, 70, 75);
    rect(ctx, '#aec0ca', x, y, 70, 18);
    rect(ctx, '#8b9ba7', x, y + 18, 70, 27);
    for (let i = 0; i < 11; i++) {
      const height = 8 + (i * 13) % 22;
      rect(ctx, '#4b5c6b', x + 2 + i * 6, y + 75 - height, 5, height);
      rect(ctx, '#a9bac2', x + 3 + i * 6, y + 78 - height, 1, 2);
    }
    for (let i = 4; i < 75; i += 7) {
      rect(ctx, '#25303d', x, y + i, 70, 2);
      rect(ctx, '#ccd3d7', x, y + i + 1, 70, 1);
    }
    rect(ctx, '#242831', x + 34, y, 2, 75);
    rect(ctx, '#434a54', x + 36, y, 1, 75);
    rect(ctx, '#d3d5d452', x + 62, y + 1, 1, 66);
    polygon(ctx, Math.floor(beat) % 4 === 0 ? '#d6e4e459' : '#afc1c23d', [x + 5, y + 79], [x + 33, y + 79], [x - 47, 191], [x - 112, 191]);
  }

  function portrait(ctx, x, y, style, tilt) {
    rect(ctx, '#201e24', x + 2, y + 2, 20, 23);
    rect(ctx, '#c3bfb2', x, y, 19, 22);
    rect(ctx, '#69717b', x + 2, y + 2, 15, 15);
    const p = x + tilt;
    rect(ctx, style, p + 5, y + 3, 6, 12);
    rect(ctx, '#acaaa2', p + 6, y + 6, 5, 6);
    rect(ctx, style, p + 8, y + 8, 1, 1);
    rect(ctx, style, p + 4, y + 12, 9, 4);
    rect(ctx, '#cf5566', x + 8, y - 2, 2, 3);
    rect(ctx, '#544f4e', x + 5, y + 19, 7, 1);
  }

  function caseBoard(ctx, x, y, beat) {
    panel(ctx, x, y, 164, 87, '#6e6e6b', '#38393a', '#11131a');
    rect(ctx, '#94908a', x + 2, y + 2, 160, 2);
    rect(ctx, '#61605a', x + 4, y + 4, 156, 79);
    rect(ctx, '#4d4b49', x + 7, y + 8, 150, 72);
    for (let i = 0; i < 55; i++) {
      const px = (i * 59) % 144 + 10;
      const py = (i * 37) % 66 + 10;
      rect(ctx, i % 3 ? '#6b655e' : '#77736b', x + px, y + py, 1 + i % 2, 1);
    }
    ctx.strokeStyle = '#ad596b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    [[17,36],[48,19],[63,56],[91,30],[114,59],[141,24]].forEach(([px, py], i) => {
      if (i) ctx.lineTo(x + px + .5, y + py + .5);
      else ctx.moveTo(x + px + .5, y + py + .5);
    });
    ctx.stroke();
    portrait(ctx, x + 11, y + 27, '#333239', 0);
    portrait(ctx, x + 49, y + 50, '#38383b', 2);
    portrait(ctx, x + 130, y + 16, '#2f3134', -1);
    portrait(ctx, x + 99, y + 43, '#37414b', 1);
    rect(ctx, '#dfd4b7', x + 36, y + 11, 28, 13);
    rect(ctx, '#5f5c50', x + 40, y + 15, 19, 1);
    rect(ctx, '#5f5c50', x + 40, y + 19, 11, 1);
    rect(ctx, '#b4b7b2', x + 78, y + 21, 22, 14);
    rect(ctx, '#333b42', x + 81, y + 24, 14, 8);
    for (let i = 0; i < 5; i++) rect(ctx, '#becac7', x + 82 + i * 2, y + 31 - i, 1, 1);
    if (Math.floor(beat * 2) % 4 === 0) cross(ctx, '#ffc6bd', x + 85, y + 23, 2);
    rect(ctx, '#e17578', x + 142, y + 68, 9, 5);
    rect(ctx, '#e9978d', x + 143, y + 69, 7, 1);
  }

  function desk(ctx, x, y) {
    polygon(ctx, '#41464d', [x + 5, y - 2], [x + 79, y - 2], [x + 96, y + 8], [x, y + 8]);
    rect(ctx, '#7a7c7e', x, y + 8, 96, 3);
    rect(ctx, '#20242c', x + 3, y + 11, 90, 15);
    rect(ctx, '#171a21', x + 7, y + 25, 6, 26);
    rect(ctx, '#171a21', x + 80, y + 25, 7, 26);
    rect(ctx, '#4c4c52', x + 24, y + 13, 50, 1);
    rect(ctx, '#847f7c', x + 45, y + 17, 9, 2);
    rect(ctx, '#916575', x + 25, y + 4, 16, 3);
    rect(ctx, '#c3beb2', x + 43, y + 1, 26, 6);
    rect(ctx, '#878a89', x + 52, y + 3, 13, 1);
    rect(ctx, '#a5a69d', x + 20, y - 25, 3, 28);
    polygon(ctx, '#4e525a', [x + 17, y - 30], [x + 29, y - 30], [x + 35, y - 21], [x + 12, y - 21]);
    rect(ctx, '#dedccb', x + 13, y - 22, 21, 1);
    rect(ctx, '#b9baab', x + 15, y + 2, 15, 2);
  }

  function noir(ctx, camera, time, beat, intensity) {
    damask(ctx, camera);
    woodFloor(ctx, camera, ['#383941', '#32343e', '#242832', '#171b25', '#646671']);
    tiled(320, camera * .52 + 28, x => noirWindow(ctx, x, 63, beat));
    tiled(320, camera * .59 + 63, x => caseBoard(ctx, x + 211, 57, beat));
    tiled(244, camera * .91 + 4, x => desk(ctx, x + 235, 143));
    rect(ctx, '#a4a9b3', 0, 200, W, 1);
    rect(ctx, '#6c7381', 0, 201, W, 1);
    rect(ctx, '#181b26', 0, 202, W, 2);
    rect(ctx, '#242935a8', 0, 228, W, 42);
    specks(ctx, time, camera, '#dde1de67', '#e1859d80', intensity * .35);
  }

  function poolTable(ctx, x, y, beat, time) {
    rect(ctx, '#25132981', x + 13, y + 33, 136, 12);
    [[12, 8], [133, 9]].forEach(([px, pw]) => {
      rect(ctx, '#3e2631', x + px, y + 19, pw + 2, 26);
      rect(ctx, '#6c4442', x + px, y + 26, 2, 15);
      rect(ctx, '#1e1426', x + px - 1, y + 43, pw + 5, 3);
    });
    polygon(ctx, '#b37658', [x + 22, y], [x + 136, y], [x + 159, y + 25], [x, y + 25]);
    polygon(ctx, '#234a66', [x + 26, y + 3], [x + 132, y + 3], [x + 148, y + 22], [x + 11, y + 22]);
    polygon(ctx, '#38718f', [x + 27, y + 6], [x + 129, y + 6], [x + 141, y + 19], [x + 19, y + 19]);
    rect(ctx, '#679dc0', x + 41, y + 6, 79, 1);
    rect(ctx, '#213248', x + 14, y + 21, 131, 2);
    for (const [px, py] of [[20,4],[134,4],[11,21],[145,21],[75,3],[78,21]]) {
      rect(ctx, '#181928', x + px, y + py, 4, 3);
    }
    const balls = [[58,16,'#fff2d7'],[97,13,'#f77469'],[101,11,'#7be0df'],[103,14,'#eee776'],[107,12,'#2b3150']];
    balls.forEach(([px, py, color], i) => {
      const hop = i === 0 ? Math.floor((time * 4) % 12) : 0;
      rect(ctx, '#244556', x + px + hop + 1, y + py + 1, 3, 2);
      rect(ctx, color, x + px + hop, y + py, 3, 2);
      if (i === 0 && beat % 1 < .2) cross(ctx, '#fff7ed', x + px + hop + 1, y + py, 2);
    });
    rect(ctx, '#9a5f55', x, y + 25, 159, 4);
    rect(ctx, '#f0b285', x + 1, y + 25, 157, 1);
    rect(ctx, '#49303a', x + 2, y + 29, 155, 5);
    rect(ctx, '#b97967', x + 25, y + 31, 111, 1);
  }

  function lamp(ctx, x, y, width, shade, glow) {
    rect(ctx, '#211c2a', x + Math.floor(width / 2), 0, 2, y);
    polygon(ctx, shade, [x + 7, y], [x + width - 7, y], [x + width, y + 9], [x, y + 9]);
    rect(ctx, '#1c1e2e', x, y + 8, width, 3);
    rect(ctx, glow, x + 2, y + 10, width - 4, 2);
    polygon(ctx, glow + '22', [x + 3, y + 12], [x + width - 3, y + 12], [x + width + 25, y + 81], [x - 23, y + 81]);
    polygon(ctx, glow + '10', [x + 1, y + 12], [x + width - 1, y + 12], [x + width + 41, y + 81], [x - 41, y + 81]);
  }

  function lounge(ctx, camera, time, beat, intensity) {
    bands(ctx, ['#251825', '#2d202d', '#392331', '#4c2938', '#5a2e3e', '#623443'], 0, 165);
    tiled(84, camera * .29, x => {
      rect(ctx, '#312737', x + 1, 0, 8, 161);
      rect(ctx, '#a75a64', x + 8, 15, 2, 143);
      panel(ctx, x + 16, 51, 60, 96, '#844e57', '#462b3c', '#302130');
      rect(ctx, '#6d4352', x + 20, 56, 54, 1);
      rect(ctx, '#302538', x + 24, 62, 45, 74);
      for (let y = 68; y < 128; y += 11) rect(ctx, '#654257', x + 25, y, 43, 2);
    });
    rect(ctx, '#a06c64', 0, 155, W, 1);
    rect(ctx, '#3c2836', 0, 156, W, 9);
    bands(ctx, ['#6f2b44', '#83344e', '#842d45', '#73273b', '#5c2438', '#4c2037', '#35182e'], 165, H);
    tiled(80, camera * .68, x => {
      for (let y = 173; y < H; y += 12) {
        rect(ctx, '#ab4d6051', x + (y % 5) * 7, y, 26, 1);
        rect(ctx, '#3a17376e', x + (y % 5) * 7 + 27, y + 4, 31, 1);
      }
    });
    tiled(246, camera * .72 + 24, x => {
      rect(ctx, '#413344', x + 15, 56, 58, 45);
      panel(ctx, x + 18, 57, 53, 33, '#b47771', '#502737', '#201a29');
      rect(ctx, '#db717b', x + 24, 63, 41, 2);
      rect(ctx, '#b6556b', x + 27, 70, 35, 1);
      rect(ctx, '#f0a880', x + 31, 76, 28, 1);
      lamp(ctx, x + 116, 53, 42, '#324967', '#ffd39e');
      poolTable(ctx, x + 67, 132, beat, time);
      panel(ctx, x + 196, 123, 22, 43, '#b06872', '#252037', '#1c1928');
      rect(ctx, '#79d6e1', x + 200, 128, 14, 9);
      rect(ctx, '#91b2ca', x + 203, 130, 8, 4);
      rect(ctx, '#a84665', x + 201, 139, 13, 3);
      rect(ctx, '#e9bc6e', x + 212, 140, 2, 2);
    });
    rect(ctx, '#f3918fad', 0, 200, W, 1);
    rect(ctx, '#3b1a31', 0, 202, W, 3);
    rect(ctx, '#511e35', 0, 206, W, 1);
    specks(ctx, time, camera, '#fdac7768', '#fee5ae8a', intensity * .5);
  }

  function walkway(ctx, camera, beat, palette) {
    bands(ctx, palette.floor, 157, H);
    [161, 165, 172, 182, 195, 210, 232, 265].forEach((y, i) => {
      rect(ctx, palette.grid, 0, y, W, 1 + Math.floor(i / 5));
    });
    tiled(37, camera * .62, x => {
      const pivot = (x - W / 2) * .7;
      polygon(ctx, palette.grid, [x, 157], [x + 1, 157], [x + pivot + 2, 269], [x + pivot, 269]);
    });
    rect(ctx, palette.rim, 0, 200, W, 2);
    rect(ctx, palette.dark, 0, 202, W, 4);
    tiled(49, camera, (x, i) => {
      const pop = (i + Math.floor(beat)) % 5;
      rect(ctx, palette.grid, x, 205, 32, 2);
      rect(ctx, pop ? palette.rim : palette.flash, x, 204, pop ? 13 : 26, 1);
      rect(ctx, palette.grid, x + 18, 214, 12, 1);
    });
  }

  function monitor(ctx, x, y, beat, time) {
    panel(ctx, x, y, 95, 61, '#676792', '#141933', '#1c1935');
    rect(ctx, '#545a83', x + 4, y + 4, 87, 49);
    rect(ctx, '#1d2341', x + 5, y + 5, 85, 46);
    rect(ctx, '#2e4863', x + 9, y + 9, 78, 34);
    rect(ctx, '#172d45', x + 10, y + 10, 76, 32);
    for (let i = 0; i < 10; i++) {
      const py = Math.round(18 + Math.sin(i * 2 + time * 4) * 7 / (1 + i * .07));
      rect(ctx, '#4b9bbb', x + 15 + i * 6, y + py, 4, 2);
      rect(ctx, '#475e87', x + 15 + i * 6, y + 24, 1, 12);
    }
    rect(ctx, '#8affe5', x + 11, y + 37, 24 + Math.floor((beat % 1) * 37), 1);
    rect(ctx, '#ede3bc', x + 83, y + 54, 2, 1);
    rect(ctx, '#b477bb', x + 75, y + 54, 4, 1);
    rect(ctx, '#3e3970', x + 14, y + 64, 58, 2);
  }

  function corridor(ctx, camera, time, beat, intensity) {
    bands(ctx, ['#1a1434', '#211944', '#292456', '#302962', '#333264', '#38396a', '#262544'], 0, 162);
    tiled(66, camera * .33, x => {
      rect(ctx, '#5a4a8f', x, 37, 1, 120);
      rect(ctx, '#4b3c78', x + 3, 37, 2, 120);
      rect(ctx, '#1e2346', x + 8, 46, 50, 96);
      rect(ctx, '#5a5291', x + 9, 48, 49, 1);
      rect(ctx, '#2f3868', x + 12, 51, 44, 84);
      rect(ctx, '#272b5a', x + 15, 53, 39, 62);
      rect(ctx, '#665d9f', x + 13, 114, 41, 2);
      for (let i = 0; i < 8; i++) {
        rect(ctx, i % 4 === 0 ? '#6e8cab' : '#455781', x + 17 + (i * 7) % 34, 56 + i * 7, 6 + i % 5, 1);
      }
    });
    tiled(140, camera * .5 + 7, x => {
      rect(ctx, '#1b1c38', x + 28, 33, 81, 8);
      rect(ctx, '#785aa7', x + 30, 34, 79, 3);
      rect(ctx, beat % 2 < .3 ? '#ffe4f0' : '#b686d9', x + 37, 38, 65, 2);
      rect(ctx, '#7389bf65', x + 47, 41, 46, 1);
    });
    tiled(200, camera * .7 + 39, x => {
      monitor(ctx, x + 88, 84, beat, time);
      polygon(ctx, '#337ea16b', [x + 5, 82], [x + 9, 82], [x + 78, 158], [x + 65, 158]);
      rect(ctx, '#342c5b', x + 3, 63, 10, 89);
      rect(ctx, '#8d85ca', x + 6, 65, 1, 87);
      rect(ctx, '#ea9cef', x + 8, 70, 2, 31);
    });
    tiled(200, camera * .87 - 40, x => {
      terminal(ctx, x + 7, 97, '#81e1d4', beat);
      terminal(ctx, x + 43, 97, '#c99ce8', beat + .45);
    });
    walkway(ctx, camera, beat, {
      floor:['#37285d','#35305e','#2d2651','#272049','#252344','#1d1936','#171631'],
      grid:'#5b53a1', rim:'#9f8fe0', dark:'#1d1b3f', flash:'#98faee',
    });
    specks(ctx, time, camera, '#8bc9ff67', '#ddc0ffbd', intensity);
  }

  function lock(ctx, x, y, scale, beat) {
    const s = scale;
    rect(ctx, '#472251', x, y, 23*s, 24*s);
    rect(ctx, '#a34285', x + 1*s, y + 1*s, 21*s, 22*s);
    rect(ctx, '#3e1e46', x + 2*s, y + 2*s, 19*s, 20*s);
    rect(ctx, '#df78b7', x + 8*s, y + 6*s, 7*s, 2*s);
    rect(ctx, '#df78b7', x + 7*s, y + 8*s, 2*s, 4*s);
    rect(ctx, '#df78b7', x + 14*s, y + 8*s, 2*s, 4*s);
    heart(ctx, beat % 4 < .44 ? '#fff0e8' : '#f89bc9', x + 8*s, y + 11*s, s);
    rect(ctx, '#542347', x + 11*s, y + 13*s, s, 2*s);
    rect(ctx, '#fed0de', x + 3*s, y + 3*s, 2*s, s);
  }

  function finale(ctx, camera, time, beat, intensity) {
    bands(ctx, ['#311d45', '#3c2050', '#532859', '#69305f', '#7f3b70', '#8e4179', '#8b3e74', '#4e284e'], 0, 164);
    tiled(96, camera * .27, x => {
      polygon(ctx, '#d36b9d43', [x + 7, 36], [x + 17, 36], [x + 76, 161], [x + 26, 161]);
      polygon(ctx, '#ee91b338', [x + 62, 43], [x + 71, 43], [x - 6, 161], [x + 30, 161]);
      rect(ctx, '#6b335d', x + 35, 48, 4, 113);
      rect(ctx, '#db73a6', x + 38, 51, 1, 62);
      rect(ctx, '#3b2347', x + 74, 34, 9, 127);
      rect(ctx, '#8b507c', x + 77, 38, 2, 118);
      for (let i = 0; i < 8; i++) {
        const px = x + (i * 23) % 90;
        const py = 54 + (i * 17) % 97;
        rect(ctx, i % 3 === 1 ? '#f889b58f' : '#c177ad6b', px, py, 2, 2);
        if (i === Math.floor(beat) % 8) cross(ctx, '#ffd1df', px, py, 3);
      }
    });
    tiled(190, camera * .67 - 24, x => {
      polygon(ctx, '#47284a', [x + 56, 157], [x + 56, 83], [x + 66, 64], [x + 82, 56], [x + 124, 56], [x + 144, 68], [x + 150, 81], [x + 150, 157]);
      polygon(ctx, '#e08cb3', [x + 60, 156], [x + 60, 85], [x + 68, 67], [x + 84, 60], [x + 122, 60], [x + 141, 70], [x + 146, 82], [x + 146, 156]);
      polygon(ctx, '#6b3a6b', [x + 63, 157], [x + 63, 86], [x + 71, 70], [x + 85, 64], [x + 121, 64], [x + 138, 73], [x + 143, 84], [x + 143, 157]);
      rect(ctx, '#975081', x + 67, 145, 73, 9);
      rect(ctx, '#d267a6', x + 66, 145, 74, 1);
      rect(ctx, '#542651', x + 86, 83, 34, 63);
      rect(ctx, '#783c6b', x + 88, 86, 30, 56);
      for (let i = 0; i < 6; i++) rect(ctx, '#9d4e86', x + 89, 88 + i * 9, 28, 2);
      lock(ctx, x + 92, 92, 1, beat);
      lock(ctx, x + 17, 98, 1, beat + .25);
      lock(ctx, x + 164, 117, 1, beat + .5);
    });
    tiled(270, camera * .62 + 17, x => {
      crossing(ctx, x + 40, 110, beat);
      taxi(ctx, x + 195, 140);
    });
    walkway(ctx, camera, beat, {
      floor:['#a34a7f','#82426f','#70335e','#5c2b54','#55234b','#472046','#381d3c'],
      grid:'#9b5b88', rim:'#f79ac1', dark:'#562449', flash:'#fff1bc',
    });
    specks(ctx, time, camera, '#f1a5ce8c', '#ffe0e8dc', intensity);
  }

  function specks(ctx, time, camera, shade, light, intensity) {
    for (let i = 0; i < 39; i++) {
      const x = ((i * 67 - time * (3 + i % 11) - camera * .11) % W + W) % W;
      const y = 46 + ((i * 29 + Math.floor(time * (2 + i % 4))) % 142);
      rect(ctx, i % 7 ? shade : light, x, y, i % 7 ? 1 : 2, 1);
      if (i % 13 === 0 && intensity > .6) cross(ctx, light, x, y, 2);
    }
  }

  function caféWindow(ctx, x, y) {
    panel(ctx, x, y, 86, 98, '#529c9a', '#1d606e', '#153548');
    bandsInFrame(ctx, x + 4, y + 5, 77, ['#7bbeb3','#84cabc','#9bd4bf','#b7d9bd','#7db7a7','#569f93','#478881'], 11);
    for (let i = 0; i < 9; i++) {
      const tower = 7 + (i * 13) % 34;
      rect(ctx, i % 2 ? '#63a69a' : '#559696', x + 5 + i * 9, y + 85 - tower, 8, tower);
      rect(ctx, '#a5cbb0', x + 6 + i * 9, y + 90 - tower, 1, 9);
    }
    rect(ctx, '#2f797e', x + 41, y + 3, 3, 87);
    rect(ctx, '#abe3c8', x + 43, y + 3, 1, 87);
    rect(ctx, '#71bcb0', x + 3, y + 47, 78, 3);
    rect(ctx, '#343e51', x - 3, y + 88, 94, 7);
    rect(ctx, '#7fc7b8', x - 2, y + 88, 92, 2);
  }

  function bandsInFrame(ctx, x, y, w, shades, stride) {
    shades.forEach((color, i) => rect(ctx, color, x, y + i * stride, w, stride));
  }

  function caféTable(ctx, x, y) {
    const chair = (at, facing) => {
      rect(ctx, '#254753', at + 5, y - 13, 18, 24);
      rect(ctx, '#58aa9b', at + 5, y - 12, 16, 19);
      rect(ctx, '#91debf', at + 7, y - 10, 11, 2);
      rect(ctx, '#254753', at + (facing ? 6 : 19), y + 8, 2, 31);
      rect(ctx, '#497e79', at + (facing ? 8 : 20), y + 8, 1, 28);
      rect(ctx, '#356161', at + (facing ? 21 : 8), y + 15, 2, 25);
      rect(ctx, '#80c2aa', at + 6, y + 15, 18, 2);
    };
    chair(x - 22, false);
    chair(x + 72, true);
    polygon(ctx, '#b5d8b0', [x + 10, y - 4], [x + 59, y - 4], [x + 75, y + 8], [x - 2, y + 8]);
    rect(ctx, '#79b9a3', x - 2, y + 8, 77, 2);
    rect(ctx, '#225b62', x + 32, y + 10, 4, 25);
    rect(ctx, '#6aa99b', x + 33, y + 10, 1, 25);
    rect(ctx, '#225b62', x + 24, y + 35, 20, 2);
    rect(ctx, '#8b6476', x + 14, y + 1, 21, 5);
    rect(ctx, '#dad6ad', x + 17, y, 19, 4);
    rect(ctx, '#88817d', x + 20, y + 2, 11, 1);
    rect(ctx, '#376771', x + 53, y - 2, 6, 5);
    rect(ctx, '#e2d4b3', x + 53, y - 7, 6, 5);
    rect(ctx, '#e1a889', x + 59, y - 6, 2, 3);
  }

  function café(ctx, camera, time, beat, intensity) {
    bands(ctx, ['#17323f','#214853','#2d6268','#36716f','#488480','#5f9585'], 0, 164);
    tiled(121, camera * .32, x => {
      caféWindow(ctx, x + 27, 52);
      rect(ctx, '#2a5661', x + 12, 37, 8, 121);
      rect(ctx, '#71a89b', x + 19, 37, 1, 120);
    });
    tiled(34, camera * .38, (x, index) => {
      const sway = Math.round(Math.sin(time * 1.2 + index / 2) * 3);
      rect(ctx, '#527f72', x + 15, 0, 2, 40);
      diamond(ctx, '#5c9b85', x + 11, 26, 8);
      diamond(ctx, '#519580', x + 23, 21, 6);
      diamond(ctx, '#77ad90', x + 16, 32, 3);
      const shade = index % 2 ? '#dc9eae' : '#e6c49b';
      rect(ctx, shade, x + 9 + sway, 27, 7, 2);
      rect(ctx, shade, x + 11 + sway, 25, 3, 6);
      rect(ctx, '#ffe4b4', x + 12 + sway, 28, 1, 1);
    });
    tiled(171, camera * .63, x => {
      lamp(ctx, x + 49, 49, 38, '#6c897d', '#ffe0b3');
      lamp(ctx, x + 151, 44, 32, '#5b8077', '#ffe6b9');
    });
    rect(ctx, '#244653', 0, 157, W, 6);
    rect(ctx, '#a0c5a8', 0, 157, W, 1);
    walkway(ctx, camera, beat, {
      floor:['#749786','#678c7c','#547b73','#4d6a69','#3c5a60','#344d58','#27424f'],
      grid:'#8fb2a04f', rim:'#a7dbb3', dark:'#355462', flash:'#f4dca8',
    });
    tiled(184, camera * .82 + 21, x => caféTable(ctx, x + 123, 141));
    specks(ctx, time, camera, '#cde3ad55', '#f6dcb68c', intensity * .75);
  }

  function terminal(ctx, x, y, shade, beat) {
    polygon(ctx, '#1b2039', [x + 5, y], [x + 29, y], [x + 32, y + 18], [x + 27, y + 24], [x + 36, y + 32], [x + 34, y + 66], [x, y + 66], [x + 1, y + 30], [x + 5, y + 24]);
    rect(ctx, '#656896', x + 6, y + 1, 22, 4);
    rect(ctx, shade, x + 8, y + 2, 18, 1);
    rect(ctx, '#3b416c', x + 6, y + 6, 22, 17);
    rect(ctx, '#272f4b', x + 8, y + 8, 18, 12);
    rect(ctx, shade, x + 10, y + 11, 12, 1);
    rect(ctx, '#a9adb6', x + 13, y + 14, 9, 1);
    if (beat % 1 < .44) cross(ctx, shade, x + 12, y + 16, 2);
    polygon(ctx, '#666a9a', [x + 5, y + 24], [x + 27, y + 24], [x + 34, y + 32], [x + 1, y + 32]);
    rect(ctx, '#3e4374', x + 3, y + 33, 30, 28);
    rect(ctx, '#242648', x + 5, y + 36, 23, 22);
    rect(ctx, shade + '77', x + 8, y + 39, 2, 15);
    rect(ctx, '#b89ab9', x + 7, y + 29, 4, 1);
    rect(ctx, '#ea9bc2', x + 22, y + 29, 3, 2);
    rect(ctx, '#221e37', x - 1, y + 64, 36, 2);
  }

  function crossing(ctx, x, y, beat) {
    rect(ctx, '#472544', x + 8, y, 2, 43);
    rect(ctx, '#78445f', x + 9, y, 1, 43);
    rect(ctx, '#32213e', x + 4, y, 10, 20);
    for (let i = 0; i < 3; i++) {
      const focus = Math.floor(beat / 4) % 3;
      const hues = ['#ff849b','#ffd29b','#a8ecb5'];
      rect(ctx, i === focus ? hues[i] : ['#98546f','#946a6b','#5a857c'][i], x + 7, y + 3 + i * 5, 4, 3);
    }
    rect(ctx, '#402447', x + 5, y + 42, 9, 2);
  }

  function taxi(ctx, x, y) {
    polygon(ctx, '#aa6092', [x, y + 16], [x + 4, y + 7], [x + 17, y + 6], [x + 25, y], [x + 46, y], [x + 56, y + 7], [x + 64, y + 9], [x + 66, y + 15]);
    polygon(ctx, '#4e3c65', [x + 20, y + 6], [x + 27, y + 2], [x + 44, y + 2], [x + 50, y + 6]);
    rect(ctx, '#c47b9a', x + 2, y + 9, 62, 5);
    rect(ctx, '#f0baaa', x + 53, y + 11, 11, 1);
    rect(ctx, '#e294b0', x + 28, y - 3, 10, 2);
    rect(ctx, '#572f5d', x + 12, y + 14, 7, 4);
    rect(ctx, '#572f5d', x + 48, y + 14, 7, 4);
  }

  function draw(ctx, { scene = 0, camera = 0, time = 0, beat = 0, intensity = 0 } = {}) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    const locations = [noir, lounge, corridor, finale, café];
    (locations[scene] ?? locations[0])(ctx, camera, time, beat, intensity);
    rect(ctx, '#110d1a55', 0, 0, W, 2);
    rect(ctx, '#110d1a40', 0, 2, W, 2);
    rect(ctx, '#110d1a38', 0, H - 4, W, 2);
    rect(ctx, '#110d1a60', 0, H - 2, W, 2);
    ctx.restore();
  }

  window.PixelLevel = { draw, colors };
})();
