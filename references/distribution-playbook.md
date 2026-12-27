# Distribution Playbook
Checked 2026-12-25. Read this when planning a launch, a calendar, a cutdown list or a report.

**Tags.** `[official]` = platform, regulator or source code. `[reported]` = press, vendor or community. `[interpretation]` = our rule; test it. Tags link to sources (section 14). Algorithms and policies move monthly: re-check anything older than 60 days before a paid launch.
## Contents
1 Non-negotiables &middot; 2 Channel choice in 60 seconds &middot; 3 Export specs and the 4K reality &middot; 4 Platform playbooks: X, LinkedIn, TikTok, Instagram, YouTube, Reddit, Product Hunt, Hacker News &middot; 5 Amplification: network, creators, paid &middot; 6 Compliance: automation, AI labels, disclosure &middot; 7 UTM and lead capture &middot; 8 24-hour launch runbook &middot; 9 30-day calendars by stage &middot; 10 Repurposing matrix &middot; 11 Measurement, kill and scale &middot; 12 Weekly learning loop &middot; 13 Three top-of-funnel series &middot; 14 Sources and gaps
## 1. Non-negotiables
1. **No fake engagement.** No pods, bought likes, bot replies or upvote requests. Beyond platform bans, the US rule on fake indicators of social influence has applied since 21 Oct 2024 and carries civil penalties for knowing violations [official][ftc-rule].
2. **Drafts, not autopilot.** The skill writes posts, replies and DMs; a human sends replies and DMs. Scheduling original posts through approved tools is fine.
3. **Label realistic AI media on every platform.** On Instagram, unlabelled realistic AI content has been ineligible for recommendations since 2 Dec 2026 [reported 2026-12-02][tc-ig-ai].
4. **Disclose every paid, gifted, employee and investor relationship**, inside the video as well as in the post.
5. **Never promise views.** See base rates in `launch-video-playbook.md` section 4.1.
6. **Ask before anything irreversible**: publishing, spending, messaging people.
## 2. Channel choice in 60 seconds `[interpretation]`
| Goal | First | Second | Skip at first |
|---|---|---|---|
| B2B SaaS leads | LinkedIn (founder profile) | X, YouTube search | TikTok |
| AI or dev tool launch | X | Hacker News, Product Hunt, Reddit | Instagram |
| Consumer app | TikTok | Reels, Shorts | LinkedIn |
| Local or lifestyle brand | Reels | TikTok | X, HN |
| Personal brand, B2B | LinkedIn | X or YouTube | everything else until month 2 |
| Personal brand, creator | Reels or TikTok | YouTube long form | Product Hunt |

Rule: one home channel, one amplifier, one archive (YouTube or the website). Add a channel only when the home channel has run 4 weeks without a missed slot.
## 3. Export specs and the 4K reality
Render one 3840x2160 master and one 2160x3840 master, then derive. "4K upload" and "4K playback" are different things.

| Platform | Accepts 4K? | Hard limits | Deliver |
|---|---|---|---|
| **YouTube** | Yes, plays 4K | H.264 High, MP4 fast start, 4K SDR 35-45 Mbps at 24-30 fps or 53-68 at 48-60; AAC-LC 48 kHz, 384 kbps stereo; BT.709 [official][yt-enc] | 4K master |
| **Shorts** | Yes | Up to 3 min, square or vertical [official][yt-shorts] | 2160x3840 |
| **X** | In practice yes: 685 launch videos in one directory carry 3840x2160. The docs list 1280x720 as recommended, 1080p playback for subscribers, no 4K playback [reported 2026-12-08][dm-specs] | API doc: 512 MB default, 16 GB Premium; up to 20 min default, 6 h Premium; max 60 fps; AAC-LC [official][x-media]. Help centre reportedly caps free accounts at 140 s [reported][dm-specs] | 4K 16:9, H.264; keep a 1080p fallback |
| **LinkedIn** | Up to 4096x2304 | 3 s-15 min, 75 KB-5 GB, 192 kbps-**30 Mbps**, 10-60 fps, ratio 1:2.4 to 2.4:1 [official][li-specs]. Another help page says 100 MB [official][li-100mb] | 4K 16:9 at 25 Mbps; vertical at 1080x1920 because 3840 px height exceeds the listed maximum |
| **TikTok** | Yes on web: Creator Academy says 1080p, 2K, 4K, 60 min, 30 GB [official][tt-academy]; the Support page reportedly says 30 min and 10 GB (seen in search results only) [reported][tt-support] | API: 360-4096 px per side, 23-60 fps, 4 GB, 10 min; 3 min for every creator [official][tt-api] | 2160x3840 by web, else 1080x1920 |
| **Instagram Reels** | **Not by API** | API: max width **1920 px**, 25 Mbps, 300 MB, 3 s-15 min, 23-60 fps, AAC 128 kbps [official][ig-api]. | 1080x1920, 15-20 Mbps |
| **Reddit** | Unclear | Commonly quoted: 1 GB, 15 min; subreddits may disable video [reported][reddit-video] | 1080p MP4 |
| **Product Hunt** | Video by link in the gallery | At least one gallery image [official][ph-faq] | YouTube link plus GIFs |

