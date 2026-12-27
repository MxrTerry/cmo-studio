// H.264 works in blocks of 16 pixels, and 1080 is not a multiple of 16. Hardware encoders fill the missing rows with zeros,
// which is green, and the last visible rows take some of it. So the picture is handed over in whole blocks, with its own
// last row and column repeated, and the header tells the player where to cut.
export const whole = n => (n + 15) & ~15;

/** A canvas of whole blocks around the picture. grab(source) returns what to encode. */
export function blocks(w, h) {
  const W = whole(w), H = whole(h); if (W === w && H === h) return { W, H, dx: 0, dy: 0, grab: c => c };
  const cv = new OffscreenCanvas(W, H), x = cv.getContext('2d', { alpha: false }); x.imageSmoothingEnabled = false;
  return { W, H, dx: W - w, dy: H - h, grab: c => { x.drawImage(c, 0, 0, w, h); if (H > h) x.drawImage(c, 0, h - 1, w, 1, 0, h, w, H - h); if (W > w) { x.drawImage(c, w - 1, 0, 1, h, w, 0, W - w, h); if (H > h) x.drawImage(c, w - 1, h - 1, 1, 1, w, h, W - w, H - h); } return cv; } };
}

// one header (SPS), rewritten with the cut
function cropSps(nal, dx, dy) {
  const raw = [], out = []; for (let i = 1; i < nal.length; i++) { if (i > 2 && nal[i] === 3 && !nal[i - 1] && !nal[i - 2]) continue; raw.push(nal[i]); }
  let p = 0; const bit = () => (raw[p >> 3] >> (7 - (p++ & 7))) & 1, u = n => { let v = 0; while (n--) v = v * 2 + bit(); return v; }, ue = () => { let z = 0; while (!bit()) if (++z > 31) throw Error('unreadable video header'); return 2 ** z - 1 + u(z); }, se = () => { const k = ue(); return k & 1 ? (k + 1) / 2 : -k / 2; };
  const lists = n => { for (let i = 0; i < n; i++) if (bit()) { let last = 8, next = 8; for (let j = 0; j < (i < 6 ? 16 : 64); j++) { if (next) next = (last + se() + 256) % 256; last = next || last; } } };
  const profile = u(8); u(16); ue(); let chroma = 1; if ([100, 110, 122, 244, 44, 83, 86, 118, 128].includes(profile)) { chroma = ue(); if (chroma === 3) bit(); ue(); ue(); bit(); if (bit()) lists(chroma === 3 ? 12 : 8); }
  ue(); const poc = ue(); if (poc === 0) ue(); else if (poc === 1) { bit(); se(); se(); for (let n = ue(); n > 0; n--) se(); }
  ue(); bit(); ue(); ue(); const frames = bit(); if (!frames) bit(); bit();
  const head = p, had = bit(), c = had ? [ue(), ue(), ue(), ue()] : [0, 0, 0, 0], tail = p, ux = chroma === 1 || chroma === 2 ? 2 : 1, uy = (chroma === 1 ? 2 : 1) * (frames ? 1 : 2);
  if (had && (c[1] || c[3])) return nal; // the encoder has already written its own cut
  c[1] = dx / ux; c[3] = dy / uy;
  let end = raw.length * 8 - 1; p = end; while (end >= tail) { p = end; if (bit()) break; end--; } // the stop bit
  const bits = []; for (p = 0; p < head;) bits.push(bit()); bits.push(1); for (const v of c) { const s = (v + 1).toString(2); for (let i = 1; i < s.length; i++) bits.push(0); for (const q of s) bits.push(+q); }
  for (p = tail; p < end;) bits.push(bit()); bits.push(1); while (bits.length & 7) bits.push(0);
  let zeros = 0; out.push(nal[0]); for (let i = 0; i < bits.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b = b * 2 + bits[i + j]; if (zeros >= 2 && b <= 3) { out.push(3); zeros = 0; } out.push(b); zeros = b ? 0 : zeros + 1; }
  return new Uint8Array(out);
}

/** The decoder description (avcC) with the cut inside. */
export function cropAvc(desc, { dx, dy }) {
  if (!desc || !(dx || dy)) return desc; const out = [...desc.subarray(0, 6)]; let p = 6; for (let i = desc[5] & 31; i > 0; i--) { const n = desc[p] << 8 | desc[p + 1], s = cropSps(desc.subarray(p + 2, p + 2 + n), dx, dy); out.push(s.length >> 8, s.length & 255, ...s); p += 2 + n; }
  return new Uint8Array([...out, ...desc.subarray(p)]);
}

/** Some encoders repeat the header inside the key frames: the same cut there. */
export function cropKey(data, { dx, dy }) {
  if (!(dx || dy)) return data; const v = new DataView(data.buffer, data.byteOffset, data.byteLength), parts = []; let p = 0, hit = false;
  while (p + 4 < data.length) { const n = v.getUint32(p); if (!n || p + 4 + n > data.length) return data; let s = data.subarray(p + 4, p + 4 + n); if ((s[0] & 31) === 7) { s = cropSps(s, dx, dy); hit = true; } parts.push(s); p += 4 + n; }
  if (!hit) return data; const out = new Uint8Array(parts.reduce((a, s) => a + 4 + s.length, 0)), o = new DataView(out.buffer); p = 0; for (const s of parts) { o.setUint32(p, s.length); out.set(s, p + 4); p += 4 + s.length; } return out;
}
