// Inventory rules for The Clockmaker's Vault: picking items up,
// selecting one to use on a hotspot, and combining two items into a
// new tool (Crystal Lens + UV Torch become the Focused Beam).

"use strict";

var INVENTORY_SLOTS = 6;

function inventoryHas(state, itemId) {
  return state.inventory.indexOf(itemId) !== -1;
}

function inventoryAdd(state, itemId) {
  if (!inventoryHas(state, itemId)) state.inventory.push(itemId);
  state.taken[itemId] = true;
}

function inventoryRemove(state, itemId) {
  var i = state.inventory.indexOf(itemId);
  if (i !== -1) state.inventory.splice(i, 1);
  if (state.selected === itemId) state.selected = null;
}

// Clicking an inventory slot: select, deselect, or combine with the
// currently selected item when the pair has a combine rule.
function clickInventoryItem(state, itemId) {
  if (!inventoryHas(state, itemId)) return { sound: "click" };
  if (state.selected === itemId) {
    state.selected = null;
    setMessage(state, ITEM_INFO[itemId].name + " put away.");
    return { sound: "click" };
  }
  if (state.selected) {
    var rule = combineResultFor(state.selected, itemId);
    if (rule) {
      inventoryRemove(state, rule.a);
      inventoryRemove(state, rule.b);
      inventoryAdd(state, rule.result);
      state.selected = rule.result;
      setMessage(state, rule.message, "good");
      markProgress(state, "COMBINED: " + ITEM_INFO[rule.result].name.toUpperCase());
      return { sound: "combine", progress: true };
    }
  }
  state.selected = itemId;
  setMessage(state, ITEM_INFO[itemId].name + " selected. " + ITEM_INFO[itemId].blurb);
  return { sound: "click" };
}

// Slot rectangles for the inventory bar (shared by render and input).
function inventorySlotRect(i) {
  return { x: 292 + i * 118, y: 404, w: 110, h: 70 };
}