- File-size arithmetic: MB = Mbps x seconds / 8. A 100 s film at 40 Mbps is 500 MB, just inside X's 512 MB. At 25 Mbps Instagram's 300 MB is reached at 96 s.
- **Captions**: burn in for vertical feeds; upload an SRT (max 1 MB on X [reported][dm-specs]) for 16:9.
- **Safe zones** (9:16) `[interpretation]`: keep text out of the top 12%, bottom 22% and right 12%. LinkedIn also tells you to keep key content off the edges [official][li-specs].
- First frame is the thumbnail in most feeds. Never start on black.
## 4. Platform playbooks
### 4.1 X
**How ranking works.** The For You code is public. Score = sum of (weight x *predicted probability* of each action for this viewer). Weights do not multiply raw counts [official][x-readme].

**Default weights in the public repo** [official, read 2026-12-25][x-params]:

| Action | Weight | | Action | Weight |
|---|---|---|---|---|
| Share via copied link | **20.0** | | Like | 0.708 |
| Reply | 5.0 (+15.0 if you follow each other) | | Click into post | 0.274 |
| Quote | 7.0 | | Link open | 0.2 |
| Share via DM | 5.0 | | Dwell | 0.05 |
| Follow author | 4.0 | | Profile click | 0.0 |
| Share (generic) | 2.118 | | **Video quality view** | **0.0** |
| Repost | 1.0 | | Video open | 0.0 |

| Negative action | Weight |
|---|---|
| Report | -234.0 |
| Not interested | -61.8 |
| Mute author | -58.8 |
| Block author | -31.2 |

Other defaults: out-of-network factor 0.75; author diversity decay 0.5 with floor 0.25 (your second post in one feed is worth much less); 30 s minimum length for the completion feature, whose weight is 0 [official][x-params]. Posts older than 48 h are filtered out [official][x-readme].

**Cautions**
- `post_video_weight` is 25.0 since 15 Dec 2026, up from 0 [reported][kwe]. The code does not define that action. It was previously named "react with video" [reported][kwe], so it probably means *the viewer posts a video in response*, **not** "your post contains a video". Do not sell it as a video boost.
- Values changed many times in Oct-Dec 2026 [reported][kwe], and the repo does not prove what production runs.
- The README calls "one report cancels 468 likes" a misconception [official][x-readme].

**What to do** `[interpretation]`
- Make the post worth *sending*: a template, a benchmark, a surprising clip. The copy-link and DM weights favour utility over applause.
- End with a real question that experts can answer; reply to each answer. Mutual-follow replies carry the largest reply boost, so build real mutuals weeks ahead.
- Avoid bait that makes strangers tap "Not interested".
- Space original posts by 3 h or more.

**Links.** X's product head said in 2026 that links are not deboosted and can sit in the post body [reported 2026-04-13][x-links]. A NiemanLab sample of 200 posts still found lower reach for link posts [reported][x-links-smt]. The repo lists no link penalty [reported][x-links-np]. Practice: native video plus a sentence of context in the main post; link in the body *or* first reply; test both over 10 posts.

