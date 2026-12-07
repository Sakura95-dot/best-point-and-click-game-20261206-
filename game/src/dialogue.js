// Every line anyone says, and every line the game narrates. Old Bram remembers what
// Mara has done: his greeting changes once she finds his cat, once she finds the oil,
// and once the lantern is lit. Nothing here is copied from any other game.

/**
 * What Bram says when Mara talks to him. `flags` is the game's progress, so the
 * old keeper never forgets a favour already done.
 */
export function bramLine(flags) {
  if (flags.lit) return 'Bram: "There she burns! The ships will see us tonight, lass. You did it."';
  if (flags.catFound && !flags.flintGiven) {
    return 'Bram: "You found my Pip! Take my flint, lass — you’ve earned it."';
  }
  if (flags.catFound) return 'Bram: "Pip’s asleep by the fire. Strike that flint and light her up."';
  if (flags.oilFound) return 'Bram: "Good, you found the oil. Now — where has that cat of mine got to?"';
  if (flags.metBram) return 'Bram: "The lantern won’t light herself. Oil’s in the cupboard, if you can find it."';
  return 'Bram: "Storm’s coming, Mara. The great lantern must burn tonight — and I’m too old to climb for the oil."';
}

/** Narration when Mara looks at (clicks with nothing selected) a hotspot. */
export function lookLine(id, flags) {
  switch (id) {
    case 'door':
      return 'The storm door rattles in its frame. Best stay inside — the light matters more.';
    case 'fireplace':
      return 'The fire pops and crackles. Warmth, and the smell of woodsmoke.';
    case 'bram':
      return bramLine(flags);
    case 'lantern':
      if (flags.lit) return 'The great lantern burns bright and steady. The ships are safe tonight.';
      if (!flags.wickDry && !flags.oilFilled) return 'The great lantern is dark. Its wick is damp and its tank is empty.';
      if (!flags.wickDry) return 'The lantern’s tank is full, but the wick is still damp. It will never catch like this.';
      if (!flags.oilFilled) return 'The wick is dry now, but the tank is empty. It needs oil.';
      return 'Dry wick, full tank. All it needs now is a spark.';
    case 'curtain':
      if (flags.catFound) return 'The curtain hangs still. Pip is curled up asleep by the fire now.';
      return 'Something small is hiding behind the heavy curtain…';
    case 'window':
      if (flags.lit) return 'Through the window, the lighthouse beam sweeps the grey sea. The ships turn for home.';
      return 'Rain lashes the window. Out at sea, the ships are waiting for a light that isn’t there yet.';
    case 'cupboard':
      if (flags.oilFound) return 'The cupboard stands open, its shelf empty. The oil is in your satchel now.';
      return 'The cupboard door is stuck fast. Something heavy rattles inside when you tug it.';
    default:
      return '';
  }
}

/** What happens when Mara tries an inventory item on a hotspot. Returns the line to show. */
export function useLine(itemId, hotspotId, flags) {
  if (hotspotId === 'lantern') {
    if (itemId === 'rag') {
      if (flags.wickDry) return 'The wick is already dry.';
      return 'Mara dries the wick with the rag, wringing the damp out of it.';
    }
    if (itemId === 'oil') {
      if (flags.oilFilled) return 'The tank is already full of oil.';
      if (!flags.wickDry) return 'Not yet — the wick is soaked through. Dry it first, or the flame will drown.';
      return 'Mara pours the last of the oil into the tank. It glugs, golden and slow.';
    }
    if (itemId === 'flint') {
      if (!flags.wickDry) return 'Nothing to catch — the wick is still damp.';
      if (!flags.oilFilled) return 'A spark, and nothing to burn. The tank is empty.';
      return 'The flint strikes — and the great lantern catches, bright as sunrise!';
    }
  }
  if (hotspotId === 'fireplace' && itemId === 'rag') return 'The rag is already dry. The fire only warms your hands.';
  if (hotspotId === 'bram' && itemId === 'flint') return 'Bram chuckles. "Keep it, lass. You’ll need it more than I do."';
  if (hotspotId === 'bram') return 'Bram waves a hand. "The lantern, Mara. The lantern first."';
  if (hotspotId === 'curtain' && itemId === 'oil') return 'You won’t lure a cat out with lamp oil.';
  if (hotspotId === 'window') return 'Nothing to do here but watch the storm — and hurry.';
  return 'That won’t work here.';
}

/** The lines for the two story beats that hand Mara an item. */
export const STORY_LINES = {
  oilFound: 'The cupboard gives way — inside, the brass oil can, the last of the lamp oil!',
  catFound: 'Pip the cat leaps out from behind the curtain! Bram laughs: "There you are, you rascal!"',
  flintGiven: 'Bram presses his flint into your hand. "Strike true, lass. The ships are counting on us."',
  lit: 'The great lantern blazes to life, and its beam sweeps out across the storm sea!',
};

export const WIN_TITLE = 'The light is lit.';
export const WIN_LINE = 'The beam turns over the grey sea, and the ships turn for home. Mara did it — the light is lit, and the night is safe.';
export const TITLE_LINE = 'Mara and the Last Lantern — a small tale of one storm, one cat, and one light.';
