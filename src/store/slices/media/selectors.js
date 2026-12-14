export const selectSectionMedia = (section) => (state) =>
  state.media.bySection[section] || []

export const selectMediaLoading = (state) => state.media.isLoading
