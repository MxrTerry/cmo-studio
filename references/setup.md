# First time: getting the studio ready
Read this when `doctor` says **first time: yes**, or when the user asks how to set up the skill. About ten minutes, once for each computer.

**How to lead it.** Say in two lines what the studio does and that it needs a few tools. Look first: run `doctor`, and look among your own tools for the connectors. Then show the list below with what is already there ticked, and go through the missing ones **one at a time**: what it is for, what it costs, the exact step, wait, check, next. Speak the user's language, without technical words. The user creates every account and accepts every contract themself; no password, key or code is ever written in the chat. At the end run `ready`, say **"We are ready"** and ask for the first idea.

| # | Tool | Why | Cost | Needed? |
|---|---|---|---|---|
| 1 | Chrome or Edge | the studio's engine draws the film in it | free | yes |
| 2 | **Openverse** | real recorded sounds, photographs | free | yes: without a key only about ten searches a day |
| 3 | **ElevenLabs** | voice, music, only the sounds that Openverse does not have | free plan to try; the paid plans say what a business may publish | yes for a film with a voice |
| 4 | **Wan and Qwen Image** (Alibaba, one key); **Nano Banana 3** (Google) if they want it too | the shot or the angle that nobody filmed: still frames, then the movement of the chosen one | a monthly plan of $6 to $43 for frames and clips (new users pay $3 the first month), or about 3 cents a frame and $0.83 for five seconds | no: the studio works with real footage |
| 5 | Blender | a true 3D model of a product that cannot be filmed | free | no |
| 6 | Buffer or Typefully | putting the finished film in the calendar | see their site | no |

NASA, Internet Archive, Wikimedia Commons, the museum archives and the clips of the catalogue need no account.

## Three ways to work, say this right after the installation
Tell the user, in their language and in a few lines, that the skill works at once and grows with what they connect:
1. **Free.** Real footage and photographs from public and free libraries, recorded sounds from Openverse, letters, colour, masks, effects and the cut. No voice.
2. **A little money: ElevenLabs.** Voice and music. This is how the studio's own films are made: the pictures already exist in the free libraries, so the credits go only into the few seconds of voice, a track, and the sounds that Openverse does not have. Many films fit in one month of a small plan. Check the plan and what it lets a company publish before naming a price.
3. **More money, only if they want it: video generators.** Higgsfield, Wan or another connector for the shot that nobody ever filmed. It is the most expensive part of any film: still frames first, only the chosen one moves, inside a ceiling agreed before.

Recommend the second to start. Never present the third as necessary.
## The steps
1. **Browser.** `doctor` finds it. If not: the user installs Chrome from google.com/chrome.
2. **Openverse.** The user runs one command in their own terminal, writes their e-mail, then opens the message from Openverse and clicks the link.
   - Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File "<this skill>\scripts\openverse-key.ps1"`
   - Mac, Linux: `python3 "<this skill>/scripts/studio.py" openverse-key`, then the two lines it prints go into their shell profile.
   Write the real path in place of `<this skill>`. Then `doctor` must say *set, confirmed*. If it says *not confirmed yet*, the link in the e-mail is still waiting (look in the spam).
3. **ElevenLabs.** Account at elevenlabs.io, then in Claude: Settings, Connectors, look for ElevenLabs, Connect. Check: a tool named `creative_generate_speech` exists, and `account_get_usage` answers with the plan and the credits left. Say which plan it is and that the rights for a company depend on it. The other way, a key in the environment, is in `crafts/sound-author.md`.
4. **Alibaba, for the missing shots,** only if they want it. One account and one key make both the frames (Qwen Image) and the movement (Wan). The user does each step:
   1. **Google can wait.** Nano Banana 3 makes the frames in place of Qwen Image when its key is set: aistudio.google.com/apikey, billing on, and usually $5 of credit in advance. Suggest it only if the frames of the plan are not good enough.
   2. **Alibaba Cloud.** An account at alibabacloud.com, with their own identity and card. Then one of these two:
      - **Token Plan, Personal Edition** (console, *Subscriptions*, *Token Plan*): a monthly price, a number of credits, a key that starts with `sk-sp-`. HappyWan, Wan 3.0 and Qwen Image 3.0 Pro are in it, in the smallest one too. Say before they pay: it **cannot be cancelled and refunded**, it may renew by itself (they can turn that off), unused credits end with the month, the page does not say how many credits a video takes (about 3,850 credits for five seconds in 1080p and 50 for a frame, so the smallest plan holds about five clips), it is for one person only, and never for unattended runs. The smallest one is enough to measure. At the prices of December 2026 a five-second clip costs about $0.60 in the first month of the smallest plan; after it, $0.85 or more with every plan but the largest, against $0.83 pay as you go in Frankfurt, where nothing expires. So: the smallest plan to try, then compare. The introductory prices end on 1 January 2027, and the amount to believe is the one on the payment page. After paying: *My Subscription*, *Plan-Specific API Key*, **Generate**; the key is shown once. A notice *Features Restricted* on a new account did not stop the key when we tried.
      - **Pay as you go:** a key that starts with `sk-` and the address of the workspace, both of the same region. Frankfurt costs about 17% less than Singapore; new users of Singapore may find some free quota.
      **Not** the membership of the site create.wan.video: it works only on that site, by hand.
   3. In their own terminal, Windows: `powershell -NoProfile -ExecutionPolicy Bypass -File "<this skill>\scripts\video-key.ps1" -Service wan` (`-Service google` for Google). Mac, Linux: `export WAN_API_KEY='...'` (and `GEMINI_API_KEY` for Google) in their shell profile (pay as you go: also `export WAN_HOST='<workspace>.<region>.maas.aliyuncs.com'`), then a new terminal.
   Then `doctor` must say *movement (Wan) set, accepted*. Explain in one sentence that the directors search the free libraries first, choose among still frames, move only the chosen one, and never pass the ceiling agreed for that film (`agents/shot-maker.md`).
   **Instead of them:** BytePlus does both with one key (`video-key.ps1 -Service byteplus`, or `ARK_API_KEY`), but opens its video models only with $30 of credit and not in the United States. Or a connector that offers video models (ElevenLabs, Higgsfield): no new key, usually a higher price for the same work.
5. **The brand.** Ask for logo, colours, typeface and website, once: `references/brand-kit.md`. Every later film uses it by itself.

**If something is refused or postponed,** go on, and say in one line what the films will lack (no key: few searches; no ElevenLabs: no voice; no key of Alibaba: only real footage and graphics). Write it down with `ready -Film "without: ElevenLabs"` and ask again only when a film needs it.

**In a chat on the web** nothing stays on a computer: keys and the `ready` mark do not last. The connectors do, because they belong to the account. There, check only the connectors and do not repeat the whole tour; if a site does not answer, the network of that chat may be closed: the user can allow it in the settings of Claude, or use the desktop app.
