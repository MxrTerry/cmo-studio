// Visual taxonomy: techniques grouped by HOW THEY WORK on a viewer, not by how they look.
// Classic script on purpose: index.html must open with a double click (file://), where ES modules are blocked.
(function (root) {
  const operations = {
    differentiate: { name: 'Differentiate', job: 'Make one thing stand out', head: 'Notice THIS, not that', use: 'The viewer is not looking, or cannot tell you apart', color: '#d1202f' },
    group: { name: 'Group', job: 'Make things belong together', head: 'These are one thing', use: 'The viewer sees pieces and misses the system', color: '#2456c4' },
    sequence: { name: 'Sequence', job: 'Control what comes first, next, last', head: 'First this, then that', use: 'There is a process, a change over time, or a priority', color: '#b08a00' },
    infer: { name: 'Infer', job: 'Leave a gap the viewer closes', head: 'Oh. I get it.', use: 'You want them to feel clever, remember it, and pass it on', color: '#7a2f9c' },
  };
  const domains = {
    feature: 'What the eye measures: colour, light, texture, focus',
    grouping: 'How parts become wholes: proximity, enclosure, continuity',
    space: 'Where things sit: depth, scale, frame, edge',
    social: 'Faces, bodies, gaze: people reading people',
    semantic: 'What things mean, and what happens when meanings touch',
    cultural: 'What the viewer already knows: genres, works, handmade marks',
    time: 'Only possible in motion: rhythm, cuts, common movement',
  };
  // fit: 0-3 for goals. stop = stop the scroll, get = understand, want = desire, trust, keep = remember, share
  // beats: where in the film it earns its place. risk: 1 safe, 2 bold, 3 wild
  // mech = what happens in the viewer. ev = evidence level: strong / moderate / craft
  const T = (id, name, op, domain, also, fit, beats, risk, d) => ({ id, name, op, domain, also, fit, beats, risk, ...d });
  const F = (stop, get, want, trust, keep, share) => ({ stop, get, want, trust, keep, share });

  const techniques = [
    // ---------------------------------------------------------------- DIFFERENTIATE
    T('chiaroscuro', 'Chiaroscuro', 'differentiate', 'feature', ['rimlight', 'delayedreveal'], F(2, 0, 3, 2, 2, 1), ['hook', 'reveal'], 1, {
      mech: 'The eye goes to the strongest light-dark edge. Darkness withholds, so the lit part feels chosen.', when: 'Give an ordinary object weight. Premium, security, craft.',
      params: 'light direction, falloff, how much stays black (aim for 60-80%)', cam: 'Very slow push-in, 3-5% over the shot', snd: 'Low room tone, one soft hit when light lands', avoid: 'Crushed blacks on phones in daylight: keep the subject itself bright.', ref: 'Caravaggio; Karsh portraits', ev: 'craft' }),
    T('complementary', 'Complementary pairing', 'differentiate', 'feature', ['colorblock', 'satblock'], F(3, 0, 2, 0, 2, 1), ['hook', 'cta'], 1, {
      mech: 'Opposite hues push each other, so both look more intense than alone.', when: 'You need to win a crowded feed in one frame.',
      params: 'hue pair, area ratio (use 80/20, never 50/50), one neutral', cam: 'Locked. Let colour do the work', snd: 'One dry percussive hit', avoid: 'Text in one hue on the other: it vibrates and fails contrast.', ref: 'Mid-century travel posters; Loewe campaigns', ev: 'craft' }),
    T('popout', 'Pop-out', 'differentiate', 'feature', ['patternbreak', 'isolation'], F(3, 1, 1, 0, 3, 1), ['hook', 'reveal'], 1, {
      mech: 'One item with a different basic feature is found almost at once, however many others there are.', when: 'Category sameness. "They are all like this. We are not."',
      params: 'grid size, single feature that differs (colour OR shape OR motion)', cam: 'Start wide, end on the odd one out', snd: 'Regular ticks; the odd one gets a different note', avoid: 'Changing two features at once. It makes search harder, not easier.', ref: 'Feature-search experiments (Treisman and Gelade 1980)', ev: 'strong' }),
    T('rimlight', 'Rim light', 'differentiate', 'feature', ['silhouette', 'chiaroscuro'], F(2, 0, 3, 1, 2, 1), ['hook', 'reveal'], 1, {
      mech: 'A thin bright contour separates shape from ground while hiding detail, so shape becomes promise.', when: 'Product tease before the full reveal.',
      params: 'edge width, side, sweep speed', cam: 'Light moves, camera does not', snd: 'Airy riser following the edge', avoid: 'Using it when the shape is not recognisable: then nothing is teased.', ref: 'Car and phone launch teasers', ev: 'craft' }),
    T('satblock', 'Saturation blocking', 'differentiate', 'feature', ['complementary', 'colorblock'], F(3, 0, 1, 0, 2, 2), ['hook', 'tension', 'cta'], 2, {
      mech: 'Flat, fully saturated areas read before any detail does.', when: 'Youthful, loud, or a manifesto. When the category is grey.',
      params: '2-3 flat colours, hard edges, one tiny detail for contrast of scale', cam: 'Hard cuts on the beat, no moves', snd: 'Kick on every colour change', avoid: 'Fast full-frame flashes: stay at or below 3 per second.', ref: 'Kruger-era poster language; riso print', ev: 'craft' }),
    T('silhouette', 'Silhouette', 'differentiate', 'feature', ['rimlight', 'figureground'], F(2, 1, 2, 0, 3, 1), ['hook', 'resolution'], 1, {
      mech: 'Removing inner detail forces recognition by outline, which is faster and lets anyone project themselves in.', when: 'You want "this could be me", or one owned shape.',
      params: 'pose clarity, flat ground colour, one lit accessory', cam: 'Subject crosses frame; camera locked', snd: 'Track with a strong groove', avoid: 'Overlapping limbs: every gap in the outline must be visible.', ref: 'iPod campaign, 2003', ev: 'craft' }),
    T('simultaneous', 'Simultaneous contrast', 'differentiate', 'feature', ['warmcool'], F(1, 2, 0, 1, 2, 2), ['tension', 'proof'], 2, {
      mech: 'The same grey looks lighter on black than on white. Context edits perception.', when: 'Argue that context, not the thing, is the problem.',
      params: 'identical centre, two surrounds, then remove the surrounds', cam: 'Slide the grounds away to prove they match', snd: 'Silence at the moment of proof', avoid: 'Skipping the proof. Without it nobody believes the trick.', ref: 'Josef Albers, Interaction of Color', ev: 'strong' }),
    T('textureflat', 'Texture against flat', 'differentiate', 'feature', ['facture'], F(1, 0, 2, 2, 1, 0), ['proof', 'resolution'], 1, {
      mech: 'A detailed surface on an empty one feels touchable; the flat area makes the detail audible.', when: 'Craft, materials, handmade versus generic.',
      params: 'density of detail, share of empty area (70%+)', cam: 'Macro drift across the detail', snd: 'Close foley: paper, cloth, click', avoid: 'Texture everywhere. Then it is only noise.', ref: 'Kenya Hara for Muji', ev: 'craft' }),
    T('warmcool', 'Warm and cool split', 'differentiate', 'feature', ['complementary', 'converge'], F(1, 2, 2, 0, 1, 0), ['tension', 'reveal'], 1, {
      mech: 'Colour temperature separates two states or places without a single word.', when: 'Before and after. Two teams, two lives.',
      params: 'split line, temperatures, which side grows', cam: 'Split line travels across frame', snd: 'Two ambiences, crossfaded by the line', avoid: 'Teal and orange over everything. Use it only where two things are compared.', ref: 'Night exteriors with lit windows', ev: 'craft' }),
    T('isolation', 'Isolation in void', 'differentiate', 'grouping', ['center', 'popout'], F(2, 2, 2, 2, 3, 0), ['hook', 'reveal', 'cta'], 1, {
      mech: 'Nothing competes, so size stops mattering. Emptiness reads as confidence.', when: 'One claim, one number, one object. After a dense passage.',
      params: 'subject under 8% of the frame, dead space, stillness', cam: 'None, or imperceptible drift', snd: 'Cut the music. Room tone only', avoid: 'Using it first and last and in the middle. It works by contrast with density.', ref: 'Volkswagen "Think Small", DDB, 1959', ev: 'moderate' }),
    T('scale', 'Scale disparity', 'differentiate', 'space', ['forcedpersp', 'caricature'], F(3, 1, 2, 0, 2, 2), ['hook', 'tension'], 2, {
      mech: 'We judge size by neighbours. An impossible ratio is a small shock and a clear hierarchy.', when: 'Big problem, small person. Or tiny product, huge effect.',
      params: 'ratio (push to 1:20 or more), who is small', cam: 'Crane up from the small to the huge', snd: 'Small sound, then sub-bass', avoid: 'Timid ratios. 1:3 looks like a mistake, 1:20 looks like an idea.', ref: 'TIME covers; giant-object fashion sets', ev: 'craft' }),
    T('focus', 'Selective focus', 'differentiate', 'space', ['isolation', 'gaze'], F(1, 1, 2, 1, 1, 0), ['mechanism', 'proof'], 1, {
      mech: 'Blur removes everything you are not supposed to look at, the way attention does.', when: 'Walk through a dense interface or a crowd, one item at a time.',
      params: 'blur radius, rack time 0.4-0.8 s, number of stops', cam: 'Rack focus, tiny parallax', snd: 'Soft click per rack', avoid: 'More than three racks in a shot.', ref: 'Rack focus in cinema', ev: 'craft' }),
    T('semcontrast', 'Semantic contrast', 'differentiate', 'semantic', ['compound', 'simultaneous'], F(3, 2, 1, 0, 3, 3), ['hook', 'tension'], 2, {
      mech: 'Two things that should not share a frame force a question, and the answer is your message.', when: 'The tension IS the story: soft and hard, old and new, yes and no.',
      params: 'the two poles, how alike their form is, one shared axis', cam: 'Hard cut or split between poles', snd: 'Two sounds that clash, then one resolves', avoid: 'Random oddness. If the pair does not state the claim, it is only weird.', ref: 'WWF "Before it\'s too late"; Esquire covers by George Lois', ev: 'moderate' }),

    // ---------------------------------------------------------------- GROUP
    T('commonregion', 'Common region', 'group', 'grouping', ['proximity', 'frameframe'], F(0, 3, 0, 2, 1, 0), ['mechanism', 'proof'], 1, {
      mech: 'A shared boundary beats distance: whatever is inside the box is one thing.', when: 'Many tools become one product. A bundle, a plan, a team.',
      params: 'boundary shape, order in which items enter', cam: 'Pull back as the boundary closes', snd: 'Loose clicks, then one snap', avoid: 'Boxes inside boxes inside boxes.', ref: 'Palmer 1992, common region', ev: 'strong' }),
    T('continuation', 'Good continuation', 'group', 'grouping', ['leading', 'readingpath'], F(1, 3, 1, 1, 1, 0), ['mechanism', 'reveal'], 1, {
      mech: 'The eye keeps following a smooth path and treats what lies on it as connected.', when: 'A workflow with several steps you want to feel effortless.',
      params: 'curve smoothness, number of stops, line that never breaks across cuts', cam: 'Ride along the line', snd: 'One sustained note with small pings', avoid: 'Sharp corners: each one is a break in the group.', ref: 'Wertheimer 1923', ev: 'strong' }),
    T('symmetry', 'Symmetry', 'group', 'grouping', ['center', 'mirror'], F(1, 1, 2, 3, 2, 0), ['reveal', 'resolution', 'cta'], 1, {
      mech: 'Mirrored halves are read as one object, quickly and with ease. Ease feels like quality.', when: 'Authority, calm, ceremony. The answer after the chaos.',
      params: 'axis, precision, one asymmetry to keep it alive', cam: 'One-point push along the axis', snd: 'Stereo opens to full width', avoid: 'In the hook: symmetry calms, and calm does not stop a thumb.', ref: 'Kubrick one-point frames; Wes Anderson', ev: 'strong' }),
    T('proximity', 'Proximity clustering', 'group', 'grouping', ['commonregion', 'commonfate'], F(0, 3, 0, 1, 1, 0), ['mechanism', 'tension'], 1, {
      mech: 'Near things are one group before we know what they are.', when: 'Mess to order. Segments, teams, data becoming insight.',
      params: 'gap inside versus between (at least 1:3)', cam: 'Top view, items slide', snd: 'Scattered taps gather into a rhythm', avoid: 'Equal gaps. Then there is no group.', ref: 'Wertheimer 1923', ev: 'strong' }),
    T('figureground', 'Figure-ground reversal', 'group', 'grouping', ['silhouette', 'closure'], F(2, 0, 1, 0, 3, 3), ['hook', 'reveal'], 3, {
      mech: 'The edge can belong to either side. The flip is a small discovery that people like to show others.', when: 'Two readings, one shape: your promise hidden in their problem.',
      params: 'shared contour, two flat colours, moment of the flip', cam: 'Swap the colours, not the position', snd: 'Reverse a sound at the flip', avoid: 'A second image nobody finds. Test it on three people.', ref: 'Rubin\'s vase; WWF panda', ev: 'moderate' }),
    T('colorblock', 'Colour linking', 'group', 'feature', ['complementary', 'popout'], F(1, 3, 1, 1, 3, 0), ['mechanism', 'proof', 'cta'], 1, {
      mech: 'Things that share a colour are one family, even far apart in space or time.', when: 'Own a colour. Tie product, button and result together.',
      params: 'one hue reserved for one meaning in the whole film', cam: 'Cut between places, the colour stays', snd: 'The same chime each time it appears', avoid: 'Using the reserved hue once for something else.', ref: 'Similarity principle; brand colour ownership', ev: 'strong' }),
    T('faceschema', 'Face schema', 'group', 'social', ['anthropo', 'gaze'], F(3, 0, 1, 1, 2, 3), ['hook', 'resolution'], 2, {
      mech: 'Two dots and a line become a face, and faces take priority.', when: 'Give a tool a mood. Friendly category entry.',
      params: 'two marks and one line, expression change', cam: 'Pull back until the parts become a face', snd: 'A tiny vocal-like blip', avoid: 'Serious topics such as money lost, health, security.', ref: 'Pareidolia; IBM and Lego style visual puns', ev: 'strong' }),
    T('anthropo', 'Anthropomorphism', 'group', 'social', ['faceschema', 'bodyvector'], F(2, 1, 2, 1, 3, 2), ['hook', 'tension', 'resolution'], 2, {
      mech: 'Human-like movement makes us read intention, and intention makes a story.', when: 'Product-only films that need a hero with a want and an obstacle.',
      params: 'want, obstacle, hesitation before action', cam: 'Eye level with the object', snd: 'Foley as voice: hops, sighs, stops', avoid: 'Eyes and arms on everything. Motion alone is enough.', ref: 'Pixar\'s Luxo Jr.; Heider and Simmel 1944', ev: 'moderate' }),
    T('compound', 'Semantic compounding', 'group', 'semantic', ['semcontrast', 'formsub'], F(2, 2, 1, 0, 3, 3), ['reveal', 'mechanism'], 2, {
      mech: 'Two known things side by side make a third meaning that neither has.', when: '"X plus Y equals us." New categories need this.',
      params: 'two familiar items, equal weight, the merge moment', cam: 'Both enter from opposite sides and meet', snd: 'Two notes become a chord', avoid: 'Two unfamiliar items: there is nothing to combine.', ref: 'Kuleshov effect; Saul Bass titles', ev: 'moderate' }),

    // ---------------------------------------------------------------- SEQUENCE
    T('sizehier', 'Size hierarchy', 'sequence', 'feature', ['scale', 'readingpath'], F(2, 3, 0, 2, 2, 0), ['hook', 'proof', 'cta'], 1, {
      mech: 'Biggest is read first. Size is the order of the sentence.', when: 'A number that matters. Any frame with more than one message.',
      params: 'three levels at most, each at least 2.5 times the next', cam: 'Punch in level by level', snd: 'Hit weight follows size', avoid: 'Two things of nearly equal size.', ref: 'Swiss typography; newspaper front pages', ev: 'moderate' }),
    T('center', 'Center placement', 'sequence', 'space', ['isolation', 'symmetry'], F(1, 2, 1, 2, 1, 0), ['reveal', 'cta', 'proof'], 1, {
      mech: 'Eyes return to the centre at each cut, so centred content is seen with no search.', when: 'Fast cutting. Keep the subject at one point and cut as fast as you like.',
      params: 'fixed anchor point across cuts', cam: 'Locked anchor, world changes around it', snd: 'Steady pulse', avoid: 'Every shot of a slow film centred: it becomes a slideshow.', ref: 'Centre bias in scene viewing; "Mad Max: Fury Road" centre framing', ev: 'moderate' }),
    T('temporal', 'Temporal synthesis', 'sequence', 'time', ['matchcut', 'loop'], F(2, 3, 1, 1, 2, 1), ['mechanism', 'proof'], 2, {
      mech: 'Several moments in one frame turn time into something you can compare.', when: 'Show progress or speed without waiting for it.',
      params: 'number of ghosts (4-7), spacing equals speed', cam: 'Locked, stamps accumulate', snd: 'Repeated sample, rising pitch', avoid: 'Unequal exposure: the last state must be the brightest.', ref: 'Marey and Muybridge; Balla', ev: 'craft' }),
    T('leading', 'Leading lines', 'sequence', 'space', ['continuation', 'gaze'], F(1, 1, 2, 0, 1, 0), ['hook', 'reveal'], 1, {
      mech: 'Converging lines point, and we look where they point.', when: 'Arrive at the product. Create depth on a flat screen.',
      params: 'vanishing point equals subject, line count, speed', cam: 'Dolly to the vanishing point', snd: 'Doppler rush, sudden stop', avoid: 'Lines that leave the frame at the headline.', ref: 'Tarkovsky corridors; road movies', ev: 'craft' }),
    T('frameframe', 'Frame within a frame', 'sequence', 'space', ['commonregion', 'mirror'], F(1, 1, 2, 1, 2, 0), ['hook', 'reveal', 'resolution'], 1, {
      mech: 'A window says "look in here" and makes us observers with a point of view.', when: 'Enter a world: from desk to screen, from screen to product.',
      params: 'frame shape, depth layers, passing through', cam: 'Push through the frame', snd: 'Muffled outside, full inside', avoid: 'More than three nested frames.', ref: 'The Searchers doorway; Rear Window', ev: 'craft' }),
    T('bodyvector', 'Body vector', 'sequence', 'social', ['gaze', 'leading'], F(2, 1, 2, 0, 1, 0), ['hook', 'mechanism'], 1, {
      mech: 'A leaning, running or pointing body implies where it will be next.', when: 'Momentum. The user moving toward the outcome.',
      params: 'lean angle, empty space ahead', cam: 'Track slightly behind the subject', snd: 'Footsteps lock to the tempo', avoid: 'Vector pointing out of frame on the last shot.', ref: 'Futurist sculpture; Nike running films', ev: 'craft' }),
    T('gaze', 'Gaze cue', 'sequence', 'social', ['bodyvector', 'faceschema'], F(2, 2, 1, 2, 2, 0), ['hook', 'proof', 'cta'], 1, {
      mech: 'We look where others look. In eye-tracking on banners, a face turned to the text moved attention to it.', when: 'You have a face and a message in one frame.',
      params: 'direction, target distance, look first and text second', cam: 'Follow the look with a pan', snd: 'Tiny pause before the target appears', avoid: 'Looking into the lens when the text is the message.', ref: 'Sajjacholapunt and Ball 2014; Palcu et al. 2017', ev: 'moderate' }),
    T('readingpath', 'Reading path', 'sequence', 'cultural', ['continuation', 'sizehier'], F(0, 3, 0, 1, 1, 0), ['mechanism', 'tension'], 1, {
      mech: 'We scan the way we read. Put the argument on that route. Mirror it for right-to-left languages.', when: 'List, checklist, comparison, three steps.',
      params: 'Z or F path, stops, dwell of 0.3 s per word', cam: 'Slide along the path', snd: 'Typewriter or tick per stop', avoid: 'Fighting the direction of the viewer\'s language.', ref: 'Reading-direction research', ev: 'moderate' }),

    // ---------------------------------------------------------------- INFER
    T('closure', 'Closure', 'infer', 'grouping', ['occlusion', 'figureground'], F(2, 1, 1, 0, 3, 2), ['hook', 'reveal'], 2, {
      mech: 'Given a broken outline, the mind draws the rest and feels the shape is its own.', when: 'Logo reveal. "You already know what this is."',
      params: 'how much is missing (30-50%), when the gap closes', cam: 'Still, gaps close late', snd: 'A melody that stops one note early, then lands', avoid: 'Removing the parts that make it recognisable.', ref: 'Kanizsa figures; WWF panda', ev: 'strong' }),
    T('patternbreak', 'Pattern break', 'infer', 'grouping', ['popout', 'rhythmbreak'], F(3, 1, 0, 0, 3, 2), ['hook', 'tension', 'reveal'], 2, {
      mech: 'Three repeats build a prediction. The fourth breaks it, and the error is remembered.', when: 'Say "until now" without saying it.',
      params: 'repeats before the break (3-5), size of the break', cam: 'Identical framing until the break', snd: 'Loop, then a missing beat', avoid: 'Breaking before the pattern is learned.', ref: 'Von Restorff effect; comic rule of three', ev: 'strong' }),
    T('forcedpersp', 'Forced perspective', 'infer', 'space', ['scale', 'occlusion'], F(3, 0, 1, 0, 2, 3), ['hook'], 3, {
      mech: 'Two distances read as one plane, and the brain catches its own mistake.', when: 'Playful personal brand, travel, retail.',
      params: 'alignment point, moment the camera moves and reveals the trick', cam: 'Hold aligned, then orbit to expose it', snd: 'Straight-faced music, then a slip', avoid: 'Never revealing the trick in video: motion is your advantage over print.', ref: 'Gondry in-camera tricks', ev: 'craft' }),
    T('occlusion', 'Occlusion', 'infer', 'space', ['crop', 'closure'], F(2, 0, 2, 0, 2, 1), ['hook', 'tension'], 1, {
      mech: 'What is covered still exists for us, and we want to see it.', when: 'Tease. Secrets. "There is something behind this."',
      params: 'what stays visible (one telling part), who uncovers it', cam: 'Slide past the obstacle', snd: 'Muffled source behind the object', avoid: 'Covering without a clue.', ref: 'Magritte; amodal completion', ev: 'strong' }),
    T('crop', 'Crop at the edge', 'infer', 'space', ['occlusion', 'scale'], F(2, 0, 2, 0, 2, 1), ['hook', 'proof', 'cta'], 1, {
      mech: 'The frame cuts, the mind continues past it. The thing feels larger than the screen.', when: 'A shape already known: you can show 30% of it.',
      params: 'share visible, which edge, how iconic the shape is', cam: 'Slide in from the edge and stop early', snd: 'Heavy stop', avoid: 'Cropping something nobody knows yet.', ref: 'McDonald\'s "Follow the Arches"', ev: 'craft' }),
    T('caricature', 'Caricatural exaggeration', 'infer', 'social', ['scale', 'anthropo'], F(3, 2, 0, 0, 3, 3), ['hook', 'tension'], 2, {
      mech: 'Push the one feature that matters past reality and it is understood faster than the truth.', when: 'Make a boring pain visible and funny.',
      params: 'one feature only, growth curve, point of absurdity', cam: 'Pull back to fit the growing thing', snd: 'Stretching sound, pop at the limit', avoid: 'Exaggerating the product\'s benefit: that is a misleading claim. Exaggerate the problem.', ref: 'Gillray; JBL noise-cancelling prints', ev: 'moderate' }),
    T('metaphor', 'Contextual metaphor', 'infer', 'semantic', ['formsub', 'semcontrast'], F(2, 2, 2, 1, 3, 3), ['tension', 'reveal', 'mechanism'], 2, {
      mech: 'Put a thing in another thing\'s place. The viewer transfers the meaning and owns the conclusion.', when: 'Abstract products: security, data, finance, AI.',
      params: 'source world, one shared property, no caption that explains it', cam: 'Reveal the context late', snd: 'Sound of the borrowed world', avoid: 'Rockets, chess, lightbulbs, icebergs: used up.', ref: 'Absolut "Perfection"; Forceville on pictorial metaphor', ev: 'moderate' }),
    T('formsub', 'Form substitution', 'infer', 'semantic', ['metaphor', 'compound'], F(3, 1, 1, 0, 3, 3), ['hook', 'reveal'], 3, {
      mech: 'One part is swapped for another of the same shape. Same form, new meaning.', when: 'Your product shape rhymes with something loaded.',
      params: 'shared outline, exact alignment, speed of the swap', cam: 'Match cut on the shared form', snd: 'First sound finishes as the second', avoid: 'Needing a caption to notice the swap.', ref: 'Shigeo Fukuda; Noma Bar', ev: 'moderate' }),
    T('genre', 'Genre quotation', 'infer', 'cultural', ['visualquote', 'metaphor'], F(2, 1, 2, 0, 2, 3), ['hook', 'tension'], 2, {
      mech: 'Three cues and the viewer loads the whole genre: heist, nature film, courtroom.', when: 'Borrow stakes for a boring task. Invoice as heist film.',
      params: 'genre code (light, type, sound), subject, period', cam: 'The moves of that genre, played straight', snd: 'That genre\'s sound world', avoid: 'Winking. The joke dies if the film knows it is funny too early.', ref: 'Get a Mac; trailer parodies', ev: 'craft' }),
    T('visualquote', 'Visual quotation', 'infer', 'cultural', ['genre'], F(2, 0, 1, 0, 2, 3), ['hook', 'reveal'], 3, {
      mech: 'Recognising a known image pays the viewer with membership.', when: 'Culture-literate audiences. "Culture decodes" episodes.',
      params: 'source in the public domain, one change that makes the point', cam: 'Hold like a painting, then something moves', snd: 'Gallery silence', avoid: 'Works still in copyright, and living people. Use public-domain art, credit it.', ref: 'Hokusai, Vermeer, Seurat remixes', ev: 'craft' }),
    T('facture', 'Visible facture', 'infer', 'cultural', ['textureflat'], F(1, 0, 2, 3, 2, 1), ['hook', 'resolution'], 1, {
      mech: 'Traces of the hand say a person was here and cared.', when: 'Trust in an AI-saturated feed. Founder voice.',
      params: 'pencil, tape, jitter at 8-12 drawings per second, mistakes left in', cam: 'Slight handheld', snd: 'Pencil, scissors, breath', avoid: 'Fake scratches over clean vector art.', ref: 'Paula Scher maps; boiling-line animation', ev: 'craft' }),

    // ---------------------------------------------------------------- MOTION-ONLY: what a still taxonomy cannot hold
    T('commonfate', 'Common fate', 'group', 'time', ['proximity', 'converge'], F(2, 3, 1, 1, 2, 0), ['mechanism', 'reveal'], 1, {
      mech: 'Things that move together belong together, even if scattered.', when: 'Alignment: a team, a dataset, a market turning.',
      params: 'random motion first, then one shared direction', cam: 'Top view', snd: 'Noise that locks into a beat', avoid: 'Everything moving from the first frame.', ref: 'Wertheimer 1923; flocks', ev: 'strong' }),
    T('converge', 'Converging timelines', 'group', 'time', ['warmcool', 'commonfate'], F(2, 2, 2, 1, 3, 2), ['tension', 'reveal', 'resolution'], 2, {
      mech: 'Parallel strands make the viewer ask how they connect. The join pays off all of them at once.', when: 'Several people, one product. Or past, present and future of one person.',
      params: '3 strands, a shared object or gesture, strands get shorter toward the join', cam: 'Panels with one shared horizon line; borders dissolve at the join', snd: 'Three layers, separate, then in unison', avoid: 'Strands that differ only in place. Each needs its own want.', ref: 'Dunkirk; see directors-and-camera.md section 8', ev: 'craft' }),
    T('matchcut', 'Match cut', 'sequence', 'time', ['formsub', 'temporal'], F(2, 1, 1, 0, 3, 2), ['tension', 'mechanism', 'reveal'], 2, {
      mech: 'Shape and position survive the cut, so the mind joins two worlds and says "same".', when: 'Old way to new way. Problem to product with no explanation.',
      params: 'position, scale and speed equal across the cut to within 2%', cam: 'Same motion carries over the cut', snd: 'One sound spans the cut', avoid: 'Matching form only. Match motion too.', ref: '2001: bone to satellite; Satoshi Kon', ev: 'craft' }),
    T('rhythmbreak', 'Rhythm break', 'differentiate', 'time', ['patternbreak', 'isolation'], F(3, 1, 1, 0, 3, 0), ['reveal', 'tension'], 1, {
      mech: 'After fast cuts, a held still frame is the loudest thing in the film.', when: 'Just before the one sentence that must land.',
      params: 'five or more fast cuts, then 1-1.5 s of stillness and silence', cam: 'Everything stops', snd: 'Hard cut to silence, 0.5-0.8 s', avoid: 'Two of these in one film.', ref: 'Apple "Don\'t Blink"; the drop', ev: 'moderate' }),
    T('delayedreveal', 'Delayed reveal', 'infer', 'time', ['occlusion', 'chiaroscuro'], F(3, 1, 2, 0, 3, 1), ['hook', 'reveal'], 2, {
      mech: 'Start too close to understand. Pulling back answers the question you planted.', when: 'Hooks. "What am I looking at?"',
      params: 'start scale (10 times or more), seconds of not knowing (1-2.5)', cam: 'Pull out, accelerate, settle', snd: 'Texture sound first, place second', avoid: 'Waiting beyond 3 s on a feed.', ref: 'Eames, Powers of Ten', ev: 'moderate' }),
    T('mirror', 'Metacognition mirror', 'infer', 'time', ['frameframe', 'symmetry'], F(3, 1, 1, 1, 3, 3), ['hook', 'resolution'], 3, {
      mech: 'The film describes what the viewer is doing right now. Attention turns on itself.', when: 'Personal brand, thought leadership, any film about attention or choice.',
      params: 'a true statement about this second, a frame that contains itself', cam: 'Endless zoom into its own frame', snd: 'Their own scroll, tap, breath', avoid: 'Guessing private facts about the viewer. State only what is certain.', ref: 'Self-aware ads; see directors-and-camera.md section 9', ev: 'moderate' }),
    T('loop', 'Seamless loop', 'sequence', 'time', ['temporal', 'readingpath'], F(1, 1, 1, 0, 2, 2), ['resolution', 'cta'], 1, {
      mech: 'The end is the start, so a second view happens before anyone decides to leave.', when: 'Shorts, Reels, TikTok under 20 s.',
      params: 'last frame equals first frame, sentence that completes itself', cam: 'End position equals start position', snd: 'Loop point on the bar line', avoid: 'Looping an ad whose job is a click.', ref: 'Short-form native craft', ev: 'craft' }),
  ];
  root.VM_TAXONOMY = { operations, domains, techniques, byId: Object.fromEntries(techniques.map(t => [t.id, t])) };
})(typeof window !== 'undefined' ? window : globalThis);
