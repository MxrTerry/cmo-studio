# Tools and Assets
Checked 2026-12-25. Read this before generating voice, sound or music, sourcing images, or encoding the final file.

**Tags.** `[official]` = vendor docs, licence or spec. `[reported]` = third party. `[interpretation]` = our rule. `[tested]` = the URL was called on 2026-12-25 and answered as described. Sources are in section 5.
## Contents
1 ElevenLabs API &middot; 2 Images and video: sources and licences &middot; 3 Product screenshots, logos, people &middot; 4 Browser rendering: WebCodecs, H.264/HEVC, AAC &middot; 5 Sources and gaps
## 1. ElevenLabs API
**Two ways in: the connector in Claude, or a key** (`crafts/sound-author.md`, "Two ways to ElevenLabs"). **The studio already speaks to the API.** The sound author writes `voice/score.json` and runs `quote`, `voice`, `sfx`, `music` (engine.md section 15). This section is for understanding an error or a price. Default model of the studio: `eleven_v4`.
Base `https://api.elevenlabs.io`; EU residency host `https://api.eu.residency.elevenlabs.io` [official][el-ts]. Header `xi-api-key: <key>` [official][el-tts]. The user sets the key as an environment variable. Never print it, store it in a project file or put it in client-side code.
### 1.1 Models
| Model ID | Use | Italian | Max characters |
|---|---|---|---|
| `eleven_v4` | Best quality, audio tags, multi-speaker | yes | 100,000 |
| `eleven_v4_turbo` | Real-time v4 | yes | n/s |
| `eleven_v3` | Expressive, previous generation | yes | 5,000 |
| `eleven_multilingual_v2` | Stable long narration; API default | yes | 10,000 |
| `eleven_flash_v2_5` | Fast and half price | yes | 40,000 |
| `eleven_text_to_sound_v3` | Sound effects, looping | - | - |
| `music_v2_5` / `music_v2` | Music | not stated | - |

[official][el-models]. **Retiring**: `music_v1` on 2027-01-31, `eleven_text_to_sound_v2` on 2027-03-01 [official][el-models]. Both are still the API *defaults* [official][el-sfx] [official][el-music], so **always send `model_id`**.

v4 supports only Stability and Similarity (plus Clone Strength for professional clones). Style, Speed and SSML are not available; tags such as `[whispering]` work but are not fully reliable [official][el-v4]. For pauses use punctuation, line breaks or `[short pause]` [reported][el-v4-guide].

**Pick** `[interpretation]`: `eleven_v4` for hero films; `eleven_multilingual_v2` when you need `speed`, or as a fallback when v4 timestamps fail. Set the pace by editing words, not by stretching audio.
### 1.2 Speech with timestamps (use this for captions and kinetic type)
```
POST /v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128
Content-Type: application/json
xi-api-key: <key>
```
```json
{
  "text": "La tua settimana. Senza fogli Excel.",
  "model_id": "eleven_multilingual_v2",
  "voice_settings": { "stability": 0.5, "similarity_boost": 0.75, "style": 0, "use_speaker_boost": true, "speed": 1 },
  "seed": 42, "apply_text_normalization": "auto"
}
```
Response 200 [official][el-ts]:
```json
{
  "audio_base64": "base64_encoded_audio_string",
  "alignment": {
    "characters": ["H", "e", "l", "l", "o"],
    "character_start_times_seconds": [0, 0.1, 0.2, 0.3, 0.4],
    "character_end_times_seconds": [0.1, 0.2, 0.3, 0.4, 0.5]
  },
  "normalized_alignment": { "characters": [], "character_start_times_seconds": [], "character_end_times_seconds": [] }
}
```
- Timing is per **character**. Build words by splitting on spaces: start = first character's start, end = last character's end.
- `alignment` follows your text; `normalized_alignment` follows the spoken form ("4K" may become words). Use `alignment` for captions. Either may be null.
- `language_code` is not supported for multilingual v2 [official][el-ts].
- `previous_text` / `next_text` keep intonation across separate lines. Max 3 pronunciation dictionaries. `seed` is best effort.
- Errors: 422 with `detail[]` (`loc`, `msg`, `type`). The docs do not say which models support this endpoint. **Test v4 once** and fall back.

