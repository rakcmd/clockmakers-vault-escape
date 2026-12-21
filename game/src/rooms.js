// Room, wall, hotspot and clue data for The Clockmaker's Vault.
// Three rooms, four walls each. The renderers draw every object at the
// rectangles declared here, and the same rectangles are the clickable
// hotspots, so what you see is exactly what you can click.

"use strict";

var WALL_NAMES = ["NORTH WALL", "EAST WALL", "SOUTH WALL", "WEST WALL"];
var ROOM_NAMES = ["THE WORKSHOP", "PENDULUM GALLERY", "VAULT CORE"];
var VAULT_CODE = "4179";
var DIAL_CODE = [2, 5, 3];
var CHIME_SEQUENCE = [3, 1, 4, 2]; // gear numbers, in ringing order
var GEAR_ALIGNMENT_STEP = 2;       // mechanism clicks mod 4 that align the marks

var ITEM_INFO = {
  screwdriver: { name: "Screwdriver", blurb: "Flat-head. Opens screwed panels." },
  brassGear:   { name: "Brass Gear", blurb: "Heavy, warm to the touch." },
  smallGear:   { name: "Small Gear", blurb: "Teeth still sharp." },
  uvTorch:     { name: "UV Torch", blurb: "Reveals what ink hides." },
  windingKey:  { name: "Winding Key", blurb: "Winds the final lock." },
  vaultKey:    { name: "Vault Key", blurb: "Opens the vault door." },
  crystalLens: { name: "Crystal Lens", blurb: "Focuses light to a point." },
  focusedBeam: { name: "Focused Beam", blurb: "Torch + lens: a needle of light." }
};

// Item pairs that combine in the inventory.
var COMBINE_RULES = [
  { a: "crystalLens", b: "uvTorch", result: "focusedBeam",
    message: "The lens clicks onto the torch. Focused Beam ready." }
];

function combineResultFor(a, b) {
  for (var i = 0; i < COMBINE_RULES.length; i++) {
    var r = COMBINE_RULES[i];
    if ((r.a === a && r.b === b) || (r.a === b && r.b === a)) return r;
  }
  return null;
}

// ---- layout: where every object sits on its wall (canvas pixels) ----
var LAYOUT = {
  // Room 1, north wall
  blueprint: { x: 356, y: 96, w: 150, h: 104 },
  drawer:    { x: 356, y: 214, w: 150, h: 92 },
  clock:     { x: 576, y: 84, w: 128, h: 128 },
  mechanism: { x: 532, y: 252, w: 216, h: 100 },
  safe:      { x: 770, y: 104, w: 168, h: 212 },
  // Room 1, east wall
  door1:     { x: 556, y: 92, w: 168, h: 260 },
  keyRack:   { x: 380, y: 120, w: 90, h: 110 },
  doorPlaque:{ x: 800, y: 120, w: 124, h: 84 },
  // Room 1, south wall
  workbench: { x: 400, y: 252, w: 480, h: 100 },
  toolbox:   { x: 436, y: 206, w: 116, h: 48 },
  clockPanel:{ x: 612, y: 104, w: 160, h: 104 },
  smallGearSpot: { x: 648, y: 128, w: 48, h: 48 },
  noteSpot:  { x: 714, y: 146, w: 42, h: 32 },
  // Room 1, west wall
  cabinet:   { x: 520, y: 108, w: 220, h: 240 },
  cabinetTorchSpot: { x: 556, y: 150, w: 66, h: 66 },
  cabinetKeySpot:   { x: 652, y: 150, w: 66, h: 66 },
  windowWest:{ x: 806, y: 96, w: 120, h: 130 },
  rug:       { x: 520, y: 356, w: 240, h: 36 },
  // Room 2, north wall
  gate:      { x: 576, y: 212, w: 128, h: 140 },
  dialCenters: [ { x: 460, y: 156 }, { x: 640, y: 140 }, { x: 820, y: 156 } ],
  // Room 2, east wall
  darkPanel: { x: 520, y: 110, w: 240, h: 180 },
  beamPlaque:{ x: 376, y: 120, w: 112, h: 84 },
  // Room 2, south wall
  portrait:  { x: 560, y: 96, w: 160, h: 150 },
  metronome: { x: 420, y: 230, w: 70, h: 90 },
  bellPedestal: { x: 800, y: 230, w: 80, h: 90 },
  // Room 2, west wall
  windowGallery: { x: 548, y: 96, w: 160, h: 150 },
  noteBoard: { x: 758, y: 120, w: 142, h: 100 },
  chimeBells:{ x: 376, y: 110, w: 132, h: 84 },
  // Room 3, north wall
  finalDoor: { x: 540, y: 84, w: 200, h: 268 },
  keySlot:   { x: 616, y: 206, w: 48, h: 48 },
  chimeGears: [ { x: 440, y: 158 }, { x: 440, y: 262 }, { x: 840, y: 158 }, { x: 840, y: 262 } ],
  listenButton: { x: 576, y: 358, w: 128, h: 32 },
  // Room 3, other walls
  treasureShelves: { x: 420, y: 110, w: 440, h: 200 },
  vaultHeart: { x: 560, y: 90, w: 160, h: 262 },
  dawnWindow: { x: 540, y: 100, w: 200, h: 160 }
};

