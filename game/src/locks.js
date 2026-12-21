// Lock and puzzle logic for The Clockmaker's Vault: every clickable
// thing in the three rooms funnels through applyHotspot / applyKeypad /
// applyChime here, so the browser UI and the automated playthrough test
// drive exactly the same rules. Functions return { sound, progress }
// and write feedback into state.message; nothing here touches the DOM.

"use strict";

function applyHotspot(state, id) {
  var f = state.flags;
  var sel = state.selected;
  switch (id) {
    case "turnEast":
      state.wall = 1;
      return { sound: "turn" };
    case "windowSide": case "windowWest": case "windowGallery":
      setMessage(state, "Moonlight on the rooftops. The window is painted shut.");
      return { sound: "click" };
    case "drawer":
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        setMessage(state, "The drawer slides open. A Screwdriver lies inside.", "good");
        markProgress(state, null);
        return { sound: "clunk", progress: true };
      }
      if (!state.taken.screwdriver) {
        inventoryAdd(state, "screwdriver");
        setMessage(state, "You took the Screwdriver.", "good");
        markProgress(state, "FOUND: SCREWDRIVER");
        return { sound: "take", progress: true };
      }
      setMessage(state, "The drawer is empty now.");
      return { sound: "click" };
    case "toolbox":
      if (!f.toolboxOpen) {
        f.toolboxOpen = true;
        setMessage(state, "The toolbox lid creaks up. A Brass Gear gleams inside.", "good");
        markProgress(state, null);
        return { sound: "clunk", progress: true };
      }
      if (!state.taken.brassGear) {
        inventoryAdd(state, "brassGear");
        setMessage(state, "You took the Brass Gear.", "good");
        markProgress(state, "FOUND: BRASS GEAR");
        return { sound: "take", progress: true };
      }
      setMessage(state, "Only oil stains and old screws remain.");
      return { sound: "click" };
    case "clock":
      setMessage(state, f.codeKnown
        ? "Four gold marks: 4, 1, 7, 9 — the vault hour."
        : "The clock stopped long ago. Four gold marks glint at 4, 1, 7 and 9... a clue in plain sight?");
      return { sound: "tick" };
    case "blueprint":
      if (sel === "uvTorch") {
        f.codeKnown = true;
        f.uvGlow = true;
        state.view = "note";
        state.noteId = "blueprintUv";
        setMessage(state, "Under UV light the blueprint blazes: 4 · 1 · 7 · 9.", "good");
        markProgress(state, "VAULT CODE FOUND");
        return { sound: "uv", progress: true };
      }
      state.view = "note";
      state.noteId = f.codeKnown ? "blueprintUv" : "blueprint";
      return { sound: "paper" };
    case "clockPanel":
      if (f.panelOpen) {
        setMessage(state, "The panel hangs open. The clock's heart is bare.");
        return { sound: "click" };
      }
      if (sel === "screwdriver") {
        f.panelOpen = true;
        setMessage(state, "Four screws out. Inside: a Small Gear and a note.", "good");
        markProgress(state, "LOCK SOLVED: CLOCK PANEL ✓");
        return { sound: "clunk", progress: true };
      }
      setMessage(state, "Four screws hold the panel. A screwdriver would help.", "warn");
      return { sound: "error" };
    case "takeSmallGear":
      inventoryAdd(state, "smallGear");
      setMessage(state, "You took the Small Gear.", "good");
      markProgress(state, "FOUND: SMALL GEAR");
      return { sound: "take", progress: true };
    case "readNote":
      state.view = "note"; state.noteId = "panelNote";
      return { sound: "paper" };
    case "mechanism": {
      if (f.mechSolved) {
        setMessage(state, "The gears turn sweetly now. Somewhere, a cabinet latch released.");
        return { sound: "ratchet" };
      }
      if (sel === "brassGear" && !f.brassPlaced) {
        f.brassPlaced = true;
        inventoryRemove(state, "brassGear");
        setMessage(state, "The Brass Gear seats onto its axle.", "good");
        markProgress(state, null);
        return { sound: "clunk", progress: true };
      }
      if (sel === "smallGear" && !f.smallPlaced) {
        f.smallPlaced = true;
        inventoryRemove(state, "smallGear");
        setMessage(state, "The Small Gear meshes with a soft click.", "good");
        markProgress(state, null);
        return { sound: "clunk", progress: true };
      }
      if (!f.brassPlaced || !f.smallPlaced) {
        setMessage(state, "Two empty axles. The mechanism needs a Brass Gear and a Small Gear.", "warn");
        return { sound: "error" };
      }
      f.mechStep++;
      if (f.mechStep % 4 === GEAR_ALIGNMENT_STEP) {
        f.mechSolved = true;
        setMessage(state, "The marks meet — CLUNK! A cabinet latch releases on the west wall.", "good");
        markProgress(state, "LOCK SOLVED: GEAR MECHANISM ✓");
        return { sound: "success", progress: true };
      }
      var stepsToAlign = (GEAR_ALIGNMENT_STEP - (f.mechStep % 4) + 4) % 4;
      setMessage(state, stepsToAlign === 1
        ? "So close — one more turn and the marks will meet."
        : "The gears turn... the marks have not met yet.");
      return { sound: "ratchet" };
    }
    case "cabinet":
      if (f.cabinetOpen) {
        setMessage(state, "The cabinet stands open, smelling of cedar and oil.");
        return { sound: "click" };
      }
      if (!f.mechSolved) {
        setMessage(state, "Locked. Something mechanical holds it shut — gears, somewhere.", "warn");
        return { sound: "error" };
      }
      f.cabinetOpen = true;
      setMessage(state, "The cabinet swings open: a UV Torch and a Winding Key.", "good");
      markProgress(state, "LOCK SOLVED: CABINET ✓");
      return { sound: "success", progress: true };
    case "takeUvTorch":
      inventoryAdd(state, "uvTorch");
      setMessage(state, "You took the UV Torch.", "good");
      markProgress(state, "FOUND: UV TORCH");
      return { sound: "take", progress: true };
    case "takeWindingKey":
      inventoryAdd(state, "windingKey");
      setMessage(state, "You took the Winding Key.", "good");
      markProgress(state, "FOUND: WINDING KEY");
      return { sound: "take", progress: true };
    case "safe":
      state.view = "keypad";
      if (f.safeOpen) state.keypadStatus = "CODE ACCEPTED ✓";
      return { sound: "click" };
    case "door1":
      if (f.door1Open) {
        state.room = 1; state.wall = 0;
        setMessage(state, "You step into the Pendulum Gallery. Three great dials watch you.", "good");
        markProgress(state, null);
        return { sound: "door", progress: true };
      }
      if (sel === "vaultKey") {
        f.door1Open = true;
        setMessage(state, "The Vault Key turns with a deep clunk. The door is unlocked.", "good");
        markProgress(state, "LOCK SOLVED: VAULT DOOR ✓");
        return { sound: "success", progress: true };
      }
      setMessage(state, "Locked. A heavy keyhole waits for a heavy key.", "warn");
      return { sound: "error" };
    case "keyRack":
      setMessage(state, "Empty hooks. The clockmaker trusted no spare keys.");
      return { sound: "click" };
    case "doorPlaque":
      state.view = "note"; state.noteId = "plaque";
      return { sound: "paper" };
    case "workbench":
      setMessage(state, "Oil, filings, and a half-mended escapement. Nothing to take.");
      return { sound: "click" };
    case "rug":
      setMessage(state, "Dust. No key under the rug — you check twice anyway.");
      return { sound: "click" };
    case "darkPanel":
      if (f.dialsKnown) {
        setMessage(state, "The panel still glows: 2 · 5 · 3.");
        return { sound: "click" };
      }
      if (sel === "focusedBeam") {
        f.dialsKnown = true;
        setMessage(state, "The focused beam wakes the panel: 2 · 5 · 3.", "good");
        markProgress(state, "LOCK SOLVED: DARK PANEL ✓");
        return { sound: "success", progress: true };
      }
      if (sel === "uvTorch") {
        setMessage(state, "The UV light is too weak and wide. Focus it with a lens.", "warn");
        return { sound: "error" };
      }
      setMessage(state, "A panel of smoked glass. Something is written inside it.", "warn");
      return { sound: "error" };
    case "beamPlaque":
      state.view = "note"; state.noteId = "beamPlaque";
      return { sound: "paper" };
    case "dial0": case "dial1": case "dial2": {
      var idx = Number(id.slice(4));
      if (f.gateOpen) {
        setMessage(state, "The dials rest at 2 · 5 · 3. The gate stands open.");
        return { sound: "tick" };
      }
      f.dials[idx] = (f.dials[idx] + 1) % 10;
      if (f.dials[0] === DIAL_CODE[0] && f.dials[1] === DIAL_CODE[1] && f.dials[2] === DIAL_CODE[2]) {
        f.gateOpen = true;
        setMessage(state, "2 · 5 · 3 — the pendulums bow together and the gate swings open!", "good");
        markProgress(state, "LOCK SOLVED: PENDULUM DIALS ✓");
        return { sound: "success", progress: true };
      }
      setMessage(state, "Dial " + (idx + 1) + " clicks to " + f.dials[idx] + ".");
      return { sound: "dial" };
    }
    case "gate":
      if (f.gateOpen) {
        state.room = 2; state.wall = 0;
        setMessage(state, "The Vault Core. One last door, four chime gears, and dawn coming.", "good");
        markProgress(state, "LOCK SOLVED: GALLERY GATE ✓");
        return { sound: "door", progress: true };
      }
      setMessage(state, "The gate is barred. Three pendulum dials guard it.", "warn");
      return { sound: "error" };
    case "portrait":
      setMessage(state, "Master Clockmaker Marlow, 1897. His painted eyes follow the dials.");
      return { sound: "click" };
    case "metronome":
      setMessage(state, "Tick. Tock. It keeps perfect time — unlike everything else here.");
      return { sound: "tick" };
    case "bellPedestal":
      setMessage(state, "A hand bell, polished bright. Ringing it changes nothing.");
      return { sound: "chime" };
    case "noteBoard":
      state.view = "note"; state.noteId = "board";
      return { sound: "paper" };
    case "chimeBells":
      setMessage(state, "Four little bells, tuned to the chime gears in the Core.");
      return { sound: "chime" };
    case "keySlot":
      if (f.keyInserted) {
        setMessage(state, "The Winding Key sits wound and ready.");
        return { sound: "click" };
      }
      if (sel === "windingKey") {
        f.keyInserted = true;
        inventoryRemove(state, "windingKey");
        setMessage(state, "You wind the key three turns. The chime gears wake, humming.", "good");
        markProgress(state, "FINAL LOCK WOUND");
        return { sound: "ratchet", progress: true };
      }
      setMessage(state, "An empty key slot. The final lock needs winding.", "warn");
      return { sound: "error" };
    case "listen":
      if (!f.keyInserted) {
        setMessage(state, "Silence. Wind the lock first, then listen.", "warn");
        return { sound: "error" };
      }
      state.chimeQueue = CHIME_SEQUENCE.slice();
      state.chimeQueueTimer = 0;
      f.heardChime = true;
      setMessage(state, "Listen: the gears ring 3 · 1 · 4 · 2. The order stays written under the door.");
      return { sound: "click" };
    case "chime0": case "chime1": case "chime2": case "chime3": {
      var gear = Number(id.slice(5)) + 1;
      if (!f.keyInserted) {
        setMessage(state, "The gear will not turn. Wind the lock first.", "warn");
        return { sound: "error" };
      }
      if (f.finalOpen) {
        setMessage(state, "The tune is done. The way out is open.");
        return { sound: "chime" };
      }
      state.chimeFlash = gear - 1;
      state.chimeFlashFrames = 18;
      if (gear === CHIME_SEQUENCE[f.chimeProgress]) {
        f.chimeProgress++;
        if (f.chimeProgress >= CHIME_SEQUENCE.length) {
          f.finalOpen = true;
          setMessage(state, "The last note rings true — the final door opens on golden dawn!", "good");
          markProgress(state, "FINAL LOCK SOLVED ✓");
          return { sound: "fanfare", progress: true };
        }
        setMessage(state, "Note " + f.chimeProgress + " of 4 rings true...");
        return { sound: "note" + gear };
      }
      f.chimeProgress = 0;
      setMessage(state, "A sour clang. The tune resets — press LISTEN and try again.", "warn");
      return { sound: "error" };
    }
    case "finalDoor":
      if (f.finalOpen) {
        state.escaped = true;
        state.screen = "escape";
        return { sound: "fanfare", progress: true };
      }
      setMessage(state, "Sealed by four chime gears. It opens for the right tune only.", "warn");
      return { sound: "error" };
    case "treasure":
      setMessage(state, "Gold gears and jeweled movements. Not the way out. Focus.");
      return { sound: "click" };
    case "vaultHeart":
      setMessage(state, "The Vault Heart beats once a second. It sounds... hopeful.");
      return { sound: "tick" };
    case "dawnWindow":
      setMessage(state, "Dawn is coming. The vault opens at sunrise — one way or another.");
      return { sound: "click" };
    default:
      return { sound: "click" };
  }
}