**Hashtags**: 0-1. **Cadence**: 3-5 posts a day is a common rule of thumb, based on only 30 accounts [reported][buffer-freq]. For founders: 1 original a day plus 10 thoughtful replies `[interpretation]`.
### 4.2 LinkedIn
- **Ranking**: LLM-based retrieval plus a "Generative Recommender" that reads a member's interaction history; described 12 Mar 2026 [reported][li-vb]. No weights are published.
- **Reduced on purpose** [official 2026-03-12][li-feed]: engagement bait ("comment to agree"), recycled and click-driven posts, *videos that do not match their text*, comment automation, pods.
- **Enforcement** [official 2026-03-13][li-auth]: automated comments are not allowed and may be hidden; suspected pod members risk reduced distribution, restrictions and loss of programmes such as Top Voices.
- **"Comment KEYWORD to get the PDF" is failing**: in MagicPost's study of 684,000 posts these went from 9% above the author's average impressions to 52% below after 27 Jul 2026; closing questions did not change. Cause not established, September sample thin [reported][li-magic]. Give the asset openly or use a form.
- **Dwell**: LinkedIn has documented on-feed and post-click dwell since 2020 [reported][li-dwell].
- **Links**: no official penalty statement found. Test.
- **Do** `[interpretation]`: post from the founder's profile, not the page. First two lines carry the claim. 30-90 s, captions burned in, square or 4:5 for mobile. Write text that *summarises the video*, since a mismatch is demoted. Reply to all comments in the first 2 hours; Buffer associates replying with about +30% engagement, not proven causal [reported][buffer-search].
- **Cadence**: 2-5 posts a week [reported][buffer-li]. **Hashtags**: 0-3, specific.
### 4.3 TikTok
- Predicts like, share, comment, skip and combines them. Finishing a longer video is a strong signal [official][tt-rec].
- Follower count and past hits are not direct factors [official][tt-rec-help]. Small accounts can win here.
- Candidates come from roughly the last 90 days, and near-duplicates (for example the same sound) are thinned out [official][tt-rec]. So post variants with *different* sounds and openings.
- Business music: Commercial Music Library or your own licensed track only [official][tt-cml].
- Turn on **Disclose commercial content > Your brand** for your own product. TikTok found no performance difference in its internal study [official][tt-disc].
- **Cadence**: 2-5 a week gives the biggest step up [reported][buffer-freq]. **Hashtags**: 2-4 descriptive ones. Treat the caption as a search query.
### 4.4 Instagram Reels
- Mosseri named three top signals: watch time, likes per reach, sends per reach. Likes matter slightly more for followers, sends slightly more for non-followers [reported 2026-10-23][buffer-ig].
- Reels over 3 minutes are not recommended to new audiences, per the Help Center as quoted by a third party [reported][ig-specs].
- Originality rules now cover reels, photos and carousels; aggregators can lose recommendation eligibility [official][ig-orig]. No watermarked reposts from TikTok.
- **Trial Reels** show a reel to non-followers first [reported][ig-sp]. Use them to test hooks.
- **Do** `[interpretation]`: design one *sendable* moment: "send this to the friend who...". 7-30 s for reach, 45-90 s for explanation.
- **Cadence**: 3-5 a week, with reach about 12% higher than at 1-2 [reported][buffer-freq]. **Hashtags**: up to 5, specific.
### 4.5 YouTube and Shorts
- Signals: watch and search history, likes, dislikes, "not interested", and satisfaction surveys, not watch time alone [official][yt-rec].
- Relative watch time matters more for short videos, absolute watch time for long ones [official][yt-perf].
- Shorts: share of viewers who chose to view, average duration, average % viewed [official][yt-shorts-tips].
- Shorts "views" count starts and replays since 31 Mar 2025; "engaged views" is the older stricter count [reported][yt-views]. A further first-frame change across formats in Aug 2026 is reported, not confirmed officially [reported][yt-views]. **Report engaged views.**
- **Do** `[interpretation]`: the launch film lives here in 4K, with chapters, a searchable title ("How to [job] with [product]") and a pinned comment with the link. Cut 3 Shorts from it, each linked to the film.
- **Cadence**: 1 long a week or fortnight, 1-3 Shorts a week [reported][buffer-freq].
### 4.6 Reddit
- Site policy forbids spam and content manipulation. "90/10" (at most 10% self-promotion) comes from reddiquette; some subreddits are stricter, and their rules decide [reported][reddit-promo].
- Posting the same promotion in several communities at once trips spam filters [reported][reddit-promo].
- **Do** `[interpretation]`: 2-3 subreddits, a history of useful comments, a text post titled with the lesson ("I rendered 4K video in a browser, here is what broke"), video as evidence, founder identity stated, link last or on request.
### 4.7 Product Hunt
- Launches go live at 12:01 AM Pacific; schedule up to 30 days ahead [official][ph-faq].
- **Never ask for upvotes**; it breaks the rules and can remove the launch. Giveaways must not require or reward an upvote [official 2026-11-01][ph-promo].
- Ask for feedback instead: "What would make this useful for your team?" [reported][ph-search].
- Featuring is editorial: originality, a clear edge, plain language, it works; people must be able to try it [official 2026-11-02][ph-feat].
- **Do** `[interpretation]`: 60 s demo as the first gallery item, first comment from the maker with the story and one question.
### 4.8 Hacker News
- "Show HN" needs something people can try; landing pages, sign-up pages and fundraisers do not qualify. Do not ask friends to upvote or comment [official][hn-show].
- Launch HN is for YC companies; text that sounds like a pitch deck does not work [official][hn-launch].
- **Do**: remove the signup wall, link the product and not the film, write technical detail, answer everything. The video can be linked in your first comment.
## 5. Amplification
### 5.1 Repost network (legitimate version) `[interpretation]`
| Ring | Who | Ask | When |
|---|---|---|---|
| 1 | Team, investors, advisers (5-20) | "If you find it useful, quote it with *your own* take", plus disclosure of the tie | T-3 days |
| 2 | Customers and beta users (10-30) | Permission to quote; a clip of their use | T-7 days |
| 3 | Creators whose audience buys (5-15) | Early access, or a paid and labelled partnership | T-14 days |
| 4 | Communities | A useful post for that community | launch day and week 2 |

- Give people three angles, never copy-paste text. Identical comments look like a pod.
- Employees and investors must disclose the tie *in the post*; a profile mention is not enough [official][ftc-endorse].
- Flowjam suggests sending the video to about ten people whose audience would buy, before and after launch [reported][fj-viral].
### 5.2 Creators
- Reported range: $500-$20,000+ per placement; clipping about $0.50-$6 per 1,000 views [reported 2026][fk-cost] [reported][vues]. Vendor figures.
- Select by audience match, not size: read the last 30 comments. Buy a test of 3 small creators before 1 large one.
- Contract: usage rights, whitelisting period, label duty, no fake engagement, approval of claims only.
- Spark Ads codes last 7, 30, 60 or 365 days and cover one post [reported][spark].
### 5.3 Paid
| Format | Use when | Key facts |
|---|---|---|
| **LinkedIn Thought Leader Ads** | B2B, a founder post already works | Text, single image, video and article posts from employees *or any member who approves*; no reposts, polls or documents. Video supports awareness, engagement and video views [official][li-tla]. Median CTR 2.68% and CPC $2.29 vs 0.42% and $13.23 for single image, but the source calls that comparison unlike for unlike: most TLA clicks are engagement. TLA landing-page CTR is given as both 0.43% and 0.29%, so expect **no** site-traffic advantage [reported 2026-02][zen-tla] |
| **TikTok Spark Ads** | An organic post beats your median | Runs from the real post with a creator code [official][tt-spark] |
| **X promoted post** | Launch day, to extend a post that is already replying well | CPM estimates conflict: $0.64 to $13.50 [reported 2026][x-cost] [reported][x-cpm]. Set a small cap first |
| **Meta** | Consumer, retargeting | Hook-rate average 25.44% over 88,329 sales ads, H1 2026 [reported][hook] |