function dialRect(i) {
  var c = LAYOUT.dialCenters[i];
  return { x: c.x - 52, y: c.y - 52, w: 104, h: 150 };
}
function chimeGearRect(i) {
  var c = LAYOUT.chimeGears[i];
  return { x: c.x - 44, y: c.y - 44, w: 88, h: 88 };
}

// ---- hotspots per room/wall, shaped by the current flags ----
function getHotspots(state) {
  var f = state.flags;
  var spots = [];
  function add(id, label, rect) { spots.push({ id: id, label: label, rect: rect }); }
  if (state.room === 0 && state.wall === 0) {
    add("blueprint", state.selected === "uvTorch" ? "Blueprint — shine UV Torch" : "Blueprint", LAYOUT.blueprint);
    add("drawer", f.drawerOpen ? (state.taken.screwdriver ? "Drawer (empty)" : "Take the Screwdriver") : "Drawer", LAYOUT.drawer);
    add("clock", "Stopped Wall Clock", LAYOUT.clock);
    add("mechanism", "Gear Mechanism", LAYOUT.mechanism);
    add("safe", f.safeOpen ? "Vault Safe (open)" : "Vault Safe — keypad", LAYOUT.safe);
    add("turnEast", "Vault Door →", { x: 1046, y: 120, w: 130, h: 230 });
    add("windowSide", "Window", { x: 104, y: 104, w: 120, h: 130 });
  } else if (state.room === 0 && state.wall === 1) {
    add("door1", f.door1Open ? "Vault Door (open)" : "Vault Door", LAYOUT.door1);
    add("keyRack", "Key Rack", LAYOUT.keyRack);
    add("doorPlaque", "Plaque", LAYOUT.doorPlaque);
  } else if (state.room === 0 && state.wall === 2) {
    add("toolbox", f.toolboxOpen ? (state.taken.brassGear ? "Toolbox (empty)" : "Take the Brass Gear") : "Toolbox", LAYOUT.toolbox);
    add("clockPanel", f.panelOpen ? "Clock Panel (open)" : "Clock Panel", LAYOUT.clockPanel);
    if (f.panelOpen && !state.taken.smallGear) add("takeSmallGear", "Take the Small Gear", LAYOUT.smallGearSpot);
    if (f.panelOpen) add("readNote", "Read the Note", LAYOUT.noteSpot);
    add("workbench", "Workbench", LAYOUT.workbench);
  } else if (state.room === 0 && state.wall === 3) {
    add("cabinet", f.cabinetOpen ? "Cabinet (open)" : "Cabinet", LAYOUT.cabinet);
    if (f.cabinetOpen && !state.taken.uvTorch) add("takeUvTorch", "Take the UV Torch", LAYOUT.cabinetTorchSpot);
    if (f.cabinetOpen && !state.taken.windingKey) add("takeWindingKey", "Take the Winding Key", LAYOUT.cabinetKeySpot);
    add("windowWest", "Window", LAYOUT.windowWest);
    add("rug", "Rug", LAYOUT.rug);
  } else if (state.room === 1 && state.wall === 0) {
    for (var i = 0; i < 3; i++) add("dial" + i, "Pendulum Dial " + (i + 1) + " — now " + f.dials[i], dialRect(i));
    add("gate", f.gateOpen ? "Gate (open)" : "Gate", LAYOUT.gate);
  } else if (state.room === 1 && state.wall === 1) {
    add("darkPanel", "Dark Panel", LAYOUT.darkPanel);
    add("beamPlaque", "Plaque", LAYOUT.beamPlaque);
  } else if (state.room === 1 && state.wall === 2) {
    add("portrait", "The Clockmaker", LAYOUT.portrait);
    add("metronome", "Metronome", LAYOUT.metronome);
    add("bellPedestal", "Bell", LAYOUT.bellPedestal);
  } else if (state.room === 1 && state.wall === 3) {
    add("noteBoard", "Read the Board", LAYOUT.noteBoard);
    add("windowGallery", "Window", LAYOUT.windowGallery);
    add("chimeBells", "Chime Bells", LAYOUT.chimeBells);
  } else if (state.room === 2 && state.wall === 0) {
    for (var g = 0; g < 4; g++) add("chime" + g, "Chime Gear " + (g + 1), chimeGearRect(g));
    add("keySlot", f.keyInserted ? "Winding Key (inserted)" : "Key Slot", LAYOUT.keySlot);
    add("listen", "Listen — replay the chimes", LAYOUT.listenButton);
    add("finalDoor", f.finalOpen ? "Step out — ESCAPE" : "Final Vault Door", LAYOUT.finalDoor);
  } else if (state.room === 2 && state.wall === 1) {
    add("treasure", "Treasure Shelves", LAYOUT.treasureShelves);
  } else if (state.room === 2 && state.wall === 2) {
    add("vaultHeart", "The Vault Heart", LAYOUT.vaultHeart);
  } else if (state.room === 2 && state.wall === 3) {
    add("dawnWindow", "Dawn Window", LAYOUT.dawnWindow);
  }
  return spots;
}

