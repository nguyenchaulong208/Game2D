import { supabase } from "./supabase.js";

const LEGACY_KEY = "game2d.save.v1";
const KEY_PREFIX = "game2d.account.v2.";
const TAB_KEY = "game2d.save.tab";
let tabId = sessionStorage.getItem(TAB_KEY);
if (!tabId) { tabId = crypto.randomUUID(); sessionStorage.setItem(TAB_KEY, tabId); }
const emptySave = () => ({ version: 1, activeCharacterId: null, characters: [] });
let owner = null;
let state = null;
let timer = null;
let sending = false;
let generation = 0;
let conflict = false;
let listener = () => {};

function notify(message) { listener(message); }
function validSave(value) {
  return value?.version === 1 && Array.isArray(value.characters)
    && value.characters.every(item => item && typeof item.id === "string");
}
function readCache(id) {
  try {
    const value = JSON.parse(localStorage.getItem(KEY_PREFIX + id + "." + tabId));
    return validSave(value?.save) && Number.isSafeInteger(value.revision)
      ? value : null;
  } catch { return null; }
}
function cache() {
  localStorage.setItem(KEY_PREFIX + owner + "." + tabId, JSON.stringify(state));
}
export function setSaveStatusListener(callback) { listener = callback; }
export function hasLegacySave() {
  try { const s = JSON.parse(localStorage.getItem(LEGACY_KEY)); return validSave(s) && s.characters.length > 0; }
  catch { return false; }
}
export function importLegacySave() {
  if (!owner || !state || conflict) throw new Error("not ready");
  const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY));
  if (!validSave(legacy)) throw new Error("invalid legacy save");
  const save = loadGameSave();
  const existing = new Set(save.characters.map(c => c.id));
  const additions = legacy.characters.filter(c => !existing.has(c.id));
  save.characters.push(...additions);
  if (!save.activeCharacterId && additions.length) save.activeCharacterId = additions[0].id;
  persistGameSave(save);
  return additions.length;
}
export function closeAccountSave() {
  generation++;
  owner = null;
  state = null;
  conflict = false;
  sending = false;
  clearTimeout(timer);
  timer = null;
}
export async function openAccountSave(id) {
  closeAccountSave();
  const currentGeneration = generation;
  const { data, error } = await supabase.from("account_game_saves")
    .select("save_data,revision").eq("user_id", id).maybeSingle();
  if (currentGeneration !== generation) return false;
  if (error) throw error;
  if (data && !validSave(data.save_data)) throw new Error("invalid cloud save");
  const remoteRevision = data?.revision ?? 0;
  const local = readCache(id);
  owner = id;
  if (local?.dirty && local.revision !== remoteRevision) {
    state = local;
    conflict = true;
    notify("Dữ liệu chưa đồng bộ vì tài khoản đã thay đổi trên thiết bị khác. Bản lưu trên thiết bị này vẫn được giữ; vui lòng liên hệ hỗ trợ.");
  } else if (local?.dirty) {
    state = local;
    notify("Đang đồng bộ dữ liệu đã lưu trên thiết bị…");
    schedule(0);
  } else {
    state = { save: data?.save_data ?? emptySave(), revision: remoteRevision, dirty: false };
    cache();
    notify("Dữ liệu đã được tải từ tài khoản.");
  }
  return true;
}
function schedule(delay = 3000) {
  if (timer || sending || !owner || conflict) return;
  timer = setTimeout(() => { timer = null; void flush(); }, delay);
}
async function flush() {
  if (!owner || !state?.dirty || sending || conflict) return;
  const id = owner;
  const currentGeneration = generation;
  const snapshot = JSON.stringify(state.save);
  const revision = state.revision;
  sending = true;
  try {
    let result;
    if (revision === 0) {
      result = await supabase.from("account_game_saves")
        .insert({ user_id: id, save_data: JSON.parse(snapshot), revision: 1 })
        .select("revision").maybeSingle();
    } else {
      result = await supabase.from("account_game_saves")
        .update({ save_data: JSON.parse(snapshot), revision: revision + 1, updated_at: new Date().toISOString() })
        .eq("user_id", id).eq("revision", revision).select("revision").maybeSingle();
    }
    if (currentGeneration !== generation || owner !== id) return;
    if (result.error?.code === "23505" || (!result.error && !result.data)) {
      conflict = true;
      notify("Phát hiện thay đổi từ thiết bị khác. Dữ liệu trên thiết bị này được giữ lại, chưa ghi đè dữ liệu tài khoản.");
      return;
    }
    if (result.error) throw result.error;
    state.revision = result.data.revision;
    state.dirty = JSON.stringify(state.save) !== snapshot;
    cache();
    notify(state.dirty ? "Đang đồng bộ tiến trình…" : "Đã đồng bộ với tài khoản.");
  } catch {
    if (currentGeneration === generation && owner === id) {
      notify("Chưa thể đồng bộ. Dữ liệu vẫn được giữ trên thiết bị và sẽ thử lại.");
    }
  } finally {
    if (currentGeneration === generation && owner === id) {
      sending = false;
      if (state?.dirty && !conflict) schedule(5000);
    }
  }
}
export function loadGameSave() {
  if (!state) throw new Error("Account save is not loaded");
  return JSON.parse(JSON.stringify(state.save));
}
export function persistGameSave(save) {
  if (!owner || !state || !validSave(save)) throw new Error("Invalid or unavailable save");
  const previous = state;
  state = { ...state, save: JSON.parse(JSON.stringify(save)), dirty: true };
  try { cache(); } catch (error) { state = previous; throw error; }
  if (conflict) notify("Dữ liệu trên thiết bị được giữ lại nhưng chưa đồng bộ do xung đột.");
  else { notify("Đang đồng bộ tiến trình…"); schedule(); }
}
export function getActiveCharacter(save) {
  return save.characters.find(character => character.id === save.activeCharacterId) ?? save.characters[0] ?? null;
}
export function createCharacterAndSave(character) {
  const save = loadGameSave();
  save.characters.push(character);
  save.activeCharacterId = character.id;
  persistGameSave(save);
  return save;
}
