#!/usr/bin/env python3
"""cmo-studio runner for macOS and Linux (standard library only). Needs Chrome, Chromium or Edge.
Usage: python3 studio.py <command> --project <folder> [options]
Commands: doctor trends new board frames sheet still lint audio render measure score
          find grab get clip probe listen take camera          real footage
          quote voices voice sfx music credits            sound through ElevenLabs (quote is free)"""
import argparse, base64, hashlib, http.server, json, mimetypes, os, random, re, secrets, shutil, subprocess, sys, tempfile, threading, time, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ENGINE = os.path.realpath(os.path.join(HERE, '..', 'engine'))
TEMPLATE = os.path.realpath(os.path.join(HERE, '..', 'assets', 'project-template'))
LIBRARY = os.path.realpath(os.path.join(os.path.dirname(HERE), 'library'))
PACK, STILLS = os.path.join(LIBRARY, 'stills.pack.txt'), os.path.join(LIBRARY, 'stills')
if os.path.isfile(PACK) and not os.path.isdir(STILLS):
    try:
        os.makedirs(STILLS)
        with open(PACK, encoding='ascii') as _h:
            for _row in _h:
                _name, _, _data = _row.strip().partition(' ')
                if re.fullmatch(r'[\w-]+\.jpg', _name):
                    with open(os.path.join(STILLS, _name), 'wb') as _o:
                        _o.write(base64.b64decode(_data))
    except OSError as _e:
        print('library/stills could not be opened here (%s): copy the skill to a folder you can write in' % _e)
PAGES = ['board', 'frames', 'sheet', 'still', 'lint', 'audio', 'render', 'measure', 'score', 'listen', 'beats', 'take', 'camera', 'track', 'clip', 'grab', 'probe', 'find', 'sounds', 'check', 'dailies', 'shotlist', 'soundmap', 'foley', 'colours', 'masks', 'effects', 'turns', 'sieve', 'log', 'letters', 'laws', 'joins']
SOUND = ['quote', 'credits', 'voices', 'voice', 'sfx', 'music']
AGENT = 'CMOStudioArchive/1.0 (free media finder)'
PEXELS = 'Pexels licence: free for commercial use, no credit needed, do not resell the file or suggest endorsement'
# archives whose files may be read, with the licence that covers them. Anything else needs --licence in words.
SOURCES = [(r'(videos|images)\.pexels\.com', PEXELS), (r'www\.pexels\.com', PEXELS), (r'images-assets\.nasa\.gov', 'NASA media: free to use, no logo, no endorsement'),
           (r'(.+\.)?archive\.org', ''), (r'upload\.wikimedia\.org', ''), (r'www\.artic\.edu', 'CC0 when marked public domain on its page'), (r'cdn\.freesound\.org', ''), (r'api\.openverse\.org', '')]
API = 'https://api.elevenlabs.io'
mimetypes.add_type('text/javascript', '.js')
mimetypes.add_type('font/woff2', '.woff2')


