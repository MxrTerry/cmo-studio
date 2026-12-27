// Replace this with your film. API: references/engine.md. Look at it with the `sheet` command.
export const fonts = ['Host Grotesk:wght@400;500;700', 'Martian Mono:wght@300'];

export default async (S, kit, lib) => {
  lib.brand({ paper: '#eef0ea', ink: '#14201b', accent: '#1f9d63', soft: '#7d877f', head: 'Host Grotesk', weight: 500, mono: 'Martian Mono', grade: 'clean-daylight' });
  const shots = []; let t = 0;
  const add = (scene, dur, o) => { const r = lib[scene]({ at: t, dur, ...o }); shots.push(...r); t = r.end; return r; };

  add('statement', 2.4, { text: 'Start with what must *change*', handles: true });
  add('prompt', 3, { text: 'Show the product doing its job', in: 'zoom' });
  add('end', 2.6, { name: 'Name', line: 'One line. One action.', url: 'example.com' });

  // slug: a name of its own. cues, type and allow are read by `check`
  return { title: 'Untitled', slug: 'film', cues: [], type: { why: '' }, allow: {}, fps: 30, bpm: 116, shots, audio: { music: { style: 'pulse', energy: [[0, .25], [3, .6], [t, .85]] } } };
};
