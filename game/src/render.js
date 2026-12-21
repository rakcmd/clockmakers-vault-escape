// Room rendering for The Clockmaker's Vault: a first-person-feel
// perspective room (back wall, two side walls, floor and ceiling) whose
// back wall changes as you turn. Every object is drawn at the layout
// rectangle that is also its clickable hotspot.

"use strict";

var BACK_WALL = { x: 330, y: 78, w: 620, h: 274 };

function drawObjectLabel(ctx, text, cx, y) {
  ctx.font = "bold 11px Arial";
  var w = ctx.measureText(text).width + 14;
  ctx.fillStyle = "rgba(16,12,6,0.82)";
  ctx.fillRect(cx - w / 2, y - 10, w, 17);
  ctx.strokeStyle = "rgba(201,150,60,0.55)"; ctx.lineWidth = 1;
  ctx.strokeRect(cx - w / 2, y - 10, w, 17);
  ctx.fillStyle = "#e8d9ae"; ctx.textAlign = "center";
  ctx.fillText(text, cx, y + 3);
}

function drawItemIcon(ctx, itemId, cx, cy, size) {
  var s = size / 2;
  ctx.save();
  ctx.translate(cx, cy);
  if (itemId === "screwdriver") {
    ctx.rotate(-0.6);
    ctx.fillStyle = "#b03024"; ctx.fillRect(-s * 0.28, -s * 0.9, s * 0.56, s * 0.8);
    ctx.fillStyle = "#8a1f16"; ctx.fillRect(-s * 0.28, -s * 0.2, s * 0.56, s * 0.12);
    ctx.fillStyle = "#c8ccd2"; ctx.fillRect(-s * 0.1, -s * 0.1, s * 0.2, s * 0.85);
    ctx.fillStyle = "#9aa0a8"; ctx.fillRect(-s * 0.16, s * 0.72, s * 0.32, s * 0.18);
  } else if (itemId === "brassGear") {
    drawGear(ctx, 0, 0, s * 0.92, 12, 0.3, "#c9963c", "#8a6524");
  } else if (itemId === "smallGear") {
    drawGear(ctx, 0, 0, s * 0.8, 9, 0.7, "#b8b0a0", "#7d7666");
  } else if (itemId === "uvTorch" || itemId === "focusedBeam") {
    ctx.rotate(0.5);
    ctx.fillStyle = "#4a5568"; ctx.fillRect(-s * 0.24, -s * 0.08, s * 0.48, s * 0.88);
    ctx.fillStyle = "#39414d"; ctx.fillRect(-s * 0.34, -s * 0.46, s * 0.68, s * 0.4);
    ctx.fillStyle = "rgba(160,110,255,0.35)";
    ctx.beginPath(); ctx.arc(0, -s * 0.46, s * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = itemId === "focusedBeam" ? "#e6d6ff" : "#c9a8ff";
    ctx.beginPath(); ctx.arc(0, -s * 0.46, s * 0.26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(-s * 0.08, -s * 0.54, s * 0.09, 0, Math.PI * 2); ctx.fill();
    if (itemId === "focusedBeam") {
      ctx.fillStyle = "rgba(190,160,255,0.55)";
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, -s * 0.5); ctx.lineTo(s * 0.1, -s * 0.5);
      ctx.lineTo(s * 0.34, -s * 1.15); ctx.lineTo(-s * 0.34, -s * 1.15);
      ctx.closePath(); ctx.fill();
    }
  } else if (itemId === "windingKey" || itemId === "vaultKey") {
    ctx.rotate(0.7);
    ctx.strokeStyle = itemId === "vaultKey" ? "#e0a83c" : "#c8b088";
    ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.arc(-s * 0.45, 0, s * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.15, 0); ctx.lineTo(s * 0.75, 0);
    ctx.moveTo(s * 0.5, 0); ctx.lineTo(s * 0.5, s * 0.34);
    ctx.moveTo(s * 0.74, 0); ctx.lineTo(s * 0.74, s * 0.44);
    ctx.stroke();
  } else if (itemId === "crystalLens") {
    ctx.fillStyle = "rgba(170,220,255,0.75)";
    ctx.beginPath(); ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9963c"; ctx.lineWidth = s * 0.14; ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath(); ctx.arc(-s * 0.24, -s * 0.28, s * 0.18, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawRoomShell(ctx, state, theme) {
  var palettes = {
    workshop: { back: "#2b3542", side: "#222b36", floor: "#3a2c1c", ceil: "#1a212b", trim: "#c9963c" },
    gallery:  { back: "#2e2a3d", side: "#242132", floor: "#33291f", ceil: "#1b1826", trim: "#b8a2e0" },
    core:     { back: "#33261e", side: "#2a1f18", floor: "#3d2c1a", ceil: "#211812", trim: "#e0a83c" }
  };
  var p = palettes[theme] || palettes.workshop;
  ctx.fillStyle = "#0c0f14";
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  // ceiling
  ctx.fillStyle = p.ceil;
  ctx.beginPath();
  ctx.moveTo(40, ROOM_TOP); ctx.lineTo(1240, ROOM_TOP); ctx.lineTo(950, 78); ctx.lineTo(330, 78);
  ctx.closePath(); ctx.fill();
  // side walls
  ctx.fillStyle = p.side;
  ctx.beginPath();
  ctx.moveTo(40, ROOM_TOP); ctx.lineTo(330, 78); ctx.lineTo(330, 352); ctx.lineTo(40, ROOM_BOTTOM);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(950, 78); ctx.lineTo(1240, ROOM_TOP); ctx.lineTo(1240, ROOM_BOTTOM); ctx.lineTo(950, 352);
  ctx.closePath(); ctx.fill();
  // floor with planks
  ctx.fillStyle = p.floor;
  ctx.beginPath();
  ctx.moveTo(40, ROOM_BOTTOM); ctx.lineTo(330, 352); ctx.lineTo(950, 352); ctx.lineTo(1240, ROOM_BOTTOM);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1;
  for (var i = 1; i < 6; i++) {
    var fx = 330 + i * 103;
    ctx.beginPath(); ctx.moveTo(fx, 352); ctx.lineTo(fx + (fx - 640) * 0.45, ROOM_BOTTOM); ctx.stroke();
  }
  // back wall
  ctx.fillStyle = p.back;
  ctx.fillRect(BACK_WALL.x, BACK_WALL.y, BACK_WALL.w, BACK_WALL.h);
  // wainscot line + skirting
  ctx.fillStyle = "rgba(0,0,0,0.25)";
  ctx.fillRect(BACK_WALL.x, 330, BACK_WALL.w, 22);
  ctx.strokeStyle = p.trim; ctx.lineWidth = 2;
  ctx.strokeRect(BACK_WALL.x, BACK_WALL.y, BACK_WALL.w, BACK_WALL.h);
  // candle glow + dust
  var glow = ctx.createRadialGradient(640, 210, 60, 640, 210, 560);
  glow.addColorStop(0, "rgba(255,190,90,0.10)");
  glow.addColorStop(1, "rgba(0,0,0,0.22)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, ROOM_TOP, VIEW_W, ROOM_BOTTOM - ROOM_TOP);
  ctx.fillStyle = "rgba(255,230,180,0.5)";
  for (var d = 0; d < DUST_MOTES.length; d++) {
    var m = DUST_MOTES[d];
    var dy = Math.sin(state.frame * 0.01 + m.p) * 3;
    ctx.beginPath(); ctx.arc(m.x, m.y + dy, m.r, 0, Math.PI * 2); ctx.fill();
  }
  // wall name, top-left of the room
  ctx.fillStyle = "rgba(10,10,14,0.75)";
  ctx.fillRect(52, 56, 300, 24);
  ctx.fillStyle = "#e8d9ae"; ctx.font = "bold 13px Arial"; ctx.textAlign = "left";
  ctx.fillText(ROOM_NAMES[state.room] + " — " + WALL_NAMES[state.wall], 62, 72);
  // turn arrows
  drawTurnArrow(ctx, 22, 222, -1);
  drawTurnArrow(ctx, 1258, 222, 1);
}

function drawTurnArrow(ctx, cx, cy, dir) {
  ctx.fillStyle = "rgba(20,24,32,0.85)";
  ctx.beginPath(); ctx.arc(cx, cy, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#ffd678";
  ctx.beginPath();
  ctx.moveTo(cx + dir * 8, cy);
  ctx.lineTo(cx - dir * 5, cy - 8);
  ctx.lineTo(cx - dir * 5, cy + 8);
  ctx.closePath(); ctx.fill();
}

// The stopped wall clock: hands frozen, four gold marks at 4, 1, 7, 9 —
// the vault code hidden in plain sight.
function drawStoppedClock(ctx, state) {
  var c = { x: 640, y: 148 };
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath(); ctx.arc(c.x, c.y, 60, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 5; ctx.stroke();
  var goldHours = { 1: true, 4: true, 7: true, 9: true };
  for (var h = 0; h < 12; h++) {
    var a = -Math.PI / 2 + (h / 12) * Math.PI * 2;
    var hx = c.x + Math.cos(a) * 49, hy = c.y + Math.sin(a) * 49;
    if (goldHours[h]) {
      ctx.fillStyle = "#e0a83c";
      ctx.beginPath(); ctx.arc(hx, hy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#2c2416"; ctx.font = "bold 10px Arial"; ctx.textAlign = "center";
      ctx.fillText(String(h === 0 ? 12 : h), hx, hy + 3.5);
    } else {
      ctx.fillStyle = "#5a4a2c";
      ctx.beginPath(); ctx.arc(hx, hy, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = "#2c2416"; ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("12", c.x, c.y - 36);
  // frozen hands: hour to 4, minute to 1, second to 7; date window 9
  function hand(angle, len, width, color) {
    ctx.strokeStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x + Math.cos(angle) * len, c.y + Math.sin(angle) * len); ctx.stroke();
  }
  hand(-Math.PI / 2 + (4 / 12) * Math.PI * 2, 30, 5, "#2c2416");
  hand(-Math.PI / 2 + (1 / 12) * Math.PI * 2, 44, 3.5, "#2c2416");
  hand(-Math.PI / 2 + (7 / 12) * Math.PI * 2, 48, 1.8, "#b03024");
  ctx.fillStyle = "#2c2416";
  ctx.beginPath(); ctx.arc(c.x, c.y, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f4ecd4"; ctx.fillRect(c.x - 9, c.y + 26, 18, 15);
  ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 1; ctx.strokeRect(c.x - 9, c.y + 26, 18, 15);
  ctx.fillStyle = "#b03024"; ctx.font = "bold 12px Arial";
  ctx.fillText("9", c.x, c.y + 38);
  ctx.fillStyle = "#2c2416";
  ctx.fillRect(c.x - 118, c.y + 68, 236, 20);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 1;
  ctx.strokeRect(c.x - 118, c.y + 68, 236, 20);
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 12px Arial";
  ctx.fillText("STOPPED — FOUR MARKS OF GOLD", c.x, c.y + 82);
}

function drawBlueprint(ctx, state) {
  var r = LAYOUT.blueprint;
  var f = state.flags;
  ctx.fillStyle = "#27435f";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = "#7fa8c9"; ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = "rgba(160,200,235,0.5)"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(r.x + 44, r.y + 40, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(r.x + 84, r.y + 52, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(r.x + 14, r.y + 76); ctx.lineTo(r.x + 136, r.y + 76); ctx.stroke();
  ctx.fillStyle = "rgba(190,220,245,0.85)"; ctx.font = "bold 9px Arial"; ctx.textAlign = "center";
  ctx.fillText("VAULT SAFE — PLAN No. 9", r.x + r.w / 2, r.y + 15);
  if (f.uvGlow) {
    // UV beam cone from lower left + the revealed code
    var grad = ctx.createLinearGradient(r.x - 60, r.y + 190, r.x + 75, r.y + 52);
    grad.addColorStop(0, "rgba(150,100,255,0.05)");
    grad.addColorStop(1, "rgba(175,125,255,0.6)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(r.x - 70, r.y + 200); ctx.lineTo(r.x + 10, r.y + 6);
    ctx.lineTo(r.x + 140, r.y + 6); ctx.lineTo(r.x + 40, r.y + 200);
    ctx.closePath(); ctx.fill();
    drawItemIcon(ctx, "uvTorch", r.x - 38, r.y + 196, 36);
    ctx.fillStyle = "rgba(20,12,40,0.55)";
    ctx.fillRect(r.x + 18, r.y + 34, r.w - 36, 44);
    ctx.fillStyle = "#e6d6ff";
    ctx.font = "bold 30px Arial"; ctx.textAlign = "center";
    ctx.fillText("4 1 7 9", r.x + r.w / 2, r.y + 66);
    ctx.font = "bold 11px Arial"; ctx.fillStyle = "#c9a8ff";
    ctx.fillText("UV REVEALS THE VAULT CODE", r.x + r.w / 2, r.y + 92);
  }
  drawObjectLabel(ctx, "BLUEPRINT", r.x + r.w / 2, r.y - 8);
}

function drawDrawer(ctx, state) {
  var r = LAYOUT.drawer;
  var f = state.flags;
  ctx.fillStyle = "#4a3520"; ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = "#2c1e10"; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = "#5d4226"; ctx.fillRect(r.x + 8, r.y + 10, r.w - 16, 30);
  ctx.strokeRect(r.x + 8, r.y + 10, r.w - 16, 30);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(r.x + 55, r.y + 25); ctx.lineTo(r.x + 95, r.y + 25); ctx.stroke();
  if (f.drawerOpen) {
    // drawer pulled out toward the viewer: side walls + front panel
    ctx.fillStyle = "#3a2812";
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + 44); ctx.lineTo(r.x + 22, r.y + 58); ctx.lineTo(r.x + 22, r.y + 92); ctx.lineTo(r.x + 8, r.y + 84);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r.x + r.w - 8, r.y + 44); ctx.lineTo(r.x + r.w - 22, r.y + 58); ctx.lineTo(r.x + r.w - 22, r.y + 92); ctx.lineTo(r.x + r.w - 8, r.y + 84);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#241708"; ctx.fillRect(r.x + 22, r.y + 58, r.w - 44, 34);
    ctx.fillStyle = "#6b4d2c"; ctx.fillRect(r.x + 14, r.y + 84, r.w - 28, 14);
    ctx.strokeStyle = "#2c1e10"; ctx.strokeRect(r.x + 14, r.y + 84, r.w - 28, 14);
    if (!state.taken.screwdriver) drawItemIcon(ctx, "screwdriver", r.x + 75, r.y + 72, 36);
  } else {
    ctx.fillStyle = "#5d4226"; ctx.fillRect(r.x + 8, r.y + 48, r.w - 16, 36);
    ctx.strokeRect(r.x + 8, r.y + 48, r.w - 16, 36);
  }
  drawObjectLabel(ctx, f.drawerOpen && !state.taken.screwdriver ? "SCREWDRIVER" : "DRAWER", r.x + r.w / 2, r.y + r.h + 14);
}

function drawGateDoor(ctx, state, r, open, label) {
  ctx.fillStyle = "#1c1410";
  ctx.fillRect(r.x - 6, r.y - 6, r.w + 12, r.h + 6);
  if (open) {
    var grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grad.addColorStop(0, "#ffe9a8"); grad.addColorStop(1, "#c9963c");
    ctx.fillStyle = grad;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = "rgba(60,40,10,0.85)";
    ctx.fillRect(r.x, r.y + r.h - 18, r.w, 18);
  } else {
    ctx.fillStyle = "#3d2b18";
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = "#241708"; ctx.lineWidth = 2;
    for (var i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(r.x + i * (r.w / 4), r.y); ctx.lineTo(r.x + i * (r.w / 4), r.y + r.h); ctx.stroke();
    }
    ctx.strokeStyle = "#6b6f76"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(r.x + 6, r.y + 30); ctx.lineTo(r.x + r.w - 6, r.y + 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + 6, r.y + r.h - 30); ctx.lineTo(r.x + r.w - 6, r.y + r.h - 30); ctx.stroke();
    ctx.fillStyle = "#23272e";
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c9963c";
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + r.h / 2 - 2, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(r.x + r.w / 2 - 2, r.y + r.h / 2, 4, 8);
  }
  drawObjectLabel(ctx, open ? label + " (OPEN)" : label, r.x + r.w / 2, r.y + r.h + 16);
}

function drawSideDoorEdge(ctx, state) {
  // the east vault door, glimpsed edge-on from the north wall
  ctx.fillStyle = "#3d2b18";
  ctx.beginPath();
  ctx.moveTo(1052, 122); ctx.lineTo(1178, 106); ctx.lineTo(1178, 332); ctx.lineTo(1052, 348);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#241708"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#23272e";
  ctx.beginPath(); ctx.arc(1112, 232, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c9963c";
  ctx.beginPath(); ctx.arc(1112, 230, 3.4, 0, Math.PI * 2); ctx.fill();
  drawObjectLabel(ctx, state.flags.door1Open ? "VAULT DOOR (OPEN) →" : "VAULT DOOR →", 1115, 368);
}

function drawSideWindow(ctx, state) {
  ctx.fillStyle = "#16233a";
  ctx.beginPath();
  ctx.moveTo(116, 118); ctx.lineTo(228, 134); ctx.lineTo(228, 240); ctx.lineTo(116, 254);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#f4ecd4";
  ctx.beginPath(); ctx.arc(196, 152, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#16233a";
  ctx.beginPath(); ctx.arc(202, 148, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#cbbd97"; ctx.font = "bold 10px Arial"; ctx.textAlign = "center";
  ctx.fillText("MOONLIT ROOFS", 172, 228);
}

function drawWorkshopNorth(ctx, state) {
  drawRoomShell(ctx, state, "workshop");
  drawSideWindow(ctx, state);
  drawSideDoorEdge(ctx, state);
  drawBlueprint(ctx, state);
  drawDrawer(ctx, state);
  drawStoppedClock(ctx, state);
  drawGearMechanism(ctx, state);
  drawWallSafe(ctx, state);
}

function drawWorkshopEast(ctx, state) {
  drawRoomShell(ctx, state, "workshop");
  var f = state.flags;
  drawGateDoor(ctx, state, LAYOUT.door1, f.door1Open, "VAULT DOOR");
  // key rack
  var kr = LAYOUT.keyRack;
  ctx.fillStyle = "#4a3520"; ctx.fillRect(kr.x, kr.y, kr.w, kr.h);
  ctx.strokeStyle = "#2c1e10"; ctx.strokeRect(kr.x, kr.y, kr.w, kr.h);
  ctx.fillStyle = "#c9963c";
  for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(kr.x + 22 + i * 24, kr.y + 26, 4, 0, Math.PI * 2); ctx.fill(); }
  drawObjectLabel(ctx, "KEY RACK (EMPTY)", kr.x + kr.w / 2, kr.y + kr.h + 14);
  // plaque
  var pl = LAYOUT.doorPlaque;
  ctx.fillStyle = "#2c2416"; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  ctx.strokeStyle = "#c9963c"; ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
  ctx.fillStyle = "#ffd678"; ctx.font = "bold 12px Arial"; ctx.textAlign = "center";
  ctx.fillText("CLOCKMAKER'S", pl.x + pl.w / 2, pl.y + 28);
  ctx.fillText("VAULT", pl.x + pl.w / 2, pl.y + 46);
  ctx.font = "10px Arial"; ctx.fillStyle = "#cbbd97";
  ctx.fillText("NO SPARE KEYS", pl.x + pl.w / 2, pl.y + 66);
  drawObjectLabel(ctx, "PLAQUE", pl.x + pl.w / 2, pl.y + pl.h + 14);
}

function drawWorkshopSouth(ctx, state) {
  drawRoomShell(ctx, state, "workshop");
  var f = state.flags;
  // shelves with jars
  ctx.fillStyle = "#4a3520";
  ctx.fillRect(356, 150, 120, 8); ctx.fillRect(812, 150, 120, 8);
  var jarColors = ["#7fa8c9", "#a8c97f", "#c97f7f", "#c9b87f"];
  for (var j = 0; j < 4; j++) {
    ctx.fillStyle = jarColors[j];
    ctx.fillRect(364 + j * 28, 122, 18, 28);
    ctx.fillRect(820 + j * 28, 122, 18, 28);
  }
  drawObjectLabel(ctx, "OIL & SPRINGS", 416, 176);
  drawObjectLabel(ctx, "REFERENCE BOOKS", 872, 176);
  // clock panel
  var cp = LAYOUT.clockPanel;
  ctx.fillStyle = "#6b5a3a"; ctx.fillRect(cp.x, cp.y, cp.w, cp.h);
  ctx.strokeStyle = "#2c2416"; ctx.lineWidth = 2; ctx.strokeRect(cp.x, cp.y, cp.w, cp.h);
  if (f.panelOpen) {
    ctx.fillStyle = "#171008"; ctx.fillRect(cp.x + 8, cp.y + 8, cp.w - 16, cp.h - 16);
    if (!state.taken.smallGear) drawItemIcon(ctx, "smallGear", cp.x + 62, cp.y + 50, 44);
    ctx.fillStyle = "#f4ecd4"; ctx.fillRect(cp.x + 104, cp.y + 42, 36, 28);
    ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 1; ctx.strokeRect(cp.x + 104, cp.y + 42, 36, 28);
    ctx.strokeStyle = "#8a7a5a";
    ctx.beginPath(); ctx.moveTo(cp.x + 108, cp.y + 52); ctx.lineTo(cp.x + 136, cp.y + 52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cp.x + 108, cp.y + 60); ctx.lineTo(cp.x + 130, cp.y + 60); ctx.stroke();
    drawObjectLabel(ctx, "SMALL GEAR + NOTE", cp.x + cp.w / 2, cp.y + cp.h + 14);
  } else {
    ctx.fillStyle = "#c9963c";
    var screws = [[cp.x + 12, cp.y + 12], [cp.x + cp.w - 12, cp.y + 12], [cp.x + 12, cp.y + cp.h - 12], [cp.x + cp.w - 12, cp.y + cp.h - 12]];
    for (var sI = 0; sI < screws.length; sI++) {
      ctx.beginPath(); ctx.arc(screws[sI][0], screws[sI][1], 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#2c2416"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(screws[sI][0] - 3.5, screws[sI][1]); ctx.lineTo(screws[sI][0] + 3.5, screws[sI][1]); ctx.stroke();
    }
    drawGear(ctx, cp.x + 80, cp.y + 52, 26, 10, 0.4, "#8a6524", "#5d4226");
    drawObjectLabel(ctx, "CLOCK PANEL (4 SCREWS)", cp.x + cp.w / 2, cp.y + cp.h + 14);
  }
  // workbench + toolbox
  var wb = LAYOUT.workbench;
  ctx.fillStyle = "#5d4226"; ctx.fillRect(wb.x, wb.y, wb.w, 16);
  ctx.fillStyle = "#4a3520";
  ctx.fillRect(wb.x + 16, wb.y + 16, 16, wb.h - 16);
  ctx.fillRect(wb.x + wb.w - 32, wb.y + 16, 16, wb.h - 16);
  ctx.fillRect(wb.x + wb.w / 2 - 8, wb.y + 16, 16, wb.h - 16);
  drawObjectLabel(ctx, "WORKBENCH", wb.x + wb.w / 2, wb.y + wb.h + 14);
  var tb = LAYOUT.toolbox;
  ctx.fillStyle = "#8a2f24"; ctx.fillRect(tb.x, tb.y + 14, tb.w, tb.h - 14);
  ctx.strokeStyle = "#4d1710"; ctx.lineWidth = 2; ctx.strokeRect(tb.x, tb.y + 14, tb.w, tb.h - 14);
  if (f.toolboxOpen) {
    ctx.fillStyle = "#a83a2c";
    ctx.beginPath();
    ctx.moveTo(tb.x, tb.y + 14); ctx.lineTo(tb.x + 18, tb.y - 8); ctx.lineTo(tb.x + tb.w - 18, tb.y - 8); ctx.lineTo(tb.x + tb.w, tb.y + 14);
    ctx.closePath(); ctx.fill();
    if (!state.taken.brassGear) drawItemIcon(ctx, "brassGear", tb.x + tb.w / 2, tb.y + 30, 36);
    drawObjectLabel(ctx, state.taken.brassGear ? "TOOLBOX (EMPTY)" : "BRASS GEAR", tb.x + tb.w / 2, tb.y + tb.h + 14);
  } else {
    ctx.fillStyle = "#a83a2c"; ctx.fillRect(tb.x, tb.y + 6, tb.w, 12);
    ctx.strokeStyle = "#4d1710"; ctx.strokeRect(tb.x, tb.y + 6, tb.w, 12);
    ctx.strokeStyle = "#c8ccd2"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tb.x + tb.w / 2, tb.y + 6, 10, Math.PI, 0); ctx.stroke();
    drawObjectLabel(ctx, "TOOLBOX", tb.x + tb.w / 2, tb.y + tb.h + 14);
  }
}

function drawWorkshopWest(ctx, state) {
  drawRoomShell(ctx, state, "workshop");
  var f = state.flags;
  // cabinet
  var cb = LAYOUT.cabinet;
  ctx.fillStyle = "#4a3520"; ctx.fillRect(cb.x, cb.y, cb.w, cb.h);
  ctx.strokeStyle = "#2c1e10"; ctx.lineWidth = 3; ctx.strokeRect(cb.x, cb.y, cb.w, cb.h);
  if (f.cabinetOpen) {
    ctx.fillStyle = "#241708"; ctx.fillRect(cb.x + 10, cb.y + 10, cb.w - 20, cb.h - 20);
    ctx.fillStyle = "#5d4226"; ctx.fillRect(cb.x + 10, cb.y + 110, cb.w - 20, 8);
    if (!state.taken.uvTorch) {
      drawItemIcon(ctx, "uvTorch", cb.x + 62, cb.y + 62, 52);
      ctx.fillStyle = "#c9a8ff"; ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
      ctx.fillText("UV TORCH", cb.x + 62, cb.y + 100);
    }
    if (!state.taken.windingKey) {
      drawItemIcon(ctx, "windingKey", cb.x + 158, cb.y + 62, 52);
      ctx.fillStyle = "#ffd678"; ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
      ctx.fillText("WINDING KEY", cb.x + 158, cb.y + 100);
    }
    ctx.fillStyle = "#8a7a5a"; ctx.font = "11px Arial"; ctx.textAlign = "center";
    ctx.fillText("cedar, oil, and spare springs", cb.x + cb.w / 2, cb.y + 170);
    drawObjectLabel(ctx, "CABINET (OPEN) ✓", cb.x + cb.w / 2, cb.y + cb.h + 14);
  } else {
    ctx.strokeStyle = "#2c1e10"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cb.x + cb.w / 2, cb.y + 8); ctx.lineTo(cb.x + cb.w / 2, cb.y + cb.h - 8); ctx.stroke();
    ctx.fillStyle = "#c9963c";
    ctx.beginPath(); ctx.arc(cb.x + cb.w / 2 - 12, cb.y + 120, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cb.x + cb.w / 2 + 12, cb.y + 120, 5, 0, Math.PI * 2); ctx.fill();
    // padlock
    ctx.fillStyle = "#23272e"; ctx.fillRect(cb.x + cb.w / 2 - 13, cb.y + 128, 26, 22);
    ctx.strokeStyle = "#8a929c"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cb.x + cb.w / 2, cb.y + 128, 8, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = f.mechSolved ? "#7be495" : "#e06c5a";
    ctx.font = "bold 12px Arial"; ctx.textAlign = "center";
    ctx.fillText(f.mechSolved ? "UNLATCHED — CLICK TO OPEN" : "LOCKED BY THE GEARS", cb.x + cb.w / 2, cb.y + 172);
    drawObjectLabel(ctx, "CABINET", cb.x + cb.w / 2, cb.y + cb.h + 14);
  }
  // window
  var wn = LAYOUT.windowWest;
  ctx.fillStyle = "#16233a"; ctx.fillRect(wn.x, wn.y, wn.w, wn.h);
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 4; ctx.strokeRect(wn.x, wn.y, wn.w, wn.h);
  ctx.beginPath(); ctx.moveTo(wn.x + wn.w / 2, wn.y); ctx.lineTo(wn.x + wn.w / 2, wn.y + wn.h); ctx.stroke();
  ctx.fillStyle = "#f4ecd4";
  ctx.beginPath(); ctx.arc(wn.x + 84, wn.y + 34, 13, 0, Math.PI * 2); ctx.fill();
  drawObjectLabel(ctx, "WINDOW", wn.x + wn.w / 2, wn.y + wn.h + 14);
  // rug
  ctx.fillStyle = "#6b2e2e";
  ctx.beginPath();
  ctx.moveTo(520, 392); ctx.lineTo(560, 356); ctx.lineTo(720, 356); ctx.lineTo(760, 392);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 1.5; ctx.stroke();
  drawObjectLabel(ctx, "RUG", 640, 348);
}

function drawGalleryEast(ctx, state) {
  drawRoomShell(ctx, state, "gallery");
  var f = state.flags;
  var dp = LAYOUT.darkPanel;
  ctx.fillStyle = "#12101c"; ctx.fillRect(dp.x, dp.y, dp.w, dp.h);
  ctx.strokeStyle = "#6b5a8a"; ctx.lineWidth = 3; ctx.strokeRect(dp.x, dp.y, dp.w, dp.h);
  if (f.dialsKnown) {
    var grad = ctx.createLinearGradient(640, 392, 640, dp.y + 90);
    grad.addColorStop(0, "rgba(190,160,255,0.0)");
    grad.addColorStop(1, "rgba(190,160,255,0.5)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(612, 392); ctx.lineTo(dp.x + 30, dp.y + 20);
    ctx.lineTo(dp.x + dp.w - 30, dp.y + 20); ctx.lineTo(668, 392);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e6d6ff"; ctx.font = "bold 52px Arial"; ctx.textAlign = "center";
    ctx.fillText("2 · 5 · 3", dp.x + dp.w / 2, dp.y + 100);
    ctx.font = "bold 13px Arial"; ctx.fillStyle = "#c9a8ff";
    ctx.fillText("THE DIAL ORDER", dp.x + dp.w / 2, dp.y + 128);
    drawObjectLabel(ctx, "DARK PANEL — REVEALED ✓", dp.x + dp.w / 2, dp.y + dp.h + 14);
  } else {
    ctx.fillStyle = "#3a3450"; ctx.font = "bold 15px Arial"; ctx.textAlign = "center";
    ctx.fillText("SMOKED GLASS", dp.x + dp.w / 2, dp.y + 84);
    ctx.font = "12px Arial"; ctx.fillStyle = "#6b6390";
    ctx.fillText("something is written inside", dp.x + dp.w / 2, dp.y + 106);
    drawObjectLabel(ctx, "DARK PANEL", dp.x + dp.w / 2, dp.y + dp.h + 14);
  }
  var pl = LAYOUT.beamPlaque;
  ctx.fillStyle = "#241f33"; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
  ctx.strokeStyle = "#b8a2e0"; ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
  ctx.fillStyle = "#e6d6ff"; ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
  ctx.fillText("ONLY FOCUSED", pl.x + pl.w / 2, pl.y + 30);
  ctx.fillText("LIGHT READS", pl.x + pl.w / 2, pl.y + 46);
  ctx.fillText("THIS PANEL", pl.x + pl.w / 2, pl.y + 62);
  drawObjectLabel(ctx, "PLAQUE", pl.x + pl.w / 2, pl.y + pl.h + 14);
}

function drawGallerySouth(ctx, state) {
  drawRoomShell(ctx, state, "gallery");
  var pt = LAYOUT.portrait;
  ctx.fillStyle = "#2c2416"; ctx.fillRect(pt.x - 8, pt.y - 8, pt.w + 16, pt.h + 16);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 3; ctx.strokeRect(pt.x - 8, pt.y - 8, pt.w + 16, pt.h + 16);
  ctx.fillStyle = "#4a4238"; ctx.fillRect(pt.x, pt.y, pt.w, pt.h);
  ctx.fillStyle = "#d9c8a8";
  ctx.beginPath(); ctx.arc(pt.x + 80, pt.y + 58, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c2416";
  ctx.beginPath(); ctx.arc(pt.x + 80, pt.y + 118, 40, Math.PI, 0); ctx.fill();
  ctx.fillRect(pt.x + 40, pt.y + 118, 80, 32);
  ctx.fillStyle = "#f4ecd4"; ctx.font = "bold 11px Arial"; ctx.textAlign = "center";
  ctx.fillText("M. MARLOW, 1897", pt.x + 80, pt.y + pt.h - 8);
  drawObjectLabel(ctx, "THE CLOCKMAKER", pt.x + pt.w / 2, pt.y + pt.h + 24);
  var mt = LAYOUT.metronome;
  ctx.fillStyle = "#5d4226";
  ctx.beginPath();
  ctx.moveTo(mt.x + 8, mt.y + mt.h); ctx.lineTo(mt.x + 20, mt.y); ctx.lineTo(mt.x + 50, mt.y); ctx.lineTo(mt.x + 62, mt.y + mt.h);
  ctx.closePath(); ctx.fill();
  var swing = Math.sin(state.frame * 0.09) * 18;
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(mt.x + 35, mt.y + mt.h - 10); ctx.lineTo(mt.x + 35 + swing, mt.y + 18); ctx.stroke();
  drawObjectLabel(ctx, "METRONOME", mt.x + 35, mt.y + mt.h + 14);
  var bp = LAYOUT.bellPedestal;
  ctx.fillStyle = "#4a3520"; ctx.fillRect(bp.x + 14, bp.y + 34, 52, bp.h - 34);
  ctx.fillStyle = "#c9963c";
  ctx.beginPath(); ctx.arc(bp.x + 40, bp.y + 30, 20, Math.PI, 0); ctx.fill();
  ctx.fillRect(bp.x + 18, bp.y + 28, 44, 6);
  drawObjectLabel(ctx, "HAND BELL", bp.x + 40, bp.y + bp.h + 14);
}

function drawGalleryWest(ctx, state) {
  drawRoomShell(ctx, state, "gallery");
  var wn = LAYOUT.windowGallery;
  ctx.fillStyle = "#16233a"; ctx.fillRect(wn.x, wn.y, wn.w, wn.h);
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 4; ctx.strokeRect(wn.x, wn.y, wn.w, wn.h);
  ctx.beginPath(); ctx.moveTo(wn.x + wn.w / 2, wn.y); ctx.lineTo(wn.x + wn.w / 2, wn.y + wn.h); ctx.stroke();
  ctx.fillStyle = "#f4ecd4";
  ctx.beginPath(); ctx.arc(wn.x + 112, wn.y + 40, 15, 0, Math.PI * 2); ctx.fill();
  drawObjectLabel(ctx, "WINDOW", wn.x + wn.w / 2, wn.y + wn.h + 14);
  var nb = LAYOUT.noteBoard;
  ctx.fillStyle = "#6b4d2c"; ctx.fillRect(nb.x, nb.y, nb.w, nb.h);
  ctx.strokeStyle = "#2c1e10"; ctx.strokeRect(nb.x, nb.y, nb.w, nb.h);
  ctx.fillStyle = "#f4ecd4"; ctx.fillRect(nb.x + 18, nb.y + 16, 106, 68);
  ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(nb.x + 26, nb.y + 34); ctx.lineTo(nb.x + 116, nb.y + 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(nb.x + 26, nb.y + 48); ctx.lineTo(nb.x + 116, nb.y + 48); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(nb.x + 26, nb.y + 62); ctx.lineTo(nb.x + 100, nb.y + 62); ctx.stroke();
  drawObjectLabel(ctx, "NOTE BOARD", nb.x + nb.w / 2, nb.y + nb.h + 14);
  var cb = LAYOUT.chimeBells;
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cb.x, cb.y + 10); ctx.lineTo(cb.x + cb.w, cb.y + 10); ctx.stroke();
  for (var i = 0; i < 4; i++) {
    ctx.fillStyle = CHIME_GEAR_STYLE[i].color;
    ctx.beginPath(); ctx.arc(cb.x + 20 + i * 30, cb.y + 34, 11, Math.PI, 0); ctx.fill();
    ctx.fillRect(cb.x + 9 + i * 30, cb.y + 32, 22, 5);
  }
  drawObjectLabel(ctx, "CHIME BELLS", cb.x + cb.w / 2, cb.y + cb.h + 14);
}

function drawFinalDoor(ctx, state) {
  var r = LAYOUT.finalDoor;
  var f = state.flags;
  ctx.fillStyle = "#1c1410"; ctx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 8);
  if (f.finalOpen) {
    var grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grad.addColorStop(0, "#fff3c4"); grad.addColorStop(0.6, "#ffd678"); grad.addColorStop(1, "#e0a83c");
    ctx.fillStyle = grad; ctx.fillRect(r.x, r.y, r.w, r.h);
    // light rays + steps
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.moveTo(r.x + 30, r.y + r.h); ctx.lineTo(r.x + 90, r.y); ctx.lineTo(r.x + 120, r.y); ctx.lineTo(r.x + 80, r.y + r.h);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(120,80,20,0.55)";
    ctx.fillRect(r.x, r.y + r.h - 16, r.w, 16);
    ctx.fillRect(r.x + 20, r.y + r.h - 32, r.w - 40, 16);
    // door slabs swung wide
    ctx.fillStyle = "#4a3520";
    ctx.beginPath();
    ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 44, r.y + 26); ctx.lineTo(r.x - 44, r.y + r.h - 26); ctx.lineTo(r.x, r.y + r.h);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r.x + r.w, r.y); ctx.lineTo(r.x + r.w + 44, r.y + 26); ctx.lineTo(r.x + r.w + 44, r.y + r.h - 26); ctx.lineTo(r.x + r.w, r.y + r.h);
    ctx.closePath(); ctx.fill();
    drawObjectLabel(ctx, state.screen === "escape" ? "DAWN — YOU ARE OUT" : "THE WAY OUT — CLICK TO ESCAPE", r.x + r.w / 2, r.y - 16);
  } else {
    ctx.fillStyle = "#3d2b18"; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = "#241708"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(r.x + r.w / 2, r.y); ctx.lineTo(r.x + r.w / 2, r.y + r.h); ctx.stroke();
    ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 3;
    ctx.strokeRect(r.x + 14, r.y + 14, r.w - 28, r.h - 28);
    // wheel
    ctx.strokeStyle = "#8a6524"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(r.x + r.w / 2, r.y + 84, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r.x + r.w / 2 - 30, r.y + 84); ctx.lineTo(r.x + r.w / 2 + 30, r.y + 84);
    ctx.moveTo(r.x + r.w / 2, r.y + 54); ctx.lineTo(r.x + r.w / 2, r.y + 114);
    ctx.stroke();
    // key slot
    var ks = LAYOUT.keySlot;
    ctx.fillStyle = "#14100a";
    ctx.beginPath(); ctx.arc(ks.x + 24, ks.y + 20, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(ks.x + 20, ks.y + 20, 8, 16);
    if (f.keyInserted) drawItemIcon(ctx, "windingKey", ks.x + 24, ks.y + 24, 40);
    drawObjectLabel(ctx, f.keyInserted ? "WINDING KEY INSERTED ✓" : "KEY SLOT", ks.x + 24, ks.y + ks.h + 14);
    // chime progress pips
    for (var i = 0; i < 4; i++) {
      ctx.fillStyle = i < f.chimeProgress ? "#7be495" : "#4a4238";
      ctx.beginPath(); ctx.arc(r.x + r.w / 2 - 33 + i * 22, r.y + r.h - 24, 7, 0, Math.PI * 2); ctx.fill();
    }
    drawObjectLabel(ctx, "FINAL VAULT DOOR", r.x + r.w / 2, r.y + r.h + 16);
  }
}

function drawCoreNorth(ctx, state) {
  drawRoomShell(ctx, state, "core");
  var f = state.flags;
  drawFinalDoor(ctx, state);
  for (var i = 0; i < 4; i++) drawChimeGear(ctx, state, i);
  if (state.screen === "escape") return; // the escape panel carries the story
  // listen button
  var lb = LAYOUT.listenButton;
  ctx.fillStyle = f.keyInserted ? "#2e6b3e" : "#39414d";
  ctx.fillRect(lb.x, lb.y, lb.w, lb.h);
  ctx.strokeStyle = "#14100a"; ctx.lineWidth = 2; ctx.strokeRect(lb.x, lb.y, lb.w, lb.h);
  ctx.fillStyle = "#eef3f8"; ctx.font = "bold 15px Arial"; ctx.textAlign = "center";
  ctx.fillText("♪ LISTEN", lb.x + lb.w / 2, lb.y + 21);
  ctx.fillStyle = "#cbbd97"; ctx.font = "bold 12px Arial";
  ctx.fillText(f.finalOpen ? "The way out stands open" : (f.heardChime ? "Order heard: 3 · 1 · 4 · 2 — ring them in order" : (f.keyInserted ? "Ring the gears in the tune's order" : "Wind the lock, then listen to the tune")), 640, 352);
}

function drawCoreEast(ctx, state) {
  drawRoomShell(ctx, state, "core");
  var ts = LAYOUT.treasureShelves;
  ctx.fillStyle = "#4a3520"; ctx.fillRect(ts.x, ts.y, ts.w, ts.h);
  ctx.strokeStyle = "#2c1e10"; ctx.lineWidth = 2; ctx.strokeRect(ts.x, ts.y, ts.w, ts.h);
  for (var row = 0; row < 3; row++) {
    ctx.fillStyle = "#5d4226"; ctx.fillRect(ts.x + 8, ts.y + 62 + row * 64, ts.w - 16, 8);
    for (var i = 0; i < 5; i++) {
      drawGear(ctx, ts.x + 52 + i * 84, ts.y + 36 + row * 64, 20, 10, i * 0.4 + row, row === 1 ? "#c9963c" : "#a8853c", "#6b4d1c");
    }
  }
  drawObjectLabel(ctx, "TREASURE SHELVES", ts.x + ts.w / 2, ts.y + ts.h + 14);
}

function drawCoreSouth(ctx, state) {
  drawRoomShell(ctx, state, "core");
  var vh = LAYOUT.vaultHeart;
  ctx.fillStyle = "#2c2416"; ctx.fillRect(vh.x, vh.y, vh.w, vh.h);
  ctx.strokeStyle = "#c9963c"; ctx.lineWidth = 3; ctx.strokeRect(vh.x, vh.y, vh.w, vh.h);
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath(); ctx.arc(vh.x + 80, vh.y + 66, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4d1c"; ctx.lineWidth = 3; ctx.stroke();
  var swing = Math.sin(state.frame * 0.045) * 0.3;
  var bobX = vh.x + 80 + Math.sin(swing) * 130;
  var bobY = vh.y + 66 + Math.cos(swing) * 130;
  ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(vh.x + 80, vh.y + 66); ctx.lineTo(bobX, bobY); ctx.stroke();
  ctx.fillStyle = "#c9963c";
  ctx.beginPath(); ctx.arc(bobX, bobY, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4d1c"; ctx.stroke();
  drawObjectLabel(ctx, "THE VAULT HEART", vh.x + 80, vh.y + vh.h + 14);
}

function drawCoreWest(ctx, state) {
  drawRoomShell(ctx, state, "core");
  var dw = LAYOUT.dawnWindow;
  var grad = ctx.createLinearGradient(dw.x, dw.y, dw.x, dw.y + dw.h);
  grad.addColorStop(0, "#3a4a7a"); grad.addColorStop(0.7, "#c97a4a"); grad.addColorStop(1, "#e8a85a");
  ctx.fillStyle = grad; ctx.fillRect(dw.x, dw.y, dw.w, dw.h);
  ctx.strokeStyle = "#4a3520"; ctx.lineWidth = 4; ctx.strokeRect(dw.x, dw.y, dw.w, dw.h);
  ctx.beginPath(); ctx.moveTo(dw.x + dw.w / 2, dw.y); ctx.lineTo(dw.x + dw.w / 2, dw.y + dw.h); ctx.stroke();
  ctx.fillStyle = "#fff3c4";
  ctx.beginPath(); ctx.arc(dw.x + 100, dw.y + 118, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2c2416"; ctx.font = "bold 13px Arial"; ctx.textAlign = "center";
  ctx.fillText("DAWN IS COMING", dw.x + 100, dw.y + dw.h - 12);
  drawObjectLabel(ctx, "DAWN WINDOW", dw.x + dw.w / 2, dw.y + dw.h + 14);
}

function drawCurrentWall(ctx, state) {
  if (state.room === 0) {
    if (state.wall === 0) drawWorkshopNorth(ctx, state);
    else if (state.wall === 1) drawWorkshopEast(ctx, state);
    else if (state.wall === 2) drawWorkshopSouth(ctx, state);
    else drawWorkshopWest(ctx, state);
  } else if (state.room === 1) {
    if (state.wall === 0) drawPendulumGallery(ctx, state);
    else if (state.wall === 1) drawGalleryEast(ctx, state);
    else if (state.wall === 2) drawGallerySouth(ctx, state);
    else drawGalleryWest(ctx, state);
  } else {
    if (state.wall === 0) drawCoreNorth(ctx, state);
    else if (state.wall === 1) drawCoreEast(ctx, state);
    else if (state.wall === 2) drawCoreSouth(ctx, state);
    else drawCoreWest(ctx, state);
  }
}

// Hover outline + label chip for the hotspot under the pointer.
function drawHover(ctx, state) {
  if (!state.hoverId || state.view !== "room") return;
  var spots = getHotspots(state);
  for (var i = 0; i < spots.length; i++) {
    if (spots[i].id === state.hoverId) {
      var r = spots[i].rect;
      ctx.strokeStyle = "#ffd678"; ctx.lineWidth = 2.5;
      ctx.strokeRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6);
      ctx.font = "bold 14px Arial";
      var w = ctx.measureText(spots[i].label).width + 20;
      var cx = clampNumber(r.x + r.w / 2, 70 + w / 2, 1210 - w / 2);
      var ly = Math.max(ROOM_TOP + 34, r.y - 14);
      ctx.fillStyle = "rgba(12,10,6,0.92)";
      ctx.fillRect(cx - w / 2, ly - 14, w, 22);
      ctx.strokeStyle = "#ffd678"; ctx.lineWidth = 1;
      ctx.strokeRect(cx - w / 2, ly - 14, w, 22);
      ctx.fillStyle = "#ffd678"; ctx.textAlign = "center";
      ctx.fillText(spots[i].label, cx, ly + 2);
      return;
    }
  }
}

function drawFloater(ctx, state) {
  if (!state.floater) return;
  var alpha = clampNumber(state.floater.frames / 40, 0, 1);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = "bold 19px Arial";
  var w = ctx.measureText(state.floater.text).width + 36;
  ctx.fillStyle = "rgba(14,20,14,0.9)";
  ctx.fillRect(640 - w / 2, 54, w, 32);
  ctx.strokeStyle = "#7be495"; ctx.lineWidth = 1.5;
  ctx.strokeRect(640 - w / 2, 54, w, 32);
  ctx.fillStyle = "#a8f0bc"; ctx.textAlign = "center";
  ctx.fillText(state.floater.text, 640, 76);
  ctx.restore();
}