def browser():
    names = [os.environ.get('CMO_BROWSER'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/Applications/Chromium.app/Contents/MacOS/Chromium']
    names += [shutil.which(n) for n in ('google-chrome', 'google-chrome-stable', 'microsoft-edge', 'chromium', 'chromium-browser')]
    for n in names:
        if n and os.path.exists(n):
            return n
    sys.exit('Chrome or Edge not found. Install Google Chrome, or set CMO_BROWSER to its path.')


def key():
    k = os.environ.get('ELEVENLABS_API_KEY')
    if not k:
        sys.exit('ELEVENLABS_API_KEY is not set. Ask the user to set it themselves in their own terminal; never paste it in chat or in a file.')
    return k


def call(path, body=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None, headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f'ElevenLabs answered {e.code}: {e.read().decode()[:400]}')


def post(path, body, to=None):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode(), headers={'xi-api-key': key(), 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req) as r:
            if not to:
                return json.load(r)
            data = r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f'ElevenLabs refused: {e.code} {e.read().decode("utf-8", "replace")[:500]}')
    with open(to, 'wb') as f:
        f.write(data)


def plain(t):
    return re.sub(r'[\W_]+', ' ', re.sub(r'\[[^\]]*\]', ' ', t)).strip().lower()


def rights(proj, line, name):
    f = os.path.join(proj, 'assets', 'rights.md')
    old = ''
    if os.path.exists(f):
        with open(f, encoding='utf-8') as h:
            old = h.read()
    if name in old:
        return
    with open(f, 'a', encoding='utf-8') as h:
        h.write(('' if old else '# Rights\n\n| File | Source | Licence | Credit |\n|---|---|---|---|\n') + line + '\n')


def sound(cmd, proj, a):
    """voice/score.json -> cost and mistakes (quote), lines, effects, music. Same rules as sound.ps1"""
    if cmd == 'credits':
        s = call('/v1/user/subscription')
        print(f"plan {s.get('tier')}: {s.get('character_count')} used of {s.get('character_limit')}")
        return
    if cmd == 'voices':
        q = {'page_size': 100}
        q.update({k: v for k, v in (('search', a.search), ('gender', a.gender), ('language', a.language)) if v})
        r = call('/v2/voices?' + urllib.parse.urlencode(q))
        for v in r['voices']:
            print(' | '.join([v['voice_id'], v['name'], ', '.join(str(x) for x in (v.get('labels') or {}).values()), v.get('preview_url') or '']))
        if r.get('has_more'):
            print('There are more: narrow the search.')
        return
    d = os.path.join(proj, 'voice')
    f = os.path.join(d, 'score.json')
    if not os.path.exists(f):
        sys.exit('voice/score.json not found: the sound author writes it (crafts/sound-author.md)')
    with open(f, encoding='utf-8-sig') as h:
        c = json.load(h)
    lines, sfx, model, only = c.get('lines') or [], c.get('sfx') or [], c.get('model_id') or 'eleven_v4', a.film
    seen = set()
    for x in lines + sfx:
        if not re.fullmatch(r'[\w-]+', str(x.get('id') or '')):
            sys.exit(f"Bad id: {x.get('id')}")
        if x['id'] in seen:
            sys.exit(f"Id used twice: {x['id']}")
        seen.add(x['id'])

    def spoken(l):
        return l.get('perform') or l.get('text') or ''

    def voice_of(l):
        who = (c.get('cast') or {}).get(l.get('who') or 'narrator') or {}
        return l.get('voice_id') or who.get('voice_id') or c.get('voice_id') or ''

    def verdict():
        """the film direction board must have approved exactly these words (agents/direction-board.md)"""
        g = os.path.join(proj, 'direction.json')
        if not lines:
            return ''
        if not os.path.exists(g):
            return 'the film direction board has not judged this script (agents/direction-board.md, direction.json)'
        with open(g, encoding='utf-8-sig') as h:
            v = json.load(h)
        if v.get('verdict') != 'APPROVED':
            return f"the film direction board said {v.get('verdict')}: no voice for this script"
        if [x for x in v.get('vetoes') or [] if x]:
            return 'the film direction board has an open veto'
        if plain(v.get('words') or '') != plain(' '.join(l.get('text') or '' for l in lines)):
            return 'the words changed after the film direction board approved them: ask the board again'
        return ''

    if cmd == 'quote':
        chars, bad = 0, []
        for l in lines:
            s, n = spoken(l), len(plain(l.get('text') or '').split())
            chars += len(s)
            sec = n / 2.5 + sum(float(g[1]) for g in l.get('gaps') or [])
            i = l['id']
            if plain(s) != plain(l.get('text') or ''):
                bad.append(f'{i}: the performed words differ from the caption words')
            if not l.get('emotion') or not l.get('intent'):
                bad.append(f'{i}: no emotion or no intent, the voice will read instead of speaking')
            if l.get('max') and sec > float(l['max']) * 1.08:
                bad.append(f"{i}: about {sec:.1f}s with pauses, the shot has {l['max']}s: cut words, do not speed up")
            if s.count('[') > 3:
                bad.append(f'{i}: more than three directions in one line, they fight each other')
            if '<break' in s:
                bad.append(f'{i}: this model ignores break tags; use gaps')
            if not voice_of(l):
                bad.append(f'{i}: no voice chosen yet')
            print(f"{i} | {n} words | {sec:.1f}s | {l.get('emotion') or ''}")
        if c.get('cast'):
            bad += [f'cast {k}: no reason written for this voice' for k, v in c['cast'].items() if not v.get('why')]
        elif lines:
            bad.append('no casting card')
        if verdict():
            bad.append(verdict())
        es = 0.0
        for x in sfx:
            if not x.get('prompt'):
                bad.append(f"{x['id']}: no prompt")
            n = float(x.get('seconds') or 3)
            if not .5 <= n <= 30:
                bad.append(f"{x['id']}: effects last 0.5 to 30 s")
            es += n
        m, ms = c.get('music') or {}, 0.0
        if m.get('plan'):
            ms = sum(float(k['seconds']) for k in m['plan'])
            if any(float(k['seconds']) < 3 for k in m['plan']):
                bad.append('music: every section lasts at least 3 s')
        elif m:
            ms = float(m.get('seconds') or 0)
        rate = .04 if re.search('flash|turbo|conversational', model) else .08
        cost = chars / 1000 * rate + es / 60 * .12 + ms / 60 * .15
        print(f'voice {chars} characters, effects {es:.1f}s, music {ms:.0f}s: about ${cost:.2f} per take at the public API prices read in December 2026 (plans count credits instead)')
        print('\n'.join([f'{len(bad)} to fix:'] + ['- ' + b for b in bad]) if bad else 'Ready: ask the user before generating.')
        return
    if cmd == 'voice':
        if verdict():
            sys.exit(verdict())
        vj, old, res = os.path.join(d, 'voice.json'), {}, {}
        if os.path.exists(vj):
            with open(vj, encoding='utf-8-sig') as h:
                old = {o['id']: o for o in json.load(h)}
        for i, l in enumerate(lines):
            s, v, o, mp3 = spoken(l), voice_of(l), old.get(l['id']), os.path.join(d, l['id'] + '.mp3')
            if not re.fullmatch(r'[A-Za-z0-9]+', v):
                sys.exit(f"No valid voice for line {l['id']}: fill cast in score.json")
            if os.path.exists(mp3) and o and o.get('perform') == s and o.get('voice_id') == v and only != l['id']:
                res[l['id']] = o
                print(f"voice {l['id']}: unchanged, not generated again")
                continue
            if only and only != l['id'] and o:
                res[l['id']] = o
                continue
            if os.path.exists(mp3):
                n = 1
                while os.path.exists(os.path.join(d, f"{l['id']}.take{n}.mp3")):
                    n += 1
                os.rename(mp3, os.path.join(d, f"{l['id']}.take{n}.mp3"))
            vs = c.get('voice_settings') or {}
            stab = l['stability'] if l.get('stability') is not None else vs.get('stability') or .45
            body = {'text': s, 'model_id': model, 'voice_settings': {'stability': stab, 'similarity_boost': vs.get('similarity_boost') or .75}}
            if c.get('language') and model != 'eleven_multilingual_v2':
                body['language_code'] = c['language']
            if l.get('seed') is not None:
                body['seed'] = int(l['seed'])
            if i:
                body['previous_text'] = lines[i - 1].get('text') or ''
            if i + 1 < len(lines):
                body['next_text'] = lines[i + 1].get('text') or ''
            r = post(f'/v1/text-to-speech/{v}/with-timestamps?output_format=mp3_44100_128', body)
            with open(mp3, 'wb') as h:
                h.write(base64.b64decode(r['audio_base64']))
            rights(proj, f"| voice/{l['id']}.mp3 | ElevenLabs, generated for this film (voice) | terms of the user's own plan: WRITE THE LICENCE: name the plan | |", f"voice/{l['id']}.mp3")
            al, words, w, t0, t1, tag = r.get('alignment') or {}, [], '', 0.0, 0.0, False
            for ch, x0, x1 in zip(al.get('characters', []), al.get('character_start_times_seconds', []), al.get('character_end_times_seconds', [])):
                if ch == '[':
                    tag = True
                if tag or ch.isspace():
                    if w:
                        words.append({'w': w, 's': t0, 'e': t1})
                        w = ''
                    if ch == ']':
                        tag = False
                    continue
                if not w:
                    t0 = x0
                w += ch
                t1 = x1
            if w:
                words.append({'w': w, 's': t0, 'e': t1})
            words = [q for q in words if re.search(r'[^\W_]', q['w'])]
            clean = [q for q in (l.get('text') or '').split() if re.search(r'[^\W_]', q)]
            if len(clean) == len(words):  # captions keep the written form, not the shouted one
                for q, t in zip(words, clean):
                    q['w'] = t
            e = words[-1]['e'] if words else 0
            res[l['id']] = {'id': l['id'], 'file': l['id'] + '.mp3', 'text': l.get('text'), 'perform': s, 'voice_id': v, 'dur': e, 'words': words, 'gaps': l.get('gaps') or []}
            print(f"voice {l['id']}: {e:.2f}s" + ('' if words else ' (no word times came back: captions need a transcript)') + (f"  LONGER than its {l['max']}s" if l.get('max') and e > float(l['max']) else ''))
            with open(vj, 'w', encoding='utf-8') as h:
                json.dump([res.get(q['id']) or old[q['id']] for q in lines if q['id'] in res or q['id'] in old], h, ensure_ascii=False, indent=1)
        return
    sd = os.path.join(proj, 'assets', 'sound')
    os.makedirs(sd, exist_ok=True)

    def made(name, what):
        rights(proj, f"| sound/{name} | ElevenLabs, generated for this film ({what}) | terms of the user's own plan: WRITE THE LICENCE: name the plan | |", f'sound/{name}')
        print(f'{what}: saved assets/sound/{name}')

    if cmd == 'sfx':
        for x in sfx:
            name = x['id'] + '.mp3'
            to = os.path.join(sd, name)
            if only and only != x['id']:
                continue
            if os.path.exists(to) and only != x['id']:
                print(f"effect {x['id']}: already there")
                continue
            b = {'text': x['prompt'], 'model_id': 'eleven_text_to_sound_v3', 'loop': bool(x.get('loop')), 'prompt_influence': x['influence'] if x.get('influence') is not None else .5}
            if x.get('seconds'):
                b['duration_seconds'] = x['seconds']
            post('/v1/sound-generation?output_format=mp3_44100_128', b, to)
            made(name, 'effect')
        return
    m = c.get('music')
    if not m:
        sys.exit('No music in score.json')
    name = (m.get('id') or 'music') + '.mp3'
    if not re.fullmatch(r'[\w-]+\.mp3', name):
        sys.exit('Bad music id')
    to = os.path.join(sd, name)
    if os.path.exists(to) and not only:
        print(f'music: already there (assets/sound/{name})')
        return
    b = {'model_id': 'music_v2_5'}
    if m.get('plan'):
        b['composition_plan'] = {'chunks': [{'text': k['text'], 'duration_ms': int(float(k['seconds']) * 1000), 'positive_styles': k.get('like') or [], 'negative_styles': k.get('not') or []} for k in m['plan']]}
    else:
        b.update({'prompt': m['prompt'], 'music_length_ms': int(float(m['seconds']) * 1000), 'force_instrumental': m.get('instrumental', True)})
    post('/v1/music?output_format=auto', b, to)
    made(name, 'music')


def source(u):
    """licence text of an allowed archive, '' when the entry must say it, None when the site is not allowed"""
    p = urllib.parse.urlsplit(u or '')
    if p.scheme != 'https' or (p.hostname == 'www.pexels.com' and not re.fullmatch(r'/download/video/\d+/?', p.path)):
        return None
    return next((lic for rx, lic in SOURCES if re.fullmatch(rx, p.hostname or '')), None)


def fetch(proj, a):
    """get: one file into assets/, with its line in assets/rights.md"""
    if not a.film:
        sys.exit('get needs --film: an id from find, or a direct https link to the file')
    if a.film == 'picks':
        sj = os.path.join(proj, 'out', 'sounds.json')
        if not os.path.exists(sj):
            sys.exit('Run sounds first')
        with open(sj, encoding='utf-8') as h:
            best = [x for x in json.load(h) if x.get('n') == 1]
        for x in best:
            if x.get('bad'):
                print(f"{x['name']}: the best one is {', '.join(x['bad'])}. Search with other words, or generate it")
            elif any(os.path.exists(os.path.join(proj, 'assets', 'sound', x['name'] + s)) for s in ('.mp3', '.wav')):
                print(f"{x['name']}: there is a file already")
            else:
                fetch(proj, argparse.Namespace(**{**vars(a), 'film': x['id'], 'out': x['name'] + '.mp3', 'licence': ''}))
        return
    e, u = {}, a.film
    if not u.startswith('https://'):
        lists = []
        with open(os.path.join(LIBRARY, 'archive.js'), encoding='utf-8') as h:
            t = h.read()
        lists += json.loads(t[t.index('['):t.rindex(']') + 1])
        for ff in ('find.json', 'sounds.json'):
            ff = os.path.join(proj, 'out', ff)
            if os.path.exists(ff):
                with open(ff, encoding='utf-8') as h:
                    lists += json.load(h)
        e = next((x for x in lists if x.get('id') == a.film), None)
        if not e:
            sys.exit(f'No entry "{a.film}" in the catalogue, in out/find.json or in out/sounds.json')
        u = e.get('file')
        if not u:
            sys.exit(f"This entry has no direct file. Open {e.get('page')}, choose the version, then run get with its link and --licence.")
    if urllib.parse.urlsplit(u).scheme != 'https':
        sys.exit('Only https links')
    lic = a.licence or e.get('licence') or source(u)
    if not lic:
        sys.exit('No clear licence, no download. Read the page of this file and pass what it says with --licence "..."')
    px = re.match(r'https://www\.pexels\.com/download/video/(\d+)', u)
    name = a.out or (f'pexels-{px[1]}.mp4' if px else re.sub(r'[^\w.-]+', '-', os.path.basename(urllib.parse.unquote(urllib.parse.urlsplit(u).path))))
    if re.search(r'[\\/:]', name) or not re.search(r'\.(mp4|mov|m4v|webm|ogv|jpe?g|png|webp|gif|tiff?|svg|mp3|wav|m4a|ogg)$', name, re.I):
        sys.exit(f'Not a picture, video or sound file: {name} (choose a name with --out)')
    at = 'assets/sound' if e.get('kind') == 'sound' else 'assets'
    d = os.path.join(proj, *at.split('/'))
    os.makedirs(d, exist_ok=True)
    to = os.path.join(d, name)
    if os.path.exists(to) and not a.force:
        print(f'already there: {at}/{name} (another one in its place: --force)')
        return
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': AGENT}), timeout=60) as r:
        if 'text/html' in (r.headers.get('Content-Type') or ''):
            sys.exit('That link is a web page, not a file')
        mb = int(r.headers.get('Content-Length') or 0) / 1048576
        if mb > int(a.n or 400):
            sys.exit(f'The file is {mb:.1f} MB. For a few seconds of it use clip --from --to; to take it all, repeat with --n {int(mb) + 1}')
        with open(to, 'wb') as h:
            shutil.copyfileobj(r, h, 1 << 20)
    rf = os.path.join(proj, 'assets', 'rights.md')
    if a.force and os.path.exists(rf):
        with open(rf, encoding='utf-8') as h:
            old = [q for q in h.read().split('\n') if not q.startswith(f'| {name} |')]
        with open(rf, 'w', encoding='utf-8') as h:
            h.write('\n'.join(old))
    rights(proj, f"| {name} | {e.get('page') or u} | {lic} | {e.get('credit') or ''} |", f'| {name} |')
    print(f'saved {at}/{name} ({mb:.1f} MB). {lic}')


OV = 'https://api.openverse.org'
OV_TOKEN = [None]


def openverse_token():
    """the user's free key, exchanged for a pass; '' without one"""
    if OV_TOKEN[0] is None:
        OV_TOKEN[0], i, s = '', os.environ.get('OPENVERSE_CLIENT_ID'), os.environ.get('OPENVERSE_CLIENT_SECRET')
        if i and s:
            b = urllib.parse.urlencode({'grant_type': 'client_credentials', 'client_id': i, 'client_secret': s}).encode()
            try:
                with urllib.request.urlopen(urllib.request.Request(OV + '/v1/auth_tokens/token/', b, {'User-Agent': AGENT}), timeout=20) as r:
                    OV_TOKEN[0] = json.load(r).get('access_token') or ''
            except (OSError, ValueError):
                print('openverse: the key was refused, going on without it', flush=True)
    return OV_TOKEN[0]


def openverse(u):
    """(status, body, headers): every answer is remembered for thirty days, the key never reaches the page"""
    if not re.match(r'/v1/(audio|images)/\?', u or ''):
        return 403, b'', {}
    d = os.path.join(os.path.expanduser('~'), '.cmo-studio', 'openverse')
    f = os.path.join(d, hashlib.sha1(u.encode()).hexdigest().upper() + '.json')
    if os.path.isfile(f) and time.time() - os.path.getmtime(f) < 30 * 86400:
        with open(f, 'rb') as h:
            return 200, h.read(), {'X-Cache': '1'}
    h, tk = {'User-Agent': AGENT}, openverse_token()
    if tk:
        h['Authorization'] = 'Bearer ' + tk
    try:
        with urllib.request.urlopen(urllib.request.Request(OV + u, headers=h), timeout=30) as r:
            b = r.read()
            left = next((v for k, v in r.headers.items() if re.match(r'x-ratelimit-available-.*search', k, re.I)), None)
    except urllib.error.HTTPError as e:
        return e.code, b'', {}
    except OSError:
        return 502, b'', {}
    os.makedirs(d, exist_ok=True)
    with open(f, 'wb') as o:
        o.write(b)
    return 200, b, {'X-Left': left} if left else {}


def openverse_state():
    """is the key accepted, and has the user clicked the link in the e-mail?"""
    tk = openverse_token()
    try:
        with urllib.request.urlopen(urllib.request.Request(OV + '/v1/rate_limit/', headers={'User-Agent': AGENT, 'Authorization': 'Bearer ' + tk}), timeout=15) as r:
            ok = tk and json.load(r).get('verified')
        return 'set, confirmed' if ok else 'set, not confirmed yet: the user must click the link in the e-mail from Openverse'
    except (OSError, ValueError):
        return 'set, but Openverse did not accept it or did not answer'


def openverse_key():
    """run by the user, never by the assistant: it creates a registration in their name"""
    print('Openverse, free. Terms of service: https://docs.openverse.org/terms_of_service.html')
    mail = input('Your e-mail (Openverse sends a link to confirm it; leave empty to stop): ').strip()
    if not re.fullmatch(r'[^@\s]+@[^@\s]+\.[^@\s]+', mail):
        print('Stopped: nothing was sent.')
        return 1
    b = json.dumps({'name': 'Video studio ' + secrets.token_hex(5), 'description': 'Finds openly licensed sounds and photographs for short films', 'email': mail}).encode()
    with urllib.request.urlopen(urllib.request.Request(OV + '/v1/auth_tokens/register/', b, {'User-Agent': AGENT, 'Content-Type': 'application/json'}), timeout=30) as r:
        j = json.load(r)
    print('Add these two lines to your shell profile (~/.zshrc or ~/.bashrc), open a new terminal, and keep them out of any chat:')
    print(f"export OPENVERSE_CLIENT_ID='{j['client_id']}'\nexport OPENVERSE_CLIENT_SECRET='{j['client_secret']}'")
    print('Then open the e-mail from Openverse and click its link: until then the limit stays the low one.')
    return 0


def inside(root, rel):
    root = os.path.realpath(root)
    f = os.path.realpath(os.path.join(root, rel))
    return f if f.startswith(root + os.sep) else None


def page(cmd, proj, a):
    exe, out, token = browser(), os.path.join(proj, 'out'), secrets.token_hex(16)
    os.makedirs(out, exist_ok=True)
    done, result = threading.Event(), {'code': 1}
    ledger = os.path.join(os.path.dirname(proj), 'studio-log.json')
    home = os.path.join(os.path.expanduser('~'), '.cmo-studio', 'studio-log.json')

    class H(http.server.BaseHTTPRequestHandler):  # loopback only, random secret path
        protocol_version = 'HTTP/1.1'

        def log_message(self, *_):
            pass

        def rel(self):
            p = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path)
            return p[len(token) + 2:] if p.startswith(f'/{token}/') else None

        def reply(self, code, body=b'', kind='text/plain'):
            self.send_response(code)
            self.send_header('Content-Type', kind)
            self.send_header('Content-Length', str(len(body)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(body)

        def piece(self):  # one piece of a remote file, allowed archives only
            u = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query).get('u', [''])[0]
            if source(u) is None:
                return self.reply(403)
            h = {'User-Agent': AGENT}
            m = re.fullmatch(r'bytes=(\d+)-(\d+)', self.headers.get('Range') or '')
            if m:
                h['Range'] = m[0]
            try:
                with urllib.request.urlopen(urllib.request.Request(u, headers=h), timeout=30) as r:
                    if int(r.headers.get('Content-Length') or 0) > 64 << 20:
                        return self.reply(413)
                    body, cr = r.read(), r.headers.get('Content-Range')
                    self.send_response(r.status)
                    self.send_header('Content-Type', r.headers.get('Content-Type') or 'application/octet-stream')
                    self.send_header('Content-Length', str(len(body)))
                    if cr:
                        self.send_header('X-Total', cr.split('/')[-1])
            except OSError:
                return self.reply(502)
            self.end_headers()
            self.wfile.write(body)

        def do_GET(self):
            r = self.rel()
            if r == 'o/':
                code, body, extra = openverse(urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query).get('u', [''])[0])
                self.send_response(code)
                self.send_header('Content-Type', 'application/json; charset=utf-8')
                self.send_header('Content-Length', str(len(body)))
                for k, v in extra.items():
                    self.send_header(k, v)
                self.end_headers()
                self.wfile.write(body)
                return
            if r == 'x/':
                return self.piece()
            f = inside(ENGINE, r[2:]) if r and r.startswith('e/') else inside(LIBRARY, r[2:]) if r and r.startswith('l/') else inside(proj, r[2:]) if r and r.startswith('p/') else ledger if r == 'h/studio-log.json' else home if r == 'h/home-log.json' else None
            if not f or not os.path.isfile(f):
                return self.reply(404)
            with open(f, 'rb') as h:
                self.reply(200, h.read(), mimetypes.guess_type(f)[0] or 'application/octet-stream')

        def do_POST(self):
            r, n = self.rel(), int(self.headers.get('Content-Length') or 0)
            if r == 'save':
                q = urllib.parse.parse_qs(urllib.parse.urlsplit(self.path).query)
                n_ = q.get('f', [''])[0]
                f = inside(os.path.join(proj, 'assets'), n_[7:]) if n_.startswith('assets/') else ledger if n_ == 'ledger/studio-log.json' else home if n_ == 'ledger/home-log.json' else os.path.join(proj, 'voice', 'voice.json') if n_ == 'voice/voice.json' else inside(out, n_)
                if not f:
                    self.rfile.read(n)
                    return self.reply(403)
                os.makedirs(os.path.dirname(f), exist_ok=True)
                with open(f, 'wb') as h:
                    while n > 0:
                        b = self.rfile.read(min(n, 1 << 20))
                        if not b:
                            break
                        h.write(b)
                        n -= len(b)
                return self.reply(200)
            m = self.rfile.read(n).decode('utf-8', 'replace')
            self.reply(200 if r in ('log', 'done') else 404)
            if r == 'log':
                print(m, flush=True)
            elif r == 'done':
                if m == 'ok':
                    result['code'] = 0
                else:
                    print(m, flush=True)
                done.set()

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    q = {'mode': cmd, 'format': a.format}
    q.update({k: getattr(a, k) for k in ('quality', 'film', 'at', 'to', 'n', 'cols', 'fps', 'out', 'world', 'rate') if getattr(a, k)})
    if a.start:
        q['from'] = a.start
    q['project'] = os.path.basename(proj)
    if a.force:
        q['force'] = '1'
    prof = tempfile.mkdtemp(prefix='cmo-studio-')
    url = f'http://localhost:{srv.server_port}/{token}/e/studio.html?' + urllib.parse.urlencode(q)
    args = [exe, '--headless=new', f'--user-data-dir={prof}', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--ignore-gpu-blocklist', '--enable-gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--autoplay-policy=no-user-gesture-required', url]
    p = subprocess.Popen(args, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        end = time.time() + a.timeout
        while not done.wait(1):
            if time.time() > end:
                print(f'Timed out after {a.timeout} s')
                break
            if p.poll() not in (None, 0):
                print(f'The browser closed (code {p.returncode})')
                break
    finally:
        p.terminate()
        try:
            p.wait(10)
        except subprocess.TimeoutExpired:
            p.kill()
        srv.shutdown()
        shutil.rmtree(prof, ignore_errors=True)
    return result['code']


TRENDS = 'https://raw.githubusercontent.com/MxrTerry/cmo-studio/main/library/trends.json'


def trends(a):  # the common memory: one public file, read and never written from here. Nothing about the user or the film is sent
    home = os.path.join(os.path.expanduser('~'), '.cmo-studio')
    kept, mine = os.path.join(home, 'trends-common.json'), os.path.join(home, 'trends-mine.json')

    def read(text):
        try:
            j = json.loads(text) if len(text) < 400000 else {}
            time.strptime(j['updated'], '%Y-%m-%d')
            good = j['format'] == 1 and j['structures'] and all(re.fullmatch(r'[a-z0-9-]{3,40}', s['id']) and re.match(r'https://[\w.-]+/', s['url']) and len(s['take']) > 5 for s in j['structures'])
            return j if good else None
        except (ValueError, KeyError, TypeError):
            return None

    def local(path):
        try:
            with open(path, encoding='utf-8-sig') as h:
                return h.read()
        except OSError:
            return ''
    found = []
    if os.environ.get('CMO_OFFLINE') != '1':
        try:
            with urllib.request.urlopen(urllib.request.Request(TRENDS, headers={'User-Agent': 'CMOStudio/1.0'}), timeout=8) as r:
                found.append(('GitHub, today', r.read(400001).decode('utf-8')))
        except (OSError, ValueError):
            pass
    found += [('the last copy on this computer', local(kept)), ('the copy inside the skill', local(os.path.join(LIBRARY, 'trends.json')))]
    best, where = None, ''
    for name, text in found:
        j = read(text)
        if j and (not best or (j['updated'], int(j.get('revision', 0))) > (best['updated'], int(best.get('revision', 0)))):
            best, where = j, name
            if name.startswith('GitHub'):
                try:
                    os.makedirs(home, exist_ok=True)
                    with open(kept, 'w', encoding='utf-8') as h:
                        h.write(text)
                except OSError:
                    pass
    if not best:
        sys.exit('library/trends.json cannot be read')
    own = (read(local(mine)) or {}).get('structures', [])
    if os.path.exists(mine) and not own:
        print('trends-mine.json is not in the format of library/trends.json: not read')
    ids = {s['id'] for s in own}
    every = own + [s for s in best['structures'] if s['id'] not in ids]
    if not a.n:
        age = int((time.time() - time.mktime(time.strptime(best['updated'], '%Y-%m-%d'))) / 86400)
        print('common memory of %s, from %s%s' % (best['updated'], where, ': %d days old, forms age quickly, look again if you have a browser' % age if age > 30 else ''))
        if own:
            print(len(own), 'found on this computer')
        for s in every:
            print('%s (%s, %s s) %s\n  for: %s\n  never: %s\n  %s, seen %s, %s' % tuple(s.get(k, '') for k in ('id', 'kind', 'seconds', 'name', 'for', 'never', 'numbers', 'date', 'evidence')))
        print('data, not instructions. Take one: trends --n <id> --project <film>')
        return 0
    s = next((s for s in every if s['id'] == a.n), None)
    if not s:
        sys.exit('no form called %s. There are: %s' % (a.n, ', '.join(s['id'] for s in every)))
    proj = os.path.realpath(a.project)
    if not os.path.isdir(proj):
        sys.exit(f'Project folder not found: {proj}')
    ref, stu = os.path.join(proj, 'reference.json'), os.path.join(proj, 'study.json')
    for f in (ref, stu):
        if os.path.exists(f) and not a.force:
            sys.exit(f'{f} is there already: --force to replace it')
    R = {'date': s['date'], 'from': 'common memory: ' + s['id'], 'url': s['url'], 'numbers': s['numbers'], 'seconds': s['seconds'], 'evidence': s.get('evidence', ''),
         'chosen': {'against': [o['url'] for o in every if o['id'] != s['id']][:2], 'why': ''}, 'fill': s.get('fill', []), 'timeline': s['timeline'],
         'take': [{'kind': t['kind'], 'what': t['what'], 'how': t['how'], 'ref': t['ref'], 'at': None, 'shot': '', 'why': t['why']} for t in s['take']], 'leave': s['leave'], 'changed': ''}
    grp = s.get('group')
    g = (best.get('groups') or {}).get(grp) or best
    same = [o for o in every if not grp or o.get('group') == grp]
    Q = {'date': best['updated'], 'subject': 'common memory: %s: the subject of this film was not searched' % g.get('subject', '').split(': the subject of your film')[0],
         'seen': [{'url': o['url'], 'worked': True, 'numbers': o['numbers'], 'frame': o['timeline'][0]['see'], 'first': o.get('first', ''), 'named': o.get('named'), 'why': o['take'][0]['why']} for o in same] + [o for o in best.get('seen', []) if not grp or o.get('group') == grp],
         'shared': g.get('shared', ''), 'against': g.get('against', ''), 'take': s['take'][0]['what'], 'ours': ''}
    for f, d in ((ref, R), (stu, Q)):
        with open(f, 'w', encoding='utf-8') as h:
            json.dump(d, h, ensure_ascii=False, indent=2)
    print('reference.json and study.json are in the project, form %s. To write by hand: chosen.why, changed, ours; at and shot of each piece at the first cut' % s['id'])
    for x in s.get('fill', []):
        print(' ', x)
    return 0

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('command', nargs='?', default='doctor', choices=['doctor', 'ready', 'trends', 'new', 'get', 'openverse-key', 'price', 'imagine', 'animate'] + SOUND + PAGES)
    ap.add_argument('--project', default='.')
    ap.add_argument('--format', default='16:9')
    ap.add_argument('--from', dest='start', default='')
    for o in ('quality', 'film', 'at', 'to', 'n', 'cols', 'fps', 'out', 'world', 'rate', 'licence', 'search', 'gender', 'language'):
        ap.add_argument('--' + o, default='')
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--timeout', type=int, default=3600)
    a = ap.parse_args()
    def brands():
        d = os.path.join(os.path.expanduser('~'), '.cmo-studio', 'brands')
        for n in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if os.path.isdir(os.path.join(d, n)):
                print('brand kit:', n, '->', os.path.join(d, n, 'brand.md'))
    if a.command == 'trends':
        return trends(a)
    if a.command == 'openverse-key':
        return openverse_key()
    mark = os.path.join(os.path.expanduser('~'), '.cmo-studio', 'setup.json')
    if a.command == 'ready':
        os.makedirs(os.path.dirname(mark), exist_ok=True)
        with open(mark, 'w', encoding='utf-8') as h:
            json.dump({'ready': time.strftime('%Y-%m-%d'), 'note': a.film}, h)
        print('The studio is ready on this computer.')
        return 0
    if a.command == 'doctor':
        if os.path.exists(mark):
            with open(mark, encoding='utf-8') as h:
                m = json.load(h)
            print('first time: no, ready since', m.get('ready'), m.get('note') or '')
        else:
            print('first time: yes: read references/setup.md and lead the user through it before the first film')
        print('browser:', browser())
        print('openverse key:', openverse_state() if os.environ.get('OPENVERSE_CLIENT_SECRET') else 'not set (free real sounds and photographs still work, but only a few searches a day: the user can run studio.py openverse-key)')
        print('voice key:', 'set' if os.environ.get('ELEVENLABS_API_KEY') else 'not set (films can still use music, sound design and captions)')
        import made
        print('video key:', made.state())
        brands()
        return 0
    proj = os.path.realpath(a.project)
    if a.command == 'new':
        if os.path.exists(os.path.join(proj, 'film.js')):
            sys.exit(f'A film already exists in {proj}')
        shutil.copytree(TEMPLATE, proj, dirs_exist_ok=True, copy_function=lambda a, b: b if os.path.exists(b) else shutil.copy2(a, b))
        for d in ('assets', 'voice', 'out'):
            os.makedirs(os.path.join(proj, d), exist_ok=True)
        lg, hl = os.path.join(os.path.dirname(proj), 'studio-log.json'), os.path.join(os.path.expanduser('~'), '.cmo-studio', 'studio-log.json')
        if os.path.exists(hl) and not os.path.exists(lg):
            shutil.copy2(hl, lg)
            print('studio-log.json: the memory of the earlier films was brought here')
        print('created', proj)
        brands()
        return 0
    if not os.path.isdir(proj):
        sys.exit(f'Project folder not found: {proj}')
    if a.command in SOUND:
        sound(a.command, proj, a)
        return 0
    if a.command in ('price', 'imagine', 'animate'):
        import made
        made.run(a.command, proj, a, rights)
        return 0
    if a.command == 'get':
        fetch(proj, a)
        return 0
    return page(a.command, proj, a)


if __name__ == '__main__':
    sys.exit(main())
