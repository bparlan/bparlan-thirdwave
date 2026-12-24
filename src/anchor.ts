/** "Ledra's Lament" becomes "ledras-lament", used in links such as /building#ledras-lament. */
export const toAnchor = (title: string) =>
  title.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
