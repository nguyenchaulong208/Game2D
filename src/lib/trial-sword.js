import { supabase } from "./supabase.js";

export async function loadTrialSword(characterId) {
  const { data, error } = await supabase.from("trial_sword_ownership")
    .select("equipped").eq("character_id", characterId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function claimTrialSword(characterId) {
  const { error } = await supabase.rpc("claim_trial_sword", { p_character_id: characterId });
  if (error) throw error;
}

export async function setTrialSwordEquipped(characterId, equipped) {
  const { data, error } = await supabase.rpc("set_trial_sword_equipped", {
    p_character_id: characterId, p_equipped: equipped,
  });
  if (error) throw error;
  if (!data) throw new Error("Không tìm thấy kiếm thử của nhân vật.");
}
