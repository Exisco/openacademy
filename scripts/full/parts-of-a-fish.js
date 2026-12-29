// One idea: each part of a fish has its own job. The fish swims to the left, as in the lesson.
const CX = 610, CY = 330;
const put = (points) => points.map(([x, y]) => [CX + x, CY + y]);
const BODY = put(along('M-330 10C-270 -90 -130 -140 30 -120C150 -104 230 -50 290 -26V46C230 70 150 122 30 134C-130 150 -270 100 -330 10Z'));
const fin = (d, color) => blob(put(along(d)), color, .55);
const eye = together(trail(ellipse(CX - 236, CY - 22, 17, 17), 'white', 6), trail(ellipse(CX - 236, CY - 22, 4, 4), 'white', 8));
const mouth = trail(put(along('M-330 10C-310 22 -296 24 -280 20')), 'white', 6);
const cover = trail(put(along('M-150 -92C-104 -40 -104 60 -150 108')), 'yellow', 9);
const caudal = fin('M290 -26C330 -50 380 -100 420 -116C396 -50 396 60 420 130C380 116 330 74 290 46Z', 'orange');
const dorsal = fin('M-90 -132C-60 -200 70 -206 160 -150L170 -94C80 -124 0 -130 -90 -132Z', 'pink');
const pectoral = fin('M-86 40C-40 26 10 44 26 76C-20 92 -64 80 -86 40Z', 'green');
const outline = together(during(0, .8, blob(BODY, 'blue', .15)), during(.7, 1, together(eye, mouth)));
const link = (a, b, color) => rule(a, b, color, 5);

lesson({
  boards: [
    { title: 'The parts of a fish', lines: [
      ['Fish raisers know what each part of a fish does, so they notice when something is wrong.', during(0, .8, outline)],
      ['The fin at the end is the caudal fin. It pushes the fish forward.', during(0, .4, caudal), during(.1, .5, label('caudal fin', 1100, 520, 'orange', 48)), during(.5, 1, label('pushes', 1100, 575, 'white', 44))],
      ['The dorsal fin, on the back, keeps the fish from rolling over.', during(0, .4, dorsal), during(.1, .5, label('dorsal fin', 970, 130, 'pink', 48)), during(.5, 1, label('stops rolling', 970, 185, 'white', 44))],
      ['The pectoral fins, one on each side, help it turn, stop and steer.', during(0, .4, pectoral), during(.3, .5, link([600, 410], [660, 525], 'green')), during(.1, .5, label('pectoral fin', 680, 570, 'green', 48)), during(.5, 1, label('turns, stops, steers', 680, 625, 'white', 44))],
      ['This cover is the operculum. It protects the gills, which are under it.', during(0, .4, cover), during(.3, .5, link([480, 440], [340, 525], 'yellow')), during(.1, .5, label('operculum', 260, 570, 'yellow', 48)), during(.5, 1, label('covers the gills', 260, 625, 'white', 44))],
    ] },
    { title: 'Inside the fish', lines: [
      ['Now look inside.', ready(together(blob(BODY, 'blue', .08), eye, mouth, trail(put(along('M290 -26C330 -50 380 -100 420 -116C396 -50 396 60 420 130C380 116 330 74 290 46')), 'blue', 6)))],
      ['The gills take oxygen from the water.', during(0, .5, together(...[0, 24, 48].map((x) => trail(put(along(`M${-176 + x} -52C${-150 + x} -20 ${-150 + x} 30 ${-176 + x} 62`)), 'red', 9)))), during(.3, .5, link([450, 270], [330, 175], 'red')), during(.2, .7, label('gills: oxygen', 240, 155, 'red', 48))],
      ['The heart is just behind and below them. It pumps blood.', during(0, .4, blob(ellipse(CX - 92, CY + 78, 20, 17), 'pink', .8)), during(.3, .5, link([505, 425], [380, 535], 'pink')), during(.2, .7, label('heart: pumps blood', 290, 585, 'pink', 48))],
      ['The swim bladder is a sac of gas. It helps the fish float at the depth it wants.', during(0, .4, blob(ellipse(CX + 60, CY - 26, 108, 25), 'yellow', .5)), during(.3, .5, link([720, 330], [830, 530], 'yellow')), during(.2, .6, label('swim bladder: helps it float', 860, 580, 'yellow', 48))],
      ['And the backbone, from the head to the tail, supports the whole body.', during(0, .5, together(trail(put(along('M-190 -72C-60 -88 120 -86 284 6')), 'white', 8), ...[-140, -90, -40, 10, 60, 110, 160].map((x) => rule([CX + x, CY - 98 + (x > 60 ? (x - 60) * .2 : 0)], [CX + x + 8, CY - 66 + (x > 60 ? (x - 60) * .2 : 0)], 'white', 5)))), during(.3, .5, link([690, 246], [810, 170], 'white')), during(.2, .7, label('backbone: support', 960, 155, 'white', 48))],
    ] },
  ],
  turn: [
    ['The next time you see a whole fish, look closely before anyone cooks it.', during(0, .5, label('Look closely at a whole fish.', 640, 270, 'white', 58))],
    ['Which parts can you name?', during(0, .8, label('Which parts can you name?', 640, 400, 'yellow', 58))],
    1.5,
    ['What is the job of each one?', during(0, .8, label('What is the job of each one?', 640, 520, 'green', 58))],
    1.5,
  ],
});
