# Marketing science: the evidence base for cmo-studio

Reader: a Claude instance that is about to write, direct or score an ad. Every finding ends in a decision rule.
Compiled 2026-12-25. Benchmarks in section 7 go stale within about 12 months: re-check before quoting them to a user.

## Contents

- [0. How to read this file](#0-how-to-read-this-file)
- [The 20 rules that matter most](#the-20-rules-that-matter-most)
- [1. Attention, emotion, sharing](#1-attention-emotion-sharing)
- [2. Effectiveness: how ads make money](#2-effectiveness-how-ads-make-money)
- [3. Persuasion, and what failed to replicate](#3-persuasion-and-what-failed-to-replicate)
- [4. Masters and books as usable rules](#4-masters-and-books-as-usable-rules)
- [5. ICP from a website, and marketing by stage](#5-icp-from-a-website-and-marketing-by-stage)
- [6. Simulating an audience with LLM personas](#6-simulating-an-audience-with-llm-personas)
- [7. Base rates for calibration](#7-base-rates-for-calibration)
- [8. Conflicts in the evidence, resolved](#8-conflicts-in-the-evidence-resolved)
- [9. Claims not to make](#9-claims-not-to-make)
- [10. Source register](#10-source-register)

## 0. How to read this file

**Strength tags** (judgement of this file's author, based on design, size, replication and independence)
- [strong]: meta-analysis or large field data with consistent support.
- [moderate]: good single studies, or large industry datasets with known bias.
- [weak]: small, old, vendor-funded or indirect evidence.
- [contested]: credible researchers disagree, or replications failed.
- [craft]: practitioner wisdom. Useful, not evidence.

**Verification marks** in the register: **F** = the page itself was opened and read; **S** = existence and the stated finding were confirmed through search results, abstracts or secondary pages, not the full text. Do not present an S source as if its full paper had been read.

**Three standing cautions**
1. Lab effects shrink in the field. Published academic nudges averaged 8.7 percentage points; 126 trials at scale averaged 1.4 [C6].
2. Observational "ads that did X performed better" data is mostly correlation. Even advanced observational methods could not recover true ad effects from 663 Facebook experiments [B16].
3. No rule here guarantees virality. See section 6.5.

## The 20 rules that matter most

Ordered by usefulness when making a video.

1. **Pick one objective before writing: spread, memory, or leads.** Each needs different branding, length and CTA (table in section 8). Mixing them weakens all three.
2. **Make the product the thing that causes the emotion.** Emotional ads get shared, informative ads sell, and emotional ads where the brand is integral to the plot do both [A5]. Test: remove the product; if the story still works, rewrite.
3. **Aim for high arousal: awe, amusement, excitement, inspiration, or justified anger/anxiety.** Avoid ending on sadness or calm contentment when sharing is the goal [A1, A4].
4. **Open with surprise, then keep joy rising.** Surprise level concentrates attention; the rate of change of joy retains viewers [A2].
5. **Show the brand's look at once, but hold the logo.** Use a distinctive asset (colour, character, sound, UI shape) in the first two seconds. A long early logo raises avoidance and lowers sharing [A3, A4, B9].
6. **Put a payoff after the brand appears.** Entertainment after the brand is associated with purchase intent; entertainment before it is not [A6].
7. **Speak to the 95%.** Most B2B buyers are not buying this quarter [B4]. Link the brand to a buying situation, not only to a demo request.
8. **One video, one idea, one action.** Viewers get none of the context you have (curse of knowledge) [D15].
9. **Be concrete.** Real numbers, named objects, visible actions. Replace every adjective with something a camera can record [C11, D3].
10. **Open a specific question early and answer it before the end.** Curiosity comes from a felt gap, not from vagueness [A9].
11. **Build one peak and a strong final beat.** People's overall judgement tracks peak and end far more than duration [A10].
12. **Cast people, not abstractions.** Characters, a plot and dialogue drive transportation and sharing [A4, A7, B10].
13. **Match music and voice to the product's meaning,** not just to the edit's energy [A14].
14. **On-screen text: short key words, not a transcript competing with the picture.** Captions for accessibility are a separate, valid layer [A15].
15. **In B2B, reduce the fear of a wrong decision.** 40 to 60% of deals are lost to inaction [B12]. Show the first step, the rollback, and a peer who did it.
16. **Admit one real, minor limitation** when the audience is sceptical. It buys credibility [C10].
17. **Match the opening to the awareness level** (section 5.3). Unaware viewers get a situation; product-aware viewers get proof and an offer [D5].
18. **Never treat a simulated panel as a green light.** In the closest published study, agreement with humans on pairwise creative preference was 58.3%, near a coin flip [F9]. Use it to find confusion and kill weak drafts.
19. **Test hooks with real people as early as possible.** Even 25 to 200 human responses materially improve calibration [F9].
20. **Repeat the brand codes, refresh the story.** Repetition builds familiarity and liking up to a point, then declines [A12].

## 1. Attention, emotion, sharing

### 1.1 What gets shared

- **High arousal beats low arousal** [moderate] [A1]. Finding: in about three months of New York Times articles, awe, anger and anxiety predicted sharing; sadness reduced it. Effects held after controlling for surprise, interest and usefulness, with supporting experiments.
  - **Do:** Write the target emotion in the brief as one word from: awe, amusement, excitement, inspiration, anger, anxiety. If the word is "nice", "trust" or "calm", expect low sharing. If the story needs sadness, use it as the low point and resolve into relief or pride. Use anger only at a situation or a bad process, never at a person or group. Anger and anxiety hold attention too, and the authors warn about that cost [A8].
- **What drives sharing of video ads** [strong for direction, dated for exact values] [A4]. Finding: two field studies of YouTube ads, 11 emotions, 60+ ad characteristics, 109 brands. Amusement, excitement, inspiration and warmth increase sharing. Surprise, plot and characters are what produce them. Information-heavy content reduces sharing, except when the purchase is risky. Early, long brand display reduces sharing; late placement does better. Babies and animals did better than celebrities, yet 26% of ads used celebrities and 3% used babies or animals. Sharing peaked at about 1.2 to 1.7 minutes. Emotional ads were shared more on general platforms; informational ads did better on LinkedIn. More than half of the ads were shared fewer than 158 times.
  - **Do:** Organic X, TikTok, Reels: story first, features last. LinkedIn: keep useful information in the video. Wrap it in a story. High-risk purchases (security, finance, health): information earns its place. Add it. Do not apply the 1.2 to 1.7 minute figure to TikTok or Shorts. It is early-2010s YouTube. Use section 7.4 for length.
- **Valuable virality** [moderate] [A5]. Finding: hundreds of real ads plus experiments. Emotional appeals raise sharing, informative appeals raise brand evaluation and purchase, emotional brand-integral ads achieve both.
  - **Do:** Write the plot sentence: "[Character] cannot [goal] until [product] [specific action], and then [emotion]". If the product is not the hinge, it is not brand-integral. Reject scripts where the product appears only on the end card.

### 1.2 What holds attention

- **Surprise for attention, rising joy for retention** [moderate] [A2]. Finding: facial coding and eye tracking of 58 adults. Surprise level drove attention concentration. The velocity of joy, not its level, drove retention, and gains from increases exceeded losses from decreases.
  - **Do:** Second 0 to 2: break one expectation the viewer actually holds. After that, plan small lifts, not one plateau. Mark each beat +, 0 or -. Never allow two 0 beats in a row. Small sample, 30-second TV-style ads: treat as direction, not timing law.
- **Uncertainty and arousal sustain attention** [moderate] [A8]. Finding: over 600,000 reading sessions across 35,000 pieces of content plus experiments. Anxious, exciting and hopeful language kept people reading, sad language did not. Easier language helped. What grabs attention is not always what holds it.
  - **Do:** Write the hook and the hold as separate tasks. After the hook, ask of every beat: "what does the viewer still not know?" Avoid certainty words early ("definitely", "obviously"). Save the answer. This is text evidence transferred to video. [weak] for video.
- **Curiosity gap** [moderate as theory] [A9]. Finding: curiosity is felt deprivation from noticing a gap between what one knows and wants to know.
  - **Do:** Give enough to make the gap visible: "This invoice took 11 people" works, "You won't believe this" gives nothing to be curious about. Close the gap inside the video. An unpaid gap costs trust and comments.
- **Entertain, but stop in time** [moderate] [A6]. Finding: 82 ads, 178 consumers, facial tracking. Entertainment has an inverted-U relation with purchase intent. Entertainment after the brand appears relates to purchase intent; before it, it does not.
  - **Do:** Structure: hook, brand or product enters, then the funniest or most satisfying moment. Cut any joke that does not need the product.
- **Brand pulsing** [moderate] [A3]. Finding: 31 commercials, nearly 2,000 participants. Holding total brand exposure constant, several short brand appearances reduced avoidance compared with long ones. Central placement increased avoidance; logo size did not.
  - **Do:** Two to four brand moments of about a second, off centre, inside the action (UI, object, uniform, sound). Never a static logo slate before the end card.
- **Faces and gaze** [weak for video] [A16, A17]. Finding: eye tracking on banners. A face looking at the product or text moved attention there and improved memory. A face looking at the viewer kept attention on the face.
  - **Do:** When the message is on screen, have the person look at it. When the message is the person (founder video), look into the lens. Avoid a face and key text at the same moment in weak shots: they compete [A18].

### 1.3 What is remembered

- **Peak and end** [strong for the general effect] [A10]. Finding: meta-analysis of 174 effect sizes, r = 0.58 (95% CI 0.49 to 0.66) with retrospective evaluation; duration near zero. It concerns experiences in general, not ads specifically.
  - **Do:** Name the peak shot in the storyboard and give it the best craft and sound budget. End on emotion plus brand in the same frame. Do not fade into a list of features or legal text.
- **Isolation (von Restorff)** [strong effect, often misread] [A11]. Finding: an item that differs from its context is better remembered. Hunt shows salience alone is not the cause: difference needs a similar background.
  - **Do:** Build a pattern, then break it once. One colour accent, one silence, one slow shot. If everything pops, nothing is isolated. Limit to one deliberate break per 15 seconds. Check the feed, not only the edit: if every competitor uses black background and glowing gradients, the isolating choice is daylight.
- **Mere exposure** [strong] [A12]. Finding: 268 curves from 81 articles. Liking rises with exposure then falls (inverted U).
  - **Do:** Reuse sound logo, colour, framing and character across the series. Change the story and the hook. Retire a creative when frequency climbs and response falls, not when the team is bored with it.
- **Repetition raises perceived truth** [moderate, size questioned] [C12, C13]. Finding: d about 0.39 to 0.50 in a 51-study review; a later mapping paper questions how well that size can be estimated.
  - **Do:** repeat the one true claim in the same words across the campaign. Never use this for a claim you cannot prove.
- **Processing fluency** [strong as theory] [A13]. Finding: stimuli that are easy to process are liked more: contrast, symmetry, clarity, prototypicality, repetition.
  - **Do:** One focal point per shot; high figure-ground contrast; text readable on a phone at arm's length. Make the idea surprising and its presentation easy. Difficulty belongs in neither the typography nor the cut.

### 1.4 Story, sound, words

- **Narrative transportation** [strong for the link, caution on cause] [A7, A19]. Finding: absorption in a story relates to story-consistent beliefs, attitudes and intentions. The meta-analysis covers 132 effect sizes from 76 articles. Drivers include identifiable characters, an imaginable plot and verisimilitude. Some manipulations in the original 2000 work failed. Effect sizes were not readable at verification time, so none are quoted.
  - **Do:** Give the character a name, a place and a want within 5 seconds. Use believable detail: the real tool, the real desk, the real time on the clock. Do not interrupt the story to argue. Put the claim in what happens. A later meta-analysis by the same lead author reports stronger effects for commercial and user-generated stories [A20].
- **Musical and voice fit** [moderate, mixed literature] [A14, A21]. Finding: music and voices that fit the product improved liking; voice fit improved recall of claims and purchase likelihood. Reviews note contradictory results across music studies.
  - **Do:** Write three words for what the product means (for example "fast, exact, calm"). Reject any track that fits only the edit. Cast the voice as someone the ICP would expect to know this. Pick music before the edit; place the peak on a musical event.
- **Text plus narration** [moderate, learning context] [A15]. Finding: narration with on-screen text beat narration alone and matched text alone. Short key-word labels helped.
  - **Do:** Headline text: 2 to 6 words, the noun and number that matter, in sync with the voice. Do not put a full sentence on screen while saying a different one. Always ship captions as a separate track or clean burned-in line. Design every video to make sense without sound.
- **Misattribution and excitation transfer** [weak for ads] [A22]. Finding: leftover arousal can intensify reactions to a later, unrelated stimulus. Classic lab evidence is on attraction; no advertising evidence was verified.
  - **Do:** place the product right after the peak, because section 1.2 supports it. Do not claim this mechanism as proof.

## 2. Effectiveness: how ads make money

- **Long and short** [contested as a number, moderate as a principle] [B1, B2, B3]. Finding: Binet and Field's analysis of 996 IPA campaigns (1980 to 2010) gives an average optimum near 60% brand, 40% activation; later 62:38. For B2B: about 46% brand, 54% activation. Criticism: the data are award entries, partly self-reported, so successful and large campaigns are over-represented. Byron Sharp called the rule misleading; Binet acknowledges remaining bias; Field calls it an average, not a law. The Ehrenberg-Bass view is that no single ratio fits all.
  - **Do:** Use 60/40 or 46/54 as a starting question for funded companies, not a target. For pre-seed with no budget, ignore the ratio. Make each video carry a brand code and a next step. Do not measure a brand film on leads in week one, and do not judge an activation ad on views.
- **95:5** [moderate as a heuristic] [B4, B5]. Finding: if firms change supplier about every five years, about 20% are in market in a year and about 5% in a quarter. Dawes says it is not a precise rule. A two-year cycle gives about 13% per quarter.
  - **Do:** Estimate the user's own number: in-market per quarter = 1 / (years between purchases x 4). Plan most reach videos so an out-of-market viewer still remembers problem + brand. Reserve demo and offer creative for retargeting and high-intent audiences.
- **Mental availability and category entry points** [moderate] [B6, B7]. Finding: salience is the tendency to come to mind in buying situations, not "top of mind" for a category name. Brands linked to more entry points acquire and retain more customers (B2B Institute with Ehrenberg-Bass; no numbers on the page).
  - **Do:** List entry points with W questions: when, where, with whom, why, while doing what, feeling what. Drop those with low credibility, heavy competition or low frequency. One video = one entry point, spoken or shown in the first 5 seconds: "It's Thursday, the board deck is due".
- **Distinctive assets** [moderate] [B8, B9]. Finding: Romaniuk measures assets by fame and uniqueness. Ipsos, 2,000+ video creatives: brand assets relate to branded attention more than simply showing or saying the brand; owned characters and sonic cues beat borrowed celebrities and music; audio is under-used.
  - **Do:** On the first job, define 3 to 5 codes: one colour pair, one type style, one sound, one framing or motion habit, one character or founder presence. Store them in the brand file. Every video uses at least three; one must be audible. Do not adopt a new visual style per trend. Change topic and hook, keep the codes.
- **Attention seconds** [weak to moderate, vendor data] [B13, B14]. Finding: Nelson-Field's group reports memory forming after about 2.5 seconds of active attention, with 85% of digital ads below it. A later study with an agency partner says 1.5 seconds can suffice when distinctive assets are strong. The original method was not verified.
  - **Do:** assume a paid impression gives you under 2.5 seconds. Someone who leaves at second 2 must already have seen a brand code and the subject.
- **Characters, place, dialogue** [moderate, one vendor; theory contested] [B10]. Finding: Orlando Wood (IPA, System1) links effective ads to people, connection, place, time, humour and cultural reference, and weak ads to abstraction, rhythm and words on screen. The hemisphere explanation is speculative.
  - **Do:** Before approving a motion-graphics-only film, try a version with one human in one place. If it must be product-only, give the cursor, object or interface a want and an obstacle.
- **B2B creative is usually dull** [moderate, vendor data] [B11]. Finding: of 1,600 B2B ads tested over four years, 75% scored one star or less on System1's emotional scale; none reached five.
  - **Do:** the bar is low. Any real emotion, humour or character in B2B is a differentiator.
- **B2B emotion and personal value** [weak: 2013, sponsor-funded, survey-based] [B15]. Finding: Google/CEB/Motista, 3,000+ B2B buyers, 36 brands, 7 industries. Personal value (career, confidence, social standing) relates to consideration and willingness to pay; 31% of non-customers believed brands offered it.
  - **Do:** include one personal stake: not looking foolish, going home on time, being the one who fixed it.
- **No decision is the main competitor** [moderate] [B12]. Finding: from 2.5 million+ recorded sales conversations, 40 to 60% of deals with stated intent end in inaction. The buyer shifts from fear of missing out to fear of messing up.
  - **Do:** Late-funnel video: recommend one option, show the first day, show what happens if it fails, name who else did it. Do not add more urgency to an already afraid buyer.
- **Buying groups** [moderate, older survey data] [B17, B18]. Finding: Gartner describes 6 to 10 decision makers in complex purchases and 17% of buying time spent with suppliers. In a 2025 release 74% of buyer teams showed unhealthy conflict.
  - **Do:** Make videos a champion can forward: under 90 seconds, clear without a presenter, one slide-like proof frame. Produce role cuts from one master: user (relief), manager (outcome), finance (cost and risk), IT (security).
- **Advertising effects are small on average** [strong] [B19]. Finding: across 288 consumer brands, TV elasticities were much smaller than earlier literature and marginal ROI was negative for more than 80% of brands.
  - **Do:** never promise revenue from a video. Promise a test, a metric and a decision date.

## 3. Persuasion, and what failed to replicate

**Cialdini's principles** [mixed: good checklist, uneven evidence] [C1]
Reciprocity, commitment, social proof, liking, authority, scarcity, unity.
Do: use one per video. Choose by the viewer's doubt:

| Viewer's doubt | Principle | On screen |
|---|---|---|
| "Does it work for people like me?" | Social proof, unity | Peer in same role and company size |
| "Do they know what they're doing?" | Authority | Work shown, not badges |
| "What's the catch?" | Reciprocity, two-sidedness | Give the method away; state the limit |
| "Later" | Honest scarcity | Real date or real capacity |

- **Social proof** [moderate for reviews, contested for descriptive norms] [C2, C3, C4]. Finding: review volume and valence relate to sales (443 elasticities in 26 studies; another meta-analysis gives .236 for volume and .417 for valence). But the famous hotel towel result did not hold in two German hotels: norm messages were no better than a standard message.
  - **Do:** Prefer a specific peer with a specific result over "Join 10,000+ teams". Low numbers are negative proof. Under about 100 customers, show one deep story, not a count. Never invent testimonials, logos or counts.
- **Scarcity** [moderate on intentions, not on sales] [C5]. Finding: 416 effect sizes in 131 studies. Scarcity raises purchase intention; demand-based suits utilitarian products, supply-based suits experiences, time-based suits high-involvement products.
  - **Do:** use only if true. Fake countdowns are deceptive and in many places unlawful.
- **Loss aversion** [strong for gambles, contested as a copy rule] [C7, C8, C9, C14]. Finding: prospect theory patterns replicated across 19 countries (94% of items, some attenuation). A meta-analysis of 607 estimates gives a mean coefficient of 1.955. Gal and Rucker dispute its generality; others reply that it has moderators and is alive. But for messages, gain versus loss framing shows tiny differences: r = -.03 in 34 disease-detection studies, and a small gain-frame advantage for prevention.
  - **Do:** Do not assume "stop losing X" beats "get X". Write both and test. Use loss frames when the loss is current, visible and theirs. Use gain frames for new habits and aspiration.
- **Elaboration likelihood (ELM)** [contested] [C15, C16, C17]. Finding: the idea is that involved people weigh arguments and uninvolved people use cues. A digital replication reproduced 3 of 27 findings. Many Labs 3 failed to replicate a related ELM effect; a revised protocol found a much smaller one.
  - **Do:** keep the common-sense part only. Cold feed: cues and feeling. Warm landing page: arguments. Do not cite ELM as proof.
- **Two-sided messages** [moderate] [C10]. Finding: admitting negatives raises source credibility; the relation between amount of negative information and brand attitude is curvilinear.
  - **Do:** one honest, secondary drawback, followed by why it is a trade-off ("No mobile app. It runs where your data already lives."). Never two or more.
- **Concreteness** [moderate] [C11]. Finding: five studies including 1,000+ real service interactions. Concrete employee language related to higher satisfaction, purchase intention and spending. The setting is service, not ads.
  - **Do:** "saves time" becomes "closes the month on day 2". "Seamless" becomes the actual two clicks.
- **Costly signalling** [moderate] [C18, C19]. Finding: perceived ad expense and effort can raise perceived quality and persuasion, mostly through brand quality perceptions, and only under some conditions.
  - **Do:** Show one thing that was clearly hard: a real build, one continuous take, a public number, a guarantee. Generic AI-looking footage signals low effort. Spend the budget on one memorable shot rather than ten average ones. [craft inference]
- **Choice overload** [contested] [C20, C21]. Finding: mean effect near zero in 50 experiments; a later analysis (99 observations, N = 7,202) finds it when choices are complex, difficult, or preferences uncertain.
  - **Do:** cold viewers are uncertain, so give one CTA. Do not claim "fewer options always sell more".
- **Nudges** [contested] [C6, C22, C23]. Finding: headline d = 0.43 to 0.45. After bias correction it may be as low as 0.08, and one team finds no remaining evidence.
  - **Do:** button colour and wording tweaks come last. Offer, audience and idea come first.
- **Ego depletion** [failed] [C24]. Finding: 23 labs, N = 2,141, d = 0.04 with an interval including zero.
  - **Do:** never justify a tactic with "tired viewers have less willpower".
- **Message design in general** [strong] [C25]. Finding: reviews of message-design meta-analyses describe small and variable effects, even with specified conditions.
  - **Do:** treat every rule in this file as a better starting bet. The test decides. 

## 4. Masters and books as usable rules

All [craft] unless sections 1 to 3 support it. Paraphrased from secondary summaries (register, group D) and general knowledge of the works. Only Hopkins was read at source, so never present these as quotations.

| Who | Rules to apply in video |
|---|---|
| **David Ogilvy**, Ogilvy on Advertising [D1] | Teach the name of a new product early. Let pictures carry the story. Show the product at the end. Study the product until you find the fact that sells. (He disliked calling these rules.) |
| **Bill Bernbach**, DDB, VW "Think Small" [D2] | Find a true premise first, then execute. How you say it is part of what you say. Turn the obvious weakness into the reason to like it. |
| **Claude Hopkins**, Scientific Advertising [D3] | Exact figures beat superlatives. Offer a service or sample, not a request to buy. The headline selects the right people, so repel the wrong ones. Settle arguments with a small test. |
| **John Caples**, Tested Advertising Methods [D4] | Self-interest first, news second, curiosity last. Pure curiosity without a benefit is risky. Change the appeal, not the comma, when testing. |
| **Eugene Schwartz**, Breakthrough Advertising [D5] | You channel existing desire, you do not create it. Match the opening to awareness (5.3). Match the claim to market sophistication (5.4). |
| **Leo Burnett** [D6] | Every product has inherent drama. Find the moment of use where something is at stake and film that. |
| **George Lois**, Damn Good Advice [D7] | Start from an idea that can be said in one sentence. Words and image must need each other. If nobody could object to it, nobody will notice it. |
| **Rosser Reeves**, Reality in Advertising [D8] | One proposition: a specific benefit, that rivals do not or cannot offer, strong enough to move people. Keep saying it. Irritation is a cost: do not copy the Anacin tone. |
| **Howard Gossage** [D9] | People watch what interests them, and sometimes that is an ad. Give the viewer something to do. Speak to them as an equal. |
| **Dan Wieden**, Nike [D10] | Sell the attitude of the person, not the shoe. "Just Do It" launched with an ordinary 80-year-old runner: cast the unexpected truth, not the ideal. |
| **Lee Clow, Chiat\Day** [D11] | Everything the brand does is an ad. Define what the brand believes and show who shares it. |
| **Steve Jobs**, 1997 "Think Different" talk [D11] | The world is noisy, so choose the one thing to be remembered for. Lead with values. Caution: this worked for a known brand. An unknown startup must also say what it does. |
| **Ries and Trout**, Positioning [D12] | Being first in a mind beats being better. If the ladder is taken, open a new one. Oversimplify the message. |
| **April Dunford**, Obviously Awesome [D13] | Start from what customers would do without you. Then unique attributes, the value they enable, who cares most, and the category that makes it obvious. |
| **Clayton Christensen, Bob Moesta**, JTBD [D14] | People hire products to make progress in a circumstance. Script the four forces: push, pull, anxiety, habit. Most ads only show pull. |
| **Chip and Dan Heath**, Made to Stick [D15] | Simple, unexpected, concrete, credible, emotional, story. Assume the viewer hears tapping, not the song: listeners named 3 of 120 tunes when tappers expected half. |
| **Seth Godin**, This Is Marketing [D16] | Serve the smallest viable audience by worldview, not demographics. Make something worth remarking on; do not add remarkability in the edit. |
| **Rory Sutherland**, Alchemy [D17] | Perceived value is real value. Costly gestures persuade where cheap talk cannot. Test the irrational idea because rivals will not. |
| **Geoffrey Moore**, Crossing the Chasm [D18] | Win one narrow segment first. Early adopters buy change; pragmatists buy references and a complete solution. Switch the video from vision to proof at that point. |

**Synthesis: five questions before any script**
1. What does the viewer do today instead of us? (Dunford)
2. In what situation does that hurt? (Christensen, Romaniuk)
3. What single true thing can only we say? (Reeves)
4. Where is the drama in using it? (Burnett)
5. What costly proof makes it believable? (Hopkins, Sutherland)

## 5. ICP from a website, and marketing by stage

### 5.1 Method: from URL to ideal customer (about 10 steps)

Method is [craft], built from JTBD [D14], positioning [D13], entry points [B7] and awareness [D5]. Everything derived from a site alone is a hypothesis. Label each line **seen**, **inferred** or **guess**.

1. **Collect** home, pricing, product, customers, docs, careers, blog, changelog, about, comparison pages.
2. **Pricing page** gives the buyer. Self-serve under about 100/month: the user buys. "Talk to sales": a committee buys. Per seat: a team lead. Usage-based: a technical owner.
3. **Customer logos and case studies** give the real segment. Trust these over the headline. Note industry, size, job title of the person quoted.
4. **Headline and nav** give the segment they want. If it differs from step 3, flag it to the user: it is often the most valuable insight.
5. **Integrations and docs** give the existing stack, so the habit force and the alternative.
6. **Careers page** gives stage and motion (first sales hire, first marketer, enterprise reps).
7. **Alternatives:** write what they would do without the product. Usually a spreadsheet, an intern, an agency or nothing.
8. **Trigger events:** list 5 things that make someone search this week (new hire, audit, funding, missed deadline, tool price rise).
9. **Voice of customer:** search public reviews, Reddit, G2, YouTube comments for the exact phrases. Use the phrases, not the people's names.
10. **Score and choose one ICP:** pain frequency, ability to pay, reachable on a channel the user has, proof already available. 1 to 5 each. Highest total wins. Keep the second as a later test.

Then ask the user only what a site cannot show: best customer so far, why the last deal was lost, sales cycle, budget, what they refuse to say.

### 5.2 ICP card (output format)

```
ICP: [role] at [company type, size] who [circumstance]
Job: When [situation], I want to [progress], so I can [outcome]
  functional / social / emotional: ...
Push (today hurts because): ...      Pull (new way promises): ...
Anxiety (what could go wrong): ...   Habit (what they keep doing): ...
Triggers (3): ...                    Alternative today: ...
Buying group: user / champion / payer / blocker, with one fear each
Awareness level: 1-5                 Market sophistication: 1-5
Purchase interval: N years -> in market this quarter = 1/(4N)
Words they use: ...                  Words they never use: ...
Where they already pay attention: ...
Anti-ICP (who we repel): ...
Confidence: seen / inferred / guess per line
```

### 5.3 Awareness level decides the opening [craft] [D5]

| Level | Viewer thinks | Open with | Length bias | CTA |
|---|---|---|---|---|
| 1 Unaware | nothing | A human situation or a surprising fact. No product name | Short | Follow, watch next |
| 2 Problem aware | "this is annoying" | The pain, exact and concrete | Short to medium | Learn the method |
| 3 Solution aware | "tools exist" | Why the usual approach fails | Medium | See how it works |
| 4 Product aware | "I've heard of you" | Proof, comparison, objection | Medium | Try, book |
| 5 Most aware | "I'm nearly ready" | The offer, the risk removal | Short | Start now |

Default when unknown: cold social = level 2; retargeting = level 4.

### 5.4 Market sophistication decides the claim [craft] [D5]

1. First in market: state the benefit plainly.
2. Second wave: enlarge the claim, with proof.
3. Crowded: introduce a new mechanism (how it works differently).
4. Mechanisms copied: make the mechanism easier, faster, more specific.
5. Exhausted: stop claiming. Lead with identity, story and character.
Most AI and SaaS categories in 2026 sit at 3 to 5, so "AI-powered" is not a claim. (Levels 3 and 5 are described from general knowledge of the book; not confirmed at source.)

### 5.5 Buying committee: one master, four cuts

| Role | Fear | What the cut shows |
|---|---|---|
| User | More work | First two minutes of use |
| Champion | Looking foolish | A peer's result and a line they can repeat |
| Payer | Waste | Cost of today versus cost of change |
| Blocker (IT, legal, security) | Risk | Data, permissions, exit path |

### 5.6 Marketing by startup stage

[craft], informed by [E1, E2, E3, B2, D18]. Detect stage from: team size, funding news, pricing maturity, number of cases, posting history.

| Stage | Real goal | What to make | What to avoid | Main metric |
|---|---|---|---|---|
| **Idea, pre-seed** | Find 10 to 30 people who care | Founder on camera, problem videos, raw demos, build-in-public. Recruit users by hand; a big launch rarely starts growth [E1] | Polished brand film, paid scale | Conversations booked |
| **Seed** | Prove one segment | One launch film, 3 to 5 hook variants, customer story, objection videos. Ask users how they would feel without it; about 40% "very disappointed" is the usual fit signal [E2] | Many segments, many channels | Qualified leads, activation |
| **Series A** | Repeatable acquisition | Always-on series, paid tests, role cuts, comparison videos, brand codes fixed | Changing the look each month | Cost per qualified lead, payback |
| **Growth** | Be the default | Brand films on entry points, proof at scale, category point of view. Now use 46/54 as a starting split | Only bottom-funnel ads | Share of search, unaided recall, pipeline |

First 30 days for pre-seed or seed, from a website only:
- Days 1 to 3: ICP card, 5 entry points, brand codes, one-sentence idea. User approves.
- Days 4 to 10: 6 short videos = 3 hooks x 2 angles (pain, mechanism). Publish organically.
- Days 11 to 17: keep the top angle by retention and qualified comments. Make the launch film from it.
- Days 18 to 24: launch. Founder profile first, company page second. Reply to every comment. Replying is associated with more engagement: +30% on LinkedIn, +8% on X, cause not proven [G6].
- Days 25 to 30: one customer or user proof video, one objection video, review the numbers, choose month 2.

Founder versus company page: LinkedIn personal profiles showed about 63% higher engagement than company pages in one large vendor study [G9]. Default to the founder's face at early stage.

### 5.7 Personal brand by follower count [craft] [E3]

| Followers | Goal | Make | Metric |
|---|---|---|---|
| **0 to 1k** | Find the topic people return for | One topic, one format, high volume of small tests. Borrow reach through replies and collaborations | Views from non-followers, saves, replies from the right people |
| **1k to 10k** | Be known for one thing | A named recurring series, a strong opinion, a signature visual code. Start an email list | Returning viewers, inbound messages |
| **10k+** | Turn attention into a business | Longer stories, offers, partnerships, proof of results | Leads, sales, list growth |

A small direct audience can be enough: Kelly's estimate is about 1,000 true fans spending about 100 a year each. It is an illustration, not data.
For B2B founders, 2,000 followers who match the ICP beat 50,000 who do not. Score comments by ICP match, not by count.

## 6. Simulating an audience with LLM personas

### 6.1 What the research shows

**Encouraging**
- Argyle et al. 2023: language models conditioned on real backstories reproduced fine-grained group patterns in US political surveys ("algorithmic fidelity") [F1]. [moderate, one domain]
- Park et al. 2024: agents built from full interviews of 1,052 people matched their survey answers 85% as well as people matched themselves two weeks later [F2]. Needs a rich interview of a real person, which this skill does not have. [moderate]
- Brand, Israeli and Ngwe: GPT produced plausible demand curves and a willingness to pay for fluoride of 3.40 versus 3.27 dollars in humans. They warn about novel or complex products and note a tendency to favour the first option shown [F3]. [moderate]
- Maier et al. 2025: free text mapped to a scale by semantic similarity reached about 90% of human test-retest reliability on 57 personal care surveys (9,300 responses) [F4]. [moderate, one familiar category, authors include industry]
- Hewitt et al.: predicted treatment effects correlated r = 0.85 with real survey experiments, but effect sizes were overestimated [F5]. [moderate]

**Sobering**
- Bisbee et al. 2024: averages close to the real survey, but less variation, wrong regression coefficients, sensitivity to small prompt changes, and different results months later [F6]. [strong]
- Santurkar et al. 2023: model opinions misaligned with US groups, even after steering [F7]. [strong for older models]
- Digital twin mega-study: average individual correlation about 0.20. Twins under-dispersed in 154 of 164 outcomes, stereotyped, too rational, and pro-technology [F8]. [strong]
- NIM 2026: GPT-4o twins of 461 consumers were too positive, above all toward famous brands, off by 1.2 points on a 7-point scale, with too little variance [F10]. [moderate]

**Closest to this skill's job**
- **MarketingSynth, December 2026** [F9]: 1,051 human records, 39 software marketing creatives (19 image, 20 video). [moderate, preprint]
  - Demographic personas: r = .067. Adding real, respondent-specific behaviour (tasks, tools, goals, constraints, prior attitudes): r = .489.
  - Behaviour invented by the model from demographics added nothing. Wrong or irrelevant attributes hurt.
  - Pairwise preference between creatives: 58.3% agreement, and behaviour data did not improve it.
  - Variance compressed to 0.58 of human. About 25 humans fixed the spread; about 200 were needed for correlations.
- **Tweet engagement and email clicks, 2026** [F11]: simple age-gender personas 61.8% accuracy on tweets; detailed ideal customer profiles 50.7 to 52.7%. Email 70.0% versus 58.6%. [moderate, preprint, few brands]
- **Social reactions, 2026** [F12]: 120,000+ persona combinations, 27 models. Agents reached MCC 0.29; a simple text classifier reached 0.36. [moderate, one country]

### 6.2 What this means

A panel of richly written fictional personas looks convincing and is close to guessing on "which video will win". It is still useful for reading comprehension, objections, boredom and brand linkage, because those are analysis tasks, not forecasts.

### 6.3 Design rules for the panel

1. **Free text first, rating second.** Ask for the raw thought and the action. Convert to a score in a separate step with fixed anchor statements. Direct 1 to 5 ratings collapse to 3 [F4].
2. **Do not reveal the author or the stakes.** Never say "our ad", "the user's startup" or "we worked hard". Assistants drift toward agreement [F13].
3. **Make scrolling past the default.** Tell each persona it is on a phone, saw 40 posts, and most were skipped. The persona must justify stopping, not skipping.
4. **Fix the composition before seeing the ad.** Suggested 20: 8 indifferent non-ICP scrollers, 5 ICP not in market, 3 ICP in market, 2 sceptics or experts, 1 competitor's customer, 1 person who dislikes ads. [craft]
5. **Keep personas thin and factual.** Role, situation, current tool, one constraint, prior attitude. No biographies. Use facts from real reviews or interviews. Do not let the model invent behaviour [F9, F11].
6. **Isolate them.** One persona per call or clearly separated passes, no shared discussion, so one voice cannot anchor the rest. [craft]
7. **Compare variants, and swap the order.** Run A/B and B/A. Count a preference only if it survives the swap, because of position bias [F3, F14]. Include one honest control, the competent video this category always makes: if the panel ranks it first, look at the panel before the scripts.
8. **Use a separate judge.** The context that wrote the script must not score it. Models can prefer their own output [F14].
9. **Feed it what a viewer gets.** First 2 seconds as frames and sound description, then ask to continue or leave. Then the next segment. Never paste the strategy.
10. **Require negative output.** Each persona gives the exact second it would leave, the most confusing word, and the least believable claim. "Nothing" is not allowed.
11. **Test brand linkage unprompted.** "Whose ad was that? What do they do?" Fail if fewer than half can answer after the full video. [craft threshold]
12. **Anchor to base rates.** Rescale to section 7. If the panel implies 30% likes, the panel is wrong, not the ad.
13. **Report ranges and disagreement,** not one number. Repeat the run 3 times; if the winner changes, call it a tie.
14. **Log prediction versus reality.** After publishing, store both. After about 10 videos, reweight or drop panel questions that never predicted anything.
15. **Buy real signal cheaply.** 25 target customers answering "what is this, would you stop, what would you do next" fixes the spread and is worth more than 1,000 synthetic replies [F9].

### 6.4 Scoring without fooling yourself

Expected actions per 1,000 views = 1,000 x base rate for the platform x relative index.
- Relative index = this variant's simulated action rate / the control's simulated action rate, **capped between 0.5 and 2.0** and shrunk halfway to 1. Example: raw 1.8 becomes 1.4. [craft, reflects over-estimated effects in F5]
- Weighted points = likes x 1 + comments x 2 + reposts x the user's weight. Compute it on the expected counts above, never on raw panel counts.
- Use the score to **rank drafts and to reject**, not to approve. The pass rule used by this skill is in `references/idea-machine.md`, last part; check these four as well: understood by second 5; brand identified at the end; beats the control in both orders; no false or unprovable claim.
- For lead generation, points from likes are nearly irrelevant. Score "would click", "would forward to a colleague" and ICP match.
- Stop after 3 revision rounds. More optimisation against a synthetic panel fits the panel, not the public.

### 6.5 What a simulation cannot tell you. Say this plainly to the user

- **It cannot predict virality.** Even with rich data, the best models explained less than half of the variance in Twitter cascade size [F15]. Predicting which post will take off is unreliable [F16]. Over 99% of cascades end within one generation, and popularity mostly comes from the largest broadcast [F17].
- It cannot give a real like, click or lead rate. Those come from base rates and then from the platform.
- It cannot judge real pacing, music, acting or image quality from a script. If it did not process the footage, say so.
- It cannot stand in for groups it knows little about, new categories, or non-English local culture.
- It cannot see the algorithm, the time of posting, the account's history or the news that day.

Suggested wording: "This is a stress test, not a forecast. It found X and Y to fix. The real test is posting three hooks and comparing retention."

### 6.6 How many views a real test needs

Rule of thumb for 80% power, 5% significance, per variant: n = 16 x p x (1 - p) / d^2, where p is the average rate and d the absolute difference (standard statistics, own calculation).
- CTR 0.64% versus 0.83% (+30%): about 32,000 impressions per variant.
- CTR 1.0% versus 1.3%: about 20,000 per variant.
- Three-second hold 30% versus 36%: about 1,000 per variant.
So test **hooks on hold rate** with small budgets, and **offers on leads** only with real volume. With 500 views per video, report a hint, not a winner.

## 7. Base rates for calibration

Read first: vendors define engagement differently (per follower, per view, per reach; with or without clicks and saves). **Never mix denominators.** Most samples are active brands using a paid tool, so a new account will usually do worse. Averages are pulled up by hits; medians are lower.

### 7.1 Organic, per 1,000 views or impressions

| Platform | Likes | Comments | Reposts, shares | Total and notes | Source |
|---|---|---|---|---|---|
| **X** (all posts, 2025) | 12 | 0.9 | 2.5 | 15.8 total interactions. Averages: 2,711 impressions, 32.9 likes, 2.6 replies, 6.7 reposts. Per 1,000 is own division | [G7] 1.12M posts, 15,116 accounts |
| **X** (brands, 2025) | 5 | 0.3 | 0.3 | Averages: 2,979 views, 15 likes, 1 comment, 1 repost. Own division, rounded inputs | [G3] |
| **TikTok** (100 biggest brands, 2026) | about 29 | 0.5 | 1.0 | 35 total (3.50% median); saves 2.3. Like figure is a ratio of medians. Views include paid | [G4] 25,126 posts |
| **TikTok** (brands 1K to 1M followers) | n/a | n/a | n/a | 44 to 53 total (4.40 to 5.25% by views) | [G1] 8.0M videos |
| **TikTok** (successful videos only) | 69 | 0.6 | 3.2 | Top 10%: 171 likes, 2.7 comments, 19 shares. Sample only includes videos with 1,000+ likes or 100,000+ views (page is inconsistent): use as "what good looks like" | [G5] 501,740 videos |
| **YouTube Shorts** (100 biggest brands) | about 18 to 19 | 0.3 | n/a | 19 total likes + comments (1.90% median). Likes derived by subtraction | [G8] 31,999 videos |
| **LinkedIn video** (brands) | no split verified | | | 55 to 67 total by impressions (5.45 to 6.70%) | [G1] 135,618 videos |
| **LinkedIn video** (other vendor) | no split verified | | | 18 (1.80%). Definition differs. The gap between vendors is 3x, so state a range | [G9] 673,658 posts |
| **Instagram Reels** | no split verified | | | Rough 35 to 50 total, own estimate from follower-based rates and assumed mid-tier followers. **Low confidence** | derived from [G1] |

Working anchors for the simulator (organic, small account, before the index is applied) [craft choice from the table]:
- X: 5 to 12 likes, 0.3 to 0.9 comments, 0.3 to 2.5 reposts per 1,000.
- TikTok: 29 to 45 likes, 0.5 comments, 1 share per 1,000.
- Shorts: 18 likes, 0.3 comments per 1,000.
- LinkedIn: 18 to 55 total reactions, comments and reposts per 1,000.
- Reels: 35 to 50 total per 1,000, low confidence.
**Comments run about 0.3 to 1 per 1,000 views almost everywhere.** A panel where one in ten comments is off by two orders of magnitude.

### 7.2 Organic, by followers (for comparison with other tools only)

- Median, 2025 data, Quid (formerly Rival IQ), 18 industries: TikTok 2.01%, Instagram 0.30%, YouTube 0.21%, X 0.03% [G10].
- Average, Socialinsider: TikTok 3.70% (2025) to 2.60% (2026), Reels 0.48% to 0.45%, Shorts 0.27% to 0.30% [G2].
- Buffer medians by reach, 2025: LinkedIn about 6.2% (includes clicks), Instagram about 5.5%, TikTok about 4.6%, X about 2.5% [G6].

### 7.3 Typical reach for small accounts

- Brand accounts 1K to 5K followers, first half 2026, average views per video: TikTok 317, Reels 658, LinkedIn 200, Facebook Reels 264 [G1].
- X, 2024 to 2025: accounts without Premium had a median under 100 impressions per post, Premium above 600. Link posts from non-Premium accounts had a median engagement of zero [G11].
Do: tell a new account to expect hundreds of views, not thousands. On X, put the link in a reply or use Premium.

### 7.4 Length (organic, first half 2026, brands) [weak: confounded by who makes longer videos] [G1]

| Platform | Best average views | Weakest | Note |
|---|---|---|---|
| TikTok | 120 to 180 s (12,000) | 0 to 30 s (1,200) | Engagement highest at 0 to 30 s (6.0%) |
| Reels | 45 to 60 s (10,374) | over 180 s (4,428) | Engagement also peaks at 45 to 60 s |
| LinkedIn | 120 to 180 s (900) | 45 to 60 s (420) | Engagement also peaks at 120 to 180 s |

Do: make the video as long as the story earns. Default 45 to 60 s Reels, 60 to 120 s LinkedIn and X launch, 30 to 60 s paid (law 1: shorter only if the user asks).

### 7.5 Paid: clicks and leads

| Channel | CTR | Lead conversion | Cost per lead | Source and caveat |
|---|---|---|---|---|
| LinkedIn video | 0.64% | 2.44% form fill | $122.90 | LinkedIn's own page, undated [G12] |
| LinkedIn video | 0.39% | 9.6% form, 2.5% landing page | $186 | First Page Sage, 1,240 campaigns, 2025 to 2026 [G13] |
| LinkedIn thought leader ad | 1.08% | 13.1% form, 3.7% landing page | $87 | Same [G13] |
| LinkedIn single image | 0.53 to 0.61% | 6.36 to 11.9% form | $82 to $141 | [G12, G13] |
| Meta leads campaigns, 2025 | 2.59% | n/a | $27.66 | WordStream, all industries [G14] |
| Meta leads campaigns, 2026 | n/a | 8.54% | $27.39 | Same series [G14] |

Reading it:
- LinkedIn video gives roughly 0.16 to 0.37 leads per 1,000 impressions (CTR x form rate, own calculation; the two vendors define form rate differently).
- **Video is not LinkedIn's cheapest lead format.** Thought leader ads cost about half per lead in [G13]. For B2B leads: use video for memory, then promote the founder's post to collect the lead.
- Cheap Meta leads are not equal to qualified B2B leads. Compare cost per qualified lead.
- X promoted video CTR: only circular vendor figures were found. Do not quote one.

## 8. Conflicts in the evidence, resolved

**Brand early or late?** Sharing studies say late [A4]. Attention studies say most viewers leave before late [B13]. Purchase intent studies say brand first, then entertainment [A6]. Decide by objective:

| Objective | Brand in first 2 s | Logo or name | Product role | Length | CTA | Judge by |
|---|---|---|---|---|---|---|
| **Spread** (organic) | Code only (colour, sound, character) | Late, once | Hinge of the plot | As long as the story holds | Soft or none | Shares per view, non-follower views |
| **Memory** (paid reach) | Strong code plus product visible | Short pulses throughout | In use from the start | 6 to 30 s | Brand line | Brand recognition, search lift |
| **Leads** (paid or warm) | Product and problem | Early and at the end | Demonstration and proof | 20 to 90 s | One explicit action | Cost per qualified lead |

**Pulsing or not?** Pulsing lowered avoidance in TV ads [A3]. One summary of the sharing study says long, early or intermittent branding reduced sharing versus late [A4]; another contrasts pulsing favourably with persistent display. Rule: pulse in paid, place late in organic.

**Emotion or information?** Emotion for spread and memory. Information for LinkedIn, risky purchases, and warm audiences.

**Broad reach or narrow ICP?** Growth evidence comes from large brands with budgets. Early stage: narrow [D16, D18]. Widen when the segment is won.

**Rich personas or thin?** Real behavioural data helps [F9]. Invented detail does not, and can hurt [F11]. No real data means thin personas.

**Polished or raw?** No verified source settles it. Match the platform and stage: raw founder video for trust at pre-seed, craft where quality itself is the claim. [craft]

## 9. Claims not to make

To users, in ads, or in the skill's own marketing:
- "This will go viral" or any guaranteed result.
- "Tested on N people" when the N were simulated. Say "simulated".
- "Losses hurt twice as much, so loss copy converts better."
- "The left brain ignores this ad."
- "60/40 is proven." Say "a common starting point from UK award cases".
- "95% of buyers are never listening." It means not buying now.
- Exact seconds of human attention span. No verified source in this file supports one.
- Any customer count, testimonial, rating or award the user has not evidenced.
- A benchmark without its denominator, year and source.

## 10. Source register

F = page opened. S = confirmed through search results, abstract or secondary page. DOI given where seen.

### A. Attention, emotion, sharing
- [A1] S. Berger, Milkman 2012. What Makes Online Content Viral? Journal of Marketing Research 49(2), 192-205. doi 10.1509/jmr.10.0353. https://faculty.wharton.upenn.edu/wp-content/uploads/2011/11/Virality.pdf
- [A2] S. Teixeira, Wedel, Pieters 2012. Emotion-Induced Engagement in Internet Video Advertisements. JMR 49(2), 144-159. https://research.tilburguniversity.edu/en/publications/emotion-induced-engagement-in-internet-video-ads/
- [A3] S. Teixeira, Wedel, Pieters 2010. Moment-to-Moment Optimal Branding in TV Commercials. Marketing Science 29(5), 783-804. https://ideas.repec.org/a/inm/ormksc/v29y2010i5p783-804.html
- [A4] F. Tellis, MacInnis, Tirunillai, Zhang 2019. What Drives Virality (Sharing) of Online Digital Content? Journal of Marketing 83(4), 1-20. doi 10.1177/0022242919841034. AMA summaries read: https://www.ama.org/2020/06/11/what-drives-virality-sharing-of-online-digital-content-the-critical-role-of-information-emotion-and-brand-prominence and https://www.ama.org/2019/06/07/the-hidden-secrets-of-creating-a-viral-youtube-ad/
- [A5] S. Akpinar, Berger 2017. Valuable Virality. JMR 54(2), 318-330. doi 10.1509/jmr.13.0350. https://faculty.wharton.upenn.edu/wp-content/uploads/2017/01/Valuable-Virality.pdf
- [A6] S. Teixeira, Picard, el Kaliouby 2014. Why, When, and How Much to Entertain Consumers in Advertisements? Marketing Science 33(6), 809-827. doi 10.1287/mksc.2014.0854. https://dspace.mit.edu/handle/1721.1/107701
- [A7] S. van Laer, de Ruyter, Visconti, Wetzels 2014. The Extended Transportation-Imagery Model. Journal of Consumer Research 40(5), 797-817. doi 10.1086/673383. https://openaccess.city.ac.uk/id/eprint/6755/
- [A8] S. Berger, Moe, Schweidel 2023. What Holds Attention? Linguistic Drivers of Engagement. Journal of Marketing 87(5), 793-809. doi 10.1177/00222429231152880. https://www.ama.org/2023/03/21/the-challenge-of-keeping-an-audience-engaged-how-language-shapes-attention/
- [A9] S. Loewenstein 1994. The Psychology of Curiosity. Psychological Bulletin 116(1), 75-98. https://stafforini.com/works/loewenstein-1994-psychology-curiosity-review/
- [A10] S. Alaybek et al. 2022. All's well that ends (and peaks) well? Organizational Behavior and Human Decision Processes 170. https://ideas.repec.org/a/eee/jobhdp/v170y2022ics0749597822000334.html
- [A11] S. Hunt 1995. The subtlety of distinctiveness: What von Restorff really did. Psychonomic Bulletin & Review 2, 105-112. https://www.scilit.net/publications/f750a5d04318263413c4688904356240
- [A12] S. Montoya et al. 2017. A re-examination of the mere exposure effect. Psychological Bulletin 143(5), 459-498. https://www.pubmed.gov/28263645/
- [A13] S. Reber, Schwarz, Winkielman 2004. Processing Fluency and Aesthetic Pleasure. Personality and Social Psychology Review 8(4), 364-382. doi 10.1207/s15327957pspr0804_3. https://pages.ucsd.edu/~pwinkielman/reber-schwarz-winkielman-beauty-PSPR-2004.pdf
- [A14] S. North, MacKenzie, Law, Hargreaves 2004. The Effects of Musical and Voice "Fit" on Responses to Advertisements. Journal of Applied Social Psychology 34(8), 1675-1708. https://espace.curtin.edu.au/handle/20.500.11937/36547
- [A15] S. Adesope, Nesbit 2012. Verbal Redundancy in Multimedia Learning Environments. Journal of Educational Psychology 104(1), 250-263. https://rex.libraries.wsu.edu/esploro/outputs/journalArticle/Verbal-Redundancy-in-Multimedia-Learning-Environments/99900601157101842
- [A16] S. Sajjacholapunt, Ball 2014. Banner advertisements, averted gaze, attention and memory. Frontiers in Psychology. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3941030/
- [A17] S. Judgments at Gaze Value: gaze cuing in banner advertisements, 2017. Frontiers in Psychology. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5454066/
- [A18] S. Eye tracking of faces in print advertisements, 2021. Springer chapter. https://link.springer.com/chapter/10.1007/978-3-030-80285-1_18
- [A19] S. Green, Brock 2000. The role of transportation in the persuasiveness of public narratives. JPSP 79(5), 701-721. doi 10.1037/0022-3514.79.5.701. https://gwern.net/docs/www/pdfs.semanticscholar.org/39691cee32e52fbfc33f1a0316aa0d008cb699a4.pdf
- [A20] S. van Laer, Feiereisen, Visconti. Later meta-analysis on storytelling, 64 articles, 138 effect sizes. https://openaccess.city.ac.uk/id/eprint/20810/1/SSRN-id3156933.pdf
- [A21] S. Oakes. Evaluating Empirical Research into Music in Advertising: A Congruity Perspective. Journal of Advertising Research. https://www.warc.com/content/article/jar/evaluating-empirical-research-into-music-in-advertising-a-congruity-perspective/en-gb/85557
- [A22] S. Cantor, Zillmann, Bryant 1975. Misattribution of unrelated residual excitation. JPSP 32, 69-75. Link is long: search the title on ResearchGate. Overview: https://en.wikipedia.com/wiki/Excitation-transfer_theory

### B. Effectiveness
- [B1] S. Binet, Field 2013. The Long and the Short of It, IPA; and later 62:38 update. https://ipa.co.uk/knowledge/ipa-blog/the-next-chapter-for-the-long-and-the-short-of-it/
- [B2] S. Binet, Field 2019. The 5 Principles of Growth in B2B Marketing, LinkedIn B2B Institute. https://business.linkedin.com/en-uk/marketing-solutions/blog/posts/B2B-Marketing/2019/How-B2B-marketing-really-drives-growth
- [B3] S. Criticism and replies on 60:40, Mi3 2022. https://www.mi-3.com.au/07-09-2022/how-brands-shrink-prof-byron-sharps-takedown-binet-field-attention-metrics and https://ipa.co.uk/knowledge/ipa-blog/good-better-best-and-fstarstarstar-the-rest/
- [B4] S. Dawes 2021. Advertising effectiveness and the 95-5 rule. Ehrenberg-Bass, LinkedIn B2B Institute. https://marketingscience.info/news-and-insights/advertising-effectiveness-and-the-95-5-rule-most-b2b-buyers-are-not-in-the-market-right-now
- [B5] S. Forrester. The 95-5 Rule Is Not A Rule, But It's Not A Myth Either. https://forrester.com/blogs/the-95-5-rule-is-not-a-rule-but-its-not-a-myth-either
- [B6] S. Romaniuk, Sharp 2004. Conceptualizing and Measuring Brand Salience. Marketing Theory. https://studysites.uk.sagepub.com/clow/study/articles/PDFs/05_Romanuik.pdf
- [B7] F. Romaniuk. Category Entry Points in a B2B World, LinkedIn B2B Institute. https://business.linkedin.com/advertise/resources/b2b-institute/cep-in-b2b
- [B8] S. Romaniuk 2018. Building Distinctive Brand Assets, Oxford University Press. https://www.oup.com.au/books/higher-education/business-marketing/9780190311506
- [B9] F. Ipsos 2020. The Power of You. https://www.ipsos.com/en/power-you-why-distinctive-brand-assets-are-driving-force-creative-effectiveness
- [B10] S. Wood 2019. Lemon, IPA (follow-up book: Look Out, not checked). https://ipa.co.uk/knowledge/documents/a-slice-of-lemon/
- [B11] S. System1 and LinkedIn B2B Institute, reported by Marketing Week 2022. https://www.marketingweek.com/majority-b2b-creative-ineffective
- [B12] F. Dixon, McKenna 2022. Stop Losing Sales to Customer Indecision. Harvard Business Review (opening only; book: The JOLT Effect). https://hbr.org/2022/06/stop-losing-sales-to-customer-indecision
- [B13] S. Nelson-Field on 2.5 seconds and 85%. Marketing Week. https://www.marketingweek.com/attention-hacking-creative-media/
- [B14] S. VCCP Media with Amplified Intelligence 2025, 1.5 seconds with distinctive assets. https://www.amplified.co/insight/vccp-research-amplified-distinctive-assets
- [B15] S. CEB, Google, Motista 2013. From Promotion to Emotion. https://betaisthenewnormal.com/wp-content/uploads/2018/09/CEB_Google_promotion-emotion-whitepaper-full_beta_2018.pdf
- [B16] S. Gordon, Moakler, Zettelmeyer 2023. Close Enough? Marketing Science 42(4), 768-793. https://arxiv.org/abs/2201.07055v2
- [B17] S. Gartner B2B buying research (750 buyers), reported. https://www.destinationcrm.com/Articles/ReadArticle.aspx?ArticleID=127790
- [B18] S. Gartner press release, 7 May 2025. https://www.gartner.com/en/newsroom/press-releases/2025-05-07-gartner-sales-survey-finds-74-percent-of-b2b-buyer-teams-demonstrate-unhealthy-conflict-during-the-decision-process
- [B19] S. Shapiro, Hitsch, Tuchman 2021. TV Advertising Effectiveness and Profitability. Econometrica 89(4), 1855-1879. https://econpapers.repec.org/RePEc:wly:emetrp:v:89:y:2021:i:4:p:1855-1879

### C. Persuasion and replication
- [C1] S. Cialdini, Influence (expanded 2021, adds unity). https://news.wpcarey.asu.edu/20210510-godfather-influence-has-new-way-be-more-persuasive
- [C2] S. Floyd et al. 2014. How Online Product Reviews Affect Retail Sales. Journal of Retailing 90(2), 217-232. https://econpapers.repec.org/RePEc:eee:jouret:v:90:y:2014:i:2:p:217-232
- [C3] S. You, Vadakkepatt, Joshi 2015. Meta-analysis of electronic word-of-mouth elasticity; figures seen in secondary search results only, no direct link opened.
- [C4] S. Bohner, Schlüter 2014. A Room with a Viewpoint Revisited. PLOS ONE. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4118982/
- [C5] S. Barton, Zlatevska, Oppewal 2022. Scarcity tactics in marketing. Journal of Retailing 98(4), 741-758. https://econpapers.repec.org/RePEc:eee:jouret:v:98:y:2022:i:4:p:741-758
- [C6] S. DellaVigna, Linos. RCTs to Scale: nudge units (working paper version). https://www.nber.org/system/files/working_papers/w27594/w27594.pdf
- [C7] S. Ruggeri et al. 2020. Replicating patterns of prospect theory for decision under risk. Nature Human Behaviour 4, 622-633. https://ideas.repec.org/a/nat/nathum/v4y2020i6d10.1038_s41562-020-0886-x.html
- [C8] S. Brown, Imai, Vieider, Camerer 2024. Meta-analysis of Empirical Estimates of Loss Aversion. Journal of Economic Literature 62(2), 485-516. https://www.aeaweb.org/doi/10.1257/jel.20221698
- [C9] S. Mrkva, Johnson, Gächter, Herrmann 2020. Moderating Loss Aversion. Journal of Consumer Psychology. doi 10.1002/jcpy.1156. Discusses Gal and Rucker 2018. https://researchportal.bath.ac.uk/en/publications/moderating-loss-aversion-loss-aversion-has-moderators-but-reports/
- [C10] S. Eisend 2006. Two-sided advertising: A meta-analysis. International Journal of Research in Marketing 23, 187-198. doi 10.1016/j.ijresmar.2005.11.001. https://data.zhenzhi.com/details/1/862192765
- [C11] S. Packard, Berger 2021. How Concrete Language Shapes Customer Satisfaction. Journal of Consumer Research 47(5), 787-806. doi 10.1093/jcr/ucaa038. https://knowledge.wharton.upenn.edu/article/how-language-boosts-customer-satisfaction/
- [C12] S. Dechêne, Stahl, Hansen, Wänke 2010. The Truth About the Truth. PSPR 14(2), 238-257. https://edoc.unibas.ch/10139
- [C13] S. Henderson, Westwood, Simons 2022. Systematic map of the illusory truth effect. https://pmc.ncbi.nlm.nih.gov/articles/PMC9166874
- [C14] S. O'Keefe, Jensen. Gain-framed versus loss-framed meta-analyses (93 prevention, 34 detection studies). https://typeset.io/pdf/the-relative-persuasiveness-of-gain-framed-and-loss-framed-1989t99637.pdf
- [C15] S. Kerr, Schultz, Kitchen, Mulhern, Beede 2015. Does Traditional Advertising Theory Apply to the Digital World? Journal of Advertising Research 55(4), 390-400. doi 10.2501/JAR-2015-001. https://salford-repository.worktribe.com/output/1404466/does-traditional-advertising-theory-apply-to-the-digital-world
- [C16] S. Kitchen et al. 2014. The elaboration likelihood model: review, critique and research agenda. European Journal of Marketing. doi 10.1108/EJM-12-2011-0776
- [C17] S. Ebersole et al. 2017. Observe, Hypothesize, Test, Repeat (on Luttrell, Petty, Xu 2017 and Many Labs 3). https://pure.psu.edu/en/publications/observe-hypothesize-test-repeat-luttrell-petty-and-xu-2017-demons/
- [C18] S. Ambler, Hollier 2004. The Waste in Advertising Is the Part That Works. Journal of Advertising Research 44(4), 375-389. https://ideas.repec.org/a/cup/jadres/v44y2004i04p375-389_04.html
- [C19] S. Kirmani, Wright 1989. Money Talks. Journal of Consumer Research 16(3), 344-353. https://ideas.repec.org/a/oup/jconrs/v16y1989i3p344-53.html
- [C20] S. Scheibehenne, Greifeneder, Todd 2010. Meta-analysis of choice overload. Journal of Consumer Research. https://abcwest.cogs.indiana.edu/pmwiki/pdf/scheibehenne.options.2010.pdf
- [C21] S. Chernev, Böckenholt, Goodman 2015. Choice overload: a conceptual review and meta-analysis. Journal of Consumer Psychology 25(2), 333-358. https://www.kellogg.northwestern.edu/academics-research/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual/
- [C22] S. Mertens, Herberz, Hahnel, Brosch 2022. The effectiveness of nudging. PNAS 119(1). https://pmc.ncbi.nlm.nih.gov/articles/PMC8740589
- [C23] S. Maier et al. 2022. No evidence for nudging after adjusting for publication bias. PNAS. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9351501/
- [C24] S. Hagger et al. 2016. A Multilab Preregistered Replication of the Ego-Depletion Effect. Perspectives on Psychological Science 11(4), 546-573. https://research-portal.uu.nl/en/publications/a-multilab-preregistered-replication-of-the-ego-depletion-effect/
- [C25] S. O'Keefe, Hoeken 2021. Message Design Choices Don't Make Much Difference to Persuasiveness. Frontiers in Psychology. https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8275937/

### D. Masters and books (existence confirmed; rules partly from secondary summaries)
- [D1] S. Ogilvy 1983, Ogilvy on Advertising. https://www.shortform.com/blog/effective-commercial/
- [D2] S. Bernbach and VW. https://www.commarts.com/features/doyle-dane-bernbach
- [D3] F. Hopkins 1923, Scientific Advertising (text). https://www.holloway.com/g/scientific-advertising
- [D4] S. Caples 1932, Tested Advertising Methods. https://www.goodreads.com/book/show/81956.Tested_Advertising_Methods
- [D5] S. Schwartz 1966, Breakthrough Advertising. https://personalmba.com/levels-of-awareness/
- [D6] S. Burnett, inherent drama. https://muse.jhu.edu/pub/21/article/227198
- [D7] S. Lois 2012, Damn Good Advice. https://www.npr.org/2012/03/19/148764719/damn-good-advice-from-one-of-the-real-mad-men
- [D8] S. Reeves 1961, Reality in Advertising. https://bly.com/Pages/DMNCOL12.htm
- [D9] S. Gossage, The Book of Gossage. https://en.wikipedia.org/wiki/Howard_Gossage
- [D10] S. Wieden, Just Do It. https://www.npr.org/2022/10/06/1127032721/nike-just-do-it-slogan-success-dan-wieden-kennedy-dies
- [D11] S. Jobs 1997 talk; Lee Clow. https://www.crowdspring.com/blog/?p=8572 and https://en.wikipedia.org/wiki/Lee_Clow
- [D12] S. Ries, Trout, Positioning (1980 or 1981, sources differ). https://www.shortform.com/blog/book-positioning/
- [D13] S. Dunford, Obviously Awesome. https://aprildunford.substack.com/p/a-quickstart-guide-to-positioning
- [D14] F. Jobs to Be Done, Christensen Institute; forces of progress https://christenseninstitute.org/graphic/the-forces-of-progress. Main page: https://www.christenseninstitute.org/jobs-to-be-done/
- [D15] S. Heath, Heath 2007, Made to Stick. https://www.npr.org/transcripts/7486659
- [D16] S. Godin, This Is Marketing; minimum viable audience. https://seths.blog/2017/07/in-search-of-the-minimum-viable-audience/
- [D17] S. Sutherland, Alchemy. https://www.penguin.co.uk/books/430379/alchemy-by-rory-sutherland
- [D18] S. Moore, Crossing the Chasm. https://www.everand.com/book/197209100/Crossing-the-Chasm-3rd-Edition

### E. Stage
- [E1] F. Graham 2013, Do Things that Don't Scale. https://www.paulgraham.com/ds.html
- [E2] S. Vohra, How Superhuman Built an Engine to Find Product-Market Fit (Ellis 40% test). https://review.firstround.com/how-superhuman-built-an-engine-to-find-product-market-fit
- [E3] F. Kelly, 1,000 True Fans. https://kk.org/thetechnium/1000-true-fans/

### F. Simulation and prediction
- [F1] S. Argyle et al. 2023. Out of One, Many. Political Analysis 31(3), 337-351. https://arxiv.org/abs/2209.06899
- [F2] S. Park et al. 2024. Generative Agent Simulations of 1,000 People. arXiv 2411.10109 (a later version exists, not checked). https://arxiv.org/abs/2411.10109
- [F3] S. Brand, Israeli, Ngwe. Using GPT (now LLMs) for Market Research. HBS Working Paper 23-062; revised 2026, revision not read. https://papers.ssrn.com/abstract=4395751
- [F4] F. Maier et al. 2025. LLMs Reproduce Human Purchase Intent via Semantic Similarity Elicitation of Likert Ratings. arXiv 2510.08338. https://arxiv.org/html/2510.08338v2
- [F5] S. Hewitt, Ashokkumar, Ghezae, Willer. Predicting Results of Social Science Experiments Using LLMs. https://ai4pb.stanford.edu/projects/predicting-results-of-social-science-experiments-using-large-language-models
- [F6] F. Bisbee et al. 2024. Synthetic Replacements for Human Survey Data? Political Analysis 32(4), 401-416. doi 10.1017/pan.2024.5. https://www.cambridge.org/core/product/B92267DC26195C7F36E63EA04A47D2FE
- [F7] S. Santurkar et al. 2023. Whose Opinions Do Language Models Reflect? ICML. https://proceedings.mlr.press/v202/santurkar23a.html
- [F8] F. Toubia et al. 2025. Digital Twins as Funhouse Mirrors. arXiv 2509.19088. https://arxiv.org/html/2509.19088v4
- [F9] F. Ye, Choudhary, Dasgupta, Dogan 2026. MarketingSynth. arXiv 2612.05544. https://arxiv.org/html/2612.05544v1
- [F10] F. Kaiser et al. 2026. Leaving Insight to Digital Twins? NIM Marketing Intelligence Review 18(1), 48-53. https://reference-global.com/article/10.2478/nimmir-2026-0008?tab=article
- [F11] F. Bhattacharyya et al. 2026. How Well Do Large Language Models Capture Human Personality? arXiv 2606.18263. https://arxiv.org/html/2606.18263
- [F12] F. Bojic et al. 2026. LLM Agents Predict Social Media Reactions but Do Not Outperform Text Classifiers. arXiv 2604.19787. https://arxiv.org/abs/2604.19787
- [F13] S. Sharma et al. 2023. Towards Understanding Sycophancy in Language Models. arXiv 2310.13548. https://arxiv.org/abs/2310.13548v4
- [F14] S. Zheng et al. 2023. Judging LLM-as-a-Judge (position, verbosity, self-enhancement bias). arXiv 2306.05685. https://arxiv.org/abs/2306.05685
- [F15] S. Martin, Hofman, Sharma, Anderson, Watts 2016. Exploring Limits to Prediction in Complex Social Systems. WWW. https://arxiv.org/pdf/1602.01013
- [F16] S. Bakshy, Hofman, Mason, Watts 2011. Everyone's an Influencer. WSDM. https://microsoft.com/en-us/research/wp-content/uploads/2016/02/b_h_m_w_WSDM_11.pdf
- [F17] S. Goel, Anderson, Hofman, Watts 2016. The Structural Virality of Online Diffusion. Management Science 62(1), 180-196. https://5harad.com/papers/twiral.pdf

### G. Benchmarks (all vendor data)
- [G1] F. Socialinsider, video statistics, Jan to Jun 2026, 23.6M videos. https://www.socialinsider.io/blog/social-media-video-statistics/
- [G2] F. Socialinsider, TikTok vs Reels vs Shorts, Jan 2025 to Jun 2026 (internal totals do not fully add up). https://www.socialinsider.io/blog/tiktok-vs-instagram-reels/
- [G3] F. Socialinsider, all-platform benchmarks. Its TikTok and Instagram like and view averages are not mutually consistent, so only X is used here. https://www.socialinsider.io/social-media-benchmarks/all
- [G4] F. Sociality.io, TikTok, Jan to Nov 2026. https://sociality.io/blog/tiktok-benchmarks/
- [G5] F. Revid TikTok index, Nov 2026. https://www.revid.ai/case-studies/tiktok-engagement-benchmarks
- [G6] F. Buffer, State of Social Media Engagement 2026, 52M+ posts. https://buffer.com/resources/state-of-social-media-engagement-2026/
- [G7] F. Metricool, X statistics 2026. https://metricool.com/x-twitter-statistics/
- [G8] F. Sociality.io, YouTube, Jan to Nov 2026. https://sociality.io/blog/youtube-benchmarks/
- [G9] S. Metricool LinkedIn study 2026, 673,658 posts. https://metricool.com/press-release-linkedin-study-2026/
- [G10] F. Quid (Rival IQ), 2026 Social Media Industry Benchmark Report. https://www.quid.com/knowledge-hub/resource-library/blog/2026-social-media-industry-benchmark-report
- [G11] S. Buffer, X Premium analysis, 18.8M posts, Aug 2024 to Aug 2025. https://buffer.com/resources/x-premium-review/
- [G12] F. LinkedIn Ads global benchmarks, undated. https://business.linkedin.com/marketing-solutions/cx/23/11/best-practices-hub/get-more-leads
- [G13] F. First Page Sage, LinkedIn ads conversion rates, Oct 2026. https://firstpagesage.com/seo-blog/linkedin-ads-conversion-rate/
- [G14] S. WordStream by LocaliQ, Facebook ads benchmarks 2025 and 2026 (page refused automated reading; figures from search results). https://www.wordstream.com/blog/facebook-ads-benchmarks-2025 and https://www.wordstream.com/blog/facebook-ads-benchmarks-2026

### Not verified, therefore not used as evidence
- Effect sizes inside van Laer et al. 2014, Eisend 2006 and Adesope and Nesbit 2012: papers confirmed, numbers not readable.
- The original method behind Nelson-Field's 2.5-second threshold.
- Hansen and Wänke 2010 on concreteness and truth: not found in search.
- Gal and Rucker 2018: seen only through papers that cite it.
- Like, comment and share split per view for Reels and LinkedIn video.
- X promoted video click-through rate.
- Look Out (Orlando Wood, second book) and How Brands Grow (Byron Sharp): not opened; ideas represented through B3 to B8 and B10.
