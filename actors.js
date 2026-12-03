(() => {
  'use strict';

  const players = [
    { hair: 'bob', skin: '#f5c8b6', cheek: '#d78f9d', darkHair: '#322744', hairLight: '#574461' },
    { hair: 'pony', skin: '#ffd7b2', cheek: '#da9582', darkHair: '#42233a', hairLight: '#75415b' },
    { hair: 'wave', skin: '#efb19e', cheek: '#c67a85', darkHair: '#271f40', hairLight: '#503758' },
    { hair: 'bangs', skin: '#ffe0c4', cheek: '#dda09b', darkHair: '#4a2d43', hairLight: '#80516b' },
  ];

  const outfits = [
    [
      ['#52616d', '#353d48', '#92a3aa', '#c8cbd1'], ['#2e3642', '#252b35', '#656673', '#c9c0bd'],
      ['#646169', '#393642', '#99939b', '#dbd1c5'], ['#3b4249', '#2a303b', '#73757f', '#ece1d8'],
    ],
    [
      ['#487dcc', '#304b90', '#80b7ed', '#d8edfa'], ['#d84853', '#9c303d', '#ff8780', '#ffe1be'],
      ['#9c65b2', '#624075', '#d49bcf', '#ffe1e7'], ['#e8bc91', '#a96767', '#fff0d2', '#fff2d7'],
    ],
    [
      ['#4b96eb', '#385594', '#89d5ff', '#bff8fc'], ['#d05788', '#823d76', '#ffabc4', '#f3cafa'],
      ['#7963bc', '#554295', '#b9a2fb', '#e9c8ff'], ['#60b9be', '#39788e', '#b2f8e8', '#deffec'],
    ],
    [
      ['#aa84dc', '#6a4a9a', '#e2bafa', '#f9ddf6'], ['#f36997', '#ab4170', '#ffc0d8', '#ffdfe9'],
      ['#d982c2', '#873e8b', '#fbbce7', '#ffe3fa'], ['#ffaf97', '#bd6579', '#ffe2c2', '#fff2d9'],
    ],
  ];

  const running = [
    { bob: 0, legs: [[-9,-2],[10,-4]], hands: [[-10,-16],[8,-24]] },
    { bob: -2, legs: [[-6,-3],[7,-6]], hands: [[-8,-17],[8,-23]] },
    { bob: -1, legs: [[-2,-6],[4,-2]], hands: [[-6,-20],[7,-20]] },
    { bob: 0, legs: [[4,-4],[-5,-2]], hands: [[-7,-24],[7,-17]] },
    { bob: -1, legs: [[8,-2],[-9,-4]], hands: [[-8,-23],[10,-16]] },
    { bob: -2, legs: [[5,-4],[-7,-7]], hands: [[-7,-20],[8,-17]] },
    { bob: -1, legs: [[2,-6],[-4,-2]], hands: [[-8,-17],[8,-20]] },
    { bob: 0, legs: [[-5,-4],[5,-2]], hands: [[-9,-17],[8,-22]] },
  ];

  const choreography = [
    { bob: -1, shift: -3, legs: [[-8,-2],[7,-3]], hands: [[4,-23],[-4,-21]] },
    { bob: -2, shift: 0, legs: [[-8,-2],[8,-2]], hands: [[-12,-29],[11,-34]] },
    { bob: 0, shift: 3, legs: [[-4,-6],[8,-2]], hands: [[1,-25],[6,-26]] },
    { bob: -1, shift: 2, legs: [[-7,-2],[8,-3]], hands: [[-8,-17],[14,-26]] },
    { bob: 0, shift: 0, legs: [[-8,-2],[7,-5]], hands: [[4,-23],[-4,-21]] },
    { bob: -2, shift: -3, legs: [[-9,-3],[8,-2]], hands: [[-13,-33],[12,-28]] },
    { bob: 0, shift: -1, legs: [[-9,-2],[4,-6]], hands: [[-6,-26],[-1,-25]] },
    { bob: -1, shift: 2, legs: [[-8,-2],[9,-2]], hands: [[-12,-24],[12,-26]] },
  ];

  const squat = { bob: 7, legs: [[-8,-2],[7,-2]], hands: [[-8,-12],[10,-13]] };
  const jumpPose = { bob: 0, legs: [[-8,-6],[7,-8]], hands: [[-10,-25],[9,-32]] };

  const finishPoses = [
    { bob: -2, legs: [[-8,-2],[5,-2]], hands: [[-12,-33],[4,-17]] },
    { bob: 0, legs: [[-7,-2],[8,-2]], hands: [[-8,-19],[12,-37]] },
    { bob: -3, legs: [[-7,-2],[7,-5]], hands: [[-11,-28],[11,-32]] },
    { bob: 0, legs: [[-5,-2],[8,-2]], hands: [[-11,-17],[11,-35]] },
  ];

  function block(ctx, color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function stroke(ctx, color, from, to, size) {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
    const corner = Math.floor(size / 2);
    for (let step = 0; step <= steps; step++) {
      block(ctx, color, from[0] + step * dx / steps - corner, from[1] + step * dy / steps - corner, size, size);
    }
  }

  function backHair(ctx, kind, colors, top, moving) {
    const { edge, hair, hairLight } = colors;
    if (kind === 'bob') {
      block(ctx, edge, -9, top + 3, 18, 14);
      block(ctx, edge, -10, top + 8, 5, 9);
      block(ctx, edge, 7, top + 9, 3, 7);
      block(ctx, hair, -8, top + 4, 15, 12);
      block(ctx, hairLight, -8, top + 10, 1, 5);
      return;
    }
    if (kind === 'pony') {
      const tail = moving ? -2 : 0;
      block(ctx, edge, -11 + tail, top + 5, 7, 9);
      block(ctx, edge, -12 + tail, top + 9, 6, 8);
      block(ctx, edge, -14 + tail, top + 14, 6, 4);
      block(ctx, hair, -11 + tail, top + 8, 5, 7);
      block(ctx, hairLight, -11 + tail, top + 10, 2, 5);
      block(ctx, colors.trim, -9, top + 5, 3, 2);
      return;
    }
    if (kind === 'wave') {
      const tail = moving ? -1 : 0;
      stroke(ctx, edge, [-7, top + 6], [-8 + tail, top + 20], 6);
      stroke(ctx, edge, [7, top + 7], [8 + tail, top + 20], 5);
      block(ctx, edge, -11 + tail, top + 18, 5, 5);
      block(ctx, hair, -9 + tail, top + 8, 4, 12);
      block(ctx, hair, 6 + tail, top + 8, 4, 12);
      block(ctx, hairLight, -9 + tail, top + 17, 2, 3);
      block(ctx, hairLight, 8 + tail, top + 15, 1, 3);
      return;
    }
    stroke(ctx, edge, [-7, top + 4], [-9, top + 19], 5);
    stroke(ctx, edge, [7, top + 5], [9, top + 19], 5);
    block(ctx, hair, -8, top + 5, 16, 13);
    block(ctx, hairLight, -9, top + 13, 2, 4);
    block(ctx, hairLight, 8, top + 13, 1, 4);
    block(ctx, colors.trim, -9, top + 18, 2, 1);
    block(ctx, colors.trim, 8, top + 18, 2, 1);
  }

  function face(ctx, kind, colors, top, blink, lookingForward) {
    const { edge, hair, hairLight, skin, cheek, trim } = colors;
    block(ctx, edge, -6, top, 12, 2);
    block(ctx, edge, -8, top + 2, 16, 10);
    block(ctx, edge, -7, top + 12, 14, 4);
    block(ctx, edge, -4, top + 16, 9, 2);
    block(ctx, hair, -6, top + 1, 12, 2);
    block(ctx, hair, -7, top + 3, 14, 6);
    block(ctx, skin, -6, top + 8, 12, 5);
    block(ctx, skin, -6, top + 13, 12, 2);
    block(ctx, skin, -4, top + 15, 9, 2);
    block(ctx, skin, -4, top + 6, 9, 4);
    block(ctx, cheek, -4, top + 15, 8, 1);
    block(ctx, skin, -2, top + 17, 5, 2);
    block(ctx, hairLight, -5, top + 2, 8, 1);

    switch (kind) {
      case 'bob':
        block(ctx, hair, -6, top + 6, 12, 2);
        block(ctx, hair, -6, top + 7, 2, 4);
        block(ctx, hairLight, -6, top + 6, 3, 1);
        block(ctx, trim, -5, top + 5, 3, 1);
        break;
      case 'pony':
        block(ctx, hair, -7, top + 5, 5, 5);
        block(ctx, hair, 3, top + 5, 4, 3);
        block(ctx, hairLight, -4, top + 4, 7, 1);
        break;
      case 'wave':
        block(ctx, hair, -7, top + 5, 5, 5);
        block(ctx, hair, 4, top + 4, 3, 7);
        block(ctx, hairLight, 4, top + 5, 1, 4);
        block(ctx, trim, 5, top + 13, 2, 2);
        break;
      default:
        block(ctx, hair, -7, top + 5, 14, 3);
        block(ctx, hair, 1, top + 8, 5, 1);
        block(ctx, hairLight, 1, top + 4, 5, 1);
        block(ctx, trim, 5, top + 5, 2, 1);
    }

    const direction = lookingForward ? 1 : 0;
    if (blink) {
      block(ctx, edge, -4 + direction, top + 11, 2, 1);
      block(ctx, edge, 2 + direction, top + 11, 2, 1);
    } else {
      block(ctx, edge, -4 + direction, top + 10, 2, 3);
      block(ctx, edge, 2 + direction, top + 10, 2, 3);
      block(ctx, '#fff8ef', -3 + direction, top + 10, 1, 1);
      block(ctx, '#fff8ef', 3 + direction, top + 10, 1, 1);
    }
    block(ctx, cheek, -6, top + 13, 2, 1);
    block(ctx, cheek, 4, top + 13, 2, 1);
    block(ctx, cheek, direction, top + 14, 2, 1);
  }

  function leg(ctx, player, colors, hip, foot, front) {
    const knee = [Math.round((hip[0] + foot[0]) / 2) + (front ? 1 : -1), hip[1] + 5];
    stroke(ctx, colors.edge, hip, knee, 6);
    stroke(ctx, colors.edge, knee, foot, 5);
    stroke(ctx, front ? colors.skin : colors.cheek, hip, knee, 4);
    stroke(ctx, colors.trim, [knee[0], knee[1] + 1], foot, 3);
    if (player === 0 || player === 2) {
      stroke(ctx, front ? colors.low : colors.edge, [hip[0], hip[1] - 1], knee, 3);
    }
    block(ctx, colors.edge, foot[0] - 2, foot[1] - 1, 7, 3);
    block(ctx, front ? colors.glow : colors.low, foot[0] - 1, foot[1] - 1, 5, 2);
    block(ctx, colors.trim, foot[0], foot[1] + 1, 5, 1);
  }

  function arm(ctx, colors, shoulder, hand, front) {
    const elbow = [
      Math.round((shoulder[0] + hand[0]) / 2) + (front ? 2 : -2),
      Math.round((shoulder[1] + hand[1]) / 2) + 2,
    ];
    stroke(ctx, colors.edge, shoulder, elbow, 5);
    stroke(ctx, colors.edge, elbow, hand, 5);
    stroke(ctx, front ? colors.main : colors.low, shoulder, elbow, 3);
    stroke(ctx, front ? colors.main : colors.low, elbow, hand, 3);
    block(ctx, colors.glow, hand[0] - 2, hand[1] - 1, 4, 1);
    block(ctx, front ? colors.skin : colors.cheek, hand[0] - 1, hand[1] - 1, 3, 3);
  }

  function jacket(ctx, player, colors, top) {
    const { edge, low, main, glow, trim } = colors;
    block(ctx, edge, -6, top - 1, 12, 3);
    block(ctx, edge, -8, top + 2, 16, 8);
    block(ctx, edge, -7, top + 10, 14, 6);
    block(ctx, main, -7, top + 2, 14, 10);
    block(ctx, low, -6, top + 10, 12, 4);
    block(ctx, low, -6, top + 9, 3, 3);
    block(ctx, glow, -5, top + 2, 3, 1);
    block(ctx, glow, 3, top + 2, 3, 1);
    block(ctx, glow, 4, top + 5, 2, 4);
    block(ctx, trim, -2, top + 1, 5, 3);
    block(ctx, trim, -1, top + 4, 3, 2);
    block(ctx, edge, 0, top + 7, 1, 6);
    block(ctx, player === 1 ? '#ffc874' : trim, 3, top + 6, 2, 2);
    if (player === 0 || player === 3) {
      block(ctx, edge, -8, top + 12, 16, 5);
      block(ctx, low, -7, top + 12, 14, 4);
      block(ctx, glow, -6, top + 13, 2, 2);
      block(ctx, glow, -1, top + 13, 1, 2);
      block(ctx, glow, 4, top + 13, 2, 2);
    }
  }

  function sprite(ctx, index, scene, anchorX, anchorY, pose, beat, duck, front, moving, hit) {
    const player = players[index];
    const [main, low, glow, trim] = outfits[scene][index];
    const colors = {
      main, low, glow, trim,
      edge: scene === 0 ? '#22262e' : '#291b35',
      hair: scene === 0 ? ['#464955','#45434b','#323743','#55505a'][index] : player.darkHair,
      hairLight: scene === 0 ? '#77727b' : player.hairLight,
      skin: scene === 0 ? ['#d7c9c3','#e4d2c6','#cdbdb7','#f0dbd0'][index] : player.skin,
      cheek: scene === 0 ? '#a38e97' : player.cheek,
    };
    const top = -28 + pose.bob;
    const handShift = duck ? 0 : pose.bob;
    const closeHand = [pose.hands[1][0], pose.hands[1][1] + handShift];
    if (hit > .25 && front && !duck) {
      closeHand[0] = 15;
      closeHand[1] = -30;
    }

    ctx.save();
    ctx.translate(Math.round(anchorX), Math.round(anchorY));

    leg(ctx, index, colors, [-3, top + 13], pose.legs[0], false);
    leg(ctx, index, colors, [4, top + 13], pose.legs[1], true);
    arm(ctx, colors, [-6, top + 4], [pose.hands[0][0], pose.hands[0][1] + handShift], false);
    backHair(ctx, player.hair, colors, top - 16, moving);
    jacket(ctx, index, colors, top);
    face(ctx, player.hair, colors, top - 17, Math.floor(beat * 6 + index * 5) % 47 === 44, moving);
    arm(ctx, colors, [6, top + 4], closeHand, true);

    if (hit > .25 && front && !duck) {
      const flash = scene === 0 ? '#fff2cf' : '#f4fcaf';
      block(ctx, flash, 19, -31, 5, 1);
      block(ctx, flash, 21, -33, 1, 5);
      block(ctx, glow, 24, -34, 1, 1);
      block(ctx, glow, 25, -29, 1, 1);
    }
    ctx.restore();
  }

  function draw(ctx, { x = 135, y = 202, scene = 0, time = 0, beat = 0,
    jump = 0, hit = 0, duck = false, finish = false, dancing = false } = {}) {
    const palette = Math.max(0, Math.min(3, Math.trunc(scene)));
    const moment = Math.max(0, beat);
    const lead = [0, 3, 2, 1][palette];
    const formation = [0, 1, 2, 3].filter(i => i !== lead).concat(lead);
    const poseIndex = Math.floor(moment) % choreography.length;
    const danceSpacing = [-54, -24, 9, 41];
    const runSpacing = [-77, -51, -26, 0];
    const finishSpacing = [-58, -27, 3, 35];
    const spacing = finish ? finishSpacing : dancing ? danceSpacing : runSpacing;
    const origin = Math.max(15 - spacing[0], Math.min(195 - spacing[3], x));

    for (const [slot, index] of formation.entries()) {
      const actionLeader = slot === 3;
      const phase = Math.floor(moment * 4 + slot * 1.5) % running.length;
      const leavingGround = jump > 3;
      const pose = finish ? finishPoses[index] :
        dancing ? choreography[poseIndex] :
        duck ? squat :
        leavingGround ? jumpPose : running[phase];
      const stageSway = dancing ? (pose.shift || 0) + Math.round(Math.sin(time * 2.6 + slot) * 2) : 0;
      const lift = Math.max(0, jump * (actionLeader ? 1 : .64 + slot * .08));
      const anchor = origin + spacing[slot] + stageSway;
      const baseline = y + (slot === 0 || slot === 2 ? -2 : 0);
      const shadow = Math.max(10, 22 - Math.round(lift / 4));
      block(ctx, palette === 0 ? '#14162088' : '#22143280', anchor - shadow / 2, y, shadow, 2);
      block(ctx, palette === 0 ? '#1d20264c' : '#25152f55', anchor - shadow / 2 + 2, y + 2, shadow - 4, 1);
      sprite(ctx, index, palette, anchor, baseline - lift, pose, moment, duck,
        actionLeader, !dancing && !finish, hit);
    }
  }

  window.PixelActors = { draw };
})();
