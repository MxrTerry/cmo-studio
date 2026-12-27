"""Generated shots, straight from the source: cheap still frames first (Nano Banana, Google), then only the chosen one moves (Wan, Alibaba). BytePlus can do both instead.
price: what the plan in camera.json would cost, free. imagine --film <shot> --n 3: small still frames. animate --film <shot>: the frame in made.picked becomes a clip.
Nothing is sent without the user's yes and a ceiling in camera.json (made.agreed, made.ceiling, in USD). Every cost goes to made.json."""
import base64, json, os, re, shutil, sys, time, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.realpath(__file__))
TEST = bool(re.match(r'^http://(localhost|127\.0\.0\.1):\d+$', os.environ.get('CMO_MADE_TEST') or ''))  # a pretend service on this computer, for tests
NAMES = {'google': 'GEMINI_API_KEY', 'wan': 'WAN_API_KEY', 'ark': 'ARK_API_KEY'}
AREA = {'480p': 854 * 480, '720p': 1280 * 720, '1080p': 1920 * 1080}
BIG = {'16:9': '1920x1080', '9:16': '1080x1920', '1:1': '1440x1440', '4:5': '1296x1620', '4:3': '1664x1248', '21:9': '2016x864'}  # -Quality 1080p: a chosen frame that stays a still
SIZE = {'16:9': '1280x720', '9:16': '720x1280', '1:1': '960x960', '4:5': '864x1080', '4:3': '1112x834', '21:9': '1470x630'}
HOST = r'[\w-]+\.(ap-southeast-1|eu-central-1|us-east-1|ap-northeast-1|cn-hongkong)\.maas\.aliyuncs\.com'


class Refused(Exception):
    def __init__(self, by, code, text):
        super().__init__(f'{by.upper()} {code} {text[:400]}')
        self.code, self.text = code, text


def key(by):
    return os.environ.get(NAMES[by]) or ''


def need(by):
    if not key(by):
        sys.exit(f'{NAMES[by]} is not set. The user adds it to their own shell profile (references/setup.md); the key never goes in chat or in a file of the project.')


def monthly():
    return key('wan').startswith('sk-sp-')  # Token Plan: a monthly subscription, its key works only on its own address


def base(by):
    if TEST:
        return os.environ['CMO_MADE_TEST'] + '/' + by
    if by == 'google':
        return 'https://generativelanguage.googleapis.com/v1beta'
    if by == 'ark':
        return 'https://ark.ap-southeast.bytepluses.com/api/v3'
    if monthly():
        return 'https://token-plan.ap-southeast-1.maas.aliyuncs.com/api/v1'
    h = os.environ.get('WAN_HOST') or ''
    if not re.fullmatch(HOST, h):
        sys.exit('This Wan key is pay as you go and needs WAN_HOST, the address of the workspace, in the shell profile')
    return f'https://{h}/api/v1'


def api(by, method, path, body=None):
    need(by)
    h = {'User-Agent': 'CMOStudio/1.0', 'Content-Type': 'application/json'}
    h.update({'x-goog-api-key': key(by), 'Api-Revision': '2026-05-20'} if by == 'google' else {'Authorization': 'Bearer ' + key(by)})
    if path.endswith('/video-synthesis'):
        h['X-DashScope-Async'] = 'enable'
    try:
        with urllib.request.urlopen(urllib.request.Request(base(by) + path, json.dumps(body).encode() if body else None, h, method=method), timeout=300) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        t = e.read().decode('utf-8', 'replace')
        try:
            j = json.loads(t)
            j = j.get('error') or j
            t = f"{j['code']}: {j['message']}"
        except (ValueError, KeyError, TypeError, AttributeError):
            pass
        raise Refused(by, e.code, t)
    except OSError as e:
        raise Refused(by, 0, str(e))


