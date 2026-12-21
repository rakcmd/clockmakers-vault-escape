// The vault safe and its 4-digit keypad: a compact safe on the workshop
// wall (dial + keypad readable at a glance) and a close-up keypad view
// for entering the code with mouse, touch or physical keyboard digits.

"use strict";

// Compact safe as it appears on the north wall.
function drawWallSafe(ctx, state) {
  var r = LAYOUT.safe;
  var f = state.flags;
  ctx.fillStyle = "#23272e";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = "#4a5058"; ctx.lineWidth = 3;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = "#15181d"; ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 8, r.y + 8, r.w - 16, r.h - 16);
  if (f.safeOpen) {
    // door swung open: dark interior, golden glint of the contents
    ctx.fillStyle = "#0d0f12";
    ctx.fillRect(r.x + 14, r.y + 14, r.w - 60, r.h - 28);
    ctx.fillStyle = "#3a3f47";
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 46, r.y + 14);
    ctx.lineTo(r.x + r.w - 6, r.y + 30);
    ctx.lineTo(r.x + r.w - 6, r.y + r.h - 30);
    ctx.lineTo(r.x + r.w - 46, r.y + r.h - 14);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd678";
    ctx.font = "bold 12px Arial"; ctx.textAlign = "center";
    ctx.fillText("OPEN ✓", r.x + 60, r.y + 44);
    drawItemIcon(ctx, "vaultKey", r.x + 46, r.y + 100, 34);
    drawItemIcon(ctx, "crystalLens", r.x + 46, r.y + 152, 34);
  } else {
    // combination dial
    var dc = { x: r.x + 42, y: r.y + 92 };
    ctx.fillStyle = "#c9963c";
    ctx.beginPath(); ctx.arc(dc.x, dc.y, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 2; ctx.stroke();
    for (var n = 0; n < 10; n++) {
      var a = -Math.PI / 2 + (n / 10) * Math.PI * 2;
      ctx.fillStyle = "#2c2416"; ctx.font = "bold 8px Arial"; ctx.textAlign = "center";
      ctx.fillText(String(n), dc.x + Math.cos(a) * 19, dc.y + Math.sin(a) * 19 + 3);
    }
    ctx.fillStyle = "#2c2416";
    ctx.beginPath(); ctx.arc(dc.x, dc.y, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2c2416"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(dc.x, dc.y); ctx.lineTo(dc.x + 10, dc.y - 14); ctx.stroke();
    // keypad: display + 3x4 digit grid
    var kp = { x: r.x + 86, y: r.y + 42, w: 72, h: 128 };
    ctx.fillStyle = "#10151c";
    ctx.fillRect(kp.x, kp.y - 24, kp.w, 18);
    ctx.fillStyle = "#7be495"; ctx.font = "bold 12px monospace"; ctx.textAlign = "center";
    var shown = state.keypadEntry;
    while (shown.length < 4) shown += "-";
    ctx.fillText(shown.split("").join(" "), kp.x + kp.w / 2, kp.y - 10);
    var digits = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"];
    for (var i = 0; i < 12; i++) {
      var bx = kp.x + (i % 3) * 24, by = kp.y + Math.floor(i / 3) * 32;
      ctx.fillStyle = "#39414d";
      ctx.fillRect(bx + 2, by + 2, 20, 28);
      ctx.fillStyle = "#e8eef4"; ctx.font = "bold 15px Arial";
      ctx.fillText(digits[i], bx + 12, by + 22);
    }
    // handle
    ctx.strokeStyle = "#8a929c"; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(r.x + 20, r.y + r.h - 34); ctx.lineTo(r.x + 64, r.y + r.h - 34);
    ctx.stroke();
  }
  drawObjectLabel(ctx, "VAULT SAFE", r.x + r.w / 2, r.y + r.h + 16);
}

// Close-up keypad view: big safe on the left, big keypad on the right.
var KEYPAD_PANEL = { x: 600, y: 66, w: 380, h: 316 };
var KEYPAD_SAFE = { x: 110, y: 66, w: 430, h: 316 };

function keypadButtonRects() {
  var keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLEAR", "0", "ENTER"];
  var rects = [];
  for (var i = 0; i < keys.length; i++) {
    rects.push({
      key: keys[i],
      rect: { x: 632 + (i % 3) * 108, y: 172 + Math.floor(i / 3) * 50, w: 100, h: 42 }
    });
  }
  return rects;
}

function drawKeypadView(ctx, state) {
  var f = state.flags;
  ctx.fillStyle = "#141a24";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  // --- the safe, close up ---
  var s = KEYPAD_SAFE;
  ctx.fillStyle = "#23272e";
  ctx.fillRect(s.x, s.y, s.w, s.h);
  ctx.strokeStyle = "#4a5058"; ctx.lineWidth = 4;
  ctx.strokeRect(s.x, s.y, s.w, s.h);
  ctx.fillStyle = "#e8dcc0"; ctx.font = "bold 20px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("VAULT SAFE", s.x + s.w / 2, s.y + 34);
  if (f.safeOpen) {
    ctx.fillStyle = "#0d0f12";
    ctx.fillRect(s.x + 26, s.y + 52, s.w - 150, s.h - 78);
    ctx.strokeStyle = "#15181d"; ctx.lineWidth = 2;
    ctx.strokeRect(s.x + 26, s.y + 52, s.w - 150, s.h - 78);
    // swung door
    ctx.fillStyle = "#39414d";
    ctx.beginPath();
    ctx.moveTo(s.x + s.w - 124, s.y + 52);
    ctx.lineTo(s.x + s.w - 22, s.y + 84);
    ctx.lineTo(s.x + s.w - 22, s.y + s.h - 58);
    ctx.lineTo(s.x + s.w - 124, s.y + s.h - 26);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#15181d"; ctx.stroke();
    // the dial, seen edge-on on the swung door
    ctx.fillStyle = "#c9963c";
    ctx.beginPath(); ctx.arc(s.x + s.w - 72, s.y + 190, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#2c2416";
    ctx.beginPath(); ctx.arc(s.x + s.w - 72, s.y + 190, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7be495"; ctx.font = "bold 17px Arial";
    ctx.fillText("SAFE OPEN ✓", s.x + 150, s.y + 84);
    if (!state.taken.vaultKey) {
      drawItemIcon(ctx, "vaultKey", s.x + 96, s.y + 150, 54);
      ctx.fillStyle = "#ffd678"; ctx.font = "bold 15px Arial";
      ctx.fillText("VAULT KEY", s.x + 96, s.y + 196);
      ctx.fillStyle = "#cbbd97"; ctx.font = "12px Arial";
      ctx.fillText("click to take", s.x + 96, s.y + 214);
    }
    if (!state.taken.crystalLens) {
      drawItemIcon(ctx, "crystalLens", s.x + 216, s.y + 150, 54);
      ctx.fillStyle = "#ffd678"; ctx.font = "bold 15px Arial";
      ctx.fillText("CRYSTAL LENS", s.x + 216, s.y + 196);
      ctx.fillStyle = "#cbbd97"; ctx.font = "12px Arial";
      ctx.fillText("click to take", s.x + 216, s.y + 214);
    }
    if (state.taken.vaultKey && state.taken.crystalLens) {
      ctx.fillStyle = "#cbbd97"; ctx.font = "bold 15px Arial";
      ctx.fillText("The safe is empty.", s.x + 150, s.y + 170);
    }
  } else {
    // closed door with a big dial
    var dc = { x: s.x + 150, y: s.y + 190 };
    ctx.fillStyle = "#c9963c";
    ctx.beginPath(); ctx.arc(dc.x, dc.y, 74, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 3; ctx.stroke();
    for (var n = 0; n < 10; n++) {
      var a = -Math.PI / 2 + (n / 10) * Math.PI * 2;
      ctx.fillStyle = "#2c2416"; ctx.font = "bold 17px Arial"; ctx.textAlign = "center";
      ctx.fillText(String(n), dc.x + Math.cos(a) * 56, dc.y + Math.sin(a) * 56 + 6);
    }
    ctx.fillStyle = "#2c2416";
    ctx.beginPath(); ctx.arc(dc.x, dc.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2c2416"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(dc.x, dc.y); ctx.lineTo(dc.x + 30, dc.y - 42); ctx.stroke();
    ctx.fillStyle = "#cbbd97"; ctx.font = "bold 14px Arial";
    ctx.fillText("The dial spins freely.", dc.x, s.y + s.h - 44);
    ctx.fillText("The keypad is the lock.", dc.x, s.y + s.h - 24);
  }
  // --- the keypad panel ---
  var p = KEYPAD_PANEL;
  ctx.fillStyle = "#1d242f";
  ctx.fillRect(p.x, p.y, p.w, p.h);
  ctx.strokeStyle = "#4a5058"; ctx.lineWidth = 3;
  ctx.strokeRect(p.x, p.y, p.w, p.h);
  ctx.fillStyle = "#0d1219";
  ctx.fillRect(p.x + 24, p.y + 22, p.w - 48, 52);
  ctx.strokeStyle = "#39414d"; ctx.lineWidth = 2;
  ctx.strokeRect(p.x + 24, p.y + 22, p.w - 48, 52);
  ctx.fillStyle = f.safeOpen ? "#7be495" : "#aee6ff";
  ctx.font = "bold 34px monospace"; ctx.textAlign = "center";
  var shown2 = state.keypadEntry;
  while (shown2.length < 4) shown2 += "-";
  ctx.fillText(shown2.split("").join("  "), p.x + p.w / 2, p.y + 60);
  ctx.fillStyle = f.safeOpen ? "#7be495" : "#ffd678";
  ctx.font = "bold 15px Arial";
  ctx.fillText(state.keypadStatus, p.x + p.w / 2, p.y + 98);
  var rects = keypadButtonRects();
  for (var i = 0; i < rects.length; i++) {
    var b = rects[i];
    var isEnter = b.key === "ENTER", isClear = b.key === "CLEAR";
    ctx.fillStyle = isEnter ? "#2e6b3e" : (isClear ? "#6b3a2e" : "#39414d");
    ctx.fillRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h);
    ctx.strokeStyle = "#141a24"; ctx.lineWidth = 2;
    ctx.strokeRect(b.rect.x, b.rect.y, b.rect.w, b.rect.h);
    ctx.fillStyle = "#eef3f8";
    ctx.font = "bold " + (b.key.length > 1 ? 15 : 24) + "px Arial";
    ctx.fillText(b.key, b.rect.x + b.rect.w / 2, b.rect.y + b.rect.h / 2 + 8);
  }
  ctx.fillStyle = "#8fa3b8"; ctx.font = "12px Arial";
  ctx.fillText("Type digits on your keyboard, or click the keys.", p.x + p.w / 2, p.y + p.h - 3);
  // back button
  var back = { x: 1020, y: 66, w: 200, h: 46 };
  ctx.fillStyle = "#39414d"; ctx.fillRect(back.x, back.y, back.w, back.h);
  ctx.strokeStyle = "#141a24"; ctx.strokeRect(back.x, back.y, back.w, back.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 16px Arial";
  ctx.fillText("← BACK TO ROOM", back.x + back.w / 2, back.y + 29);
  ctx.fillStyle = "#cbbd97"; ctx.font = "13px Arial"; ctx.textAlign = "left";
  ctx.fillText("The clock stopped at the vault hour...", 1020, 160);
  ctx.fillText("Four gold marks. Four digits.", 1020, 182);
}

var KEYPAD_BACK_RECT = { x: 1020, y: 66, w: 200, h: 46 };
var KEYPAD_TAKE_KEY_RECT = { x: 150, y: 180, w: 130, h: 110 };
var KEYPAD_TAKE_LENS_RECT = { x: 268, y: 180, w: 130, h: 110 };
