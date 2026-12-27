// Real footage inside a film: exact frames from MP4/MOV (H.264, HEVC, AV1, VP9) through WebCodecs,
// anything else the browser can play (WebM, some OGV) through a <video> element.
// openClip(blob, name) -> { width, height, duration, fps, reader() }; reader.at(seconds) -> VideoFrame or <video>, reader.close()

const u32 = (d, o) => d.getUint32(o), str = (d, o) => String.fromCharCode(d.getUint8(o), d.getUint8(o + 1), d.getUint8(o + 2), d.getUint8(o + 3));
function boxes(d, a, b) { const out = []; while (a + 8 <= b) { let n = u32(d, a), h = 8; const t = str(d, a + 4); if (n === 1) { n = Number(d.getBigUint64(a + 8)); h = 16; } if (n === 0) n = b - a; if (n < h || a + n > b + 8) break; out.push({ t, a: a + h, b: Math.min(b, a + n), s: a }); a += n; } return out; }
const find = (d, box, ...path) => { let c = box; for (const p of path) { c = boxes(d, c.a, c.b).find(x => x.t === p); if (!c) return null; } return c; };

/** Order, times and length from raw sample tables */
function finish({ width, height, rot, codec, desc, ts, n, pts, key, pos, size }) {
  let lo = Infinity; for (const p of pts) lo = Math.min(lo, p); const us = Array.from(pts, p => Math.round((p - lo) / ts * 1e6)), order = us.map((_, i) => i).sort((a, b) => us[a] - us[b]), dur = us[order[n - 1]] / 1e6 + (n > 1 ? (us[order[n - 1]] - us[order[0]]) / 1e6 / (n - 1) : .04);
  return { width, height, rot, codec, desc, n, us, order, key, pos, size, duration: dur, fps: n / dur };
}
/** Fragmented files (moof + mdat pairs), as many stock sites deliver them */
async function fragments(blob, at, d, root, mvex, trak) {
  const id = (b => u32(d, b.a + (d.getUint8(b.a) === 1 ? 20 : 12)))(find(d, trak, 'tkhd')), trex = boxes(d, mvex.a, mvex.b).find(x => x.t === 'trex' && u32(d, x.a + 4) === id), D = trex ? { dur: u32(d, trex.a + 12), size: u32(d, trex.a + 16), flags: u32(d, trex.a + 20) } : { dur: 0, size: 0, flags: 0 }, pts = [], key = [], pos = [], size = []; let clock = 0; at += root.b;
  while (at + 8 <= blob.size) {
    const h = new DataView(await blob.slice(at, at + 16).arrayBuffer()); let n = u32(h, 0); const t = str(h, 4); if (n === 1) n = Number(h.getBigUint64(8)); if (n === 0) n = blob.size - at; if (n < 8) break;
    if (t === 'moof') { const m = new DataView(await blob.slice(at, at + n).arrayBuffer()); for (const traf of boxes(m, 8, n).filter(x => x.t === 'traf')) {
      const B = boxes(m, traf.a, traf.b), hd = B.find(x => x.t === 'tfhd'); if (!hd || u32(m, hd.a + 4) !== id) continue; const F = u32(m, hd.a) & 0xffffff; let o = hd.a + 8, base = at, dd = D.dur, ds = D.size, df = D.flags; if (F & 1) { base = Number(m.getBigUint64(o)); o += 8; } if (F & 2) o += 4; if (F & 8) { dd = u32(m, o); o += 4; } if (F & 16) { ds = u32(m, o); o += 4; } if (F & 32) df = u32(m, o);
      const td = B.find(x => x.t === 'tfdt'); if (td) clock = m.getUint8(td.a) === 1 ? Number(m.getBigUint64(td.a + 4)) : u32(m, td.a + 4); let p = base;
      for (const r of B.filter(x => x.t === 'trun')) { const G = u32(m, r.a) & 0xffffff, c = u32(m, r.a + 4); let q = r.a + 8, first = null; if (G & 1) { p = base + m.getInt32(q); q += 4; } if (G & 4) { first = u32(m, q); q += 4; } for (let i = 0; i < c; i++) { let du = dd, sz = ds, fl = i === 0 && first != null ? first : df, ct = 0; if (G & 256) { du = u32(m, q); q += 4; } if (G & 512) { sz = u32(m, q); q += 4; } if (G & 1024) { fl = u32(m, q); q += 4; } if (G & 2048) { ct = m.getInt32(q); q += 4; } pts.push(clock + ct); key.push(fl & 0x10000 ? 0 : 1); pos.push(p); size.push(sz); p += sz; clock += du; } }
    } } at += n;
  }
  return { n: pts.length, pts, key, pos, size };
}
/** Sample table of the first video track */
async function parse(blob) {
  let at = 0, moov = null; while (at + 8 <= blob.size) { const h = new DataView(await blob.slice(at, at + 16).arrayBuffer()); let n = u32(h, 0); const t = str(h, 4); if (n === 1) n = Number(h.getBigUint64(8)); if (n === 0) n = blob.size - at; if (n < 8) break; if (t === 'moov') { moov = await blob.slice(at, at + n).arrayBuffer(); break; } if (at === 0 && t !== 'ftyp' && t !== 'wide' && t !== 'free' && t !== 'mdat' && t !== 'skip') return null; at += n; }
  if (!moov) return null; const d = new DataView(moov), root = { a: 8, b: moov.byteLength }; const mvex = find(d, root, 'mvex');
  for (const trak of boxes(d, root.a, root.b).filter(x => x.t === 'trak')) {
    const hdlr = find(d, trak, 'mdia', 'hdlr'); if (!hdlr || str(d, hdlr.a + 8) !== 'vide') continue;
    const mdhd = find(d, trak, 'mdia', 'mdhd'), v1 = d.getUint8(mdhd.a) === 1, ts = u32(d, mdhd.a + (v1 ? 20 : 12)), stbl = find(d, trak, 'mdia', 'minf', 'stbl'), g = n => { const b = find(d, stbl, n); return b && b.a; };
    const tkhd = find(d, trak, 'tkhd'), mo = tkhd.a + (d.getUint8(tkhd.a) === 1 ? 52 : 40), rot = Math.round(Math.atan2(d.getInt32(mo + 4), d.getInt32(mo)) * 180 / Math.PI);
    const stsd = find(d, stbl, 'stsd'), e = boxes(d, stsd.a + 8, stsd.b)[0], width = d.getUint16(e.a + 24), height = d.getUint16(e.a + 26), conf = boxes(d, e.a + 78, e.b), hex = (x, n = 2) => x.toString(16).padStart(n, '0'); let codec, desc;
    const c = conf.find(x => ['avcC', 'hvcC', 'av1C', 'vpcC'].includes(x.t)); if (!c) return null; const B = i => d.getUint8(c.a + i);
    if (c.t === 'avcC') { codec = `${e.t}.${hex(B(1))}${hex(B(2))}${hex(B(3))}`; desc = moov.slice(c.a, c.b); }
    else if (c.t === 'hvcC') { const p = B(1), f = u32(d, c.a + 2); let r = 0; for (let i = 0; i < 32; i++) r |= ((f >>> i) & 1) << (31 - i); let con = ''; for (let i = 11; i >= 6; i--) if (B(i) || con) con = '.' + hex(B(i), 1) + con; codec = `${e.t}.${['', 'A', 'B', 'C'][p >> 6]}${p & 31}.${(r >>> 0).toString(16)}.${p & 32 ? 'H' : 'L'}${B(12)}${con}`; desc = moov.slice(c.a, c.b); }
    else if (c.t === 'av1C') { const p = B(1), q = B(2); codec = `av01.${p >> 5}.${String(p & 31).padStart(2, '0')}${q & 128 ? 'H' : 'M'}.${q & 64 ? '10' : '08'}`; }
    else codec = `vp09.${String(B(4)).padStart(2, '0')}.${String(B(5)).padStart(2, '0')}.${String(B(6) >> 4).padStart(2, '0')}`;
    if (mvex) { const S = await fragments(blob, at, d, root, mvex, trak); if (!S || !S.n) return null; return finish({ width, height, rot, codec, desc, ts, ...S }); }
    const z = g('stsz'), n = u32(d, z + 8), same = u32(d, z + 4), size = new Uint32Array(n), pts = new Float64Array(n), pos = new Float64Array(n), key = new Uint8Array(n); for (let i = 0; i < n; i++) size[i] = same || u32(d, z + 12 + i * 4);
    { const o = g('stts'), m = u32(d, o + 4); let i = 0, t = 0; for (let j = 0; j < m; j++) { const c = u32(d, o + 8 + j * 8), dt = u32(d, o + 12 + j * 8); for (let q = 0; q < c && i < n; q++) { pts[i++] = t; t += dt; } } }
    const ct = g('ctts'); if (ct) { const m = u32(d, ct + 4); let i = 0; for (let j = 0; j < m; j++) { const c = u32(d, ct + 8 + j * 8), off = d.getInt32(ct + 12 + j * 8); for (let q = 0; q < c && i < n; q++) pts[i++] += off; } }
    const ss = g('stss'); if (ss) for (let j = 0; j < u32(d, ss + 4); j++) key[u32(d, ss + 8 + j * 4) - 1] = 1; else key.fill(1);
    { const o64 = g('co64'), co = o64 || g('stco'), nc = u32(d, co + 4), sc = g('stsc'), ns = u32(d, sc + 4); let i = 0, r = 0; for (let ch = 1; ch <= nc && i < n; ch++) { while (r + 1 < ns && u32(d, sc + 8 + (r + 1) * 12) <= ch) r++; let p = o64 ? Number(d.getBigUint64(co + 8 + (ch - 1) * 8)) : u32(d, co + 8 + (ch - 1) * 4); for (let q = 0; q < u32(d, sc + 12 + r * 12) && i < n; q++) { pos[i] = p; p += size[i++]; } } }
    return finish({ width, height, rot, codec, desc, ts, n, pts, key, pos, size });
  }
  return null;
}