Rules `[interpretation]`: never boost a post in the bottom half of your own results; start at 5-10% of the budget; retarget 50%+ viewers with the demo; separate paid from organic in every report. Paid reach alone converts poorly: one 150,000-impression push had little effect [reported][fk-scam].
## 6. Compliance
### 6.1 Automation
| Platform | Allowed | Forbidden |
|---|---|---|
| X | Scheduled original posts; bots labelled as such | Automated likes; keyword-triggered replies; AI reply bots without prior written approval; scripting the website. About 42,000 reply-bot accounts were reportedly removed in July 2026 [reported][x-auto] [reported][x-script] [reported][x-purge] |
| LinkedIn | Native and partner schedulers | Automated comments, pods, third-party engagement tools [official][li-auth] |
| Instagram, TikTok | Official publishing APIs (Instagram allows 400 containers per 24 h [official][ig-api]) | Engagement automation `[interpretation: assume banned]` |
| Reddit, HN, PH | Manual only | Vote requests, multiple accounts [official][ph-promo] [official][hn-show] |
### 6.2 AI labels
| Platform | Must label | Not needed | Effect |
|---|---|---|---|
| **Instagram** | Realistic AI photo, video or audio that could be taken as authentic | Clearly stylised work, minor edits | Unlabelled = no recommendations; repeat = whole profile. A label itself is neutral [reported 2026-12-02][tc-ig-ai]. API field: `is_ai_generated` [official][ig-api] |
| **Facebook** | Photorealistic media and realistic audio | same | Meta may label it itself [official][meta-ai] |
| **YouTube** | Realistic altered or generated people, events, places, scenes; AI music that is the main focus | Animation, captions, upscaling, script help, *cloning your own voice* | Disclosure does not limit audience; repeated failure can remove content [official][yt-ai] |
| **TikTok** | Realistic scenes or people generated or significantly edited | Light and noise fixes | May be removed, restricted or labelled [official, effective 2026-09-24][tt-ai] |
| **X** | Optional "Made with AI" toggle [reported][x-label]; a test found labels added by X cannot be switched off [reported][x-ai] | Plain text | No reach effect found in the sources read |
| **LinkedIn** | No creator duty found; shows Content Credentials when present | - | [reported][li-c2pa] |
### 6.3 EU AI Act, Article 50
- In force since **2 Aug 2026**; not postponed [official][ec-code]. Only machine-readable marking by providers of systems already on the market had until 2 Dec 2026 [official][ec-faq].
- You (the business using AI) are the **deployer**. Deepfakes must be disclosed clearly at first exposure; metadata alone is not enough [official][ec-faq] [official][aia-50].
- "Deepfake" covers people, objects, places and events that look real and could falsely seem authentic [official][ec-code].
- Reported examples from the Commission guidelines: a realistic synthetic influencer testing a product **is** one; a product made to look better than it is **is** one; a real product on an AI background **is not**, if it does not mislead; talking animals are not [reported][lelatent].
- Ads rarely get the lighter "creative work" regime [reported][lelatent].
- Synthetic narrator that imitates nobody: probably outside the deepfake rule, but no official example found `[interpretation]`. Default: add "AI voice" to the description, and always label a clone.
- Fines up to EUR 15 million or 3% of worldwide turnover, proportionate for SMEs [official][ec-faq].
- UI motion graphics, kinetic type and real screen captures need no AI label `[interpretation]`.
### 6.4 Advertising disclosure
- **US**: put the disclosure *in the video*, at the start; the platform's tool may not be enough [official][ftc-endorse].
- **EU**: advertising must be disclosed, including products or services received in exchange and affiliate links [official][eu-hub].
- **Italy**: AGCOM's code targets "relevant" influencers: 500,000 followers or 1 million average monthly views on one platform. They register and add the bio wording. Any benefit, even non-cash, triggers disclosure [official 2026][agcom-faq] [reported][iab-it]. Smaller creators remain under consumer law and the Digital Chart [reported][gobbo]. Write "ADV" or "Pubblicita" up front.
- **X**: paid partnership label since 1 Mar 2026 [reported][x-label]; suspension threatened for an undisclosed promotion in Feb 2026 [reported][x-paid].

This is operational guidance, not legal advice.
## 7. UTM and lead capture
**Pattern** (lowercase, hyphens): `?utm_source=linkedin&utm_medium=organic-video&utm_campaign=2026-12-launch&utm_content=hook-b_60s_founder&utm_term=icp-ops`

| Field | Values |
|---|---|
| source | x, linkedin, tiktok, instagram, youtube, reddit, producthunt, hn, newsletter, creator-[name] |
| medium | organic-video, paid-video, creator, community, email |
| content | hook id, length, poster |

- Never put personal data in a URL.
- One landing page per launch: film above the fold, one action, one proof.
- Ask "How did you hear about us?" as free text. Dark social (DMs, copied links) is invisible to UTMs, and on X it is the most heavily weighted share.
- Capture ladder: try without signup, then email, then booking. B2B: route booked calls to the founder within 5 minutes in working hours. `[interpretation]`
- EU visitors: consent before non-essential tracking.
## 8. 24-hour launch runbook
T0 is the main X or LinkedIn post. Reports of 2026 put the peak of views on X at 3-6pm ET [dm-stats]; a larger sample of December 2026 (3,376 launches, `launch-video-playbook.md` 4) finds 9am-3pm ET better and 3-6pm weaker, Friday and Saturday low. A tendency, not a cause. Suggested T0: **Wednesday 12:00 ET (18:00 CET)**. If Product Hunt is included, it opens at 12:01 AM PT (09:01 CET), so run it on the same day *before* T0, or on another day.