Plain audio: `POST /v1/text-to-speech/{voice_id}` with the same body returns the file [official][el-tts].

**Output formats** [official][el-tts]: `mp3_44100_128` default; `mp3_44100_192` needs Creator or above; `pcm_44100` and `wav_44100` need Pro; `pcm_48000`, `wav_48000` and `opus_48000_192` state no restriction. **Use `wav_48000`** if accepted: 48 kHz matches video.
### 1.3 Voices
```
GET /v2/voices?search=italian&language=it&page_size=20&high_quality=true
```
```json
{ "voices": [ { "voice_id": "...", "name": "...", "category": "premade", "labels": {}, "description": "...", "preview_url": "..." } ],
  "has_more": true, "total_count": 1, "next_page_token": "..." }
```
Filters: `voice_type`, `category`, `gender`, `age`, `accent`, `language`, `use_cases`; page size max 100 [official][el-voices]. Offer 3 voices with `preview_url` and let the user choose. **Clone only the user's own voice or one with written consent.**
### 1.4 Sound effects
```
POST /v1/sound-generation?output_format=mp3_44100_128
```
```json
{ "text": "Dry, soft mechanical UI click, very short, no reverb",
  "duration_seconds": 0.5, "prompt_influence": 0.6, "loop": false,
  "model_id": "eleven_text_to_sound_v3" }
```
Duration 0.5-30 s; `prompt_influence` 0-1, default 0.3; returns audio bytes, not JSON [official][el-sfx]. Kit per film: 1 riser (3 s), 1 impact, 1 sub drop, 3 clicks, 1 whoosh, 1 room tone (looped).
### 1.5 Music
```
POST /v1/music?output_format=auto
```
```json
{ "prompt": "Minimal electronic, 120 BPM, dry percussion, sub bass, one-bar silence at 0:06, no vocals",
  "music_length_ms": 45000, "model_id": "music_v2_5", "force_instrumental": true }
```
- `music_length_ms` 3,000-600,000, only with `prompt`. `seed` cannot be combined with `prompt` [official][el-music].
- For cut-accurate structure use `composition_plan` instead of `prompt` (v2 models enforce durations) [official][el-music]:
```json
{ "model_id": "music_v2_5",
  "composition_plan": { "chunks": [
    { "text": "[Intro] {sparse pulse, rising tension}", "duration_ms": 6000,
      "positive_styles": ["minimal electronic", "120 BPM"], "negative_styles": ["vocals"] },
    { "text": "[Drop] {full groove, sub bass}", "duration_ms": 24000, "positive_styles": ["driving percussion"], "negative_styles": ["vocals"] } ] } }
```
- Chunk duration 3,000-120,000 ms. `sign_with_c2pa: true` works for MP3 only. BPM in the prompt is a request, not a guarantee: detect the beat before locking cuts. `[interpretation]`
### 1.6 Plans, price, rights
Monthly price / credits: Free $0 / 10k; Starter $6 / 30k; Creator $22 / 121k; Pro $99 / 600k; Scale $299 / 1.8M; Business $990 / 6M. **Free has no commercial licence**; paid plans do.

[official][el-pricing]; the free-plan ban is in the help centre [official][el-publish]. Output made without a paid plan does not become commercial after upgrading, and Beta services are outside the licence [official][el-publish].

**API price**: v4, v3 and Multilingual v2 $0.08 per 1,000 characters; Flash $0.04; effects $0.12/min; music $0.15/min [official][el-api-price]. A 90 s film (about 1,300 characters, one minute of effects, 90 s of music) costs about $0.45 per take.

**Music terms, updated 2026-10-09** [official][el-music-terms]:
- Online and offline commercial use allowed, *except* film, TV, radio and studio games below Enterprise Music. Ads are not named.
- **Eligibility**: Free, Starter, Creator and Pro are for *individuals*. Scale: under 10 employees. Business: under 50. Above that, Enterprise.
- Free needs an "Eleven Music" credit. The terms table lists commercial use for Free too, which conflicts with the help centre; treat Free as non-commercial.
- Releasing tracks on streaming services needs Creator or above. Music libraries are not allowed.
- **So**: ask "individual or company, how many employees?" before generating music. If the plan does not fit, synthesise the soundtrack in the browser or use a licensed library.
## 2. Images and video: sources and licences
Order of preference `[interpretation]`: the user's own assets, then rendered graphics, open-access museums and NASA, stock libraries, Creative Commons with attribution. **Ask before downloading.** Save a rights record per file: URL, author, licence, version, date.