def state():
    ask = {'google': '/models?pageSize=1', 'wan': '/tasks/00000000-0000-0000-0000-000000000000', 'ark': '/contents/generations/tasks?page_num=1&page_size=1'}
    say, out = {'google': 'frames (Nano Banana)', 'wan': 'movement (Wan)', 'ark': 'BytePlus'}, []
    for by in ask:
        if not key(by):
            if by != 'ark':
                out.append(say[by] + ' not set')
            continue
        s = 'set, accepted'
        if by == 'wan' and not TEST and not monthly() and not re.fullmatch(HOST, os.environ.get('WAN_HOST') or ''):
            s = 'set, but WAN_HOST is missing'
        else:
            try:
                api(by, 'GET', ask[by])
            except Refused as e:
                if e.code in (401, 403) or re.search('API_KEY_INVALID|API key not valid|InvalidApiKey', e.text):
                    s = 'set, but refused'
                else:
                    s = 'set, not refused' if by == 'wan' and 400 <= e.code < 500 else 'set, could not be checked now'
        out.append(f"{say[by]} {s}" + (' (monthly plan)' if by == 'wan' and monthly() else ''))
    tail = ('' if key('google') else '. The frames come from Qwen Image, with the same Alibaba key') if key('wan') else '' if key('ark') else '. Without them films use real footage and graphics; to let the directors generate a missing shot see references/setup.md'
    return '; '.join(out) + tail


def usd(v):
    t = f'{v:.3f}'
    return '$' + (t[:-1] if t.endswith('0') else t)


