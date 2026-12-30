export const REPO = 'https://github.com/matrixlolz/howtoundo';

// Carries the tool name only. The rest of the command may hold private paths or secrets.
export function newRecipeUrl(tool, prefill = false) {
  const safe = /^[\w.+-]{1,40}$/.test(tool) ? tool : 'tool';
  const template = `command: ${safe} subcommand
args: [name]
what: One sentence on what the command did.
undo: full # full, partial or none
steps:
  - run: ${safe} opposite {name}
    why: What this step does
source: https://link-to-official-docs
examples:
  - ${safe} subcommand something
`;
  if (!prefill) return `${REPO}/new/main/recipes?filename=${encodeURIComponent(safe)}/subcommand.yaml`;
  return `${REPO}/new/main?${new URLSearchParams({ filename: `recipes/${safe}/subcommand.yaml`, value: template })}`;
}
