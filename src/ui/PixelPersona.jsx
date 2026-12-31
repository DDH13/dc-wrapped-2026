// The 16 speaker types as pixel art: one speaker at a lectern, with their own colours, headwear
// and emblem. Offensive types raise a hand; defensive types keep both on the lectern.

const C = {
  ink: '#3d1a14', wood: '#79442d', woodLight: '#a5673f', woodDark: '#552a1d',
  red: '#b53324', brick: '#87271c', teal: '#1f4e5a', sea: '#3f7f86', gold: '#e5a657', ochre: '#98500b',
  cream: '#fff2dc', sand: '#d9b48c', stone: '#a08c7c', slate: '#5a5560', green: '#5c7040',
};
const SKIN = ['#8f5636', '#b0713f', '#c98d5a', '#6f402b'];

// Emblems are 11 x 11. Letters pick a colour; a dot is empty.
const INK = { c: C.cream, g: C.gold, r: '#e0674a', t: '#7fb3b0', s: C.sand, k: C.ink };
const EMBLEMS = {
  bolt: ['......ggg..', '.....ggg...', '....ggg....', '...ggg.....', '..ggggggg..', '.....ggg...', '....ggg....', '...ggg.....', '...gg......', '..gg.......', '..g........'],
  brush: ['.........cc', '........ccc', '.......ccc.', '......ccc..', '.....ggc...', '....ggg....', '..rrgg.....', '.rrrr......', '.rrrr......', 'rrrr.......', 'rr.........'],
  tornado: ['ccccccccccc', '.sssssssss.', '..ccccccccc', '...sssssss.', '...cccccc..', '....sssss..', '.....cccc..', '....sss....', '....cc.....', '.....s.....', '.....c.....'],
  mask: ['ccccccccccc', 'ccccccccccc', 'ckkcccccckk', 'ckkkccckkkc', 'ccccccccccc', 'ccccccccccc', 'ckccccccckc', 'ckkccccckkc', '.ckkkkkkkc.', '..cckkkcc..', '....ccc....'],
  target: ['...ccccc...', '.ccrrrrrcc.', '.crrcccrrc.', 'crrcccccrrc', 'crccrrrccrc', 'crccrrrccrc', 'crccrrrccrc', 'crrcccccrrc', '.crrcccrrc.', '.ccrrrrrcc.', '...ccccc...'],
  swords: ['cc.......cc', 'ccc.....ccc', '.ccc...ccc.', '..ccc.ccc..', '...ccccc...', '....ccc....', '.g.ccccc.g.', '.ggcc.ccgg.', '..gg...gg..', '.rrgg.ggrr.', 'rr..g.g..rr'],
  bow: ['..gggg.....', '.....gg....', '......cg...', '......c.g..', '......c.gc.', 'rcccccccccc', '......c.gc.', '......c.g..', '......cg...', '.....gg....', '..gggg.....'],
  crown: ['...........', '.....g.....', 'g...ggg...g', 'gg..ggg..gg', 'ggg.ggg.ggg', 'ggggggggggg', 'ggggggggggg', 'ggrgggggrgg', 'ggggggggggg', '...........', 'ccccccccccc'],
  burst: ['.....g.....', '.g...g...g.', '..g.ggg.g..', '...ggcgg...', '..ggcccgg..', 'ggggcccgggg', '..ggcccgg..', '...ggcgg...', '..g.ggg.g..', '.g...g...g.', '.....g.....'],
  bulb: ['...ggggg...', '..ggcccgg..', '.ggcgggggg.', '.gcggggggg.', '.ggggggggg.', '.ggggggggg.', '..ggggggg..', '...ggggg...', '....sss....', '....ccc....', '....sss....'],
  eagle: ['c.........c', 'cc.......cc', 'ccc..c..ccc', 'cccc.cg.ccc', '.ccccccccc.', '.ccccccccc.', '..ccccccc..', '....ccc....', '....ccc....', '...c.c.c...', '..c..c..c..'],
  crane: ['...g.......', 'ggggggggggg', 's..g.g...s.', '...ggg...s.', '...g.g...s.', '...ggg..ccc', '...g.g..ccc', '...ggg.....', '...g.g.....', '...ggg.....', '.ccccccc...'],
  microscope: ['...cc......', '..cccc.....', '...cccc....', '....cccc...', '.....cc.t..', '......c.tt.', '.........tt', '.sssss...tt', '...s....tt.', '...stttttt.', '.ttttttttt.'],
  shield: ['ccccccccccc', 'cttttcssssc', 'cttttcssssc', 'cttttcssssc', 'ccccccccccc', 'csssscttttc', 'csssscttttc', '.csssctttc.', '..csscttc..', '...ccccc...', '....ccc....'],
  dagger: ['.........cc', '........ccc', '.......ccc.', '......ccc..', '.....ccc...', '.g..ccc....', '.ggccc.....', '..ggc......', '..rggg.....', '.rr..gg....', 'rr.........'],
  castle: ['.....r.....', '.....rr....', 'c.c..s..c.c', 'ccc..s..ccc', 'ccc.c.c.ccc', 'ccccccccccc', 'cckccccckcc', 'ccccckccccc', 'cccckkkcccc', 'cccckkkcccc', 'cccckkkcccc'],
};

