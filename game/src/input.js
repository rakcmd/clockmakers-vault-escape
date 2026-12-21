// Input for The Clockmaker's Vault: mouse, touch and keyboard.
// Clicks are routed by screen/view — HUD buttons first, then the
// inventory bar, then the active view's buttons, then room hotspots.
// The safe keypad also accepts physical digit keys.

"use strict";

function canvasPoint(canvas, event) {
  var rect = canvas.getBoundingClientRect();
  var clientX = event.touches ? event.touches[0].clientX : event.clientX;
  var clientY = event.touches ? event.touches[0].clientY : event.clientY;
  return {
    x: (clientX - rect.left) * (VIEW_W / rect.width),
    y: (clientY - rect.top) * (VIEW_H / rect.height)
  };
}

function handlePointer(game, x, y) {
  var state = game.state;
  ensureAudio();
  // HUD buttons work on every screen except the title.
  if (state.screen !== "title") {
    for (var i = 0; i < HUD_BUTTONS.length; i++) {
      var b = HUD_BUTTONS[i];
      if (rectContains(b.rect, x, y)) {
        if (b.id === "hint" && state.screen === "play") {
          playSound(applyHint(state).sound, state);
        } else if (b.id === "sound") {
          state.muted = !state.muted;
          setMessage(state, state.muted ? "Sound off." : "Sound on.");
          playSound("click", state);
        } else if (b.id === "pause" && state.screen === "play") {
          state.view = state.view === "paused" ? "room" : "paused";
          playSound("click", state);
        }
        return;
      }
    }
  }
  if (state.screen === "title") {
    if (rectContains(TITLE_START_RECT, x, y)) startGame(game);
    return;
  }
  if (state.screen === "escape") {
    if (rectContains(ESCAPE_AGAIN_RECT, x, y)) startGame(game);
    return;
  }
  // inventory bar
  if (y >= ROOM_BOTTOM) {
    for (var s = 0; s < state.inventory.length; s++) {
      if (rectContains(inventorySlotRect(s), x, y)) {
        playSound(clickInventoryItem(state, state.inventory[s]).sound, state);
        return;
      }
    }
    return;
  }
  if (state.view === "keypad") {
    if (rectContains(KEYPAD_BACK_RECT, x, y)) {
      state.view = "room";
      playSound("click", state);
      return;
    }
    if (state.flags.safeOpen) {
      if (rectContains(KEYPAD_TAKE_KEY_RECT, x, y)) { playSound(applyKeypad(state, "takeVaultKey").sound, state); return; }
      if (rectContains(KEYPAD_TAKE_LENS_RECT, x, y)) { playSound(applyKeypad(state, "takeCrystalLens").sound, state); return; }
    }
    var rects = keypadButtonRects();
    for (var k = 0; k < rects.length; k++) {
      if (rectContains(rects[k].rect, x, y)) {
        playSound(applyKeypad(state, rects[k].key).sound, state);
        return;
      }
    }
    return;
  }
  if (state.view === "note") {
    if (rectContains(NOTE_CLOSE_RECT, x, y)) { state.view = "room"; playSound("click", state); }
    return;
  }
  if (state.view === "hint") {
    if (rectContains(HINT_MORE_RECT, x, y)) playSound(applyHint(state).sound, state);
    else if (rectContains(HINT_CLOSE_RECT, x, y)) { state.view = "room"; playSound("click", state); }
    return;
  }
  if (state.view === "paused") {
    for (var p = 0; p < PAUSE_RECTS.length; p++) {
      if (rectContains(PAUSE_RECTS[p].rect, x, y)) {
        if (PAUSE_RECTS[p].id === "resume") state.view = "room";
        else if (PAUSE_RECTS[p].id === "restart") startGame(game);
        else if (PAUSE_RECTS[p].id === "help") state.view = "help";
        playSound("click", state);
        return;
      }
    }
    return;
  }
  if (state.view === "help") {
    if (rectContains(HELP_CLOSE_RECT, x, y)) { state.view = "paused"; playSound("click", state); }
    return;
  }
  if (state.view === "timeup") {
    if (rectContains(TIMEUP_BUTTON_RECT, x, y)) {
      state.timeLeft += 180;
      state.timeUps++;
      state.view = "room";
      setMessage(state, "Three more minutes. The locks you solved stay solved.", "good");
      playSound("success", state);
    }
    return;
  }
  // room view: turn arrows, then hotspots (last drawn wins)
  if (Math.hypot(x - 22, y - 222) <= 20) { playSound(turnWall(state, -1).sound, state); return; }
  if (Math.hypot(x - 1258, y - 222) <= 20) { playSound(turnWall(state, 1).sound, state); return; }
  var spots = getHotspots(state);
  for (var h = spots.length - 1; h >= 0; h--) {
    if (rectContains(spots[h].rect, x, y)) {
      playSound(applyHotspot(state, spots[h].id).sound, state);
      return;
    }
  }
}

function handleHover(game, x, y) {
  var state = game.state;
  state.hoverId = null;
  if (state.screen !== "play" || state.view !== "room") return;
  var spots = getHotspots(state);
  for (var h = spots.length - 1; h >= 0; h--) {
    if (rectContains(spots[h].rect, x, y)) {
      state.hoverId = spots[h].id;
      state.hoverLabel = spots[h].label;
      return;
    }
  }
}

function handleKey(game, event) {
  var state = game.state;
  var key = event.key;
  if (state.screen === "title") {
    if (key === "Enter" || key === " ") startGame(game);
    return;
  }
  if (state.screen === "escape") {
    if (key === "Enter" || key === " ") startGame(game);
    return;
  }
  if (state.view === "keypad") {
    if (/^[0-9]$/.test(key)) { playSound(applyKeypad(state, key).sound, state); return; }
    if (key === "Enter") { playSound(applyKeypad(state, "ENTER").sound, state); return; }
    if (key === "Backspace") {
      state.keypadEntry = state.keypadEntry.slice(0, -1);
      playSound("click", state);
      return;
    }
    if (key === "Escape") { state.view = "room"; return; }
    return;
  }
  if (key === "Escape") {
    if (state.view === "note" || state.view === "hint" || state.view === "help") state.view = "room";
    else if (state.view === "paused") state.view = "room";
    return;
  }
  if (state.view !== "room") return;
  if (key === "a" || key === "A" || key === "ArrowLeft") playSound(turnWall(state, -1).sound, state);
  else if (key === "d" || key === "D" || key === "ArrowRight") playSound(turnWall(state, 1).sound, state);
  else if (key === "h" || key === "H") playSound(applyHint(state).sound, state);
  else if (key === "p" || key === "P") { state.view = "paused"; playSound("click", state); }
  else if (key === "m" || key === "M") { state.muted = !state.muted; }
  else if (/^[1-6]$/.test(key)) {
    var idx = Number(key) - 1;
    if (state.inventory[idx]) playSound(clickInventoryItem(state, state.inventory[idx]).sound, state);
  }
}
