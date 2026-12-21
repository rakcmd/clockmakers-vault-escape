// Heads-up display for The Clockmaker's Vault: the top bar (time,
// objective, locks), the labelled inventory bar, message line, and the
// note / hint / title / pause / time-up / escape panels. All text is
// English and sized to stay readable when shrunk.

"use strict";

var HUD_BUTTONS = [
  { id: "hint", label: "HINT", rect: { x: 1016, y: 7, w: 76, h: 32 } },
  { id: "sound", label: "SOUND", rect: { x: 1100, y: 7, w: 76, h: 32 } },
  { id: "pause", label: "PAUSE", rect: { x: 1184, y: 7, w: 88, h: 32 } }
];

function drawTopHud(ctx, state) {
  ctx.fillStyle = "#10141c";
  ctx.fillRect(0, 0, VIEW_W, ROOM_TOP);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, ROOM_TOP); ctx.lineTo(VIEW_W, ROOM_TOP); ctx.stroke();
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("THE CLOCKMAKER'S VAULT", 14, 29);
  // countdown
  var urgent = state.timeLeft <= 60 && state.screen === "play";
  ctx.fillStyle = urgent ? "#ff8a7a" : "#aee6ff";
  ctx.font = "bold 20px monospace"; ctx.textAlign = "left";
  ctx.fillText("TIME " + formatClock(state.timeLeft), 330, 30);
  // locks counter
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 15px Arial";
  ctx.fillText("LOCKS " + locksSolved(state) + "/" + TOTAL_LOCKS, 500, 29);
  // objective
  var objective = currentObjective(state);
  ctx.fillStyle = "#e8d9ae"; ctx.font = "bold 14px Arial";
  ctx.fillText("OBJECTIVE: " + objective.text, 612, 29);
  // buttons
  for (var i = 0; i < HUD_BUTTONS.length; i++) {
    var b = HUD_BUTTONS[i];
    var glow = b.id === "hint" && state.screen === "play" && state.elapsed - state.lastProgressElapsed > 45;
    ctx.fillStyle = glow ? "#6b5a1c" : "#232b38";
    ctx.fillRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h);
    ctx.strokeStyle = glow ? "#ffd678" : "#4a5568"; ctx.lineWidth = 1.5;
    ctx.strokeRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h);
    ctx.fillStyle = "#eef3f8"; ctx.font = "bold 13px Arial"; ctx.textAlign = "center";
    var label = b.id === "sound" ? (state.muted ? "MUTED" : "SOUND") : b.label;
    ctx.fillText(label, b.rect.x + b.rect.w / 2, b.rect.y + 21);
  }
}

function drawInventoryBar(ctx, state) {
  ctx.fillStyle = "#10141c";
  ctx.fillRect(0, ROOM_BOTTOM, VIEW_W, VIEW_H - ROOM_BOTTOM);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, ROOM_BOTTOM); ctx.lineTo(VIEW_W, ROOM_BOTTOM); ctx.stroke();
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 14px Arial"; ctx.textAlign = "left";
  ctx.fillText("INVENTORY", 14, 424);
  ctx.fillStyle = "#8fa3b8"; ctx.font = "11px Arial";
  ctx.fillText("Click an item, then a hotspot.", 14, 442);
  ctx.fillText("Click a second item to combine.", 14, 458);
  for (var i = 0; i < INVENTORY_SLOTS; i++) {
    var r = inventorySlotRect(i);
    var itemId = state.inventory[i];
    var selected = itemId && state.selected === itemId;
    ctx.fillStyle = selected ? "#3a3220" : "#1a212e";
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? "#ffd678" : "#39414d";
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    if (itemId) {
      drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + 26, 38);
      ctx.fillStyle = selected ? "#ffd678" : "#d8e2ec";
      ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
      ctx.fillText(ITEM_INFO[itemId].name.toUpperCase(), r.x + r.w / 2, r.y + 60);
      if (selected) {
        ctx.fillStyle = "#ffd678"; ctx.font = "bold 9px Arial";
        ctx.fillText("SELECTED", r.x + r.w / 2, r.y + 12);
      }
    } else {
      ctx.fillStyle = "#39414d"; ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
      ctx.fillText("—", r.x + r.w / 2, r.y + 40);
    }
  }
  // message line, right of the slots
  var msgX = 1012;
  ctx.fillStyle = "#141a24";
  ctx.fillRect(msgX, 404, 254, 70);
  ctx.strokeStyle = "#39414d"; ctx.lineWidth = 1;
  ctx.strokeRect(msgX, 404, 254, 70);
  ctx.fillStyle = state.messageKind === "warn" ? "#ffb0a0" : (state.messageKind === "good" ? "#a8f0bc" : "#d8e2ec");
  ctx.font = "12px Arial"; ctx.textAlign = "left";
  wrapText(ctx, state.message || "Click things. Turn with ◀ ▶ or A / D.", msgX + 10, 422, 234, 15, 3);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  var words = String(text).split(" ");
  var line = "", lines = 0;
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      if (lines >= maxLines) return;
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineHeight);
}