// [colour, x, y, width, height]. The face covers x 11-20, y 6-14.
const hairCap = (c) => [[c, 11, 4, 10, 3], [c, 10, 5, 1, 4], [c, 21, 5, 1, 4]];
const glasses = (c) => [[c, 11, 8, 4, 4], [c, 17, 8, 4, 4], [c, 15, 9, 2, 1], [C.cream, 12, 9, 2, 2], [C.cream, 18, 9, 2, 2], [C.ink, 13, 9, 1, 2], [C.ink, 18, 9, 1, 2]];

const PERSONAS = {
  improviser: { emblem: 'bolt', skin: 1, coat: C.gold, trim: C.ochre, raise: true,
    over: [...hairCap(C.ink), [C.ink, 11, 2, 2, 2], [C.ink, 14, 1, 2, 3], [C.ink, 17, 2, 2, 2], [C.ink, 20, 3, 2, 2]] },
  visionary: { emblem: 'brush', skin: 2, coat: C.red, trim: C.cream,
    under: [[C.ink, 9, 5, 14, 13]], over: [[C.ink, 11, 5, 10, 2], [C.teal, 8, 3, 14, 3], [C.teal, 10, 2, 10, 1], [C.teal, 14, 1, 2, 1]] },
  maverick: { emblem: 'tornado', skin: 0, coat: C.ochre, trim: C.gold,
    over: [...hairCap('#b9602c'), ['#b9602c', 13, 2, 11, 2], ['#b9602c', 20, 1, 5, 1], ['#b9602c', 11, 7, 4, 1]] },
  showrunner: { emblem: 'mask', skin: 1, coat: C.brick, trim: C.gold, raise: true,
    over: [[C.ink, 10, 6, 1, 3], [C.ink, 21, 6, 1, 3], [C.ink, 8, 5, 16, 1], [C.ink, 11, 0, 10, 5], [C.red, 11, 3, 10, 1]] },
  strategist: { emblem: 'target', skin: 2, coat: C.teal, trim: C.red, raise: true,
    over: [...hairCap(C.ink), [C.ink, 13, 3, 8, 1], [C.ink, 11, 7, 6, 1]] },
  duelist: { emblem: 'swords', skin: 1, coat: C.red, trim: C.cream,
    under: [[C.ink, 9, 6, 3, 10], [C.ink, 20, 6, 3, 10]], over: [[C.brick, 8, 5, 16, 1], [C.brick, 11, 3, 10, 2], [C.cream, 19, 1, 5, 2], [C.cream, 23, 2, 2, 3]] },
  mercenary: { emblem: 'bow', skin: 0, coat: C.brick, trim: C.ochre, raise: true,
    under: [[C.red, 8, 4, 16, 13]], over: [[C.red, 10, 3, 12, 3], [C.red, 13, 2, 6, 1], [C.red, 10, 6, 2, 9], [C.red, 20, 6, 2, 9]] },
  sentinel: { emblem: 'crown', skin: 3, coat: C.ochre, trim: C.cream,
    over: [...hairCap(C.ink), [C.gold, 10, 3, 12, 2], [C.gold, 10, 1, 2, 2], [C.gold, 15, 0, 2, 3], [C.gold, 20, 1, 2, 2], [C.red, 15, 3, 2, 1]] },
  disruptor: { emblem: 'burst', skin: 2, coat: C.slate, trim: C.red, raise: true,
    over: [[C.ink, 11, 5, 10, 1], [C.red, 14, 0, 4, 6], [C.red, 13, 2, 1, 3], [C.ink, 13, 12, 6, 1], [C.ink, 12, 13, 2, 1], [C.ink, 18, 13, 2, 1]] },
  innovator: { emblem: 'bulb', skin: 1, coat: C.sea, trim: C.cream,
    over: [...hairCap(C.stone), [C.stone, 9, 3, 3, 4], [C.stone, 20, 3, 3, 4], [C.ink, 11, 5, 10, 1], [C.gold, 11, 4, 4, 3], [C.gold, 17, 4, 4, 3], [C.cream, 12, 5, 2, 1], [C.cream, 18, 5, 2, 1]] },
  hunter: { emblem: 'eagle', skin: 0, coat: C.green, trim: C.ochre, raise: true,
    over: [[C.ink, 10, 6, 1, 4], [C.ink, 21, 6, 1, 4], [C.green, 8, 5, 15, 1], [C.green, 11, 3, 10, 2], [C.green, 13, 2, 6, 1], [C.red, 20, 0, 2, 4], [C.gold, 22, 1, 1, 2]] },
  architect: { emblem: 'crane', skin: 2, coat: C.stone, trim: C.teal,
    over: [[C.ink, 10, 6, 1, 3], [C.ink, 21, 6, 1, 3], [C.gold, 9, 5, 14, 1], [C.gold, 11, 2, 10, 3], [C.ochre, 15, 1, 2, 4]] },
  analyst: { emblem: 'microscope', skin: 1, coat: C.cream, trim: C.teal, raise: true,
    over: [...hairCap(C.ink), [C.ink, 13, 1, 6, 3], [C.red, 13, 3, 6, 1], ...glasses(C.teal)] },
  guardian: { emblem: 'shield', skin: 3, coat: C.teal, trim: C.gold,
    over: [[C.sea, 10, 3, 12, 4], [C.sea, 12, 2, 8, 1], [C.sea, 9, 5, 3, 9], [C.sea, 20, 5, 3, 9], [C.gold, 15, 1, 2, 5]] },
  assassin: { emblem: 'dagger', skin: 1, coat: C.ink, trim: C.red, raise: true,
    under: [[C.slate, 8, 4, 16, 13]], over: [[C.slate, 10, 3, 12, 4], [C.slate, 13, 2, 6, 1], [C.slate, 10, 7, 2, 8], [C.slate, 20, 7, 2, 8], [C.ink, 12, 12, 8, 3]] },
  fortress: { emblem: 'castle', skin: 2, coat: C.slate, trim: C.stone,
    over: [[C.stone, 10, 3, 12, 4], [C.stone, 10, 1, 3, 2], [C.stone, 15, 1, 2, 2], [C.stone, 19, 1, 3, 2], [C.slate, 10, 6, 12, 1], [C.stone, 10, 7, 1, 6], [C.stone, 21, 7, 1, 6]] },
};

