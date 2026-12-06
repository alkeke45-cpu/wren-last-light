// Every line of story text in the game, in one place: the gull's dialogue (which
// remembers what Wren has done), Wren's own asides, and the narrator's lines for the
// hotspots and the wrong combinations. Puzzles are solved from the story, not by
// combining everything with everything, so the wrong-use lines say why.
export const LINES = {
  intro: [
    { who: 'Narrator', text: 'Gullrock Lighthouse, midnight. The festival fleet sails past the rocks tonight — and the lamp is dark.' },
    { who: 'Wren', text: 'The keeper is away, the lamp is out, and the fleet is coming. Oil first, then the fuse box. I can do this.' },
  ],
  gullFirst: [
    { who: 'Gull', text: 'Caw! The lamp is dark, Wren. The fleet comes tonight — and the rocks don\'t forgive.' },
    { who: 'Wren', text: 'I know, I know. Oil first, then the fuse box. The keeper drilled it into me.' },
    { who: 'Gull', text: 'Then stop chatting with a bird and fetch the oil can. It sits on the workbench, where it always sits.' },
  ],
  gullAfterOil: [
    { who: 'Gull', text: 'The wick drinks. Good. Now the switch — that brass key opens the fuse box. It hangs by the lamp.' },
    { who: 'Wren', text: 'Key, fuse box, switch. Then I strike the flint and we burn.' },
  ],
  gullAfterPower: [
    { who: 'Gull', text: 'The lamp hums! Strike the flint, Wren — strike it now, before the fleet rounds the point!' },
  ],
  gullLit: [
    { who: 'Gull', text: 'Caw! There she burns! The fleet will see her for miles. You did it, keeper.' },
  ],
  gullIdle: [
    { who: 'Gull', text: 'Caw. Hurry, Wren — the tide waits for no keeper.' },
  ],
  lampDry: [
    { who: 'Narrator', text: 'The wick is bone dry. It needs oil before it can burn.' },
  ],
  lampOiled: [
    { who: 'Wren', text: 'There. The wick drinks it up, dark and slow. Now it needs power — the fuse box, with the brass key.' },
  ],
  lampPowered: [
    { who: 'Wren', text: 'The lamp hums, warm as a held breath. One strike of the flint and she burns.' },
  ],
  lampNeedsPower: [
    { who: 'Wren', text: 'The wick is oiled, but the lamp is silent. It needs power — the fuse box, and the brass key.' },
  ],
  lampLit: [
    { who: 'Narrator', text: 'The flint catches. Light pours out of the lamp, up through the glass, and out across the black water.' },
  ],
  oilTaken: [
    { who: 'Wren', text: 'Oil can, full and heavy. Careful — one spill and I\'ll smell of lamp oil for a week.' },
  ],
  keyTaken: [
    { who: 'Wren', text: 'The brass key, warm from the lamp room. It fits the little lock on the fuse box.' },
  ],
  fuseLocked: [
    { who: 'Narrator', text: 'The fuse box is locked. A small brass lock — the key hangs on its hook by the lamp.' },
  ],
  fuseOpened: [
    { who: 'Wren', text: 'The lock gives. Inside: one big switch, waiting. The keeper always said — never touch it with wet hands.' },
  ],
  fusePowered: [
    { who: 'Narrator', text: 'The switch clunks home. Somewhere below, the generator clears its throat — and the lamp begins to hum.' },
  ],
  oilOnFuse: [
    { who: 'Wren', text: 'Oil in the electrics? The keeper would have my hide. The lamp drinks oil — the fuse box drinks a key.' },
  ],
  keyOnLamp: [
    { who: 'Wren', text: 'The key doesn\'t fit the lamp. It fits the fuse box — the little brass lock.' },
  ],
  keyOnGull: [
    { who: 'Wren', text: 'The gull eyes the key. It is not food. It is not even shiny enough.' },
  ],
  oilOnGull: [
    { who: 'Gull', text: 'Caw! Keep your oil, Wren. I eat fish, not lamp fuel.' },
  ],
  keyOnWindow: [
    { who: 'Wren', text: 'Nothing to unlock out there but the sea, and the sea keeps its own keys.' },
  ],
  oilOnWindow: [
    { who: 'Wren', text: 'Oil on the glass would only smear the view. The fleet needs to see the light, not my fingerprints.' },
  ],
  window: [
    { who: 'Narrator', text: 'Beyond the glass: black water, white rocks, and the festival fleet — three leagues off and closing.' },
  ],
  windowLit: [
    { who: 'Narrator', text: 'Beyond the glass: the fleet, turning safe around the rocks, every lantern lit in answer to ours.' },
  ],
  door: [
    { who: 'Wren', text: 'The stairs down to the keeper\'s quarters. Locked for the night — the lamp is up here.' },
  ],
  benchEmpty: [
    { who: 'Narrator', text: 'The bench holds rags, a spare wick, and the smell of lamp oil.' },
  ],
  hookEmpty: [
    { who: 'Narrator', text: 'The hook is empty. The key is in my satchel now.' },
  ],
  benchOil: [
    { who: 'Narrator', text: 'The workbench: rags, a spare wick, and the oil can, full and waiting.' },
  ],
  hookKey: [
    { who: 'Narrator', text: 'The brass key hangs on its hook, catching the lamplight that isn\'t there yet.' },
  ],
  useOilOnLamp: [
    { who: 'Narrator', text: 'Wren tips the can. The wick drinks, dark and slow, until it shines.' },
  ],
  useKeyOnFuse: [
    { who: 'Narrator', text: 'The key turns. The fuse box door swings open on its little brass hinges.' },
  ],
  win: [
    { who: 'Narrator', text: 'The light is back. The fleet passes the rocks, safe, and somewhere below, the gull approves.' },
  ],
};
