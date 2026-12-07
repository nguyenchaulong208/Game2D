import { supabase } from "./supabase.js";

export async function loadLegacyRoots(characterId) {
  const { data, error } = await supabase.from("legacy_spiritual_roots")
    .select("root_code,elements").eq("character_id", characterId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function chooseLegacyRoots(characterId, elements) {
  const { data, error } = await supabase.rpc("choose_legacy_spiritual_roots", {
    p_character_id: characterId, p_elements: elements,
  });
  if (error) throw error;
  return data;
}
