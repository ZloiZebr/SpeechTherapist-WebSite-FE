export const getTheme = () => localStorage.getItem('theme') ?? 'light';

export const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
};

export const toggleTheme = () => {
  const next = getTheme() === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', next);
  applyTheme(next);
  return next;
};