// ---- objectives: one clear goal at a time, derived from progress ----
function currentObjective(state) {
  var f = state.flags;
  var has = function (id) { return state.inventory.indexOf(id) !== -1; };
  if (state.escaped) return { id: "escaped", text: "You escaped the vault" };
  if (state.room === 0) {
    if (!has("screwdriver") && !f.panelOpen) return { id: "search", text: "Search the workshop" };
    if (!has("smallGear") && !f.smallPlaced) return { id: "panel", text: "Open the clock panel" };
    if (!f.mechSolved) return { id: "gears", text: "Repair the gear mechanism" };
    if (!has("uvTorch") && !has("focusedBeam")) return { id: "cabinet", text: "Open the cabinet" };
    if (!f.safeOpen) return { id: "safe", text: "Open the safe" };
    if (!has("vaultKey")) return { id: "takeKey", text: "Take the Vault Key" };
    return { id: "door", text: "Unlock the vault door" };
  }
  if (state.room === 1) {
    if (!has("focusedBeam")) return { id: "focus", text: "Focus the beam" };
    if (!f.dialsKnown) return { id: "panel2", text: "Light the dark panel" };
    if (!f.gateOpen) return { id: "dials", text: "Set the pendulum dials" };
    return { id: "gate", text: "Enter the Vault Core" };
  }
  if (!f.keyInserted) return { id: "wind", text: "Wind the final lock" };
  return { id: "chime", text: "Ring the chime gears in order" };
}

// Tiered hints per objective: nudge, direction, exact step.
var HINTS = {
  search: ["Drawers and boxes hide tools.", "The north wall has a drawer; the south wall a toolbox.",
           "Open the Drawer (north wall) for the Screwdriver, and the Toolbox (south wall) for the Brass Gear."],
  panel: ["Something is screwed shut.", "The clock panel on the south wall needs the Screwdriver.",
          "Select the Screwdriver, turn to the SOUTH WALL, click the Clock Panel, then take the Small Gear."],
  gears: ["The mechanism wants two gears.", "Place both gears, then turn the crank until the marks meet.",
          "Select the Brass Gear, click the Gear Mechanism; do the same with the Small Gear; then click the mechanism until both green marks point up."],
  cabinet: ["A lock somewhere just released.", "The cabinet on the west wall is held by the gear mechanism.",
            "Turn to the WEST WALL and open the Cabinet: take the UV Torch and the Winding Key."],
  safe: ["The code is hidden in plain sight.", "Four gold marks on the stopped clock... and UV light reads blueprints.",
         "Select the UV Torch and click the Blueprint: it glows 4 1 7 9. Enter 4179 on the safe keypad."],
  takeKey: ["The safe is open.", "Take everything inside before you leave.",
            "Click the Vault Key and the Crystal Lens inside the safe."],
  door: ["A heavy keyhole waits on the east wall.", "The Vault Key fits the vault door.",
         "Select the Vault Key, turn to the EAST WALL, click the Vault Door."],
  focus: ["Two items want to become one.", "A lens focuses a torch's light.",
          "In the inventory, click the Crystal Lens, then click the UV Torch to combine them into the Focused Beam."],
  panel2: ["A dark panel guards the dial code.", "Only focused light can read it.",
           "Select the Focused Beam, turn to the EAST WALL, click the Dark Panel."],
  dials: ["Three dials, three numbers.", "The panel showed the order: 2, 5, 3.",
          "Click Dial 1 until it shows 2, Dial 2 until 5, Dial 3 until 3."],
  gate: ["The gate stands open.", "The Vault Core is through the gate.",
         "Click the Gate on the north wall."],
  wind: ["The final lock sleeps.", "A winding key wakes sleeping gears.",
         "Select the Winding Key and click the Key Slot on the final door."],
  chime: ["The gears remember a tune.", "Press LISTEN and watch which gears flash.",
          "The order is 3, 1, 4, 2: click Chime Gear 3, then 1, then 4, then 2."]
};

var NOTES = {
  panelNote: { title: "A NOTE IN THE CLOCK PANEL",
    lines: ["“The gears sing when their marks meet.", "Turn the crank, and listen for the cabinet.”", "— M., clockmaker"] },
  blueprint: { title: "BLUEPRINT — VAULT SAFE",
    lines: ["Gear trains, a safe dial, four pencilled", "circles along the margin. No numbers... yet."] },
  blueprintUv: { title: "BLUEPRINT — UNDER UV LIGHT",
    lines: ["Hidden ink blazes violet:", "4 · 1 · 7 · 9", "“The clock stopped at the vault hour.”"] },
  board: { title: "PINNED TO THE BOARD",
    lines: ["“A lens makes the torch honest.", "Combine them, and the dark panel speaks.”"] },
  plaque: { title: "BRASS PLAQUE",
    lines: ["CLOCKMAKER'S VAULT", "No spare keys. No second chances.", "Mind the pendulum."] },
  beamPlaque: { title: "BRASS PLAQUE",
    lines: ["ONLY FOCUSED LIGHT", "READS THIS PANEL."] }
};