| Time | Action | Owner | Gate |
|---|---|---|---|
| T-24h | Freeze film. Test signup in a clean browser and on a phone. Check claims, licences, AI labels, disclosures | CMO | Any red = move the launch |
| T-12h | Upload unlisted 4K to YouTube so processing finishes. Prepare UTMs, SRTs, thumbnails | editor | 4K visible |
| T-3h | Send rings 1-2 the final file and three angles | founder | |
| T-1h | Founder posts nothing else and replies to others' posts | founder | |
| **T0** | Main post: one claim, native video. Pin it | founder | plays on mobile |
| T+2m | First reply: link, who it is for, one question | founder | |
| T+10m | YouTube public; site hero switched; newsletter sent | ops | |
| T+0-60m | Reply to **every** comment by hand. Log objections | founder + 1 | |
| T+1h | Check 1: replies and quotes vs your usual first hour | CMO | below 0.5x: post alternative hook B as a separate post at T+4h |
| T+2h | LinkedIn version (own text, square cut). Slack and Discord communities where you are active | founder | |
| T+3h | If replies outpace likes, boost with a small cap | CMO | |
| T+4h | Second post: 20 s demo of the most asked question | editor | |
| T+6h | Reels, TikTok, Shorts from the vertical master, different openings | editor | labels on |
| T+8h | Reddit or HN, only if it is a real contribution | founder | |
| T+10h | Quote the best user reaction | founder | |
| T+12h | Status: views, sends, signups, bugs | ops | bug = pause paid |
| T+16h | Second time zone: reply round, repost with a new angle | team | |
| T+20h | Answer the top objection with a 30 s founder clip | founder | |
| T+24h | Snapshot of metrics; thank-yous; decide the week-2 plan | CMO | see section 11 |

**Crisis card** `[interpretation]`: (1) facts within 30 minutes; (2) a wrong claim = correct publicly and fix the film; (3) taste backlash = one honest reply, no arguing; (4) harm or safety = take it down, say why; (5) never delete quietly.
## 9. 30-day calendars by stage
`H` hero, `D` demo, `S` series episode (section 13), `P` proof or customer, `F` founder point of view, `C` community or live. All `[interpretation]`; cadences respect section 4.
### 9.1 Company stage
| | Pre-seed | Seed | Series A+ |
|---|---|---|---|
| Goal | 20 real conversations, message fit | Repeatable leads | Category and pipeline |
| Hero films per month | 0-1, cheap | 1 | 1 hero plus 1 customer film |
| Posts per week | 3 | 5 | 8-10 across people |
| Poster | founder | founder + 1 expert | founder, 3-5 employees, page |
| Paid | none, or up to $300 of tests | 20-30% of the budget | 40-60% |
| Main metric | qualified replies | leads per 1,000 views | pipeline per $ |

| Week | Pre-seed | Seed | Series A+ |
|---|---|---|---|
| 1 | F problem, D rough demo, C 10 interviews | Teaser, D x2, F, S | Teaser film, S x2, P x2, employee posts x4 |
| 2 | F "what we learned", S, D | **H launch**, D x2, P, C | **H launch**, D x3, creators x3, TLA on the best founder post |
| 3 | P first user story, S, F | S x2, P, D, F objections | Customer film, S x2, webinar, retargeting |
| 4 | **H mini launch** (60 s, product-proof), C on HN or Reddit | Scale the winner, S, P, review | Scale winners, S x2, analyst or press, review |
### 9.2 Personal brand
| | 0-1k | 1k-10k | 10k+ |
|---|---|---|---|
| Goal | Find a voice; 100 true readers | A recognisable series | Conversion and leverage |
| Output per week | 3 posts, 50 thoughtful comments | 4-5 posts, 1 deeper piece | 5 posts, 1 long video, 1 newsletter |
| Mix | 60% S, 30% F, 10% offer | 50% S, 30% F, 20% offer | 40% S, 30% F, 30% offer and partners |
| Channels | one | one + archive | two + archive |
| Offer | "reply to talk" | lead magnet, given openly | product, cohort, sponsors (labelled) |

| Week | 0-1k | 1k-10k | 10k+ |
|---|---|---|---|
| 1 | Pick 1 series, record 3 pilots | Ep 1-2, one contrarian F | Ep 1-2, long video |
| 2 | Publish 3, comment daily | Ep 3-4, collaboration | Collaboration, newsletter push |
| 3 | Double down on the best pilot | Ep 5-6, live Q&A | Offer film, proof |
| 4 | Season finale plus first offer | Best-of cut, offer, review | Launch, review, next season |
## 10. Repurposing matrix (1 hero to N cuts)
From one 90 s, 16:9, 4K master. Render vertical versions as *re-layouts*, not crops.

| # | Cut | Length | Ratio | Channel | New element needed |
|---|---|---|---|---|---|
| 1 | Hero | 90 s | 16:9 | X, YouTube, site | - |
| 2 | Hook A, B, C | 15 s each | 16:9, 9:16 | X, Trial Reels | three different first 3 s |
| 3 | One proof x3 | 20-30 s | 9:16 | Shorts, TikTok, Reels | one claim each |
| 4 | LinkedIn | 45-60 s | 1:1 or 4:5 | LinkedIn | captions, matching text |
| 5 | Silent loop | 8-12 s | 16:9 | site hero, README | no audio, WebM or MP4 |
| 6 | GIF x3 | 3-5 s | 4:3 | Product Hunt, docs, email | under 5 MB |
| 7 | Founder cut | 40 s | 9:16 | LinkedIn, X | voice or selfie intro |
| 8 | Objection replies x3 | 20 s | 9:16 | replies, Reddit | from real comments |
| 9 | Making-of | 60 s | 9:16 | TikTok, X | process footage |
| 10 | Ads | 6, 15, 30 s | all | paid | end card, one action |
| 11 | Stills x8 and transcript | - | 4:5 | carousel, press kit, blog | pull frames, rewrite |