class Exact { // walks forward through the file, jumps to a key frame only when it must
  constructor(blob, m) { Object.assign(this, { blob, m, q: [], fed: -1, last: -1, run: false }); }
  start(i) { this.stop(); const m = this.m; this.dec = new VideoDecoder({ output: f => { if (this.dec && !this.closed) this.q.push(f); else f.close(); if (this.wake) this.wake(); }, error: e => { this.err = e; if (this.wake) this.wake(); } }); this.dec.configure({ codec: m.codec, codedWidth: m.width, codedHeight: m.height, description: m.desc, optimizeForLatency: false }); this.fed = i; this.last = -1; this.ended = false; this.run = true; }
  stop() { this.q.forEach(f => f.close()); this.q = []; if (this.dec && this.dec.state !== 'closed') this.dec.close(); this.dec = null; this.run = false; }
  async bytes(i) { const m = this.m; if (!this.buf || m.pos[i] < this.b0 || m.pos[i] + m.size[i] > this.b0 + this.buf.byteLength) { const next = this.buf && m.pos[i] >= this.b0 && m.pos[i] <= this.b0 + this.buf.byteLength + 4e6; this.step = !this.blob.remote ? 8e6 : next ? Math.min(8e6, this.step * 2) : 6e5; /* a still far away costs little, a run of frames is read in bigger pieces */ const b0 = m.pos[i], buf = await this.blob.slice(b0, b0 + Math.max(m.size[i], this.step)).arrayBuffer(); this.b0 = b0; this.buf = buf; return new Uint8Array(buf, 0, m.size[i]); /* two shots may read the same clip at once: never trust the shared window after a wait */ } return new Uint8Array(this.buf, m.pos[i] - this.b0, m.size[i]); }
  async at(t) {
    const m = this.m, T = t * 1e6 + 500; let a = 0, b = m.n - 1; while (a < b) { const c = (a + b + 1) >> 1; if (m.us[m.order[c]] <= T) a = c; else b = c - 1; }
    const i = m.order[a], want = m.us[i]; if (this.cur && this.want === want) return this.cur; let k = i; while (k > 0 && !m.key[k]) k--;
    if (!this.run || want <= this.last || k > this.fed || this.ended) this.start(k); this.want = want;
    for (let guard = 0; ; guard++) {
      if (this.err) throw Error('footage: ' + this.err.message); let hit = null; while (this.q.length && this.q[0].timestamp <= want) { const f = this.q.shift(); this.last = f.timestamp; if (f.timestamp === want) { hit = f; break; } f.close(); }
      if (!hit && this.q.length && this.q[0].timestamp > want) hit = this.q.shift(); if (hit) { if (this.cur) this.cur.close(); return this.cur = hit; } if (guard > 4000) throw Error('footage: a frame never arrived');
      if (this.fed < m.n && this.dec.decodeQueueSize < 8) { const j = this.fed++; this.dec.decode(new EncodedVideoChunk({ type: m.key[j] ? 'key' : 'delta', timestamp: m.us[j], data: await this.bytes(j) })); if (this.fed === m.n) { /* never wait here: the chip may need frames we still hold before it can finish */ this.ended = true; const dec = this.dec; this.drained = false; const end = e => { if (this.dec !== dec) return; if (e) this.err = this.err || e; this.drained = true; if (this.wake) this.wake(); }; this.dec.flush().then(() => end(), end); } }
      else { if (this.fed >= m.n && this.drained && !this.q.length) { if (this.cur) return this.cur; throw Error('footage: the file ended early'); } await new Promise(r => { this.wake = r; setTimeout(r, 30); }); this.wake = null; }
    }
  }
  close() { this.closed = true; this.stop(); if (this.cur) this.cur.close(); this.cur = null; }
}
class Seek { // any file the browser plays
  constructor(url) { this.url = url; }
  async at(t) { if (!this.v) { const v = this.v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = this.url; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(Error('footage does not play')); }); } const v = this.v; if (Math.abs(v.currentTime - t) > .004) { await new Promise((ok, no) => { v.onseeked = ok; v.onerror = () => no(Error('footage seek failed')); v.currentTime = t; }); } return v; }
  close() { if (this.v) { this.v.removeAttribute('src'); this.v.load(); this.v = null; } }
}
/** A file on an archive, read in pieces through the local server: only the seconds you use are fetched */
export async function remote(url) {
  const get = async (a, b) => { for (let i = 0; ; i++) { try { const r = await fetch(url, { headers: { Range: `bytes=${a}-${b - 1}` } }); if (r.status === 206) return r; if (r.status === 200 && a === 0) throw Error('this source does not serve parts of a file: download it with `get`'); throw Error(`source answered ${r.status}`); } catch (e) { if (i > 2 || /does not serve/.test(e.message)) throw e; await new Promise(z => setTimeout(z, 1500 * (i + 1))); } } };
  const h = await get(0, 1024), size = +(h.headers.get('X-Total') || (h.headers.get('Content-Range') || '').split('/')[1]); await h.arrayBuffer(); if (!size) throw Error('unknown file size'); return { size, remote: true, slice: (a, b) => ({ arrayBuffer: async () => { b = Math.min(b, size); const out = new Uint8Array(b - a); for (let p = a; p < b; p += 8e6) out.set(new Uint8Array(await (await get(p, Math.min(b, p + 8e6))).arrayBuffer()), p - a); return out.buffer; } }) };
}
export async function openClip(blob, name = 'clip') {
  let m = null; try { m = await parse(blob); } catch { m = null; } if (m && m.rot === 0 && 'VideoDecoder' in globalThis) { try { if ((await VideoDecoder.isConfigSupported({ codec: m.codec, codedWidth: m.width, codedHeight: m.height, description: m.desc })).supported) return { name, width: m.width, height: m.height, duration: m.duration, fps: m.fps, exact: true, reader: () => new Exact(blob, m) }; } catch { } }
  if (blob.remote) throw Error(`"${name}" cannot be read in pieces (codec ${m ? m.codec : 'unknown'}). Download it with get, or pick the MP4 version.`); const url = URL.createObjectURL(blob), v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.src = url; await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(Error(`Footage "${name}" does not play in this browser. Use an MP4 (H.264) or WebM version.`)); }); return { name, width: v.videoWidth, height: v.videoHeight, duration: v.duration, fps: m ? m.fps : 0, exact: false, reader: () => new Seek(url) };
}