// Safe keypad: digits accumulate; ENTER checks the 4-digit vault code.
function applyKeypad(state, key) {
  var f = state.flags;
  if (f.safeOpen) {
    if (key === "takeVaultKey" && !state.taken.vaultKey) {
      inventoryAdd(state, "vaultKey");
      setMessage(state, "You took the Vault Key.", "good");
      markProgress(state, "FOUND: VAULT KEY");
      return { sound: "take", progress: true };
    }
    if (key === "takeCrystalLens" && !state.taken.crystalLens) {
      inventoryAdd(state, "crystalLens");
      setMessage(state, "You took the Crystal Lens.", "good");
      markProgress(state, "FOUND: CRYSTAL LENS");
      return { sound: "take", progress: true };
    }
    return { sound: "click" };
  }
  if (key === "CLEAR") {
    state.keypadEntry = "";
    state.keypadStatus = "ENTER THE 4-DIGIT CODE";
    return { sound: "click" };
  }
  if (key === "ENTER") {
    if (state.keypadEntry === VAULT_CODE) {
      f.safeOpen = true;
      state.keypadStatus = "CODE ACCEPTED ✓";
      setMessage(state, "The safe sighs open: a Vault Key and a Crystal Lens.", "good");
      markProgress(state, "LOCK SOLVED: VAULT SAFE ✓");
      return { sound: "success", progress: true };
    }
    state.keypadEntry = "";
    state.keypadStatus = "WRONG CODE — TRY AGAIN";
    setMessage(state, "A harsh buzz. Wrong code.", "warn");
    return { sound: "error" };
  }
  if (/^[0-9]$/.test(key) && state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    return { sound: "dial" };
  }
  return { sound: "click" };
}

// Hint button: reveal the next tier for the current objective.
function applyHint(state) {
  var objective = currentObjective(state);
  if (state.hintObjective !== objective.id) {
    state.hintObjective = objective.id;
    state.hintTier = 0;
  }
  if (state.hintTier < 3) {
    state.hintTier++;
    state.hintsUsed++;
  }
  state.view = "hint";
  return { sound: "paper" };
}

function turnWall(state, dir) {
  state.wall = (state.wall + dir + 4) % 4;
  return { sound: "turn" };
}