Do not upload the same file everywhere on the same minute. Change the opening, the text and, on TikTok, the sound.
## 11. Measurement
### 11.1 Definitions
| Metric | Formula | Notes |
|---|---|---|
| Hook rate (Meta) | 3 s plays / impressions | Reported average 25.44% for sales ads [reported][hook] |
| Hook rate (TikTok) | 2 s views / impressions | Runs higher by definition; never compare across platforms [reported][hook-billo] |
| Shorts hook | % who chose to view | Official ranking input [official][yt-shorts-tips] |
| Hold rate | Meta: ThruPlays / 3 s plays. TikTok: 6 s / 2 s views | No reliable benchmark; use your own median [reported][hook-billo] |
| Average % viewed | average view duration / length | Best for comparing versions of the same length |
| Send rate | sends / reach | Main Reels lever for non-followers |
| Bookmark rate (X) | bookmarks / views | Median 0.36% [reported][fj-state] |
| Conversation rate | (replies + quotes) / views | Flat conversation with rising views suggests paid or bots |
| **Leads per 1,000 views** | qualified leads / views x 1,000 | **Main B2B metric.** Define "qualified" before launch |
| Cost per qualified view | spend / views over 50% | |
| Follower conversion | new followers / reach | Main metric for section 13 |

X, YouTube, TikTok and Meta count a "view" differently. **Never add views across platforms**; report them side by side.
### 11.2 Kill or scale `[interpretation]`
Compare with *your own* trailing median of the last 10 comparable posts.

| Signal at 48 h | Action |
|---|---|
| Hook < 0.7x median | Kill the opening, keep the body, reshoot 0-3 s |
| Hook fine, hold < 0.7x | Cut 20-30%, move the proof earlier |
| Views > 2x, leads < 0.5x | Wrong audience or weak ask: change the offer, do not scale |
| Views < 1x, leads > 2x | **Scale with paid** to the same audience |
| Both > 2x | Make 3 variants within 72 h, boost, turn into a series |
| "Not interested", hides or negative replies rising | Stop paid at once |
| 3 episodes in a row < 0.7x | Change the format, not the topic |

Minimum before judging: 1,000 impressions organic, or 50 clicks paid. Below that you are reading noise.
## 12. Weekly learning loop (60 minutes, same day each week)
1. **Collect** (10 min): one row per post: date, channel, format, hook text, length, topic, hook, hold, sends, comments, clicks, leads.
2. **Rank** (10): top and bottom 20% against your median.
3. **Explain** (15): one sentence each: "It worked because ...". Read 20 comments; copy the exact words people use.
4. **Decide** (10): one *keep*, one *kill*, one *test*. Only one variable per test: hook, length, format or poster.
5. **Write** (10): next week's three hooks, taken from the comments.
6. **Log** (5): add a row to the brand's `lessons.json` (`references/learning.md`): hypothesis, result, confidence (low, medium, high), date. Reverse old lessons when the data turns.

Monthly: re-read the X weights file, LinkedIn news and AI-label rules, then update this playbook's dates.

**Pre-publish score** `[interpretation]`: rate 0-5 on hook clarity in 3 s, single claim, proof shown, sendable moment, muted legibility, fit to channel, next step. Repair every item under 3; the total means nothing. This is a checklist, **not** a virality prediction.
## 13. Three top-of-funnel series
**Origin of the names.** Searches on 2026-12-25 for "Culture decodes", "Brand breakdowns", "Taste curation", "Converging timelines" and "Metacognition and mirrors", together and in part, found **no published framework, course, prompt pack or style list** that uses them. Related ideas exist: Future Commerce describes its newsletter as decoding cultural forces in commerce [reported][future-commerce], and Robin Good writes about moving from creator to "culture curator" [reported][robin-good]. Treat the names as labels from the user or from an unidentified private or social source. Do not attribute them. Ask the user where they saw them.

The two extra names can serve as *episode devices* `[interpretation]`:
- **Converging timelines**: two histories run in parallel until they meet in the present ("In 1984 a bank... In 1984 a garage... Today they are the same company").
- **Metacognition and mirrors**: the video shows viewers how they are thinking while they watch ("You just trusted this because of the font").