| Source | Key? | Query URL | Limits | Licence and credit |
|---|---|---|---|---|
| **Openverse** | no; a free one raises the limits | built in: `sounds` and `find -Quality live`. By hand: `https://api.openverse.org/v1/audio/?q=door&source=freesound&license=cc0,pdm` and `/v1/images/?q=typewriter&license=cc0,pdm` | Without a key, read in the headers on 26 December 2026: **10 searches a day**, 100 requests a minute, 1,000 a day. No bulk download | Per item: `license`, `license_url`, ready-made `attribution`. Verify on `foreign_landing_url` |
| **Wikimedia Commons** | no | `https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=typewriter&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url%7Csize%7Cextmetadata` | Returned "search too busy" three times on 2026-12-25: retry with back-off. Descriptive User-Agent required [official][wm-policy] | `extmetadata.LicenseShortName`; unreliable for multi-licensed files [official][wm-meta] |
| **Unsplash** | yes | `https://api.unsplash.com/search/photos?query=desk&per_page=10` + `Authorization: Client-ID KEY` | 50/h demo, 1,000/h production [official][us-api] | Free commercial use, credit not required by the licence [official][us-lic]; **the API requires credit, hotlinking and a download ping** [official][us-api] |
| **Pexels** | yes | `https://api.pexels.com/v1/search?query=desk` and `https://api.pexels.com/v1/videos/search?query=desk&size=large` (large = 4K) + `Authorization: KEY` | 200/h, 20,000/month [official][px-api] | Free, credit not required [official][px-lic]; the API asks for a link to Pexels [official][px-api] |
| **Pixabay** | yes | `https://pixabay.com/api/?key=KEY&q=desk` and `https://pixabay.com/api/videos/?key=KEY&q=desk` (`large` is usually 4K) | 100 per 60 s; cache 24 h; no permanent image hotlinks [official][pb-api] | Free, no credit; no recognisable logos for commercial goods or services [official][pb-lic] |
| **NASA** | no | `https://images-api.nasa.gov/search?q=earth%20horizon&media_type=image&page_size=20` [tested] | n/s | Generally no US copyright; credit NASA; no implied endorsement; no logos; no current staff or astronauts in ads [official][nasa] |
| **The Met** | no | `https://collectionapi.metmuseum.org/public/collection/v1.1/search?q=camera&isPublicDomain=true&hasImages=true&limit=20` [tested], then `/v1/objects/{id}` | 80/s. The old `/v1/search` was due to retire 2026-10-01 [official][met] | CC0 when `isPublicDomain` is true |
| **Smithsonian** | free key | `https://api.si.edu/openaccess/api/v1.0/search?q=typewriter%20AND%20online_media_type:%22Images%22&rows=10&api_key=KEY` [tested with DEMO_KEY] | n/s | Use only if `metadata_usage.access` is `CC0`; also check the media item |
| **Internet Archive** | no | `https://archive.org/advancedsearch.php?q=collection:(prelinger)+AND+mediatype:(movies)&fl[]=identifier&fl[]=title&fl[]=licenseurl&rows=20&output=json` [tested] | 10,000 sorted results per search [official][ia-limit] | `licenseurl` was **missing** in the test. Check each item page; Prelinger is the safest set |

