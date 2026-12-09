import { supabase } from "./supabase.js";

const emptySave = () => ({ version: 1, activeCharacterId: null, characters: [] });
const validSave = value => value?.version === 1 && Array.isArray(value.characters)
  && value.characters.every(character => character && typeof character.id === "string");
let owner = null;
let save = null;
let revision = 0;
let generation = 0;
let queue = Promise.resolve();
let failed = null;
let statusListener = () => {};

export function setSaveStatusListener(listener) { statusListener = listener; }
export function getSaveFailure() { return failed; }

export function closeAccountSave() {
  generation++;
  owner = null;
  save = null;
  revision = 0;
  failed = null;
  queue = Promise.resolve();
}

export async function openAccountSave(id) {
  closeAccountSave();
  const token = generation;
  const { data, error } = await supabase.from("account_game_saves")
    .select("save_data,revision").eq("user_id", id).maybeSingle();
  if (token !== generation) return false;
  if (error) throw error;
  if (data && !validSave(data.save_data)) throw new Error("Dữ liệu tài khoản không hợp lệ");
  owner = id;
  save = data?.save_data ?? emptySave();
  revision = data?.revision ?? 0;
  statusListener("Đã kết nối dữ liệu tài khoản.");
  return true;
}

export function loadGameSave() {
  if (!owner || !save) throw new Error("Chưa tải dữ liệu tài khoản");
  return JSON.parse(JSON.stringify(save));
}

export function persistGameSave(next) {
  if (!owner || !validSave(next) || failed) return Promise.reject(failed ?? new Error("Chưa kết nối tài khoản"));
  const token = generation;
  const id = owner;
  const snapshot = JSON.parse(JSON.stringify(next));
  // A session-local view is kept in memory while each ordered write is acknowledged.
  save = snapshot;
  statusListener("Đang lưu lên máy chủ…");
  const operation = queue.then(async () => {
    if (token !== generation || id !== owner) throw new Error("Phiên đăng nhập đã thay đổi");
    const nextRevision = revision + 1;
    let result;
    if (revision === 0) {
      result = await supabase.from("account_game_saves")
        .insert({ user_id: id, save_data: snapshot, revision: nextRevision })
        .select("revision").maybeSingle();
    } else {
      result = await supabase.from("account_game_saves")
        .update({ save_data: snapshot, revision: nextRevision, updated_at: new Date().toISOString() })
        .eq("user_id", id).eq("revision", revision).select("revision").maybeSingle();
    }
    if (token !== generation || id !== owner) throw new Error("Phiên đăng nhập đã thay đổi");
    if (result.error || !result.data) throw new Error(
      result.error?.code === "23505" || !result.data && !result.error
        ? "Dữ liệu đã thay đổi ở phiên khác. Vui lòng tải lại trang."
        : "Không thể lưu dữ liệu. Kiểm tra kết nối và tải lại trang."
    );
    revision = result.data.revision;
    statusListener("Đã lưu dữ liệu tài khoản.");
  });
  queue = operation.catch(error => {
    if (token === generation) {
      failed = error;
      statusListener(error.message);
    }
    throw error;
  });
  // Handle queue rejection even when a scene is closing.
  queue.catch(() => {});
  return operation;
}

export function getActiveCharacter(current) {
  return current.characters.find(character => character.id === current.activeCharacterId) ?? current.characters[0] ?? null;
}

export async function createCharacterAndSave(character) {
  const next = loadGameSave();
  next.characters.push(character);
  next.activeCharacterId = character.id;
  await persistGameSave(next);
  return next;
}