**Common rules**: the product stays out of the first 80%; one point of view per episode; a fixed opening frame, type and sound; numbered episodes; sources on screen. Use others' footage and logos only as needed for comment and criticism, with your own words dominating; fair-use and quotation rules differ by country.
### 13.1 Culture decodes: explain a signal
- **Promise**: "You have seen this everywhere. Here is what it means."
- **Audience effect**: people share it to look perceptive. Aim: sends and follows.
- **Format** (45-75 s): 0-3 the odd signal; 3-15 three sightings; 15-40 the force behind it (money, status, fear, technology); 40-60 what happens next; 60-75 the question to viewers.
- **Hooks**: "Why does every [thing] suddenly look like [thing]?" / "[Small detail] is a bigger deal than it looks." / "This is not a trend. It is a reaction to [force]." / "In 12 months this will feel obvious."
- **Episodes** (research each before publishing): (1) Why software launches started to look like film trailers; (2) The return of serif fonts in AI companies: borrowed humanity; (3) Why people photograph receipts and handwriting: proof of being real; (4) "Quiet" products: when having no notifications becomes a status symbol; (5) Why founders became characters.
- **Cadence**: weekly, plus one reactive episode a month within 48 h of the signal.
- **To the product**: the last line links the force to your category. Every fourth episode is a force your product rides; pin a deeper post or newsletter.
### 13.2 Brand breakdowns: why a brand works
- **Promise**: "One brand, one mechanism you can steal."
- **Format** (60-90 s, or a 7-slide carousel): 0-3 a surprising result; 3-15 what people think explains it; 15-50 the real mechanism in three exhibits; 50-70 the rule; 70-90 how to use it at zero budget.
- **Hooks**: "[Brand] does not sell [product]. It sells [thing]." / "Everyone copies [brand]'s look. They miss this." / "One decision explains [brand]." / "I would fix [brand] with one change."
- **Episodes**: (1) Two men, one white room: how a fixed format carried 66 Apple spots; (2) The $4,500 razor film: script over budget; (3) "Crush!": how a great craft team missed what its buyers love; (4) Shot on iPhone: when the output is the advertisement; (5) A brand your audience uses daily, broken down with *their* comments.
- **Cadence**: weekly. Alternate famous and niche brands; niche ones get reposted by the brand.
- **To the product**: offer a free breakdown to commenters and publish the best. This is the strongest B2B bridge, because it shows the skill you sell.
- **Care**: opinion must read as opinion. Facts need a source. No invented numbers.
### 13.3 Taste curation: objects and references with a point of view
- **Promise**: "Five things worth your attention, and why."
- **Format** (20-45 s, or a carousel): 0-2 the most beautiful object; then 3-5 items, each with *one reason* and *one flaw*; the last item is the outlier. Fixed framing, no music change.
- **Hooks**: "Things that feel expensive and are not." / "Five interfaces I would frame." / "If your brand were an object, it should feel like this." / "Overrated, underrated, perfect."
- **Episodes**: (1) Five loading states that respect you; (2) Public-domain posters every founder should steal from; (3) Three sounds that make software feel physical; (4) Packaging that explains itself without words; (5) A viewer's desk, curated and improved.
- **Cadence**: 1-2 a week; the cheapest series to sustain.
- **To the product**: turn the archive into a saved library (newsletter or page). Once a month your product appears as *one item*, with its flaw stated.
- **Rights**: use open-licence sources from `tools-and-assets.md`, credit makers, label affiliate links.
### 13.4 Running the three together
| Week | Mon | Wed | Fri |
|---|---|---|---|
| 1 | Culture decode 1 | Brand breakdown 1 | Taste 1 |
| 2 | Brand breakdown 2 | Culture decode 2 | Taste 2 |
| 3 | Culture decode 3 | Brand breakdown 3 | Audience pick |
| 4 | Best performer, part 2 | Product story using the same device | Recap and offer |