/** Black bars baked into an old copy: [x0, y0, x1, y1] of the real picture, 0..1. Cuts only bars that are there in three moments, on both sides, with a hard edge */
export async function bars(c) {
  if (c.box) return c.box; c.box = [0, 0, 1, 1]; if (c.duration > 90) return c.box;
  const N = 160, M = 120, cv = new OffscreenCanvas(N, M), x = cv.getContext('2d', { willReadFrequently: true }), col = new Float32Array(N), row = new Float32Array(M), r = c.reader();
  for (const q of [.1, .5, .85]) { x.drawImage(await r.at(c.duration * q), 0, 0, N, M); const d = x.getImageData(0, 0, N, M).data, C = new Float32Array(N), R = new Float32Array(M); for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = (j * N + i) * 4, l = Math.max(d[p], d[p + 1], d[p + 2]); C[i] += l / M; R[j] += l / N; } C.forEach((v, i) => col[i] = Math.max(col[i], v)); R.forEach((v, i) => row[i] = Math.max(row[i], v)); }
  if (r.close) r.close();
  const cut = L => { const n = L.length, m = Math.round(n * .22); let a = 0, b = n - 1; while (a < m && L[a] < 16) a++; while (n - 1 - b < m && L[b] < 16) b--; const l = a, r = n - 1 - b; return l < n * .025 || r < n * .025 || l >= m || r >= m || Math.abs(l - r) > n * .05 || L[a + 1] < 34 || L[b - 1] < 34 ? [0, 1] : [(a + 1) / n, b / n]; };
  const [x0, x1] = cut(col), [y0, y1] = cut(row); return c.box = [x0, y0, x1, y1];
}