function drawNotePanel(ctx, state) {
  var note = NOTES[state.noteId] || NOTES.blueprint;
  ctx.fillStyle = "rgba(6,8,12,0.72)";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  var p = { x: 330, y: 84, w: 620, h: 280 };
  ctx.fillStyle = "#f0e4c4"; ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#8a6d3a"; ctx.lineWidth = 3; ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#3a2c14"; ctx.font = "bold 21px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText(note.title, p.x + p.w / 2, p.y + 48);
  ctx.font = "17px Georgia, serif";
  for (var i = 0; i < note.lines.length; i++) {
    ctx.fillText(note.lines[i], p.x + p.w / 2, p.y + 100 + i * 30);
  }
  if (state.noteId === "blueprintUv") {
    ctx.fillStyle = "#7a4ae0"; ctx.font = "bold 44px Arial";
    ctx.fillText("4 · 1 · 7 · 9", p.x + p.w / 2, p.y + 212);
  }
  var btn = { x: p.x + p.w / 2 - 90, y: p.y + p.h - 54, w: 180, h: 38 };
  ctx.fillStyle = "#39414d"; ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 15px Arial";
  ctx.fillText("CLOSE", btn.x + btn.w / 2, btn.y + 25);
}

var NOTE_CLOSE_RECT = { x: 550, y: 310, w: 180, h: 38 };

