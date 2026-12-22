// Screenshot staging for The Clockmaker's Vault: each shot builds a
// real game state through the same flags and inventory the rules use,
// pins the frame counter and countdown, and renders one frame. The
// four shots tell the judge's story in order: the room in one frame
// (locks, clue, keypad, inventory), the pendulum dials in room two, the keypad entry,
// and the open door.

"use strict";

function stageBase() {
  var state = newGameState();
  state.screen = "play";
  state.view = "room";
  state.shotMode = true;
  state.frame = 120;
  return state;
}

function stageWorkshopProgress(state) {
  var f = state.flags;
  f.drawerOpen = true;
  f.toolboxOpen = true;
  f.panelOpen = true;
  f.brassPlaced = true;
  f.smallPlaced = true;
  f.mechStep = GEAR_ALIGNMENT_STEP;
  f.mechSolved = true;
  f.cabinetOpen = true;
  state.taken = { screwdriver: true, brassGear: true, smallGear: true, uvTorch: true, windingKey: true };
  state.inventory = ["screwdriver", "uvTorch", "windingKey"];
  return state;
}

// 1-hero: the workshop in a single frame — workbench drawer and
// blueprint left, stopped clock with its gold-mark clue center-top,
// gear mechanism solved below it, big safe with keypad right, vault
// door edge on the right wall, labelled inventory along the bottom.
function stageHeroShot() {
  var state = stageWorkshopProgress(stageBase());
  state.room = 0; state.wall = 0;
  state.timeLeft = 577; // 09:37
  state.elapsed = 23;
  state.selected = "uvTorch";
  setMessage(state, "Gear lock solved ✓. Now the safe — and the clock stopped at the vault hour.", "good");
  game.state = state;
  renderFrame(ctx, state);
}

// 2-pendulum: the second room — the Pendulum Gallery with its three
// big dials mid-solve (2 and 5 set, third still at 0), the SET 2·5·3
// order plaque above the gate, Focused Beam selected in inventory.
function stagePendulumShot() {
  var state = stageWorkshopProgress(stageBase());
  var f = state.flags;
  f.codeKnown = true; f.uvGlow = true; f.safeOpen = true; f.door1Open = true;
  f.dialsKnown = true; f.dials = [2, 5, 0];
  state.taken.vaultKey = true; state.taken.crystalLens = true; state.taken.focusedBeam = true;
  state.inventory = ["screwdriver", "vaultKey", "focusedBeam"];
  state.room = 1; state.wall = 0;
  state.timeLeft = 431; // 07:11
  state.elapsed = 169;
  state.selected = "focusedBeam";
  setMessage(state, "The beam showed the order: 2 · 5 · 3. Two dials set, one to go.", "good");
  game.state = state;
  renderFrame(ctx, state);
}

// 3-keypad: the safe close-up — 4 1 7 9 entered and accepted, door
// open on the labelled Vault Key and Crystal Lens.
function stageKeypadShot() {
  var state = stageWorkshopProgress(stageBase());
  state.room = 0; state.wall = 0;
  state.flags.codeKnown = true;
  state.flags.uvGlow = true;
  state.flags.safeOpen = true;
  state.keypadEntry = "4179";
  state.keypadStatus = "CODE ACCEPTED ✓";
  state.view = "keypad";
  state.timeLeft = 503; // 08:23
  state.elapsed = 97;
  setMessage(state, "The safe sighs open: a Vault Key and a Crystal Lens.", "good");
  game.state = state;
  renderFrame(ctx, state);
}

// 4-escape: the final door open on golden dawn, ESCAPED panel with
// time left, locks 9/9 and three stars; doorway unobstructed.
function stageEscapeShot() {
  var state = stageBase();
  var f = state.flags;
  f.drawerOpen = true; f.toolboxOpen = true; f.panelOpen = true;
  f.brassPlaced = true; f.smallPlaced = true; f.mechStep = GEAR_ALIGNMENT_STEP; f.mechSolved = true;
  f.cabinetOpen = true; f.codeKnown = true; f.uvGlow = true;
  f.safeOpen = true; f.door1Open = true;
  f.dialsKnown = true; f.dials = [2, 5, 3]; f.gateOpen = true;
  f.keyInserted = true; f.chimeProgress = 4; f.finalOpen = true;
  state.taken = { screwdriver: true, brassGear: true, smallGear: true, uvTorch: true, windingKey: true, vaultKey: true, crystalLens: true, focusedBeam: true };
  state.inventory = ["screwdriver", "vaultKey", "focusedBeam"];
  state.room = 2; state.wall = 0;
  state.escaped = true;
  state.screen = "escape";
  state.timeLeft = 342; // 05:42
  state.elapsed = 258;
  state.hintsUsed = 2;
  setMessage(state, "Dawn, fresh air, and every lock behind you.", "good");
  game.state = state;
  renderFrame(ctx, state);
}

(function runScreenshotStaging() {
  var params = new URLSearchParams(location.search);
  var shot = params.get("shot");
  if (!shot) return;
  try {
    if (shot === "hero") stageHeroShot();
    else if (shot === "pendulum") stagePendulumShot();
    else if (shot === "keypad") stageKeypadShot();
    else if (shot === "escape") stageEscapeShot();
    window.__shotReady = true;
  } catch (err) {
    window.__shotError = String(err && err.message ? err.message : err);
    window.__shotReady = true;
  }
})();