After 12 episodes keep the best two by follower conversion and send rate. Drop the third.
## 14. Sources and gaps
[x-readme]: https://github.com/xai-org/x-algorithm
[x-params]: https://raw.githubusercontent.com/xai-org/x-algorithm/main/vm-ranker/params.rs
[kwe]: https://keywordseverywhere.com/news/social-algorithm-updates/x-algorithm-open-source/
[x-links]: https://roboin.io/article/en/2026/04/13/x-denies-link-deboost-recommends-in-post-links/
[x-links-smt]: https://www.socialmediatoday.com/news/niemanlab-offers-advice-for-posting-news-on-x/817383/
[x-links-np]: https://notpeople.ai/blog/how-the-x-algorithm-works
[x-media]: https://docs.x.com/x-api/media/quickstart/best-practices
[x-auto]: https://www.soloop.io/blog/x-automation-rules-for-ai-agents
[x-script]: https://tweetreplier.com/blog/is-auto-replying-allowed-on-x
[x-purge]: https://trustaudience.com/guides/ai-reply-bots-on-x
[x-ai]: https://climbx.so/blog/does-x-penalize-ai-generated-posts
[x-label]: https://roboin.io/article/en/2026/03/03/x-adds-ai-and-paid-partnership-labels-to-boost-content-transparency/
[x-paid]: https://hashlytics.io/x-threatens-suspensions-over-undisclosed-ads-as-bier-expands-crackdown/
[x-cost]: https://doomers.ai/guides/twitter-ads-cost
[x-cpm]: https://affectgroup.com/blog/x-advertising-cpm-benchmarks-for-the-united-states/
[dm-specs]: https://doomers.ai/guides/x-video-specs
[dm-stats]: https://doomers.ai/guides/ai-launch-statistics
[fj-viral]: https://www.flowjam.com/blog/viral-x-launch-videos
[fj-state]: https://www.flowjam.com/blog/state-of-launch-videos-2026
[fk-cost]: https://forkoff.xyz/blog/viral-launch/what-a-launch-video-costs-2026
[fk-scam]: https://forkoff.xyz/blog/founder-growth/are-twitter-launches-a-scam-2026
[vues]: https://vues.app/blog/x-ads-cpm-vs-clipping
[li-feed]: https://news.linkedin.com/2026/ImprovingTheFeed
[li-auth]: https://news.linkedin.com/2026/authentic-content-and-conversations
[li-vb]: https://venturebeat.com/orchestration/how-linkedin-replaced-five-feed-retrieval-systems-with-one-llm-model-at-1-3
[li-magic]: https://magicpost.in/studies/linkedin-comment-bait
[li-dwell]: https://blog.recurpost.com/linkedin-feed-engineering-explained/
[li-specs]: https://www.linkedin.com/help/linkedin/answer/a548372
[li-100mb]: https://www.linkedin.com/help/linkedin/answer/a564109
[li-tla]: https://www.linkedin.com/help/lms/answer/a1399568
[li-c2pa]: https://www.linkedin.com/posts/mattkonwiser_c2pa-in-dalle-3-openai-help-center-activity-7163154974078660611-lHnm
[zen-tla]: https://zenabm.com/blog/tla-benchmarks
[tt-academy]: https://www.tiktok.com/creator-academy/article/power-of-tiktok-studio-web
[tt-support]: https://www.tiktok.com/support/faq_detail?id=7581820704895703564&category=web_posts
[tt-api]: https://developers.tiktok.com/doc/content-posting-api-media-requirements
[tt-rec]: https://www.tiktok.com/safety/en/policies-and-engagement/recommendation-system
[tt-rec-help]: https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content
[tt-cml]: https://ads.tiktok.com/resources/help/article/how-to-use-the-commercial-music-library
[tt-disc]: https://ads.tiktok.com/resources/help/article/about-the-content-disclosure-setting-for-creators
[tt-spark]: https://ads.tiktok.com/help/article/spark-ads-creation-guide?lang=en
[tt-ai]: https://www.tiktok.com/safety/en/policies-and-engagement/integrity-authenticity
[spark]: https://www.leadsie.com/blog/tiktok-spark-ads-allowlisting-whitelisting
[ig-api]: https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media
[ig-specs]: https://usposted.com/blog/instagram-reels-specs/
[ig-orig]: https://creators.instagram.com/blog/rewarding-original-creators-on-instagram
[ig-sp]: https://www.socialpilot.co/blog/instagram-reels-algorithm
[tc-ig-ai]: https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/
[meta-ai]: https://transparency.meta.com/enforcement/taking-action/transparency-for-ai-generated-media/
[yt-enc]: https://support.google.com/youtube/answer/1722171?hl=en
[yt-shorts]: https://support.google.com/youtube/answer/12779649?hl=en&co=GENIE.Platform%3DDesktop
[yt-shorts-tips]: https://support.google.com/youtube/answer/11914225?hl=en&co=YOUTUBE._YTVideoType%3Dshorts
[yt-rec]: https://support.google.com/youtube/answer/16089387?hl=en
[yt-perf]: https://support.google.com/youtube/answer/141805?hl=en
[yt-ai]: https://support.google.com/youtube/answer/14328491?hl=en
[yt-views]: https://creatorssuite.ai/blog/youtube-shorts-algorithm
[reddit-video]: https://www.tella.com/blog/how-to-post-videos-on-reddit
[reddit-promo]: https://redship.io/blog/reddit-self-promotion-rules-2026
[ph-search]: https://help.producthunt.com/en/articles/17350772-launch-guide
[ph-faq]: https://help.producthunt.com/en/articles/17734646-8-launch-faq-and-myths
[ph-promo]: https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid
[ph-feat]: https://help.producthunt.com/en/articles/17734341-2-what-kind-of-products-get-featured
[hn-show]: https://news.ycombinator.com/showhn.html
[hn-launch]: https://news.ycombinator.com/yli.html
[buffer-freq]: https://buffer.com/resources/social-media-frequency-guide/
[buffer-li]: https://buffer.com/resources/how-often-to-post-on-linkedin/
[buffer-ig]: https://buffer.com/resources/instagram-algorithms/
[buffer-search]: https://buffer.com/resources/state-of-social-media-engagement/
[hook]: https://topgrowthmarketing.com/tools/hook-rate-calculator/
[hook-billo]: https://billo.app/blog/hook-rate/
[ec-code]: https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content
[ec-faq]: https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act
[aia-50]: https://artificialintelligenceact.eu/article/50/
[lelatent]: https://lelatent.com/en/guides/labelling-ai-generated-ads-eu-ai-act-arpp/
[ftc-rule]: https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers
[ftc-endorse]: https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking
[eu-hub]: https://commission.europa.eu/topics/consumers/consumer-rights-and-complaints/influencer-legal-hub_en
[agcom-faq]: https://www.agcom.it/sites/default/files/media/allegato/2026/Allegato_B_operativo_influencer.pdf
[iab-it]: https://iab.it/influencer-agcom-approva-le-linee-guida-e-il-codice-di-condotta/
[gobbo]: https://gabrielegobbo.it/dicitura-bio-agcom-influencer/
[future-commerce]: https://www.futurecommerce.com/posts/insiders-174-algorithmic-culture-meets-human-curation-key-takeaways-from-visions-summit-nyc
[robin-good]: https://robingood.substack.com/p/from-content-creator-to-culture-curator-build-credibility-when-content-becomes-worth-zero

**Gaps** (source URLs above are reference definitions; open the raw file if your viewer hides them)
- The runbook, calendars, thresholds and series formats are our design, not tested results.
- X help-centre and automation pages, and Reddit's policy pages, block automated reading; those rows rest on secondary sources.
- What X's `post_video` action measures, and whether production uses the published defaults.
- 4K *playback* on X, LinkedIn, TikTok and Instagram: unconfirmed.
- LinkedIn link penalty, LinkedIn AI-label duty for creators, Reddit's current video limits.
- The full Commission guidelines on Article 50 were read through summaries only.
- Meta partnership ads were not researched.