**Free material for motion graphics** (read 26 December 2026; ask before downloading, one line each in `rights.md`)
| For | Source | Licence | Note |
|---|---|---|---|
| paper, cloth, wood, metal, plaster | ambientCG, `https://ambientcg.com/get?file=Paper006_1K-JPG.zip` | CC0 | one person runs it: be gentle |
| light of a studio (HDRI), props | Poly Haven, `https://api.polyhaven.com/files/<name>` | CC0 | generic User-Agent required |
| simple 3D objects | Poly Pizza, Quaternius, Kenney | per object, many CC0 | read each page |
| icons | Iconify: Phosphor, Tabler, Lucide, Material (MIT, ISC, Apache); Temaki, Maki (CC0) | per set | logos of others stay theirs |
| maps, routes | Natural Earth | public domain | |
| animated marks | LottieFiles free files | Lottie Simple License | the licence travels with the file |
| shader ideas | ISF-Files, gl-transitions (MIT), Paper Shaders (Apache-2.0) | keep the notice | the engine already has 57 effects: `library/effects.js` |
| grain, burns, light leaks, ink | made in code: `effects.json` | ours | no CC0 library of these was found |
Traps: Shadertoy (non-commercial unless said), LYGIA (non-commercial), ShareTextures and unDraw (no redistribution), Vecteezy free (credit, small budgets), Mixkit "Restricted" clips. Letters: `library/type.js`; sounds: `crafts/sound.md` section 9.

**Creative Commons quick rules** `[interpretation]`
- CC0 or Public Domain Mark: use; credit is a courtesy. CC BY: credit on screen, in the end card or in the description, with a link to the licence and a note of changes.
- CC BY-SA: avoid inside films, since the share-alike term may reach your edit. NC or ND: never for marketing or edited work.

**Quality gate**: at least 3840 px wide for full-frame 4K. For a 1.2x push, 4600 px. Smaller images go in a frame or a collage, not full screen.
## 3. Product screenshots, logos, people
A free licence covers the *photo*, not what is in it. Pexels and Pixabay both bar implied endorsement or misuse of recognisable people and brands [official][px-lic] [official][pb-lic]. All rules below are `[interpretation]`, not legal advice.

| Item | Do | Do not |
|---|---|---|
| The user's product | Capture at 2x-3x device scale, demo data, consistent clock and names | Show real customer data, invented features or fake results |
| Recreated UI | Rebuild in HTML for sharp 4K; match the shipped version; keep the reference screenshot | "Improve" functions that do not exist |
| Competitor UI or logo | Only when needed for a truthful, provable comparison; same date and conditions | Mockery with altered screens |
| Customer logos | Written permission, file supplied by them | Copy from their site as "trusted by" |
| Platform logos (X, LinkedIn, app stores) | Current brand kit, unmodified, small | Recolour, animate or imply partnership |
| People | Release for ads; consent for voice and likeness | Stock person presented as a real customer or founder |
| Reviews and quotes | Real, sourced, permission | Invented testimonials. The FTC rule on fake reviews and testimonials has applied since 2024-10-21 [official][ftc-rule] |
| Artworks, buildings, book covers | Public domain or own footage | Assume that "found online" means free |
| Fonts | Check that the licence covers video and embedding | Ship font files inside a public skill unless the licence (for example OFL) allows it |

**Asset intake list**: logo SVG, brand colours, fonts and licences, 5 screenshots or a demo login *entered by the user*, 3 provable numbers with sources, 2 customer quotes with permission, founder photo, forbidden words.
## 4. Browser rendering: WebCodecs
No ffmpeg: Chrome renders frames, `VideoEncoder` compresses, `AudioEncoder` handles sound, and a JavaScript muxer writes the MP4.
### 4.1 H.264 strings and limits
`avc1.PPCCLL`: profile, constraints, level in hexadecimal. `64` = High, `4d` = Main, `42` = Baseline [official][mdn-codec].

A 4K frame is 32,400 macroblocks, landscape or portrait. Limits [reported][wiki-avc]:

| String | Level | Max frame (MB) | 4K frame rate | Max bitrate, High |
|---|---|---|---|---|
| `avc1.64002a` | 4.2 | 8,704 | not possible (1080p60) | 62.5 Mbps |
| `avc1.640032` | 5.0 | 22,080 | not possible | 168.75 Mbps |
| **`avc1.640033`** | **5.1** | 36,864 | **up to 31.7 fps** | 300 Mbps |
| **`avc1.640034`** | **5.2** | 36,864 | **up to 66.8 fps** | 300 Mbps |