function drawHintPanel(ctx, state) {
  ctx.fillStyle = "rgba(6,8,12,0.72)";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  var p = { x: 800, y: 66, w: 440, h: 300 };
  ctx.fillStyle = "#1d242f"; ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 2.5; ctx.strokeRect(p.x, p.y, p.w, p.h);
  var objective = currentObjective(state);
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 19px Arial"; ctx.textAlign = "left";
  ctx.fillText("HINT", p.x + 22, p.y + 36);
  ctx.font = "bold 13px Arial"; ctx.fillStyle = "#8fa3b8";
  ctx.fillText("Objective: " + objective.text + "  ·  tier " + state.hintTier + "/3  ·  hints used: " + state.hintsUsed, p.x + 22, p.y + 60);
  var tiers = HINTS[objective.id] || ["Look closer.", "Look closer still.", "Try everything once."];
  ctx.font = "15px Arial";
  for (var i = 0; i < state.hintTier; i++) {
    ctx.fillStyle = i === state.hintTier - 1 ? "#eef3f8" : "#9fb2c4";
    ctx.fillText((i + 1) + ".", p.x + 22, p.y + 96 + i * 52);
    wrapText(ctx, tiers[i], p.x + 48, p.y + 96 + i * 52, p.w - 70, 19, 2);
  }
  var more = { x: p.x + 22, y: p.y + p.h - 56, w: 190, h: 38 };
  var close = { x: p.x + p.w - 212, y: p.y + p.h - 56, w: 190, h: 38 };
  ctx.fillStyle = state.hintTier < 3 ? "#2e6b3e" : "#39414d";
  ctx.fillRect(more.x, more.y, more.w, more.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 14px Arial"; ctx.textAlign = "center";
  ctx.fillText(state.hintTier < 3 ? "STRONGER HINT" : "FULL HINT SHOWN", more.x + more.w / 2, more.y + 24);
  ctx.fillStyle = "#39414d"; ctx.fillRect(close.x, close.y, close.w, close.h);
  ctx.fillStyle = "#eef3f8";
  ctx.fillText("CLOSE", close.x + close.w / 2, close.y + 24);
}

var HINT_MORE_RECT = { x: 822, y: 310, w: 190, h: 38 };
var HINT_CLOSE_RECT = { x: 1028, y: 310, w: 190, h: 38 };

function drawTitleScreen(ctx, state) {
  var backdrop = newGameState();
  backdrop.flags.brassPlaced = true;
  backdrop.flags.smallPlaced = true;
  backdrop.flags.mechSolved = true;
  backdrop.frame = state.frame;
  drawWorkshopNorth(ctx, backdrop);
  ctx.fillStyle = "rgba(6,8,14,0.62)";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  var p = { x: 300, y: 76, w: 680, h: 292 };
  ctx.fillStyle = "rgba(16,20,28,0.94)"; ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 2.5; ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 36px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("THE CLOCKMAKER'S VAULT", 640, p.y + 58);
  ctx.fillStyle = "#d8e2ec"; ctx.font = "16px Arial";
  ctx.fillText("Locked in at midnight. Three rooms, nine locks, ten minutes.", 640, p.y + 90);
  ctx.font = "14px Arial"; ctx.fillStyle = "#9fb2c4";
  ctx.fillText("Click hotspots · turn with ◀ ▶ or A / D · select items to use them", 640, p.y + 122);
  ctx.fillText("Combine items in the inventory · HINT button when you stall", 640, p.y + 144);
  ctx.fillText("The clock stopped at the vault hour. The clue is in plain sight.", 640, p.y + 166);
  var btn = { x: 540, y: p.y + 192, w: 200, h: 48 };
  ctx.fillStyle = "#2e6b3e"; ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.strokeStyle = "#7be495"; ctx.lineWidth = 2; ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 20px Arial";
  ctx.fillText("▶  START", 640, btn.y + 31);
  ctx.fillStyle = "#8fa3b8"; ctx.font = "12px Arial";
  ctx.fillText("Keyboard, mouse and touch · plays fully offline", 640, btn.y + 72);
}

var TITLE_START_RECT = { x: 540, y: 268, w: 200, h: 48 };

function drawPausePanel(ctx, state) {
  ctx.fillStyle = "rgba(6,8,12,0.78)";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  var p = { x: 440, y: 96, w: 400, h: 250 };
  ctx.fillStyle = "#1d242f"; ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 2.5; ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 26px Arial"; ctx.textAlign = "center";
  ctx.fillText("PAUSED", 640, p.y + 48);
  ctx.fillStyle = "#d8e2ec"; ctx.font = "14px Arial";
  ctx.fillText("Time left " + formatClock(state.timeLeft) + " · Locks " + locksSolved(state) + "/" + TOTAL_LOCKS + " · Hints used " + state.hintsUsed, 640, p.y + 78);
  var labels = ["RESUME", "RESTART", "HOW TO PLAY"];
  for (var i = 0; i < 3; i++) {
    var r = { x: 540, y: p.y + 100 + i * 50, w: 200, h: 40 };
    ctx.fillStyle = i === 0 ? "#2e6b3e" : "#39414d";
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = "#eef3f8"; ctx.font = "bold 15px Arial";
    ctx.fillText(labels[i], 640, r.y + 26);
  }
}

var PAUSE_RECTS = [
  { id: "resume", rect: { x: 540, y: 196, w: 200, h: 40 } },
  { id: "restart", rect: { x: 540, y: 246, w: 200, h: 40 } },
  { id: "help", rect: { x: 540, y: 296, w: 200, h: 40 } }
];

function drawHelpPanel(ctx, state) {
  ctx.fillStyle = "rgba(6,8,12,0.85)";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  var p = { x: 290, y: 70, w: 700, h: 310 };
  ctx.fillStyle = "#1d242f"; ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 2.5; ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 22px Arial"; ctx.textAlign = "center";
  ctx.fillText("HOW TO PLAY", 640, p.y + 40);
  ctx.fillStyle = "#d8e2ec"; ctx.font = "15px Arial"; ctx.textAlign = "left";
  var lines = [
    "• Click (or tap) hotspots to search, take and use things.",
    "• Turn between the four walls with ◀ ▶, A / D or the arrow keys.",
    "• Click an inventory item to select it, then click where to use it.",
    "• Click a second inventory item to COMBINE the two (lens + torch!).",
    "• The safe keypad takes clicks or your keyboard's digit keys.",
    "• Stuck? The HINT button gives stronger hints in three tiers.",
    "• You have 10:00. At zero the vault grants +3:00 — locks stay solved.",
    "• Ring the final chime gears in the order LISTEN plays. Watch the flashes."
  ];
  for (var i = 0; i < lines.length; i++) ctx.fillText(lines[i], p.x + 40, p.y + 80 + i * 26);
  var btn = { x: 550, y: p.y + p.h - 52, w: 180, h: 38 };
  ctx.fillStyle = "#39414d"; ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 15px Arial"; ctx.textAlign = "center";
  ctx.fillText("CLOSE", 640, btn.y + 25);
}

var HELP_CLOSE_RECT = { x: 550, y: 328, w: 180, h: 38 };

function drawTimeupPanel(ctx, state) {
  ctx.fillStyle = "rgba(10,6,6,0.8)";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  var p = { x: 390, y: 110, w: 500, h: 220 };
  ctx.fillStyle = "#241a1a"; ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#e06c5a"; ctx.lineWidth = 2.5; ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#ffb0a0"; ctx.font = "bold 30px Arial"; ctx.textAlign = "center";
  ctx.fillText("TIME IS UP", 640, p.y + 54);
  ctx.fillStyle = "#e8d9ae"; ctx.font = "15px Arial";
  ctx.fillText("The vault resets its clock. Your solved locks stay solved.", 640, p.y + 88);
  ctx.fillText("Locks " + locksSolved(state) + "/" + TOTAL_LOCKS + " · Hints used " + state.hintsUsed, 640, p.y + 114);
  var btn = { x: 500, y: p.y + 140, w: 280, h: 46 };
  ctx.fillStyle = "#2e6b3e"; ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 17px Arial";
  ctx.fillText("+3:00 — KEEP PLAYING", 640, btn.y + 29);
}

var TIMEUP_BUTTON_RECT = { x: 500, y: 250, w: 280, h: 46 };

function drawEscapeScreen(ctx, state) {
  drawCoreNorth(ctx, state);
  // stats panel bottom-left; the open doorway and chime gears stay clear
  var p = { x: 48, y: 196, w: 330, h: 184 };
  ctx.fillStyle = "rgba(14,18,12,0.93)"; ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#7be495"; ctx.lineWidth = 2.5; ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#a8f0bc"; ctx.font = "bold 34px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("ESCAPED!", p.x + p.w / 2, p.y + 44);
  var stars = escapeStars(state);
  ctx.font = "bold 30px Arial";
  ctx.fillStyle = "#ffd678";
  var starText = "";
  for (var i = 0; i < 3; i++) starText += i < stars ? "★" : "☆";
  ctx.fillText(starText, p.x + p.w / 2, p.y + 80);
  ctx.fillStyle = "#e8d9ae"; ctx.font = "bold 15px Arial";
  ctx.fillText("Time left " + formatClock(state.timeLeft) + " · Locks " + locksSolved(state) + "/" + TOTAL_LOCKS, p.x + p.w / 2, p.y + 108);
  ctx.font = "13px Arial"; ctx.fillStyle = "#9fb2c4";
  ctx.fillText("Hints used " + state.hintsUsed + " · Clock resets " + state.timeUps, p.x + p.w / 2, p.y + 128);
  var btn = { x: p.x + p.w / 2 - 100, y: p.y + 140, w: 200, h: 38 };
  ctx.fillStyle = "#2e6b3e"; ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
  ctx.strokeStyle = "#7be495"; ctx.lineWidth = 1.5; ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 16px Arial";
  ctx.fillText("PLAY AGAIN", p.x + p.w / 2, btn.y + 26);
}

var ESCAPE_AGAIN_RECT = { x: 113, y: 336, w: 200, h: 38 };

// One full frame: room or view, then HUD chrome on top.
function renderFrame(ctx, state) {
  ctx.fillStyle = "#0c0f14";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (state.screen === "title") {
    drawTitleScreen(ctx, state);
  } else if (state.screen === "escape") {
    drawEscapeScreen(ctx, state);
  } else if (state.view === "keypad") {
    drawKeypadView(ctx, state);
  } else {
    drawCurrentWall(ctx, state);
    drawHover(ctx, state);
    if (state.view === "note") drawNotePanel(ctx, state);
    else if (state.view === "hint") drawHintPanel(ctx, state);
    else if (state.view === "paused") drawPausePanel(ctx, state);
    else if (state.view === "help") drawHelpPanel(ctx, state);
    else if (state.view === "timeup") drawTimeupPanel(ctx, state);
  }
  drawTopHud(ctx, state);
  drawInventoryBar(ctx, state);
  drawFloater(ctx, state);
}
