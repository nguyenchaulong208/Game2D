import { supabase } from "./supabase.js";

export async function loadTrialTechnique(characterId) {
  const { data, error } = await supabase.from("trial_thanh_tam_quyet")
    .select("claimed,learned,equipped").eq("character_id", characterId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function updateTrialTechnique(characterId, action) {
  const { error } = await supabase.rpc("update_trial_thanh_tam_quyet", {
    p_character_id: characterId, p_action: action,
  });
  if (error) throw error;
}