- **4K at 24/25/30: `avc1.640033`. 4K at 50/60: `avc1.640034`.** 1080p60: `avc1.64002a`.
- `avc1.640033` encoding was available in 98.45% of about 2.1 million browser sessions; Chrome on Linux 96.22% [reported][wcf]. That is string support, not proof that *4K* works on a given machine.
- MDN prefers `avc1.4d0034` for 4K compatibility and advises against HEVC for general encoding [official][mdn-codec].
### 4.2 Probe, then configure
```js
const fps = 30, W = 3840, H = 2160;
const list = fps > 30 ? ["avc1.640034", "avc1.4d0034"] : ["avc1.640033", "avc1.640034", "avc1.4d0034"];
let config = null;
for (const hardwareAcceleration of ["prefer-hardware", "no-preference"]) {
  for (const codec of list) {
    const c = { codec, width: W, height: H, framerate: fps, bitrate: 40_000_000,
      bitrateMode: "variable", latencyMode: "quality", hardwareAcceleration,
      avc: { format: "avc" } };
    if ((await VideoEncoder.isConfigSupported(c)).supported) { config = c; break; }
  }
  if (config) break;
}
if (!config) { /* fall back to 2560x1440, then 1920x1080, and TELL the user */ }
```
- `avc: { format: "avc" }` is the default and right for MP4: SPS/PPS arrive in `decoderConfig.description`, which the muxer needs. `annexb` is for live streams [official][w3c-avc].
- Encode a 10-frame test before the full render, tag colour as BT.709 and compare a frame with the canvas. Verify output size, duration and playback at the end.
- Watch `encodeQueueSize` and wait while it exceeds about 8. Close every `VideoFrame`, or a 4K render exhausts memory (one RGBA frame is about 33 MB). `[interpretation]`
- Keyframe every 0.5-1 s: YouTube asks for a closed GOP of half the frame rate, High profile, 4:2:0, moov atom first [official][yt-enc].
- Bitrate: 40 Mbps at 4K30 and 60 Mbps at 4K60 sit inside YouTube's ranges (35-45 and 53-68) [official][yt-enc]. For LinkedIn stay under 30 Mbps, for Instagram under 25 (see `distribution-playbook.md` section 3).
### 4.3 HEVC and hardware (HEVC for archive only; **deliver H.264**)
- WebCodecs HEVC encoding on by default since Chrome 130 on Windows, macOS and Android [reported][hevc-ship]. Needs hardware support. Strings: `hvc1.1.6.L150.B0` (level 5.0, 4K) [official][mdn-codec]; `hvc1` is the safer tag [reported][stazhu].
- Chrome 158 on Windows 11 24H2+ uses Direct3D 12 encoding on Intel Gen 11 to Xe3 and NVIDIA GPUs; AMD and Qualcomm stay on Media Foundation; software is the fallback unless `prefer-hardware` is set [official 2026-12-11][d3d12]. If output is corrupt, retry with `--disable-features=D3D12VideoEncodeAccelerator` [official][d3d12].
### 4.4 AAC audio
AAC (`mp4a.40.2`) encoding works natively in Chrome on Windows and macOS [reported][wcf-audio] and in Safari 26+ [official][mdn-codec]. It is **missing on desktop Linux in every browser** and in Firefox everywhere [official][mdn-codec]: use a WASM encoder there.

`AudioEncoder.isConfigSupported({ codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 })`. If false: Mediabunny's `@mediabunny/aac-encoder` fills the gap [official][mediabunny]. Do not ship Opus in MP4 to social platforms: Instagram requires AAC [official][ig-api], and X recommends AAC-LC [official][x-media]. YouTube suggests 384 kbps stereo [official][yt-enc]; probe downwards (320, 256, 192), since encoders cap differently.

**Muxer**: Mediabunny writes MP4, MOV and more, and offers `canEncodeVideo` / `getFirstEncodableVideoCodec`. Its checks default to 1280x720, so **pass 3840x2160 explicitly** [official][mediabunny].
### 4.5 Headless Chrome
```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless --enable-gpu `
  --user-data-dir="$env:TEMP\cmo-render" --remote-debugging-port=9222 "http://localhost:8080/render.html"