def run(cmd, proj, a, rights):
    with open(os.path.join(HERE, 'made-models.json'), encoding='utf-8') as h:
        models = json.load(h)
    cj = os.path.join(proj, 'camera.json')
    if not os.path.exists(cj):
        sys.exit('camera.json is missing: the directors plan the film first')
    with open(cj, encoding='utf-8-sig') as h:
        plan = json.load(h)
    lf, items = os.path.join(proj, 'made.json'), []
    if os.path.exists(lf):
        with open(lf, encoding='utf-8-sig') as h:
            items = json.load(h).get('items') or []

    def save():
        with open(lf, 'w', encoding='utf-8') as o:
            json.dump({'unit': 'USD', 'items': items}, o, indent=1)

    def spent():
        return round(sum(float(i['usd']) for i in items if i['state'] != 'failed'), 3)  # what is still running counts too

    def model(kind, name):
        if not name:
            name = next((n for n, v in models[kind].items() if key(v['by'])), next(iter(models[kind])))
        if name not in models[kind]:
            sys.exit(f'No price for the model {name}. Add it to scripts/made-models.json, from the pages named there')
        return name, models[kind][name]

    q = a.quality or '1080p'

    def rate(v, q):  # USD a second
        if v['by'] == 'ark':
            return AREA[q] * 24 / 1024 * v['tokens'][q] / 1e6 if q in v['tokens'] else 0
        return v['singapore' if '.ap-southeast-1.' in (os.environ.get('WAN_HOST') or '') else 'second'].get(q, 0)

    def clip_price(m):
        name, v = model('video', m.get('model'))
        sec = int(m.get('seconds') or 5)
        if not v['min'] <= sec <= v['max']:
            sys.exit(f"made.seconds goes from {v['min']} to {v['max']} with {name}, not {sec}")
        r = rate(v, q) if q in AREA else 0
        if not r:
            sys.exit(f'{name} does not make {q}')
        free = v['by'] == 'wan' and monthly()
        return {'model': name, 'by': v['by'], 'sec': sec, 'plan': free, 'usd': 0 if free else round(r * sec, 3)}

    def show(p):
        return 'from the monthly plan, no extra charge' if p['plan'] else usd(p['usd'])

    def still_price(m):
        name, v = model('image', m.get('still'))
        if v['by'] == 'wan' and monthly():
            return name, v, 0
        one, ref = v['singapore'] if 'singapore' in v and '.ap-southeast-1.' in (os.environ.get('WAN_HOST') or '') else (v['usd'], v['ref'])
        return name, v, one + len(m.get('refs') or []) * ref

    def included(v):
        return v['by'] == 'wan' and monthly()

    k = int(a.n or 3)
    if cmd == 'price':
        total, months, shots, rows = 0, 0, 0, [r for r in plan.get('shots') or [] if r.get('made')]
        if not rows:
            print('No shot is planned as generated (a "made" part in camera.json).')
            return
        for r in rows:
            m = r['made']
            c, (still, v, each) = clip_price(m), still_price(m)
            st = 0 if m.get('start') else k * each
            total += st + c['usd']
            months += c['sec'] if c['plan'] else 0
            shots += k if included(v) and not m.get('start') else 0
            print(f"{r['shot']}: " + ('' if m.get('start') else f"{k} frames {'from the monthly plan' if included(v) else usd(st)}, {still} + ") + f"{c['sec']} s in {q} {show(c)}, {c['model']}. Why: {m.get('why')}")
        print(f'Total {usd(total)}' + (f' and {shots} frames' if shots else '') + (f' and {months} seconds of the monthly plan' if months else '') + f'. With one second attempt for each: {usd(total * 2)}' + (f' and {months * 2} seconds' if months else '')
              + f". Spent so far: {usd(spent())}. List prices of {models['checked']}, taxes not included.")
        return

    shot = a.film
    if not re.fullmatch(r'[\w-]+', shot or ''):
        sys.exit(f'{cmd} needs --film: the name of the shot in camera.json')
    m = next((r.get('made') for r in plan.get('shots') or [] if r.get('shot') == shot), None)
    if not m:
        sys.exit(f'The shot {shot} has no "made" part in camera.json')
    if m.get('why') not in ('missing', 'angle', 'move', 'idea', 'bridge'):
        sys.exit(f'{shot}: made.why must be missing, angle, move, idea or bridge')
    if len([t for t in m.get('tried') or [] if len(str(t)) > 8]) < 2:
        sys.exit(f'{shot}: the libraries come first. Write at least two real searches in made.tried')
    deal = plan.get('made') or {}
    if not deal.get('agreed') or not float(deal.get('ceiling') or 0) > 0:
        sys.exit('No yes from the user yet. Run price, show the total, and write made.agreed and made.ceiling (USD) in camera.json')
    if deal.get('unit', 'USD') != 'USD':
        sys.exit(f"The ceiling is in {deal['unit']}: here it must be in USD")
    top = float(deal['ceiling'])

    def ceiling(v):
        if spent() + v > top + .0005:
            sys.exit(f'Stopped before sending: this costs {usd(v)}, already spent {usd(spent())}, ceiling {usd(top)}. Ask the user, or use another source')

    def picture(rel):
        root, f = os.path.realpath(proj), os.path.realpath(os.path.join(proj, rel))
        t = {'.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.webp': 'webp'}.get(os.path.splitext(f)[1].lower())
        if not f.startswith(root + os.sep) or not os.path.isfile(f) or not t:
            sys.exit(f'Not a jpg, png or webp inside the project: {rel}')
        with open(f, 'rb') as h:
            return f'data:image/{t};base64,' + base64.b64encode(h.read()).decode()

    def send(by, path, body, e):
        items.append(e)
        save()
        try:
            return api(by, 'POST', path, body)
        except Refused as x:
            if x.code:
                e['state'] = 'failed'
                save()
            if 'insufficient_quota' in x.text:
                sys.exit(f'{shot}: the monthly plan is used up. Nothing was charged. Wait for the new month, or use another source')
            sys.exit(str(x))

    out = os.path.join(proj, 'out', 'made')
    os.makedirs(out, exist_ok=True)
    frames = [i for i in items if i['shot'] == shot and i['kind'] == 'frame' and i['state'] == 'done']
    now = lambda: time.strftime('%Y-%m-%dT%H:%M:%S')

    if cmd == 'imagine':
        if len(m.get('frame') or '') < 30:
            sys.exit(f'{shot}: describe the still frame in made.frame (place, subject, distance, angle, lens, light)')
        if a.format not in SIZE:
            sys.exit(f'No frame size for {a.format}')
        size = (BIG if a.quality == '1080p' else SIZE)[a.format]
        if k < 1 or len(frames) + k > 9:
            sys.exit(f'{shot}: {len(frames)} frames already, nine at most. Rewrite the idea instead of rolling the dice')
        name, v, each = still_price(m)
        need(v['by'])
        ceiling(each * k)
        refs = [picture(r) for r in m.get('refs') or []]
        for n in range(len(frames) + 1, len(frames) + k + 1):
            if v['by'] == 'google':
                path, b = '/interactions', {'model': name, 'input': [{'type': 'text', 'text': m['frame']}] + [{'type': 'image', 'mime_type': r[5:r.index(';')], 'data': r[r.index(',') + 1:]} for r in refs],
                                            'response_format': {'type': 'image', 'mime_type': 'image/jpeg', 'aspect_ratio': a.format, 'image_size': '1K'}, 'store': False}
            elif v['by'] == 'wan':  # one answer, no waiting line
                path, b = '/services/aigc/multimodal-generation/generation', {'model': name, 'input': {'messages': [{'role': 'user', 'content': [{'image': r} for r in refs] + [{'text': m['frame']}]}]},
                                                                              'parameters': {'size': size.replace('x', '*'), 'n': 1, 'prompt_extend': False, 'watermark': False}}
            else:
                path, b = '/images/generations', {'model': name, 'prompt': m['frame'], 'size': size, 'response_format': 'b64_json', 'watermark': False}
                if refs:
                    b['image'] = refs
            e = {'at': now(), 'shot': shot, 'kind': 'frame', 'n': n, 'model': name, 'usd': each, 'plan': included(v), 'state': 'sent'}
            r = send(v['by'], path, b, e)
            if v['by'] == 'google':
                d = [c.get('data') for s in r.get('steps') or [] if s.get('type') == 'model_output' for c in s.get('content') or [] if c.get('type') == 'image']
                d, u = d[-1] if d else None, r.get('usage') or {}
                e['usd'] = round(v['usd'] + (u.get('total_thought_tokens') or 0) * 7.5e-6 + (u.get('total_input_tokens') or 0) * 1.5e-6, 4)
            elif v['by'] == 'wan':
                u = next((c['image'] for x in (r.get('output') or {}).get('choices') or [] for c in x['message']['content'] if c.get('image')), None)
                if u and urllib.parse.urlsplit(u).scheme != 'https' and not (TEST and urllib.parse.urlsplit(u).hostname in ('localhost', '127.0.0.1')):
                    sys.exit('The link to the picture is not valid')
                d = None
                if u:
                    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'CMOStudio/1.0'}), timeout=300) as w:
                        d = base64.b64encode(w.read())
            else:
                d = ((r.get('data') or [{}])[0]).get('b64_json')
            e['state'] = 'done' if d else 'failed'
            save()
            if not d:
                sys.exit(f'No picture came back for {shot} {n}. The service may have refused the description: change made.frame')
            raw = base64.b64decode(d)
            f = f'{shot}-{n}.' + ('jpg' if raw[0] == 0xFF else 'png')
            with open(os.path.join(out, f), 'wb') as h:
                h.write(raw)
            print(f"out/made/{f}  {a.format}  {'from the monthly plan' if e['plan'] else usd(e['usd'])}", flush=True)
        print(f'Look at every frame, then write made.picked in camera.json: {{ "n": 2, "why": "..." }}. Spent {usd(spent())} of {usd(top)}.')
        return

    mine = [i for i in items if i['shot'] == shot and i['kind'] == 'clip']
    e = next((i for i in mine if i['state'] == 'running'), None)
    lost = next((i for i in mine if i['state'] == 'sent'), None)
    done = len([i for i in mine if i['state'] == 'done'])
    if e:
        print(f'{shot}: going on with the clip already asked for, nothing is paid twice', flush=True)
    else:
        if lost and not a.force:
            sys.exit(f'{shot}: an earlier request got no answer. It may have been paid: look in the console of the service, then repeat with --force')
        if done >= 2:
            sys.exit(f'{shot}: two attempts were made. Go back to the libraries, or ask the user for a phone clip')
        if done and not a.force:
            sys.exit(f'assets/made-{shot}.mp4 is there already. A second and last attempt: --force')
        if len(m.get('prompt') or '') < 20:
            sys.exit(f'{shot}: describe the one movement in made.prompt')
        if m.get('start'):
            first = picture(m['start'])
        else:
            p = m.get('picked') or {}
            if len(p.get('why') or '') < 8:
                sys.exit(f'{shot}: first imagine, look at the frames, then write made.picked: {{ n, why }}')
            if len(frames) < 2:
                sys.exit(f'{shot}: one frame is not a choice. Imagine at least two')
            f = f"out/made/{shot}-{int(p.get('n') or 0)}"
            first = picture(f + ('.jpg' if os.path.exists(os.path.join(proj, f + '.jpg')) else '.png'))
        p = clip_price(m)
        need(p['by'])
        ceiling(p['usd'])
        last = picture(m['end']) if m.get('end') else None
        if p['by'] == 'wan':
            c = [{'type': 'first_frame', 'url': first}] + ([{'type': 'last_frame', 'url': last}] if last else [])
            path, b = '/services/aigc/video-generation/video-synthesis', {'model': p['model'], 'input': {'prompt': m['prompt'], 'media': c}, 'parameters': {
                'reference_task_type': 'auto', 'resolution': q.upper(), 'ratio': 'adaptive', 'duration': p['sec'], 'audio': False, 'watermark': False}}
        else:
            c = [{'type': 'text', 'text': m['prompt']}, {'type': 'image_url', 'image_url': {'url': first}, 'role': 'first_frame'}] + ([{'type': 'image_url', 'image_url': {'url': last}, 'role': 'last_frame'}] if last else [])
            path, b = '/contents/generations/tasks', {'model': p['model'], 'content': c, 'resolution': q, 'ratio': 'adaptive', 'duration': p['sec'], 'generate_audio': False, 'watermark': False}
        if lost:
            lost['state'] = 'lost'
        e = {'at': now(), 'shot': shot, 'kind': 'clip', 'n': done + 1, 'model': p['model'], 'usd': p['usd'], 'plan': p['plan'], 'seconds': p['sec'], 'quality': q, 'id': '', 'state': 'sent'}
        r = send(p['by'], path, b, e)
        e['id'], e['state'] = str(((r.get('output') or {}).get('task_id') if p['by'] == 'wan' else r.get('id')) or ''), 'running'
        save()
        print(f"{shot}: {p['sec']} s in {q} asked to {p['model']}, {show(p)}", flush=True)
    if not re.fullmatch(r'[\w-]+', e['id']):
        sys.exit('The service gave no valid number for the clip')
    v = model('video', e['model'])[1]
    wan, limit = v['by'] == 'wan', time.time() + a.timeout
    while True:
        try:
            r = api(v['by'], 'GET', ('/tasks/' if wan else '/contents/generations/tasks/') + e['id'])
        except Refused as x:
            if 400 <= x.code < 500 and x.code != 429:
                sys.exit(str(x))
            r = {}
        o = (r.get('output') or {}) if wan else r
        st = str(o.get('task_status' if wan else 'status') or '').lower()
        if st in ('succeeded', 'failed', 'expired', 'cancelled', 'canceled', 'unknown'):
            break
        if time.time() > limit:
            print('Still working. Run the same command again later (within a day): nothing is paid twice')
            return
        time.sleep(1 if TEST else 15)
    if st == 'unknown':
        e['state'] = 'lost'
        save()
        sys.exit(f'{shot}: the service no longer knows this clip (they are kept for one day). It may have been paid')
    if st != 'succeeded':
        e['state'] = 'failed'
        save()
        x = o if wan else r.get('error') or {}
        sys.exit(f"{shot}: the clip was not made ({st} {x.get('code', '')} {x.get('message', '')}). Not charged")
    u = (o.get('video_url') if wan else (r.get('content') or {}).get('video_url')) or ''
    s = urllib.parse.urlsplit(u)
    if s.scheme != 'https' and not (TEST and s.hostname in ('localhost', '127.0.0.1')):
        sys.exit('The link to the clip is not valid')
    f = f'made-{shot}' + (f"-{e['n']}" if e['n'] > 1 else '') + '.mp4'
    to = os.path.join(proj, 'assets', f)
    os.makedirs(os.path.dirname(to), exist_ok=True)
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'CMOStudio/1.0'}), timeout=600) as w, open(to + '.part', 'wb') as h:
        shutil.copyfileobj(w, h, 1 << 20)
    os.replace(to + '.part', to)
    g = r.get('usage') or {}
    if wan and not e.get('plan') and g.get('output_video_duration'):
        e['usd'] = round(g['output_video_duration'] * rate(v, e['quality']), 3)
    elif not wan and g.get('completion_tokens'):
        e['usd'] = round(g['completion_tokens'] * v['tokens'][e['quality']] / 1e6, 3)
    e['state'] = 'done'
    save()
    rights(proj, f"| {f} | {'Alibaba Model Studio' if wan else 'BytePlus ModelArk'}, {e['id']} | Generated with {e['model']}, {time.strftime('%Y-%m-%d')} | |", f'| {f} |')
    print(f'saved assets/{f}. ' + (f"{e['seconds']} seconds of the monthly plan" if e.get('plan') else f"It cost {usd(e['usd'])}") + f'. Spent {usd(spent())} of {usd(top)}. Look at it with grab before using it')
