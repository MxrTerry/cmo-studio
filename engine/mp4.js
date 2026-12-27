// Minimal MP4 (ISO-BMFF) muxer: H.264/HEVC/AV1 video + AAC/Opus audio, fast-start layout.
// Input: chunks from WebCodecs. No dependencies.

const enc = new TextEncoder();
const u8 = (...a) => new Uint8Array(a);
const u16 = v => u8((v >> 8) & 255, v & 255);
const u32 = v => u8((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
const u64 = v => cat(u32(Math.floor(v / 4294967296)), u32(v >>> 0));
const str = s => enc.encode(s);
const zeros = n => new Uint8Array(n);
function cat(...parts) {
  let n = 0; for (const p of parts) n += p.length;
  const out = new Uint8Array(n); let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
const box = (type, ...payload) => { const p = cat(...payload); return cat(u32(p.length + 8), str(type), p); };
const full = (type, ver, flags, ...payload) => box(type, u8(ver, (flags >> 16) & 255, (flags >> 8) & 255, flags & 255), ...payload);
const table = (arr, fn) => { // big tables: avoid spreading tens of thousands of args
  const rows = arr.map(fn); let n = 0; for (const r of rows) n += r.length;
  const out = new Uint8Array(n); let o = 0; for (const r of rows) { out.set(r, o); o += r.length; }
  return out;
};
const MATRIX = cat(u32(0x10000), zeros(12), u32(0x10000), zeros(12), u32(0x40000000));

function runs(vals) { const r = []; for (const v of vals) { const l = r[r.length - 1]; if (l && l[1] === v) l[0]++; else r.push([1, v]); } return r; }

function descriptor(tag, ...payload) { const p = cat(...payload); return cat(u8(tag, 0x80, 0x80, 0x80 | (p.length >> 7), p.length & 127), p); }

const CP = { bt709: 1, 'bt470bg': 5, smpte170m: 6, smpte432: 12, bt2020: 9 };
const TC = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13, linear: 8, pq: 16, hlg: 18 };
const MC = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6, 'bt2020-ncl': 9 };

/**
 * @param video {width,height,timescale,codec,description,colorSpace,chunks:[{data,key,ts,dur}]}  ts/dur in microseconds
 * @param audio null | {codec:'aac'|'opus',sampleRate,channels,description,chunks:[{data,samples}],priming}
 */
export function mux(video, audio, meta = {}) {
  const TS = 90000, movieTS = 1000;
  const vs = video.chunks;
  const toTS = us => Math.round(us * TS / 1e6);
  // chunks arrive in decode order; decode times are the sorted presentation times
  const pts = vs.map(c => toTS(c.ts));
  const dts = [...pts].sort((a, b) => a - b);
  let shift = 0; for (let i = 0; i < pts.length; i++) shift = Math.max(shift, dts[i] - pts[i]);
  const durs = dts.map((d, i) => i + 1 < dts.length ? dts[i + 1] - d : toTS(vs[vs.length - 1].dur));
  const ctts = pts.map((p, i) => p - dts[i] + shift);
  const vDur = durs.reduce((a, b) => a + b, 0);
  const secs = vDur / TS;

  const tracks = [];
  { // video track
    const isAVC = video.codec.startsWith('avc1'), isHEVC = /^h(vc|ev)1/.test(video.codec);
    const entry = isAVC ? 'avc1' : isHEVC ? 'hvc1' : 'av01', cfg = isAVC ? 'avcC' : isHEVC ? 'hvcC' : 'av1C';
    const cs = video.colorSpace || {};
    const colr = box('colr', str('nclx'), u16(CP[cs.primaries] || 1), u16(TC[cs.transfer] || 1), u16(MC[cs.matrix] ?? 1), u8(cs.fullRange ? 128 : 0));
    const stsd = full('stsd', 0, 0, u32(1), box(entry, zeros(6), u16(1), zeros(16), u16(video.width), u16(video.height),
      u32(0x480000), u32(0x480000), zeros(4), u16(1), zeros(32), u16(24), u16(0xffff), box(cfg, video.description), colr,
      box('pasp', u32(1), u32(1))));
    tracks.push({
      id: 1, handler: 'vide', name: 'Video', ts: TS, dur: vDur, w: video.width, h: video.height,
      hdr: full('vmhd', 0, 1, zeros(8)), stsd, edit: shift,
      stts: runs(durs), ctts: shift || ctts.some(c => c) ? runs(ctts) : null,
      sync: vs.map((c, i) => c.key ? i + 1 : 0).filter(Boolean), samples: vs.map(c => c.data), vol: 0, step: i => dts[i] / TS,
    });
  }
  if (audio && audio.chunks.length) {
    const aac = audio.codec === 'aac';
    const n = audio.chunks.reduce((a, c) => a + c.samples, 0);
    const dec = aac
      ? full('esds', 0, 0, descriptor(3, u16(1), u8(0), descriptor(4, u8(0x40, 0x15), zeros(3), u32(320000), u32(256000), descriptor(5, audio.description)), descriptor(6, u8(2))))
      : box('dOps', u8(0, audio.channels), u16(312), u32(audio.sampleRate), u16(0), u8(0));
    const stsd = full('stsd', 0, 0, u32(1), box(aac ? 'mp4a' : 'Opus', zeros(6), u16(1), zeros(8), u16(audio.channels), u16(16), zeros(4), u32(audio.sampleRate * 65536), dec));
    let acc = 0; const starts = audio.chunks.map(c => { const s = acc; acc += c.samples; return s; });
    tracks.push({
      id: 2, handler: 'soun', name: 'Audio', ts: audio.sampleRate, dur: n, w: 0, h: 0, hdr: full('smhd', 0, 0, zeros(4)), stsd,
      edit: audio.priming || 0, stts: runs(audio.chunks.map(c => c.samples)), ctts: null, sync: null,
      samples: audio.chunks.map(c => c.data), vol: 0x100, step: i => starts[i] / audio.sampleRate,
    });
  }
  // interleave into ~0.5s chunks
  const order = [];
  for (const t of tracks) {
    t.chunks = []; let cur = null;
    t.samples.forEach((s, i) => { const b = Math.floor(t.step(i) * 2); if (!cur || cur.b !== b) { cur = { b, first: i, n: 0, size: 0, t }; t.chunks.push(cur); order.push(cur); } cur.n++; cur.size += s.length; });
  }
  order.sort((a, b) => a.b - b.b || a.t.id - b.t.id);
  const mdatSize = order.reduce((a, c) => a + c.size, 0);

  const ftyp = box('ftyp', str('isom'), u32(512), str('isomiso2avc1mp41'));
  const build = base => {
    let o = base; for (const c of order) { c.off = o; o += c.size; }
    const traks = tracks.map(t => {
      const stsc = []; t.chunks.forEach((c, i) => { const l = stsc[stsc.length - 1]; if (!l || l[1] !== c.n) stsc.push([i + 1, c.n]); });
      const stbl = box('stbl', t.stsd,
        full('stts', 0, 0, u32(t.stts.length), table(t.stts, r => cat(u32(r[0]), u32(r[1])))),
        t.ctts ? full('ctts', 0, 0, u32(t.ctts.length), table(t.ctts, r => cat(u32(r[0]), u32(r[1])))) : zeros(0),
        t.sync ? full('stss', 0, 0, u32(t.sync.length), table(t.sync, u32)) : zeros(0),
        full('stsc', 0, 0, u32(stsc.length), table(stsc, r => cat(u32(r[0]), u32(r[1]), u32(1)))),
        full('stsz', 0, 0, u32(0), u32(t.samples.length), table(t.samples, s => u32(s.length))),
        full('co64', 0, 0, u32(t.chunks.length), table(t.chunks, c => u64(c.off))));
      const playable = Math.min(secs, (t.dur - (t.id === 2 ? t.edit : 0)) / t.ts);
      const mdur = Math.round(playable * movieTS);
      return box('trak',
        full('tkhd', 0, 3, zeros(8), u32(t.id), zeros(4), u32(mdur), zeros(8), u16(0), u16(0), u16(t.vol), u16(0), MATRIX, u32(t.w * 65536), u32(t.h * 65536)),
        box('edts', full('elst', 0, 0, u32(1), u32(mdur), u32(t.edit), u32(0x10000))),
        box('mdia', full('mdhd', 0, 0, zeros(8), u32(t.ts), u32(t.dur), u16(0x55c4), u16(0)),
          full('hdlr', 0, 0, zeros(4), str(t.handler), zeros(12), str(t.name + '\0')),
          box('minf', t.hdr, box('dinf', full('dref', 0, 0, u32(1), full('url ', 0, 1))), stbl)));
    });
    const mv = Math.round(secs * movieTS);
    const tool = meta.title ? [box('udta', full('meta', 0, 0, full('hdlr', 0, 0, zeros(4), str('mdir'), str('appl'), zeros(9)),
      box('ilst', box('\u00a9nam'.replace('\u00a9', 'c'), box('data', u32(1), u32(0), str(meta.title))))))] : [];
    if (tool.length) { // fourcc uses byte 0xA9, which is not valid UTF-8 text
      const b = tool[0]; for (let i = 0; i < b.length - 4; i++) if (b[i] === 99 && b[i + 1] === 110 && b[i + 2] === 97 && b[i + 3] === 109) { b[i] = 0xa9; break; }
    }
    return box('moov', full('mvhd', 0, 0, zeros(8), u32(movieTS), u32(mv), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(3)), ...traks, ...tool);
  };
  const probe = build(0).length;
  const big = mdatSize + 16 > 0xffffffff;
  const head = big ? cat(u32(1), str('mdat'), u64(mdatSize + 16)) : cat(u32(mdatSize + 8), str('mdat'));
  const moov = build(ftyp.length + probe + head.length);
  const parts = [ftyp, moov, head];
  for (const c of order) for (let i = c.first; i < c.first + c.n; i++) parts.push(c.t.samples[i]);
  return new Blob(parts, { type: 'video/mp4' });
}