```
- `--enable-gpu` stops headless mode from forcing software rendering; the documentation covers Linux and is silent on Windows [official][headless-gpu]. `--use-angle=d3d11` is a Windows option to test `[interpretation]`.
- Use the full Chrome binary. Current headless shares its code, while `chrome-headless-shell` is the old separate implementation [official][headless]. Chromium builds may lack H.264: probe.
- `VideoEncoder` needs a secure context: use `https` or `http://localhost`, not `file://` `[interpretation]`.
- Use a dedicated profile folder, never the user's own profile.
- **Render by frame number, not by clock**: `t = frame / fps`, seeded randomness, fonts loaded (`await document.fonts.ready`), images decoded, then draw. A slow machine then gives the same film, only later.
- Check hardware use in `chrome://gpu` and `chrome://media-internals` [official][d3d12].

**Fallback order**: 4K H.264 hardware, 4K software, 1440p, 1080p. Always state the resolution actually delivered.
## 5. Sources and gaps
[el-ts]: https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps
[el-tts]: https://elevenlabs.io/docs/api-reference/text-to-speech/convert
[el-models]: https://elevenlabs.io/docs/overview/models
[el-v4]: https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4
[el-v4-guide]: https://dev.to/neeraj_sharma_757fbb49aa7/make-your-voice-agent-laugh-sigh-and-whisper-a-practical-guide-to-elevenlabs-v4-audio-tags-fkn
[el-voices]: https://elevenlabs.io/docs/api-reference/voices/search
[el-sfx]: https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert
[el-music]: https://elevenlabs.io/docs/api-reference/music/compose
[el-music-terms]: https://elevenlabs.io/music-terms
[el-pricing]: https://elevenlabs.io/pricing
[el-api-price]: https://elevenlabs.io/pricing/api
[el-publish]: https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform

[wm-policy]: https://www.mediawiki.org/wiki/Wikimedia_APIs/Access_policy
[wm-meta]: https://www.mediawiki.org/wiki/Extension:CommonsMetadata/en
[us-api]: https://unsplash.com/documentation
[us-lic]: https://unsplash.com/license
[px-api]: https://www.pexels.com/api/documentation/
[px-lic]: https://www.pexels.com/license/
[pb-api]: https://pixabay.com/api/docs/
[pb-lic]: https://pixabay.com/service/license-summary/
[nasa]: https://www.nasa.gov/nasa-brand-center/images-and-media/
[met]: https://metmuseum.github.io/
[ia-limit]: https://archive.org/help/aboutsearch.htm
[ftc-rule]: https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers
[mdn-codec]: https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API/Codec_selection
[wiki-avc]: https://en.wikipedia.org/wiki/Advanced_Video_Coding
[wcf]: https://webcodecsfundamentals.org/codecs/avc1.640033.html
[wcf-audio]: https://webcodecsfundamentals.org/audio/encoded-audio-chunk/
[w3c-avc]: https://www.w3.org/TR/webcodecs-avc-codec-registration/
[yt-enc]: https://support.google.com/youtube/answer/1722171?hl=en
[hevc-ship]: https://groups.google.com/a/chromium.org/g/blink-dev/c/YJ1QijNiHeM/m/my-groups
[stazhu]: https://github.com/StaZhu/enable-chromium-hevc-hardware-decoding
[d3d12]: https://developer.chrome.com/blog/d3d12-video-encoding
[mediabunny]: https://mediabunny.dev/guide/supported-formats-and-codecs
[ig-api]: https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media
[x-media]: https://docs.x.com/x-api/media/quickstart/best-practices
[headless-gpu]: https://chromium.googlesource.com/chromium/src.git/+/main/docs/gpu/using-gpu-hardware-in-headless-chrome.md
[headless]: https://developer.chrome.com/docs/chromium/headless

**Gaps**
- No ElevenLabs call was made. Unconfirmed: v4 on the timestamps endpoint, `wav_48000` by plan, Italian lyrics in music.
- 4K encoding was not run on this computer, and software-encoder limits at 4K are undocumented.
- Openverse: limits with a free key were not measured. The Commons query is correct in form but was never answered.