const Rects = ({ of }) => of.map(([fill, x, y, width, height], i) => <rect key={i} fill={fill} x={x} y={y} width={width} height={height} />);

function emblemRects(rows, left, top) {
  return rows.flatMap((row, y) => [...row.matchAll(/([a-z])\1*/g)]
    .map((run) => [INK[run[1]], left + run.index, top + y, run[0].length, 1]));
}

export function PixelPersona({ id, className }) {
  const persona = PERSONAS[id];
  if (!persona) return null;
  const skin = SKIN[persona.skin];
  const { coat, trim } = persona;
  return (
    <svg className={className} viewBox="0 0 32 36" shapeRendering="crispEdges" aria-hidden="true">
      <Rects of={persona.under ?? []} />
      <Rects of={[
        [skin, 11, 6, 10, 9], [skin, 14, 15, 4, 2],
        [C.ink, 13, 9, 1, 2], [C.ink, 18, 9, 1, 2], [C.ink, 14, 13, 4, 1],
        [coat, 8, 17, 16, 1], [coat, 7, 18, 18, 4], [trim, 14, 17, 4, 2], [trim, 15, 19, 2, 3],
      ]} />
      <Rects of={persona.over} />
      <Rects of={persona.raise
        ? [[coat, 25, 14, 3, 6], [skin, 25, 9, 3, 5], [skin, 24, 11, 1, 2], [skin, 7, 21, 3, 1]]
        : [[skin, 7, 21, 3, 1], [skin, 22, 21, 3, 1]]} />
      <Rects of={[
        [C.woodLight, 3, 22, 26, 1], [C.woodDark, 3, 23, 26, 1], [C.wood, 5, 24, 22, 12],
        [C.woodLight, 5, 24, 1, 12], [C.woodDark, 26, 24, 1, 12],
      ]} />
      <Rects of={emblemRects(EMBLEMS[persona.emblem], 11, 24)} />
    </svg>
  );
}
