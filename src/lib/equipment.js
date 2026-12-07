// Bản thử dữ liệu: các hàm thuần này không xác thực giao dịch trên máy chủ.
export const TRIAL_SWORD_ID = 'thanh_truc_kiem';
export const TRIAL_SWORD_ATTACK = 12;

export function grantTrialSword(character) {
  if (character.trialRewards?.thanh_truc_kiem) return null;
  const quantity = character.inventory?.[TRIAL_SWORD_ID] ?? 0;
  if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity >= Number.MAX_SAFE_INTEGER) return null;
  return {
    ...character,
    inventory: { ...character.inventory, [TRIAL_SWORD_ID]: quantity + 1 },
    trialRewards: { ...character.trialRewards, thanh_truc_kiem: true },
  };
}

export function setTrialSwordEquipped(character, equipped) {
  if (typeof equipped !== 'boolean') return null;
  if (equipped && !(Number.isSafeInteger(character.inventory?.[TRIAL_SWORD_ID]) && character.inventory[TRIAL_SWORD_ID] > 0)) return null;
  if (!equipped && character.equipment?.mainHand !== TRIAL_SWORD_ID) return null;
  if (equipped && character.equipment?.mainHand && character.equipment.mainHand !== TRIAL_SWORD_ID) return null;
  return { ...character, equipment: { ...character.equipment, mainHand: equipped ? TRIAL_SWORD_ID : null } };
}

export function getTrialAttackBonus(character) {
  return character.equipment?.mainHand === TRIAL_SWORD_ID
    && Number.isSafeInteger(character.inventory?.[TRIAL_SWORD_ID])
    && character.inventory[TRIAL_SWORD_ID] > 0 ? TRIAL_SWORD_ATTACK : 0;
}
