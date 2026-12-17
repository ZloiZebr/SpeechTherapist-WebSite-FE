// src/components/ProfileData/utils.js
export const pluralYears = (age) => {
  const last = age % 10;
  const isTeen = age % 100 >= 11 && age % 100 <= 14;
  if (isTeen) return 'лет';
  if (last === 1) return 'год';
  if (last >= 2 && last <= 4) return 'года';
  return 'лет';
};
