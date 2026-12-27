// Styles are the SKIN. Techniques are the IDEA. Any technique runs in any style.
// p: bg, ink, a (accent), b (second), c (third), mute. enter: how text arrives. finish: film surface.
(function (root) {
  const styles = [
    { id: 'swiss', name: 'Swiss signal', mood: 'exact, confident, adult', fits: ['b2b', 'infra', 'finance', 'product'], energy: 2, warmth: 1,
      p: { bg: '#f1efe9', ink: '#121212', a: '#e2231a', b: '#1f3fd6', c: '#f3b61f', mute: '#b9b5aa' },
      display: '"Inter Tight","Helvetica Neue",Arial,sans-serif', text: '"Inter Tight","Helvetica Neue",Arial,sans-serif', mono: '"JetBrains Mono",Consolas,monospace', dw: 700, ls: -.04, lh: .98, enter: 'rise', finish: { grain: .03, vig: 0 }, lineage: 'Vignelli, Experimental Jetset' },
    { id: 'noir', name: 'Noir theatre', mood: 'premium, tense, cinematic', fits: ['security', 'luxury', 'launch', 'finance'], energy: 1, warmth: 1,
      p: { bg: '#0c0b0b', ink: '#f2ebdd', a: '#e8a33d', b: '#8f2d22', c: '#5b6b73', mute: '#4a4643' },
      display: '"Instrument Serif",Georgia,serif', text: '"Instrument Sans",Arial,sans-serif', mono: '"DM Mono",Consolas,monospace', dw: 400, ls: -.025, lh: 1, enter: 'blur', finish: { grain: .1, vig: .45 }, lineage: 'Caravaggio light, Deakins restraint' },
    { id: 'acid', name: 'Acid manifesto', mood: 'loud, young, unapologetic', fits: ['consumer', 'creator', 'culture', 'devtool'], energy: 3, warmth: 2,
      p: { bg: '#d8ff36', ink: '#0b0b0b', a: '#ff3f8e', b: '#3a22ff', c: '#ffffff', mute: '#a5c62a' },
      display: 'Anton,Impact,"Arial Narrow",sans-serif', text: '"Archivo",Arial,sans-serif', mono: '"Space Mono",Consolas,monospace', dw: 400, ls: -.01, lh: .92, upper: true, enter: 'slam', finish: { grain: .05, vig: 0 }, lineage: 'Paula Scher, Hype Williams' },
    { id: 'editorial', name: 'Warm editorial', mood: 'human, literate, trusted', fits: ['personal', 'health', 'education', 'culture'], energy: 1, warmth: 3,
      p: { bg: '#ece4d4', ink: '#221c15', a: '#c4432a', b: '#2e5a4c', c: '#d9a441', mute: '#b5a88f' },
      display: 'Fraunces,Georgia,serif', text: 'Newsreader,Georgia,serif', mono: '"DM Mono",Consolas,monospace', dw: 500, ls: -.03, lh: 1.02, enter: 'rise', finish: { grain: .07, vig: .12 }, lineage: 'George Lois covers, Tibor Kalman' },
    { id: 'archive', name: 'Archive duotone', mood: 'intellectual, conspiratorial', fits: ['finance', 'personal', 'culture', 'media'], energy: 2, warmth: 0,
      p: { bg: '#0e2a2a', ink: '#d9fbf2', a: '#7df0cf', b: '#2f6d68', c: '#ffffff', mute: '#3e7772' },
      display: '"Schibsted Grotesk",Arial,sans-serif', text: '"Schibsted Grotesk",Arial,sans-serif', mono: '"IBM Plex Mono",Consolas,monospace', dw: 600, ls: -.035, lh: 1, enter: 'cut', finish: { grain: .12, vig: .2, dots: .22 }, lineage: 'Halftone unity over mixed footage, seen in 2026 launch edits' },
    { id: 'workwear', name: 'Labelled object', mood: 'ironic, industrial, self-aware', fits: ['fashion', 'creator', 'consumer', 'culture'], energy: 2, warmth: 0,
      p: { bg: '#e7e7e4', ink: '#0a0a0a', a: '#ff5a00', b: '#1677ff', c: '#ffffff', mute: '#a8a8a4' },
      display: 'Archivo,"Arial Black",Arial,sans-serif', text: 'Archivo,Arial,sans-serif', mono: '"JetBrains Mono",Consolas,monospace', dw: 800, ls: -.045, lh: .94, enter: 'cut', label: true, finish: { grain: .04, vig: 0 }, lineage: 'The 3% rule and readymade thinking of Virgil Abloh, without his marks' },
    { id: 'daylight', name: 'Surreal daylight', mood: 'playful, desirable, clean air', fits: ['consumer', 'fashion', 'food', 'launch'], energy: 2, warmth: 3,
      p: { bg: '#a9d0ec', ink: '#17213a', a: '#ffc928', b: '#e8432c', c: '#f6b1c6', mute: '#7fb0d3' },
      display: '"Familjen Grotesk",Arial,sans-serif', text: '"Familjen Grotesk",Arial,sans-serif', mono: '"DM Mono",Consolas,monospace', dw: 700, ls: -.045, lh: .96, enter: 'slide', finish: { grain: .04, vig: .06 }, lineage: 'Oversized-object fashion campaigns' },
    { id: 'lab', name: 'Quiet lab', mood: 'scientific, calm, precise', fits: ['b2b', 'health', 'ai', 'infra'], energy: 1, warmth: 1,
      p: { bg: '#e8ede7', ink: '#14201a', a: '#0f6b49', b: '#8fd3b6', c: '#d2563a', mute: '#a9b8ad' },
      display: '"Instrument Serif",Georgia,serif', text: '"Hanken Grotesk",Arial,sans-serif', mono: '"Geist Mono","JetBrains Mono",Consolas,monospace', dw: 400, ls: -.03, lh: 1, enter: 'type', finish: { grain: .03, vig: 0, grid: true }, lineage: 'Kenya Hara, field guides, industrial launch films' },
    { id: 'riso', name: 'Riso print', mood: 'handmade, cheerful, community', fits: ['education', 'consumer', 'personal', 'food'], energy: 2, warmth: 3,
      p: { bg: '#f5ecda', ink: '#22307a', a: '#ff5648', b: '#00a287', c: '#ffbf3f', mute: '#c9bfae' },
      display: '"Bricolage Grotesque",Arial,sans-serif', text: '"Bricolage Grotesque",Arial,sans-serif', mono: '"Space Mono",Consolas,monospace', dw: 800, ls: -.045, lh: .95, enter: 'rise', overprint: true, finish: { grain: .14, vig: 0 }, lineage: 'Two-ink print, Eames playfulness' },
    { id: 'redline', name: 'Black, white, one red', mood: 'urgent, historic, serious', fits: ['launch', 'media', 'security', 'personal'], energy: 3, warmth: 0,
      p: { bg: '#101010', ink: '#f6f6f3', a: '#ff2a1a', b: '#8a8a86', c: '#ffffff', mute: '#4b4b49' },
      display: '"Big Shoulders Display","Arial Narrow",Impact,sans-serif', text: '"Hanken Grotesk",Arial,sans-serif', mono: '"IBM Plex Mono",Consolas,monospace', dw: 800, ls: -.015, lh: .9, upper: true, enter: 'slam', finish: { grain: .13, vig: .25 }, lineage: 'Constructivist posters, archival montage with one colour' },
  ];
  const families = ['Inter+Tight:wght@400;500;700;800', 'Instrument+Serif:ital@0;1', 'Instrument+Sans:wght@400;600', 'Anton', 'Archivo:wght@400;600;800', 'Fraunces:opsz,wght@9..144,400;9..144,500;9..144,700', 'Newsreader:wght@400;600', 'Schibsted+Grotesk:wght@400;600;800', 'Familjen+Grotesk:wght@400;700', 'Hanken+Grotesk:wght@400;600', 'Bricolage+Grotesque:wght@400;800', 'Big+Shoulders+Display:wght@400;800', 'JetBrains+Mono:wght@400;700', 'DM+Mono:wght@400;500', 'Space+Mono:wght@400;700', 'IBM+Plex+Mono:wght@400;600', 'Geist+Mono:wght@400;600'];
  root.VM_STYLES = { styles, byId: Object.fromEntries(styles.map(s => [s.id, s])), fontCss: 'https://fonts.googleapis.com/css2?' + families.map(f => 'family=' + f).join('&') + '&display=swap' };
})(typeof window !== 'undefined' ? window : globalThis);
