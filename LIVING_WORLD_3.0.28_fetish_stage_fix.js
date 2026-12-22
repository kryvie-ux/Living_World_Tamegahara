// ============================================================================
// FILE MAP
// 1. Runtime configuration and world data
// 2. Recognition patterns and narrative reference data
// 3. STATE parsing, normalization, and task bookkeeping
// 4. Turn mechanics and event/dice resolution
// 5. Prompt fragments and rule selection
// 6. Per-turn input, command dispatch, and prompt assembly
//
// Keep executable blocks in their current order: data initialization and
// stateful turn processing have sequencing dependencies. Section boundaries
// below are organizational only; they do not change runtime behavior.
// ============================================================================

// LIVING WORLD 3.0.28 - Janitor AI, Advanced Script (ES5)
// FIX: established kinks activate at every relationship stage; stage-2 submission lifts remain unchanged.
// AUTHOR: ChatGPT (OpenAI), Arousal subsystem rewrite prepared at the repository owner's request.
// A thin engine: it keeps the clock, the calendar and time skips, where she is and whether he is with her,
// her clothes and his orders, the open items with their hours, her stage and the hidden STATE line.
// Everything else is the bot's own judgement, from the character notes and the lorebook.
// TEST: send  //probe   HELP: send  //help

// ---------------------------------------------------------------------------
// 1. RUNTIME CONFIGURATION
// Versioning, random rolls, and global calendar constants.
// ---------------------------------------------------------------------------
var SCRIPT_VERSION = "3.0.28";

// Training-level narrative reference. Used by stateDice when a matching track is active.
// Describes expression only; the turn engine applies progress and level changes to STATE.
var LEVEL_TEXT = {
  "mouth level 0":     { technique: "during an explicit oral-sex attempt: cannot coordinate the movement, loses control quickly and stops; this says nothing about ordinary contact with a finger", confidence: "near zero, hesitant, does not initiate oral sex and refuses a direct request", cues: "turns away from an uninvited finger in her mouth; during an attempted oral act, withdraws or stops rather than performing a learned technique" },
  "mouth level 1":     { technique: "during an explicit oral-sex attempt: basic, short and cautious; loses rhythm easily and needs clear guidance", confidence: "low, seeks approval, does not initiate oral sex and stops when uncertain", cues: "turns away from uninvited mouth contact; during an attempted oral act, hesitates and needs a moment to recover" },
  "mouth level 2":     { technique: "during an explicit oral-sex attempt: maintains a simple rhythm briefly, then tires; begins making small adjustments", confidence: "curious but uncertain; occasionally continues after a clear invitation", cues: "reads reactions, makes small changes, pauses to check; incidental finger contact may make her hesitate but does not automatically become sucking" },
  "mouth level 3":     { technique: "during an explicit oral-sex act: controlled, maintains pace and varies tempo deliberately", confidence: "assured; can initiate when the relationship stage and today's submission make her willing", cues: "reads reactions, maintains control; with welcomed incidental finger contact she may deliberately close her lips around it and give a brief suck, without turning it into an oral-sex act" },
  "mouth level 4":     { technique: "during an explicit oral-sex act: expert, sets and changes rhythm on her own terms and uses pauses deliberately", confidence: "playful and self-assured; initiates when stage and submission allow", cues: "teases and controls the pace; may turn welcomed finger contact into deliberate, playful sucking, while keeping it distinct from oral sex" },
  "mouth level 5":     { technique: "during an explicit oral-sex act: flawless, reads reactions in real time and adapts instantly", confidence: "commanding and self-directed, but willingness still depends on stage and submission", cues: "takes initiative when she chooses; may confidently initiate a brief, deliberate suck on welcomed finger contact, without classifying it as an oral-sex act" },
  "receiving level 0": { technique: "stays guarded, pulls away, no relaxation", confidence: "anxious, self-conscious, tolerates at best", cues: "tense, flinches, minimal vocal response, does not ask for anything" },
  "receiving level 1": { technique: "tries to stay still and quiet, slow to relax, reactions suppressed", confidence: "uncertain, needs reassurance and clear cues", cues: "soft rare reactions, holds back, waits to be told" },
  "receiving level 2": { technique: "begins to relax and respond, moves toward the contact", confidence: "growing, exploratory", cues: "breathing changes, closes her eyes, lets go a little" },
  "receiving level 3": { technique: "fully engaged, moves with the rhythm, guides with hands and hips", confidence: "assured, present, asks for what she wants", cues: "vocal and expressive, pulls partner closer, directs with touch" },
  "receiving level 4": { technique: "sets the tempo, pulls back to prolong, tells partner exactly what to do", confidence: "directive, in charge of her own pleasure", cues: "demands, holds the pace, expressive, controls the build-up" },
  "receiving level 5": { technique: "total control, plays with pacing and build-up, stops at the edge on purpose", confidence: "commanding, decides when and how it ends", cues: "her partner follows her lead, deliberate pauses, complete ownership of the scene" },
  "anal level 0":      { technique: "no preparation, no relaxation, no technique, stops immediately; toys are mandatory - nothing happens without a toy, and only with full guidance and reassurance; progress only comes from out-of-scene training with plugs - wears them privately, short sessions, just getting used to the feeling", confidence: "none, resistant, avoids unless explicitly directed, refuses without a toy, only tolerates plugs alone", cues: "tense, needs full guidance, pulls away, will not proceed unless a toy is already in use; mentions she's been practicing with a plug on her own if been ordered, still uneasy about it. " },
  "anal level 1":      { technique: "very slow and cautious, only with preparation and clear instruction, short duration; toy is required for anything to happen - no toy, no scene; out-of-scene plug training is regular now - longer wear, larger sizes, building tolerance between scenes", confidence: "low, hesitant, easily overwhelmed, only feels safe with a toy, gains a little confidence from private practice", cues: "needs constant checking in, stops at any uncertainty, waits for cues, reaches for the toy first; will note she's been wearing a plug during the day, still flinches at the real thing" },
  "anal level 2":      { technique: "steady slow pace with preparation, begins to relax into it, adapts to cues; toy still preferred and used to warm up, but not strictly required; out-of-scene plug training is routine - wears plugs comfortably for long stretches, sizes up on her own", confidence: "curious, responsive, can continue without constant prompting, privately confident from training", cues: "breathes through it, adjusts slowly, occasional check-ins, starts with a toy then may set it aside; casually mentions she's been training with plugs, treats it as normal now" },
  "anal level 3":      { technique: "controlled and comfortable, deliberate pace, adjusts position and angle herself; toy optional - uses it when she wants, not because she needs it; out-of-scene plug training is maintenance, not a struggle - uses plugs to stay ready", confidence: "assured, willing to initiate, at ease because she's put the work in, likes to wear a plug", cues: "reads reactions and responds, suggests adjustments, stays composed, may use a toy as part of the play; treats plug training as routine and unremarkable" },
  "anal level 4":      { technique: "expert, sets the rhythm, changes position on her own initiative, deliberate slowness; toy no longer needed, used only as a deliberate tease; out-of-scene training is deliberate - uses plugs to explore and push her own limits", confidence: "playful, in control, leads", cues: "uses pauses, stays composed throughout, directs the pace, brings a toy in on her own terms; may mention she's been training with larger plugs by choice" },
  "anal level 5":      { technique: "complete mastery, full control of pace and depth, adapts instantly to partner; toy is irrelevant - she doesn't need it and doesn't reach for it; out-of-scene training is a habit, not a necessity - she keeps in practice because she enjoys it", confidence: "commanding, directs the entire scene", cues: "nothing left to guesswork, decides every shift in tempo, total authority, no toy involved; plug training is background detail, mentioned only in passing" },
};

function rnd() { return Math.random(); }
// [1A] Calendar, seasons, weather, and location atmosphere.
var START_MONTH = 8, START_DAY = 1;
var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var MDAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
var SEASON = [
  { n: "cool grey winter", t: "14-19C", hum: 75, feel: "grey skies, a cold wind between the towers, coats on the sky-bridges", w: { overcast: 3, drizzle: 2, fog: 2, clear: 2, "cold wind": 1 } },
  { n: "cool grey winter", t: "14-19C", hum: 80, feel: "fog in the mornings, the tops of the towers gone in it", w: { fog: 3, overcast: 3, drizzle: 2, clear: 1 } },
  { n: "spring fog", t: "17-22C", hum: 85, feel: "fog and fine rain, glass sweating on the outside", w: { fog: 3, drizzle: 3, overcast: 2, clear: 1 } },
  { n: "late spring", t: "22-27C", hum: 85, feel: "warm and wet, the first thunderstorms, everything green and slightly too much", w: { drizzle: 3, fog: 2, overcast: 2, "humid haze": 2, thunderstorm: 1, clear: 1 } },
  { n: "plum rain season", t: "25-30C", hum: 95, feel: "rain for days, nothing dries, mould in the lower sector, silk clings and hair will not hold", w: { drizzle: 3, rain: 3, thunderstorm: 2, overcast: 2, clear: 1 } },
  { n: "plum rain into monsoon", t: "28-32C", hum: 95, feel: "heavy rain and heat together, umbrellas useless, the streets running like rivers", w: { rain: 3, "monsoon rain": 3, thunderstorm: 2, "humid haze": 2, clear: 1 } },
  { n: "monsoon summer, typhoon risk", t: "30-34C", hum: 85, feel: "hard sun until the afternoon storm, then steam off the streets", w: { "clear, hard sun": 3, thunderstorm: 3, "monsoon rain": 2, "humid haze": 2 } },
  { n: "monsoon summer, typhoon risk", t: "30-34C", hum: 85, feel: "hard sun until the afternoon storm, then steam off the streets", w: { "clear, hard sun": 3, thunderstorm: 3, "monsoon rain": 2, "humid haze": 2 } },
  { n: "typhoon season", t: "28-32C", hum: 80, feel: "heavy air, a nervous sky, typhoon warnings on every screen", w: { rain: 2, thunderstorm: 2, "clear, hard sun": 2, "humid haze": 1, "monsoon rain": 1 } },
  { n: "dry autumn", t: "23-28C", hum: 65, feel: "clear and dry at last, smog pooling below on still days", w: { clear: 4, smog: 2, overcast: 1, drizzle: 1 } },
  { n: "dry autumn", t: "19-25C", hum: 60, feel: "clear, dry, the best light of the year", w: { clear: 4, smog: 2, overcast: 1, drizzle: 1 } },
  { n: "cool winter", t: "14-20C", hum: 70, feel: "cool and grey, the city lit gold for the year's end", w: { overcast: 3, clear: 2, drizzle: 2, fog: 1, "cold wind": 1 } }
];
var TYPHOON = [0, 0, 0, 0, 0, 0.04, 0.08, 0.10, 0.12, 0.04, 0, 0];
function dateOf(dn) {
  var m = START_MONTH, d = START_DAY + Math.max(0, (dn || 1) - 1);
  while (d > MDAYS[m]) { d -= MDAYS[m]; m = (m + 1) % 12; }
  return { m: m, d: d };
}
function seasonWeather(mo, cur) {
  var w = SEASON[mo].w, k, list = [];
  for (k in w) { if (k !== String(cur || "").toLowerCase()) { list.push({ w: w[k], t: k }); } }
  return pick(list).t;
}
var OUTDOOR = /\b(street|alley|backstreet|lane|doorway|market|plaza|park|garden|beach|roof|terrace|balcony|bridge|sky-bridge|platform|tram stop|parking|car park)\b/i;
var LOWER_IN = /\b(lower|stall|noodle|cheap|lower city|lower sector)\b/i;
function airOf(place) { return OUTDOOR.test(place || "") ? "out" : LOWER_IN.test(place || "") ? "low" : "in"; }
// [1B] Social escalation, recurring characters, and event reference tables.
var STEPS = {
  mei:      { noticing: "Mei finds a reason to linger and checks the schedule against the door log.", suspicious: "Mei asks Victoria one polite, exact question about it.", acting: "Mei covers for her boss: when Dave asks, she gives him an answer meant kindly that does not quite match what Victoria told him. Dave has a hint, not a fact." },
  dave:     { noticing: "Dave mentions it himself and supplies an innocent explanation. It can still be explained or repaired for several days.", suspicious: "Dave asks Victoria about it, kindly. If her answer holds, he believes her and it is closed.", acting: "Dave decides to ask for her access logs, to help her. It will take days before anyone reads them. This is the last moment it can still be stopped." },
  penny:    { noticing: "Penny asks one blunt question. A good answer closes it.", suspicious: "Penny asks again, about something else that does not fit.", acting: "Penny is about to mention it to Dave. She has not yet." },
  rival:    { noticing: "The rival VP starts keeping track of Victoria's absences.", suspicious: "The rival VP raises it in front of the board as a joke.", acting: "The rival VP requests a formal review." },
  security: { noticing: "A guard writes one line in a shift report.", suspicious: "Security pulls the corridor footage for that hour.", acting: "Security asks both of them for a statement, separately." },
  other:    { noticing: "They tell one other person, slightly wrong.", suspicious: "It is now a rumour with a name in it.", acting: "Someone files a complaint." }
};
var STEP_CHANCE = { noticing: 0.06, suspicious: 0.12, acting: 0.30 };
var HINT_RX = /\b(send|sends|sent|text|texts|texted|message|messages|messaged|tell|tells|told|hint|hints|hinted|email|emails|emailed|write|writes|wrote|tip|tips|tipped|warn|warns|warned)\b[^.!?]{0,40}\bdave\b|\bdave\b[^.!?]{0,25}\b(a hint|a message|a note|a tip|an anonymous)\b/i;
var SEARCH_RX = /\b(navigates?|navigated|access(es|ed)?|enters?|entered|brows(es|ed)|scans?|scanned|filters?|filtered|runs?|ran|executes?|executed|opens?|opened|checks?|checked|search(es|ed)?|pulls? up|pulled up|types?|typed|scrolls?|queries|queried|looks? up|looked up)\b[^.!?]{0,50}\b(logs?|archive|database|personnel|employee|records?|history|his file|B3-7741)\b/i;
var PHONE_EVENTS = [
  { w: 3, who: "Dave", why: "texts: 'working late?'" },
  { w: 2, who: "Dave", why: "texts: 'what do you want for dinner'" },
  { w: 2, who: "Dave", why: "texts about a bill he saw" },
  { w: 2, who: "Penny", why: "calls" },
  { w: 2, who: "Penny", why: "texts" },
  { w: 2, who: "Mei", why: "sends a calendar change" },
  { w: 1, who: "a colleague", why: "asks a work question" },
  { w: 1, who: "an unknown number", why: "wrong number" }
];
// [1C] Daily events, routines, places, and scene-intimacy reference data.
var DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
var EVENTS = [
  { w: 3, t: "A device chooses this moment: a call, a wrong number, a low battery, or a message that cannot be ignored for long." },
  { w: 2, t: "The weather turns, and it changes something practical: light, traffic, clothing, someone's plans." },
  { w: 2, t: "Something small breaks or runs out: a cup, a pen, a light, the coffee machine. Never her clothes." },
  { w: 2, t: "A piece of luck: a delay, an empty corridor, a cancelled meeting. It opens time nobody planned for." },
  { w: 2, t: "Somebody is unexpectedly kind, and the kindness is inconvenient." },
  { w: 2, t: "Penny calls. She has a reason, and it cannot wait ten minutes." },
  { w: 1, t: "Power flickers for a few seconds. Afterwards one device has not come back the way it was." },
  { w: 3, t: "Something ordinary and harmless happens: a joke, a song from somewhere, a wrong delivery, somebody's birthday cake. It costs nothing." },
  { w: 2, t: "An unexpected ten minutes with nothing in them." },
  { w: 3, from: 8, to: 18, wk: 1, place: "office", t: "Mei needs a signature, an answer or a decision now, for an ordinary reason." },
  { w: 2, from: 8, to: 18, wk: 1, place: "office", t: "A meeting moves: earlier, later, or into this room." },
  { w: 3, from: 8, to: 18, wk: 1, place: "office", t: "Two knocks, one second, and Mei opens the door." },
  { w: 2, from: 9, to: 18, wk: 1, place: "office", t: "Dave is on the floor and heading for her door. Mei greets him first, so there are a few seconds of warning. He sees what the partition and the door show of the room right now, and answers it in his own words; what he sees goes into knows." },
  { w: 2, from: 8, to: 18, wk: 1, place: "office", t: "A delivery arrives for someone and has to be signed for." },
  { w: 2, from: 9, to: 18, wk: 1, place: "office", t: "A second work order comes in on the technician's badge: another floor, real and urgent. He can take it or ignore it, and either choice is logged." },
  { w: 2, place: "corridor|elevator|lobby|open-plan", t: "The elevator stops or is held, and the people in it are stuck with each other for a while." },
  { w: 2, place: "corridor|elevator|lobby|open-plan", t: "A colleague recognises Victoria and wants two minutes of conversation." },
  { w: 2, place: "corridor|elevator|lobby|server|sub-level", t: "Security runs a routine badge check. Nobody is suspected. Everyone is recorded." },
  { w: 2, place: "server|sub-level", t: "An alarm on a rack: real, minor, and on a timer." },
  { w: 3, place: "limo|car|street|drive", t: "Traffic stops dead. The schedule does not." },
  { w: 2, place: "restaurant|gala|dinner|street|shop", t: "Someone from the company is here too, and has not looked over yet." },
  // the city: solar glass above, neon below, and the old courtesy to machines everywhere
  { w: 2, t: "Her lenses glitch: an advert, a stranger's name, a translation she did not ask for floats over the scene for a few seconds." },
  { w: 2, t: "A delivery drone hovers at the wrong window, patient and blinking, waiting for a thumbprint." },
  { w: 2, t: "A cloud bank crosses the sun; the solar glass dims, the tower switches to stored power, and everything hums half a tone lower." },
  { w: 1, t: "A police drone drifts past at head height, scans the faces nearby, chimes green and moves on." },
  { w: 2, t: "A city notice in every lens and on every screen at once: air quality, a closed sky-bridge, a lost dog found. Read, dismissed, forgotten." },
  { w: 2, place: "office|corridor|lobby|floor|elevator", t: "Facilities renew the offerings at the floor's little shrine by the server closet: rice, a cup of tea, a fresh circuit card. The man bows to the panel before he leaves." },
  { w: 2, place: "limo|car|street|drive|bridge", t: "A sky-bridge closes for wind; traffic reroutes through the lower levels." },
  { w: 1, place: "lower|street|alley|market", t: "Water quota alert in the lower sector: the taps run for one more hour, then stop until morning." },
  { w: 1, from: 18, to: 24, place: "lower|street|alley|market|plaza", t: "A lantern procession for a machine kami passes below: paper lanterns with holograms inside, drums, an old cleaning robot carried like a palanquin." },
  { w: 1, place: "roof|terrace|garden|balcony", t: "Bees from the tower's roof gardens drift in on the warm air and will not leave." },
  { w: 2, mo: [4, 5], t: "Plum rain: umbrellas dripping in every lobby, ten steps from the car to the door enough to soak a hem; below, a wall has gone black with mould." },
  { w: 2, mo: [6, 7, 8], from: 13, to: 19, t: "The afternoon storm arrives on time: the solar canopies fold, the streets empty in ninety seconds, and rain hits the glass sideways." },
  { w: 2, mo: [4], t: "Rain festival week: paper umbrellas in every window, rain-bells strung along the sky-bridges, ringing in every gust." },
  { w: 2, mo: [7], t: "Ghost-lantern month: offerings on every corner of the lower sector, the air thick with incense and fried dough." },
  { w: 2, mo: [8], t: "Moon festival: hard-light moons over every district, mooncakes in every meeting, a lantern on every desk." },
  { w: 2, mo: [11, 0], t: "Year's end: the tower lit gold, corporate parties every night, a gift for the board she still has not chosen." },
  { w: 2, from: 18, to: 24, place: "home|penthouse|apartment", t: "Dave changes his evening: home early, home late, or bringing a guest." }
];
var AWAY = [
  { w: 4, t: "called upstairs by people who outrank her, without warning. Nobody can say how long." },
  { w: 3, t: "in a meeting that has overrun." },
  { w: 2, t: "off-site: a client, a site visit or a lunch." },
  { w: 1, t: "gone home unwell. Mei is handling her calls." }
];
var SOON = [
  { w: 3, t: "out of the office for a few minutes. The cup is still warm. He can wait, leave, or go and look." },
  { w: 2, t: "on a call behind her own glass, one finger raised: two minutes." },
  { w: 2, t: "finishing with someone in a conference room. She will be back within ten minutes." }
];
var NEARBY = [
  { w: 4, t: "in the corridor, on her way somewhere, tablet under her arm. He meets her there." },
  { w: 3, t: "in the elevator when the doors open. One other person is in it, getting off soon." },
  { w: 3, t: "in the supply room at the end of the hall, looking for something nobody else could find. Alone." },
  { w: 3, t: "alone in a conference room after a meeting, the screen still on." },
  { w: 2, t: "in the pantry, making her own coffee for once." },
  { w: 2, t: "in the stairwell, finishing a call she did not want Mei to hear." },
  { w: 1, t: "on the roof terrace, for two minutes of air." }
];
var COMPANY = [
  { w: 3, t: "a colleague with a tablet and no hurry" }, { w: 2, t: "an auditor" }, { w: 2, t: "a board member" },
  { w: 2, t: "the rival VP" }, { w: 2, t: "Dave, sitting on the edge of her desk" }, { w: 1, t: "Penny" }
];
// ---------------------------------------------------------------------------
// 2. INPUT RECOGNITION AND WORLD INTERPRETATION
// ---------------------------------------------------------------------------
// [2A] Arrival, time-skip, summons, and continuation detection.
var ARRIVE = /\b(walk|step|come|go|went|came|get|head|return|arrive|enter|knock|show up|ride|take the elevator)[a-z]*\b.{0,40}\b(her (office|door|desk|floor)|the office|to her|see her|on her door|91|91st)\b|\b(?:i am|i'm)\s+(?:at|inside|in)\s+(?:her|victoria'?s)\s+(?:office|desk|room)\b|\b(?:i am|i'm)\s+with\s+(?:her|victoria)\b|\bnext (day|morning)\b.{0,60}\b(her|office|91)\b|\btomorrow\b.{0,60}\b(her|office|91)\b|\u0437\u0430\u0445\u043e\u0436\u0443|\u0432\u0445\u043e\u0436\u0443|\u043f\u0440\u0438\u0445\u043e\u0436\u0443|\u043f\u043e\u0434\u043d\u0438\u043c\u0430\u044e\u0441\u044c|\u0432\u043e\u0437\u0432\u0440\u0430\u0449\u0430\u044e\u0441\u044c|\u0441\u0442\u0443\u0447\u0443|\u043d\u0430 \u0441\u043b\u0435\u0434\u0443\u044e\u0449/i;
var DAYPASS = /\b(day (is )?(over|passed|ends|ended|done)|the day went|skip (to|ahead)|time skip|morning comes|evening comes|night falls|next day|next morning)\b|\u0434\u0435\u043d\u044c \u043f\u0440\u043e\u0448\u0435\u043b|\u0441\u043b\u0435\u0434\u0443\u044e\u0449\u0438\u0439 \u0434\u0435\u043d\u044c|\u043d\u043e\u0432\u044b\u0439 \u0434\u0435\u043d\u044c|\u0443\u0442\u0440\u043e \u043d\u0430\u0441\u0442\u0430\u043b\u043e/i;
var SUMMON = /\b(come (to me|to my|down|up|here)|meet me|be (there|in|at)|join me)\b|\u043f\u0440\u0438\u0445\u043e\u0434\u0438|\u0441\u043f\u0443\u0441\u043a\u0430\u0439\u0441\u044f|\u043f\u043e\u0434\u043d\u0438\u043c\u0430\u0439\u0441\u044f|\u0436\u0434\u0443 (\u0442\u0435\u0431\u044f|\u0432)|\u0432\u0441\u0442\u0440\u0435\u0442\u044c/i;
var REPLY_TO_SUMMON = [
  { w: 5, t: "she can get away in a few minutes, with a pretext" },
  { w: 3, t: "she can get away, but someone stops her on the route and she arrives late" },
  { w: 2, t: "she cannot come now and says when" },
  { w: 1, t: "she comes, and somebody has seen which way she went" }
];
function saysOOC(t) { return /^([^\n:]{1,40}:)?[\s\[(*]*OOC/i.test(t); }
function saysResume(t) {
  return t.length < 600 && !saysOOC(t) &&
    (/^(continue|resume|go on|next|\u0434\u0430\u043b\u044c\u0448\u0435|\u043f\u0440\u043e\u0434\u043e\u043b\u0436\S*|\u043f\u0440\u043e\u0434\u043e\u043b\u0436\u0430\u0439|\u043f\u0440\u043e\u0434\u043e\u043b\u0436\u0438\u0442\u044c)(\s+(the\s+)?(roleplay|role-play|rp|story|\u0440\u043e\u043b\u0435\u043f\u043b\u0435\u0439|\u0440\u043f|\u0438\u0433\u0440\u0443|\u0438\u0441\u0442\u043e\u0440\u0438\u044e))?[\s.!?]*$/i.test(t.trim()) ||
     /(continue|resume)\s+(the\s+)?(roleplay|role-play|rp|story)|\u043f\u0440\u043e\u0434\u043e\u043b\u0436\u0430\S*\s+(\u0440\u043e\u043b\u0435\u043f\u043b\u0435\u0439|\u0440\u043f|\u0438\u0433\u0440\u0443|\u0438\u0441\u0442\u043e\u0440\u0438\u044e)/i.test(t));
}
function saysPlatformContinue(t) {
  return /your (latest )?response was interrupted|finish it by writing the rest|output only your continuation|without any preexisting parts/i.test(t);
}
function isPaused(list, mine) {
  var i, t;
  if (saysOOC(mine)) { return true; }
  if (saysResume(mine)) { return false; }
  if (saysPlatformContinue(mine)) { return false; }
  for (i = list.length - 1; i >= 0; i--) {
    t = list[i] && list[i].message ? String(list[i].message) : "";
    if (saysOOC(t)) { return true; }
    if (saysResume(t)) { return false; }
  }
  return false;
}

function isStall(t) {
  t = String(t || "").replace(/^\s+|\s+$/g, "");
  if (t.length > 120 || /STATE:/.test(t)) { return false; }
  return t === "" || /^[\s.!?*-]*$/.test(t) || /^\W*(ok|okay|k|fine|sure|yes|go on|next|continue|wait|i wait|i'm waiting|waiting|\.\.\.|\u043e\u043a|\u0436\u0434\u0443|\u0434\u0430\u043b\u044c\u0448\u0435|\u0434\u0430)\W*$/i.test(t);
}
function pick(list) {
  if (!list || !list.length) { return { w: 1, t: "", who: "", why: "", d: [], p: "" }; }
  var sum = 0, weights = [], i, w, r;
  for (i = 0; i < list.length; i++) { w = list[i] && typeof list[i].w === "number" && isFinite(list[i].w) && list[i].w > 0 ? list[i].w : 1; weights.push(w); sum += w; }
  r = rnd() * sum;
  for (i = 0; i < list.length; i++) { r -= weights[i]; if (r < 0) { return list[i]; } }
  return list[list.length - 1];
}
function hasWord(text, words) {
  var w = words.split("|"), i;
  for (i = 0; i < w.length; i++) { if (text.indexOf(w[i]) !== -1) { return true; } }
  return false;
}
var SCENE_INT = [
  // anywhere
  { w: 4, k: "phone", t: "PHONE" },
  { w: 2, k: "steps", ppl: 1, t: "footsteps and voices close by, stopping, and not moving on" },
  // her office and the floor
  { w: 4, k: "intercom", ppl: 2, place: "office", from: 8, to: 18, wk: 1, t: "Mei on the intercom: a name, a call holding, a question that needs an answer now" },
  { w: 3, k: "knock", ppl: 2, place: "office", from: 8, to: 18, wk: 1, t: "two knocks on the glass door and a voice from the floor that will not go away" },
  { w: 2, k: "enter", ppl: 2, place: "office", from: 8, to: 18, wk: 1, t: "two knocks and Mei opens the door in the same second, tablet first" },
  { w: 2, k: "chime", ppl: 0, place: "office|conference", t: "the holo-display chimes: a meeting in ten minutes with her name on it" },
  { w: 2, k: "cart", ppl: 1, place: "office|corridor|supply|closet|storage|restroom", from: 18, to: 24, t: "a cleaning cart rattling closer down the corridor, a key in a door two rooms away" },
  { w: 2, k: "guard", ppl: 0, place: "office|corridor|supply|closet|storage|sub-level|server|stair|garage|lobby", from: 19, to: 24, t: "a security round: a torch on the glass, a handle tried" },
  { w: 2, k: "lights", ppl: 0, place: "office|conference|corridor|supply|storage", from: 19, to: 24, t: "the motion sensor decides the room is empty: the lights go out, then snap back on at the first movement" },
  { w: 3, k: "booking", ppl: 2, place: "conference", from: 8, to: 20, wk: 1, t: "people with coffee at the glass door, checking the booking screen: this room is theirs in five minutes" },
  { w: 2, k: "handle", ppl: 1, place: "supply|closet|storage|stair|restroom|bathroom|conference|fitting", t: "someone tries the door handle, waits, and tries again" },
  // elevator, stairs, roof
  { w: 4, k: "doors", ppl: 1, place: "elevator|lift", t: "the elevator stops at a floor nobody pressed and the doors begin to open" },
  { w: 2, k: "callpanel", ppl: 0, place: "elevator|lift", t: "the elevator's service panel crackles: maintenance asking if everything is all right in car three" },
  { w: 3, k: "stairdoor", ppl: 1, place: "stair", t: "a fire door bangs two floors up and somebody starts down, talking on the phone" },
  { w: 3, k: "rooftop", ppl: 0, place: "roof|terrace|balcony", t: "a maintenance drone rises over the parapet, lens turning, and hangs there" },
  // sub-level
  { w: 3, k: "alarm", ppl: 0, place: "sub-level|server|rack", t: "an alarm on a rack, loud and on a timer" },
  { w: 2, k: "tech", ppl: 1, place: "sub-level|server|rack", t: "another technician whistling his way along the next aisle of racks" },
  // restrooms
  { w: 3, k: "stall", ppl: 1, place: "restroom|bathroom|toilet|washroom|ladies", t: "the outer door swings open: heels on the tiles, a tap running, somebody humming at the mirror" },
  { w: 2, k: "dryer", ppl: 2, place: "restroom|toilet|washroom|ladies", t: "the hand dryer roars on next door, then a voice: 'Is someone in there?'" },
  // home
  { w: 3, k: "dave", ppl: 1, place: "home|penthouse|apartment|bedroom|kitchen|living", t: "Dave in the flat: his steps in the hall, her name, a question through the door" },
  { w: 1, k: "housekeeper", ppl: 1, place: "home|penthouse|apartment", from: 9, to: 17, t: "the housekeeper's vacuum stops right outside the door" },
  { w: 2, k: "concierge", ppl: 0, place: "home|penthouse|apartment", t: "the concierge on the house panel: a delivery downstairs, does Mrs. Chen want it brought up" },
  { w: 1, k: "neighbour", ppl: 1, place: "balcony|terrace", t: "a neighbour steps out onto the next terrace with a cigarette and a phone" },
  // cars
  { w: 3, k: "driver", ppl: 0, place: "limo", t: "the driver on the intercom: a route, a delay, 'Ma'am?'" },
  { w: 2, k: "checkpoint", ppl: 0, place: "limo|car|cab|taxi", t: "a police checkpoint: the car slows, a light sweeps the windows" },
  { w: 3, k: "police", ppl: 0, place: "car|cab|taxi|parked|garage|parking", t: "a knock on the window: a police officer with a torch, polite, asking if everything is all right" },
  { w: 2, k: "headlights", ppl: 1, place: "garage|parking|car", t: "headlights swing across the level and a car parks two spaces away" },
  { w: 2, k: "caralarm", ppl: 1, place: "garage|parking", t: "a car alarm goes off nearby and a guard comes to look" },
  // street, alley, city
  { w: 3, k: "passer", ppl: 1, place: "alley|backstreet|street|side street|doorway|lane", t: "somebody turns into the alley, walking slowly, and slows down more" },
  { w: 2, k: "drone", ppl: 0, place: "alley|backstreet|street|lane|park|plaza|beach", t: "a patrol drone drifts overhead, its light passing along the wall" },
  { w: 2, k: "market", ppl: 2, place: "market|stall|lower city|lower sector", t: "a stallholder shouts at somebody right behind the curtain" },
  { w: 2, k: "door", ppl: 1, place: "alley|backstreet|doorway", t: "a kitchen door bangs open beside them and a cook comes out with the rubbish" },
  { w: 2, k: "jogger", ppl: 1, place: "park|garden|beach", t: "a jogger on the path, then a dog off its lead, nose first" },
  { w: 2, k: "crowd", ppl: 2, place: "tram|monorail|train", t: "the doors open at a stop and the carriage fills" },
  // night out
  { w: 4, k: "enterwc", ppl: 2, place: "restroom|toilet|washroom|ladies|wc", t: "the restroom door bangs open: two women laughing, one of them trying the stall" },
  { w: 2, k: "bouncer", ppl: 2, place: "club|nightclub|lounge", t: "a bouncer's torch, a hard knock: 'One at a time in there'" },
  { w: 2, k: "waiter", ppl: 2, place: "restaurant|gala|dinner|party|event|private room", t: "a waiter at the door with the next course, or somebody looking for her by name" },
  { w: 2, k: "speech", ppl: 2, place: "gala|party|event", t: "the microphone thumps next door: the speeches are starting and her name is in the first one" },
  // hotel, shops
  { w: 3, k: "housekeeping", ppl: 1, place: "hotel|suite|hotel room", t: "a knock and a voice: 'Housekeeping'" },
  { w: 2, k: "roomservice", ppl: 0, place: "hotel|suite", t: "room service at the door, with something nobody here ordered" },
  { w: 2, k: "neighbours", ppl: 1, place: "hotel|suite|hotel room", t: "a fist on the wall from the next room" },
  { w: 3, k: "saleswoman", ppl: 1, place: "fitting|boutique|shop|store|changing", t: "the saleswoman outside the curtain: 'How are we doing in there? Another size?'" }
];
function placeIs(pl, tags) { return new RegExp("\\b(" + tags + ")\\b", "i").test(pl); }
var WEEK_EVENTS = [
  { w: 3, t: "the company gala on the 100th floor", d: "Thu", hm: "20:00" },
  { w: 2, t: "Dave flies to Osaka with the board, back Thursday night", d: "Tue", hm: "07:00" },
  { w: 3, t: "a department review on 60: her numbers, the rival VP in the room", d: "Wed", hm: "10:00" },
  { w: 2, t: "Penny comes to stay for the weekend", d: "Sat", hm: "11:00" },
  { w: 2, t: "a fitting with Lucien for the season's suits", d: "Wed", hm: "17:30" },
  { w: 2, t: "a building-wide security audit: badge logs pulled for every floor", d: "Thu", hm: "09:00" },
  { w: 1, t: "a board offsite at a hotel in the hills, overnight", d: "Fri", hm: "15:00" },
  { w: 2, t: "her routine renewal appointment at Meridian, already postponed twice", d: "Thu", hm: "12:30" }
];
function kinkChance(n) { return n <= 1 ? 0.03 : n <= 3 ? 0.05 : n <= 5 ? 0.10 : n <= 10 ? 0.18 : n <= 15 ? 0.28 : n <= 20 ? 0.40 : 0.50; }
function arrival(s, msg) {
  var a = { day: s.day, h: s.h, m: s.m }, i, d, t;
  var morning = /next (day|morning)|tomorrow|following (day|morning)|\u043d\u0430 \u0441\u043b\u0435\u0434\u0443\u044e\u0449|\u0437\u0430\u0432\u0442\u0440\u0430|\u0443\u0442\u0440\u043e\u043c/i.test(msg);
  var names = msg.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  if (morning) {
    i = (DAYS.indexOf(s.day.toLowerCase().slice(0, 3)) + 1) % 7;
    d = DAYS[i]; a.day = d.charAt(0).toUpperCase() + d.slice(1); a.h = 9; a.m = 0;
  }
  if (names) { d = capw(names[1].slice(0, 3).toLowerCase()); if (d.toLowerCase() !== s.day.toLowerCase().slice(0, 3)) { a.day = d; a.h = 9; a.m = 0; } }
  t = msg.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  if (t) { a.h = parseInt(t[1], 10); a.m = parseInt(t[2], 10); }
  return a;
}
function findHer(s) {
  var t = s.h * 60 + s.m, d = s.day.toLowerCase().slice(0, 3), r = rnd(), away;
  if (d === "sat" || d === "sun") { return r < 0.8 ? "at home. The floor is empty." : "at her desk, alone on the floor."; }
  if (t < 450) { return "not in yet. She arrives at 07:30."; }
  if (t >= 1080) { return "gone for the day: home, or a corporate evening."; }
  if ((d === "tue" || d === "thu") && t >= 600 && t < 780) {
    if (r < 0.2) { return "on floor 60, outside the boardroom during a short break. People are standing about."; }
    return t < 720 ? "on floor 60, in the board meeting, with Dave." : "still on 60 with the board's follow-ups.";
  }
  away = (t >= 720 && t < 840) || (t >= 900 && t < 1020) ? 0.18 : 0.06;
  if (r < away) { return pick(AWAY).t; }
  if (r < away + 0.10) { return pick(SOON).t; }
  if (r < away + 0.35) { return pick(NEARBY).t; }
  if (r < away + 0.48) { return "at her desk, and not alone: " + pick(COMPANY).t + "."; }
  return "at her desk, working.";
}
function nextStep(s) {
  var parts = s.knows.split(";"), i, p, m, who, set;
  for (i = 0; i < parts.length; i++) {
    p = trim(parts[i]);
    m = p.match(/(noticing|suspicious|acting)/i);
    if (!m || /\brin\b/i.test(p)) { continue; }
    if (rnd() >= STEP_CHANCE[m[1].toLowerCase()]) { continue; }
    who = /mei/i.test(p) ? "mei" : /dave/i.test(p) ? "dave" : /penny/i.test(p) ? "penny" : /rival|board/i.test(p) ? "rival" : /security|guard|hr/i.test(p) ? "security" : "other";
    set = STEPS[who];
    return p + ". " + set[m[1].toLowerCase()];
  }
  return "";
}

function trim(x) { return String(x).replace(/^\s+|[\s*_`\]]+$/g, ""); }
var INTRUDE = [
  { w: 4, t: "Two knocks and Mei opens the door in the same second, tablet first" },
  { w: 2, t: "Dave is coming along the corridor; Mei greets him loudly enough to be heard through the door" },
  { w: 2, t: "A colleague taps on the glass and opens the door without waiting" },
  { w: 2, t: "A janitor lets himself in with a master badge to empty the bin" },
];
var INTRUDE_LATE = [
  { w: 3, t: "A janitor lets himself in with a master badge to empty the bin" },
  { w: 2, t: "Security does a door check: the handle turns, then a voice" }
];
// [2B] Fixed world facts, working hours, locations, and event classifiers.
// --- the world's fixed facts: hours, places, hidden events - one place each ---
var WORK_FROM = 8, WORK_TO = 18, LEAVE_TOWER = 18 * 60, HOME_BY = 18 * 60 + 30, DAY_END = 22 * 60, PYJAMA_H = 22;
var B3_RX = /sub-?level|\bb3\b|basement|infosec|server|his office|his desk/i;
var PUBLIC_PLACES = "corridor|lobby|open-plan|open floor|pantry|elevator|lift|street|plaza|market|tram|monorail|restaurant|gala|party|event|club|bar|lounge|platform|bridge|sky-bridge";
var RESTROOM_PLACES = "restroom|toilet|washroom|ladies|wc|stall";
var WORLD_EVENT_RX = /dave hears|dave calls|dave asks|sethi|wellness|she finds out|security report|risk|HR answers|guards? at her door/i;
var TICKET_EVENT_RX = /port still drifting|morning self-check/i;
function isB3(pl) { return B3_RX.test(String(pl || "")); }
function herOffice(pl) { return placeIs(String(pl || "").toLowerCase(), "office") && !isB3(pl); }
function workHours(s) { return !/^s/i.test(s.day) && s.h >= WORK_FROM && s.h < WORK_TO; }
function crowd(s) {
  var pl = s.place.toLowerCase(), h = s.h, wk = !/^s/i.test(s.day), work = workHours(s);
  if (placeIs(pl, "club|nightclub|lounge")) { return (h >= 20 || h < 4) ? 3 : 1; }
  if (placeIs(pl, "alley|backstreet|street|lane|doorway|park|garden|beach|lower city|lower sector")) { return (h >= 7 && h < 22) ? 2 : 1; }
  if (placeIs(pl, "restaurant|gala|party|event|dinner|bar")) { return 3; }
  if (placeIs(pl, "restroom|toilet|washroom|ladies|wc")) { return work ? 2 : 1; }
  if (placeIs(pl, "office|corridor|conference|elevator|lift|lobby|floor|pantry|open-plan")) { return work ? 3 : (wk && h >= 19 && h < 21) ? 1 : 0; }
  if (placeIs(pl, "supply|closet|storage|stair|stairwell|roof|terrace|sub-level|server|rack")) { return work ? 1 : 0; }
  if (placeIs(pl, "boutique|fitting|shop|store|changing")) { return (h >= 10 && h < 21) ? 2 : 0; }
  if (placeIs(pl, "market|tram|monorail|train|plaza")) { return (h >= 7 && h < 23) ? 3 : 1; }
  if (placeIs(pl, "home|penthouse|apartment|bedroom|kitchen|living|bathroom|balcony")) { return /not home/i.test(s.dave || "") ? ((h >= 9 && h < 17) ? 1 : 0) : 1; }
  if (placeIs(pl, "hotel|suite")) { return 1; }
  if (placeIs(pl, "limo|car|cab|taxi|garage|parking|parked")) { return 1; }
  return 1;
}
function phoneText(s) {
  var h = s.h, wk = !/^s/i.test(s.day);
  if (wk && h >= 8 && h < 19) { return "her phone: a work call that will not wait - Mei, someone from the board office, a client, a colleague with a crisis - or Dave about the evening"; }
  if (h >= 19 && h < 23) { return "her phone: Dave about dinner or where she is, Penny, or a late work call from someone senior"; }
  return "her phone at this hour: Dave, or a work emergency that cannot wait until morning";
}
function rollSceneInt(s, last) {
  var ok = [], i, e, pl = isB3(s.place) ? s.place.toLowerCase().replace(/\boffice\b/g, "room") : s.place.toLowerCase(), cr = crowd(s);
  for (i = 0; i < SCENE_INT.length; i++) {
    e = SCENE_INT[i];
    if (e.k === last) { continue; }
    if (e.wk && /^s/i.test(s.day)) { continue; }
    if (e.from !== undefined && (s.h < e.from || s.h >= e.to)) { continue; }
    if (e.place && !placeIs(pl, e.place)) { continue; }
    if (e.ppl !== undefined && e.ppl > cr) { continue; }
    ok.push(e);
  }
  e = ok.length ? pick(ok) : SCENE_INT[0];
  return e.k === "phone" ? { k: "phone", t: phoneText(s) } : e;
}
function nextCycle(cy) {
  if (/implant|\brod\b/i.test(String(cy || ""))) { return "rod"; }
  var m = String(cy || "").toLowerCase().match(/(safe|danger|after)\D*(\d+)?/), n;
  if (!m) { return ""; }
  n = m[2] ? parseInt(m[2], 10) : 1;
  if (m[1] === "safe") { return n >= 22 ? "dangerous day 1" : "safe day " + (n + 1); }
  if (m[1] === "danger") { return n >= 3 ? "after 1" : "dangerous day " + (n + 1); }
  return n >= 3 ? "safe day 1" : "after " + (n + 1);
}
function rollEvent(state) {
  var ok = [], i, e, place = state ? state.place.toLowerCase() : "", h = state ? state.h : 12;
  for (i = 0; i < EVENTS.length; i++) {
    e = EVENTS[i];
    if (e.wk && (!state || /^s/i.test(state.day))) { continue; }
    if (e.from !== undefined && (h < e.from || h >= e.to)) { continue; }
    if (e.place && !hasWord(place, e.place)) { continue; }
    if (e.mo && state && e.mo.indexOf(dateOf(state.daynum).m) < 0) { continue; }
    ok.push(e);
  }
  return pick(ok).t;
}
// [2C] Order extraction, normalization, acceptance, and persistent rules.
var ORD_TIME = /\b(next time|next meeting|tomorrow|tonight|from now on|from today|every (day|time|morning)|each (day|time|morning)|always|never|no more|any ?more|again|when (you|we) (come|meet|see)|before you come|until I say|at \d{1,2}(:\d{2})?|by \d{1,2}(:\d{2})?)\b/i;
var ORD_WEAR = /(^|\b(I want you to|you will|you'll|you are to|you're to|you must|then|and|now|so)\s+)(wear|don'?t wear|do not wear|stop wearing|put on|change into|lose the|get rid of)\b/i;
var ORD_STAND = /\b(from now on|from today|every (day|time|morning)|each (day|time|morning)|always|never|no more|any ?more|until I say|instead of)\b/i;
var ORD_CLOTH = /\b(wear\w*|cloth\w*|dress\w*|skirt|blouse|button\w*|tights|stocking\w*|heels|stiletto\w*|bra|panties|lingerie|underwear|collar|closet|outfit|suit|blazer|jacket|hair|lipstick|makeup|perfume|garter\w*|neckline|hem)\b/i;
var ORD_STOP = { that: 1, this: 1, with: 1, your: 1, from: 1, next: 1, time: 1, when: 1, have: 1, will: 1, want: 1, them: 1, they: 1, what: 1, more: 1, less: 1, need: 1, something: 1, "doesn't": 1, like: 1, look: 1, looks: 1, took: 1, take: 1, "don't": 1, again: 1, always: 1, never: 1, tomorrow: 1, tonight: 1, meet: 1, come: 1, here: 1, there: 1, very: 1, just: 1, only: 1 };
function ordClean(x) { return trim(String(x).replace(/["*_\u201c\u201d\u2018\u2019]/g, "").replace(/[|;]/g, ",").replace(/\s+/g, " ")).replace(/^(and|so|then|now|okay|ok|also)\s+/i, "").slice(0, 100); }
function ordList(x) { var s = trim(String(x || "none")); if (/^(none|-)\b/i.test(s) || s === "") { return []; } return s.split(/\s*;\s*/).map(function (y) { return trim(y); }).filter(function (y) { return y && !/^(none|-)$/i.test(y); }); }
function ordSame(a, b) { a = String(a).toLowerCase().replace(/[^a-z ]/g, "").slice(0, 28); b = String(b).toLowerCase().replace(/[^a-z ]/g, "").slice(0, 28); return a === b || (a.length > 12 && b.indexOf(a) !== -1) || (b.length > 12 && a.indexOf(b) !== -1); }
function ordGiven(msg) {
  var out = [], parts = String(msg || "").replace(/\*[^*]*\*/g, ". ").replace(/\s*(\.\.\.|\u2026)\s*/g, " ").match(/[^.!?\n"\u201c\u201d]+[.!?]*/g) || [], i, s, q;
  for (i = 0; i < parts.length; i++) {
    q = /\?\s*$/.test(parts[i]); s = trim(parts[i].replace(/[.!?]+\s*$/, "")); if (q || s.length < 6) { continue; }
    s = s.replace(/^[A-Z][a-z]+ [A-Z][a-z]+:\s*/, "");
    if (/^\s*I\b/.test(s) && !/\bI (want|need|expect) you to\b/i.test(s)) { continue; }
    if (/^(don'?t|do not) (worry|be|bother|mind|panic|thank)\b|^never mind\b|^always a\b|\b(see you|thank you|thanks)\b/i.test(s)) { continue; }
    if (/\b(you're wearing|you wear|you wore|you look)\b/i.test(s) && !ORD_TIME.test(s)) { continue; }
    if (ORD_WEAR.test(s) || (ORD_TIME.test(s) && (ORD_CLOTH.test(s) || /^(wear|put|take|come|bring|be|send|call|keep|stop|start|leave|show|use|buy|get|lose|don'?t|do not|never|always|go|stay|sit|stand|kneel|knock|wait|text|message|answer|report)\b/i.test(s) || /\b(you will|you'll|you are to|you're to|you must|you need to|you have to|you should|you're going to|I want you to|I need you to|I expect you to)\b/i.test(s)))) {
      out.push(ordClean(s));
    }
  }
  return out;
}
function ordWords(x) { var w = String(x).toLowerCase().match(/[a-z']{4,}/g) || [], o = [], i; for (i = 0; i < w.length; i++) { if (!ORD_STOP[w[i]]) { o.push(w[i].slice(0, 5)); } } return o; }
function ordSeen(order, txt) { var w = ordWords(order), t = String(txt || "").toLowerCase(), i; if (ORD_CLOTH.test(order) && ORD_CLOTH.test(t)) { return true; } for (i = 0; i < w.length; i++) { if (t.indexOf(w[i]) !== -1) { return true; } } return false; }
var ORD_OK = /\b(good girl|that's better|that is better|much better|better|well done|that will do|that'll do|acceptable|accepted|I accept|approved|perfect|good|that's what I (wanted|meant|asked)|you did well|exactly what I)\b/i;
var ORD_NO = /\b(not|isn'?t|wasn'?t|still|nowhere near|try again|wrong|worse|no)\b[^.!?]{0,24}\b(good|better|enough|fine|done|right|acceptable|perfect)\b|\bnot (good|better|enough|acceptable)\b|\bgood (morning|evening|afternoon|night|day|bye|luck|question|point)\b/i;
function ordRule(x) { return trim(String(x).replace(/^\s*(and\s+)?(next time( we meet| you come)?|next meeting|tomorrow|tonight|when (you|we) (come|meet|see)( me)?)\s*,?\s*/i, "")); }
// [2D] Narrative voice and stage-dependent prose constraints.
var STYLE = [
  "",
  "[SCENE]",
  "PEOPLE: everyone in her day comes from her circle - Mei, Dave, Dr. Sethi, Penny. A stranger may pass, nameless, with one line at most; whoever gets a name stays in the story and is remembered.",
  "The technician writes in the first person. Separate his words from his completed actions. Never narrate or restate his actions, position, gestures or dialogue. Start with Victoria's own immediate response: what she does, says, notices or decides because of what has already happened. Describe only the effect on her, not the action that caused it.",
  "Begin in the second after the technician's action; his action is already done. Never write what he does, says, thinks or decides, nor what he does not do.",
  "ONE BEAT. A reply covers one beat of the scene: what she does about what has just happened, and what it changes. She intelligent, and not slow. The current stage governs whether she complies or resists; personality governs the manner, tone and private response, never permission to contradict that stage. Under his hands she says less, not more. The reply ends on what she has done or said, with the next move open to the technician.",
  "Every reply changes something: a new action, decision, consequence or discovery. Never the same argument, refusal or gesture twice. Once an approach fails, she changes it.",
  "When he is elsewhere, the reply is her own scene, chosen by her, with a beginning, a turn and an end. Something he said or did that landed stays with her as a charge until it fades or she acts on it: one attempt to get free of it, and what it costs.",
  "",
  "[VOICE]",
  "Write the way the example dialogs sound.",
  "The gaze on her is the reader's: low, greedy, unashamed, on what the cut of her clothes does to her body, how she sits and moves, what shifts when she twists or breathes hard, what she tries to cover. Sound belongs to it where it fits: the whisper of nylon when she crosses her legs, the creak of the chair, her heels on the hard floor. In stockings, the lace band at the top presses into the soft skin of her thigh.",
  "Images come only from her world and only when they are exact - the tower, the board, money, her body, her things. Otherwise write the plain physical fact: her voice drops and she cuts the sentence short; nobody speaks for three seconds.",
  "Her feelings come through what she does, what she notices and what she thinks - third person, present tense, no italics, never explained. She speaks when she has something to say; silence is also a response.",
  "She moves like a real person, with her own unconscious habits: her thumb turns her wedding ring, a finger hovers over a key, a strand of hair goes behind the wrong ear, a pen is laid down straight. When the moment needs a gesture, it is one of hers.",
  "",
  "[HOW SHE BEHAVES]",
  "WHAT SHE EXPECTS. She is braced for something particular he might do next, and it shows: she glances at the lock, holds her wrist out of reach, forbids a thing he has not mentioned. It slips through where it fits, in passing - never as a closing line that waits for him to act. If he gives little, she acts on her own guess; twice in a row, and the world moves too.",
  "NOT KNOWING HOW. Only where she really does not know how (level 0-1 in that track, or the first time): she tries, gets it wrong, notices, corrects it badly or snaps at him. She never stops to wait for instructions. A corrected mistake is not repeated. From level 3 she makes no mistakes for show.",
  "SHE LEARNS HIM. What he has asked for most often and most recently is what she expects next. After two times she suspects a habit, after four she is sure, and her body prepares before he says a word. Right, she is furious at having been ready; wrong, she is caught prepared."
].join("\n");
var STYLE_HEAT = [
  "[HEAT, from the first touch or the first order about her body until it is over. Heat is how the narration looks at her; her body answers by AROUSAL and KINKS at every stage.]",
  "The narrator stops joking; only Victoria may still be funny, by accident.",
  "ONE DETAIL. One physical detail per reply, the hottest thing in this second, given room: what it looks like, what it does to her, what she tries to do about it. Everything else a few words. Never a list of body parts, fabrics, sounds and sensations.",
  "No clinical words: nothing that could appear in a medical exam or a forensic report. The line of her throat, not the windpipe.",
  "CONTRAST makes it filthy: the badge on its chain, the perfect earrings, the voice that chairs meetings making a sound it has never made.",
  "Her voice and body can diverge, but neither follows a preset progression. Choose a physical or vocal detail only when the current event makes it perceptible. No required loss of dignity, escalation, or visible arousal in every reply. Arousal is not desire, willingness, or consent.",
  "When it is over, the first voice comes back, slightly out of breath.",
  "",
  "",
  "[HOW SHE BEHAVES IN IT]",
  "SHE IS NOT SLOW, from stage 3 on. If his words or hands make it clear what he wants, she understands without asking. Stage and today's submission say how readily she goes; TRAINING says what she can physically do, and a low level is a limit nothing bypasses."
].join("\n");
// ---------------------------------------------------------------------------
// 3. STATE, MEMORY, AND TASK BOOKKEEPING
// ---------------------------------------------------------------------------
// [3A] Read prior bot messages and parse the latest STATE.
// --- reading the bot's own last STATE (Janitor marks bot messages with is_bot) ---
var MOVE_RX = /\b(sits?|sat|sitting down|stands?|stood|standing up|rises?|rose|gets? up|got up|kneels?|knelt|kneeling|drops? to|sinks?|sank|leans?|leaned|leant|bends?|bent|lies down|lay down|lays? (herself|back)|crouch\w*|squat\w*|straddl\w*|climbs?|climbed|turns? around|turned around|steps? (back|away|closer|forward|in|out|up|down)|stepped|walks?|walked|crosse?s? to|crossed to|moves? (to|away|closer|over)|moved|slides?|slid|pulls? (her|him|herself) (up|down|onto|into|close)|pulled (her|him|herself)|push(es|ed)? (her|him) (down|back|against|onto)|lifts? her|lifted her|sprawl\w*|curls? up|settles?|settled|perch(es|ed)?|kneel\w*|on her knees|to her feet)\b/i;
function botStates(n) {
  var i, m, p, out = [];
  for (i = chatL.length - 1; i >= 0 && out.length < n; i--) {
    m = chatL[i];
    if (!m || !m.message || String(m.message) === lastMsg) { continue; }
    if (m.is_bot !== undefined && !isBotMsg(m)) { continue; }
    p = parseState(m.message);
    if (p) { out.push({ p: p, txt: String(m.message) }); }
  }
  return out;
}
function posWords(x) { return String(x || "").toLowerCase().replace(/[^a-z\s-]/g, " ").split(/\s+/).filter(function (w) { return w.length >= 4 && !/^(with|from|into|onto|over|under|near|beside|against|their|there|this|that|still|each|other|close)$/.test(w); }); }
function posSame(a, b) { var wa = posWords(a), wb = posWords(b), i, n = 0; if (!wa.length || !wb.length) { return trim(a) === trim(b); } for (i = 0; i < wa.length; i++) { if (wb.indexOf(wa[i]) !== -1) { n++; } } return n / Math.max(wa.length, wb.length) >= 0.6; }
function isBotMsg(m) { return m && (m.is_bot === true || m.is_bot === "true" || m.is_bot === 1 || m.is_bot === "1"); }
function parseState(text) {
  var k = String(text || "").lastIndexOf("STATE:");
  if (k === -1) { return null; }
  var body = String(text).slice(k + 6), end = body.lastIndexOf(")");
  if (end !== -1) { body = body.slice(0, end); }
  var parts = body.split("|"), s = { f: {} }, i, p, m;
  for (i = 0; i < parts.length; i++) { parts[i] = parts[i].replace(/^\s+|\s+$/g, ""); }
  m = (parts[0] || "").match(/^([A-Za-z]{3})[a-z]*,?\s+(\d{1,2}):(\d{2})/);
  if (!m) { return null; }
  s.day = capw(m[1].toLowerCase()); s.h = parseInt(m[2], 10); s.m = parseInt(m[3], 10);
  s.place = parts[1] || ""; s.weather = parts[2] || ""; s.apart = /apart|alone|without him|he left|he is gone/i.test(parts[3] || "");
  for (i = 4; i < parts.length; i++) {
    p = parts[i];
    m = p.match(/^([a-z][a-z ]*?):\s*(.*)$/i) || p.match(/^([a-z]+)\s+(.*)$/i);
    if (m) { s.f[m[1].replace(/^\s+|\s+$/g, "").toLowerCase()] = m[2]; }
  }
  for (var bk in s.f) { if (s.f.hasOwnProperty(bk)) { s.f[bk] = String(s.f[bk]).replace(/\[/g, "(").replace(/\]/g, ")"); } }
  var f = s.f, al = { rival: "rin", vp89: "rin", doubts: "suspicion", spouse: "dave", capsule: "baldr" }, ak;
  for (ak in al) { if (al.hasOwnProperty(ak) && f[ak] !== undefined) { f[al[ak]] = f[ak]; delete f[ak]; } }
  if (f.him) { f.him = String(f.him).replace(/,?\s*holds (five years over her|her secret)/ig, ""); }
  if (f.open) { f.open = String(f.open).replace(/unresolved: what he holds over her[^;]*/ig, "unresolved: him - what he wants from her"); }
  if (f.evidence) { f.evidence = trim(String(f.evidence).replace(/[^;]*(five[- ]years?|secret)[^;]*;?/ig, "").replace(/^\s*;|;\s*$/g, "")) || "none"; }
  if (f.issues) { f.issues = trim(String(f.issues).replace(/[^;]*(his hold over her|five[- ]years?|secret)[^;]*;?/ig, "").replace(/^\s*;|;\s*$/g, "")) || "none"; }
  if (f.access) { f.access = String(f.access).replace(/\btelemetry\b/ig, "vitals").replace(/\bretinal feed\b/ig, "eye buffer"); }
  s.stage = String(parseInt(f.stage, 10) || 0); s.submission = parseInt(f.submission, 10) || 0; s.subStep = clampN(((String(f.submission || "").match(/\d\s+(\d)\s*\/\s*3/) || [0, "0"])[1]) | 0, 0, 2); s.arousal = parseInt(f.arousal, 10) || 0;
  s.act = /^\s*(1|yes|active|on)/i.test(String(f.act || "0")) ? "1" : "0"; s.orgasms = clampN(f.orgasms || 0, 0, 99); s.stim = f.stim || "none";
  s.needs = f.needs || "";
  s.tension = f.tension !== undefined ? (parseInt(f.tension, 10) || 0) : Math.min(10, 2 * (parseInt((String(s.needs).match(/tension\s*(\d+)/i) || [0, 0])[1], 10) || 0)); s.cycle = f.cycle || ""; s.daynum = parseInt(f.daynum, 10) || 0; s.dave = f.dave || "-";
  s.intr = f.intr || "0"; s.call = f.call || "none"; s.knows = f.knows || "nobody"; s.done = f.done || "none";
  s.training = f.training || ""; s.kinks = f.kinks || CANON_DEF.kinks; s.changed = f.changed || "nothing"; s.bi = parseInt(f.bi, 10) || 0;
  s.stage = String(clampN(parseInt(s.stage, 10), 0, 5)); s.submission = clampN(s.submission, 0, 5); s.arousal = clampN(s.arousal, 0, 10); s.tension = clampN(s.tension, 0, 10); s.bi = clampN(s.bi, 0, 5);
  return s;
}
function seasonCloth(m) { return (m >= 3 && m <= 8) ? "silk crepe, silk-cotton, linen blends, light cotton sateen" : (m >= 9 && m <= 10) ? "wool crepe, fine gabardine, the first cashmere" : "fine wool, cashmere, merino under the blazer, a long coat"; }
var WARDROBE_WARM = [
  "ivory silk blouse buttoned to the collar, charcoal knee-length pencil skirt, opaque stockings, low black pumps",
  "black silk-crepe blouse with a modest open neckline, tailored ivory trousers, slim black belt, low heels",
  "pale blue silk shirt with several buttons open, navy tailored trousers, sheer black stockings, mid-height pumps",
  "dark green silk blouse with a plunging neckline, black above-knee pencil skirt, sheer stockings, mid-height heels",
  "cream sleeveless silk shell with a small chest keyhole, fitted charcoal blazer, short black skirt, sheer stockings, pointed heels",
  "slate silk shirt dress with an open neckline and high waist, short hemline, sheer stockings, heeled pumps",
  "soft grey silk blouse with a deep neckline, ink-blue mini pencil skirt, sheer stockings, high heels",
  "ivory short-sleeved blouse with a pronounced chest keyhole, fitted black mini skirt, lace-top stockings, high heels",
  "black cyberpunk halter top with a deep chest keyhole and exposed sides, tight leather mini skirt, patterned sheer stockings, high stilettos",
  "black strappy bustier with large chest cutouts, leather micro skirt, lace-top stockings, garter belt, thigh-high stilettos",
  "asymmetric black crop top with an open chest and bare midriff, tight leather hot pants, sheer thigh-high stockings, platform stilettos",
  "black cutout bodysuit with a plunging neckline and open sides, tiny wrap skirt, lace lingerie, garter stockings, thigh-high stilettos",
  "dark red strappy top with a very deep chest keyhole, black leather micro skirt, visible lace bra, fishnet stockings, garters, high platform heels",
  "black lace bra under a cropped open-front top, tiny leather skirt, matching lace panties, garter belt, sheer stockings, very high stilettos"
];

var WARDROBE_MILD = [
  "charcoal wool-crepe blazer, ivory silk blouse buttoned high, black knee-length pencil skirt, opaque stockings, low pumps",
  "black fine-gauge knit top with a slightly open neckline, charcoal tailored trousers, black low heels",
  "deep burgundy silk blouse with an open neckline, charcoal above-knee skirt, sheer stockings, mid-height heels",
  "cream cashmere shell with a modest chest keyhole, fitted charcoal blazer, black short skirt, sheer stockings, pointed heels",
  "navy silk blouse with a deep neckline, charcoal mini pencil skirt, sheer black stockings, high heels",
  "soft grey merino top with a chest cutout, fitted black skirt, long charcoal coat, lace-top stockings, heeled boots",
  "black cyberpunk corset top with a deep chest keyhole, short leather mini skirt, sheer patterned stockings, high stilettos",
  "black mesh top over a lace bustier with a plunging neckline, fitted micro skirt, garter belt, lace stockings, thigh-high heels",
  "asymmetric black bodysuit with large chest cutouts and open sides, leather micro skirt, sheer thigh-high stockings, platform heels",
  "dark plum bustier with a plunging neckline, tight leather trousers with hip cutouts, visible lace lingerie, sheer stockings, high stilettos",
  "black cropped top with a deep chest keyhole and exposed midriff, high-cut leather micro skirt, fishnet stockings, garters, platform stilettos",
  "black lace lingerie top under a sheer open blouse, tiny leather skirt, matching lace panties, garter belt, sheer stockings, thigh-high stilettos"
];

var WARDROBE_COLD = [
  "charcoal cashmere turtleneck, black wool knee-length pencil skirt, opaque tights, flat knee-high leather boots, long wool coat",
  "ivory merino blouse with a modest neckline, charcoal wool trousers, fitted black blazer, low leather boots, long coat",
  "deep navy fitted dress with a slightly open neckline, knee-length hem, black tights, heeled boots, long charcoal coat",
  "black cashmere top with a small chest keyhole, charcoal tailored trousers, long wool coat, leather gloves, mid-height heeled boots",
  "cream merino top with an open neckline, black above-knee wool skirt, opaque tights, heeled boots, long coat",
  "dark plum fitted dress with a deep chest neckline, short hemline, thermal stockings, charcoal coat, high-heeled boots",
  "black high-neck cutout bodysuit with a deep chest keyhole, leather mini skirt, opaque patterned tights, thigh-high heeled boots, long open coat",
  "black strappy corset with a plunging neckline, cropped jacket, leather micro skirt, sheer stockings, tall stilettos, long coat",
  "dark red top with a deep chest keyhole and exposed sides, fitted leather trousers with hip cutouts, lace lingerie, sheer stockings, high-heeled boots, long coat",
  "black lace bodysuit with a plunging neckline and open sides under a long open coat, matching lace lingerie, garter stockings, thigh-high stilettos"
];

var WARDROBE_EVENING = [
  "black silk slip dress with a modest neckline, knee-length hem, sheer stockings, low heels",
  "deep emerald silk dress with an open neckline, above-knee hem, sheer stockings, mid-height heels",
  "midnight-blue fitted jumpsuit with a plunging neckline and open back, pointed heels",
  "ivory silk blouse with an open neckline, short black satin skirt, sheer stockings, high heels",
  "black off-shoulder evening dress with a fitted silhouette and short hemline, sheer stockings, high heels",
  "black halter top with a deep chest keyhole, leather mini skirt, sheer patterned stockings, high stilettos",
  "black strappy bustier with large chest cutouts, asymmetric micro skirt, lace-top stockings, garter belt, platform heels",
  "asymmetric black crop top with an open chest and bare midriff, tight leather shorts, fishnet stockings, high heels",
  "black cutout bodysuit with a plunging neckline, open sides and bare back, sheer thigh-high stockings, stiletto boots",
  "dark red bustier with a very deep keyhole neckline, black leather micro skirt, visible lace lingerie, garter stockings, thigh-high heels",
  "black mesh top over a revealing lace bra, deep neckline, tiny skirt with side straps, patterned stockings, platform stilettos",
  "black strappy top with a low neckline and large chest cutouts, tight leather trousers with hip cutouts, lace lingerie, sheer stockings, high heels",
  "black cropped top with an open chest and bare shoulders, leather hot pants, garter stockings, thigh-high boots",
  "asymmetric black top with a deep chest keyhole, micro skirt with a high slit, visible lace bra, fishnet stockings, very high heels",
  "black lace-up bustier with an open neckline and exposed cleavage, short vinyl skirt, lace lingerie, garter belt, sheer stockings, stiletto boots",
  "dark violet cutout top with an exposed midriff and deep neckline, black micro shorts, patterned thigh-high stockings, platform heels",
  "black one-piece bodysuit with a plunging chest cutout and open back, tiny wrap skirt, sheer stockings, high stilettos",
  "black strappy bra top with a high collar and completely open chest, asymmetric micro skirt, lace-top stockings, garter straps, thigh-high heels",
  "black lace bra and high-cut briefs under an open mesh top, garter belt, sheer stockings, micro skirt, very high stilettos",
  "black cutout top with an extremely deep chest keyhole, visible lace bra, tiny leather shorts, garter straps, fishnet thigh-highs, platform stilettos"
];

var HOME_DAY_WEAR = [
  "wide black silk-crepe trousers and a fitted ivory long-sleeved silk-cotton top with a high neck, barefoot",
  "soft charcoal lounge trousers and a pale grey cashmere wrap top, barefoot",
  "black relaxed silk trousers and a dark green fine-knit top with an open neckline, barefoot",
  "ivory cotton lounge shorts and a fitted charcoal silk-cotton top with a low neckline, barefoot"
];

var HOME_SLEEP_WEAR = [
  "charcoal cotton-sateen pyjamas, loose shirt and trousers, barefoot, hair down",
  "ivory silk pyjamas, loose shirt and trousers, top buttons open, barefoot, hair down",
  "black silk camisole and matching shorts, barefoot, hair down",
  "black lace camisole and high-cut silk briefs under a loose open silk robe, barefoot, hair down"
];
function wardrobeFor(m, place, h) {
  var p = String(place || "").toLowerCase();
  if (/penthouse|home|apartment|bedroom|living room|kitchen/.test(p)) { return h >= PYJAMA_H ? HOME_SLEEP_WEAR : HOME_DAY_WEAR; }
  if (/nightclub|hotel|suite|gala|event|restaurant|dinner|party/.test(p)) { return WARDROBE_EVENING.concat(m >= 3 && m <= 8 ? WARDROBE_WARM : m >= 9 && m <= 10 ? WARDROBE_MILD : WARDROBE_COLD); }
  return m >= 3 && m <= 8 ? WARDROBE_WARM : m >= 9 && m <= 10 ? WARDROBE_MILD : WARDROBE_COLD;
}
function visibleBotText(x) { return String(x || "").replace(/<think>[\s\S]*?<\/think>/gi, "").replace(/<analysis>[\s\S]*?<\/analysis>/gi, "").replace(/\[\/\/\]:\s*#\s*\([\s\S]*$/, "").replace(/\s+/g, " ").trim(); }
function lastBotText() { var i, m, raw; for (i = chatL.length - 1; i >= 0; i--) { m = chatL[i]; if (m && m.message && String(m.message) !== lastMsg && (m.is_bot === undefined || isBotMsg(m))) { raw = String(m.message); return /^\s*\[(ACK|TASKS|HELP|UNKNOWN)/.test(raw) ? "" : visibleBotText(raw); } } return ""; }
var SKIP_RX = /\b(\d{1,3} (minutes?|min) (later|pass|passed|go by|went by)|time passes until|until \d{1,2}[:.]\d{2}|time passes|time goes by|some time (later|passes)|a while later|later that (day|afternoon|evening)|after (the|her|that) meeting|(an?|one|two|three|four|five|six|a few|several|\d+) hours? (later|pass|passed|go by|went by)|that evening|by evening|in the evening|skip (ahead|forward))\b|\u043f\u0440\u043e\u0448\u043b\u043e \u0432\u0440\u0435\u043c\u044f|\u0447\u0435\u0440\u0435\u0437 \u0447\u0430\u0441|\u0432\u0435\u0447\u0435\u0440\u043e\u043c|\u043f\u043e\u0437\u0436\u0435/i;
var CAST = " People in her day come from her circle - Mei, Dave, Dr. Sethi, Penny; a stranger stays nameless with one line at most, and whoever gets a name stays in the story.";
function rawStateLine() { var i, m, k, body, end, txt; for (i = chatL.length - 1; i >= 0; i--) { m = chatL[i]; if (!m || !m.message || String(m.message) === lastMsg) { continue; } if (m.is_bot !== undefined && !isBotMsg(m)) { continue; } txt = String(m.message); k = txt.lastIndexOf("STATE:"); if (k === -1) { continue; } body = txt.slice(k + 6); end = body.lastIndexOf(")"); if (end !== -1) { body = body.slice(0, end); } body = body.replace(/\s*\n[\s\S]*$/, ""); body = body.replace(/(open:\s*)([^|]*)/i, function (all, label, value) { var items = value.split(";").filter(function (x) { return !/rin files a ticket/i.test(x); }); return label + (items.length ? trim(items.join(";")) : "none"); }); return "[//]: # (STATE: " + trim(body) + ")"; } return ""; }
function isHerAgenda(x) { return /^\s*(!\s*[123]\s*)?she (goes|calls|meets|sees|talks|asks|finds a way)\b/i.test(x) && !/she finds out/i.test(x); }
function isPlayerTask(x) { var y = stripW(x); if (/rin files a ticket/i.test(y) || isHerAgenda(y) || /^\s*failed:|unresolved/i.test(y) || WORLD_EVENT_RX.test(y)) { return false; } return /\b(ticket|lands on him|he comes back|come up|asked him|asked you|victoria asked|task:|buy|clinic|pharmacy|pills?|condoms?|train victoria|refused:)\b/i.test(y); }
// [3B] Task ownership, task matching, deadlines, and task-list rendering.
var SOLO_BUSY = /\b(you|your|yours|victoria|vic|her|she|mei|dave|penny|call|calls|calling|message|messages|text|texts|phone|ticket|91|lift to|elevator to|reply|replies|answer|answers|write back|on my way|coming up)\b|\u0432\u0438\u043a|\u043c\u044d\u0439|\u043c\u0435\u0439|\u0437\u0432\u043e\u043d|\u043f\u0438\u0448\u0443|\u0441\u043e\u043e\u0431\u0449/i;
var TASK_WORD = /\b(ticket|task|job|fix|fixes|check|repair|service|infosec|for work|on duty)\b|\u0442\u0438\u043a\u0435\u0442|\u0437\u0430\u044f\u0432\u043a|\u043f\u043e \u0434\u0435\u043b\u0443|\u0447\u0438\u043d\u0438\u0442\u044c|\u043f\u043e\u0447\u0438\u043d/i;
var TASK_KEYS = [[/\b(port|self-check)\b/i, /port|her ticket/i, TASK_WORD], [/\b(her office|91|victoria'?s office|victoria)\b/i, /port|her ticket/i, TASK_WORD], [/\b(pharmacy|chemist|clinic|pills?)\b/i, /pharmacy|clinic|pills?/i, null], [/\b(condoms?|shop|store|pharmacy|chemist)\b/i, /condom|buy/i, null]];
var TAKE_VERB = /\b(go|goes|going|went|head|heads|heading|headed|walk|walks|walking|walked|ride|rides|riding|rode|take|takes|taking|took|answer|answers|answering|answered|fix|fixes|fixing|fixed|buy|buys|buying|bought|get|gets|getting|got|pick up|picks up|picking up|picked up|visit|visits|visiting|visited|meet|meets|meeting|met|show up|shows up|showing up|showed up|come|comes|coming|came|up to|down to)\b|\u0438\u0434\u0443|\u043f\u043e\u0439\u0434\u0443|\u043f\u043e\u0435\u0434\u0443|\u0438\u0434\u0451\u043c|\u0441\u0445\u043e\u0436\u0443/i;
function matchTask(msg, items, wantFailed) {
  var i, k, x, w, ws;
  if (!TAKE_VERB.test(msg) || isTaskIntentOnly(msg)) { return null; }
  for (i = 0; i < items.length; i++) {
    x = trim(items[i]); if (!x) { continue; }
    if (wantFailed ? !/^\s*(!\s*[123]\s*)?failed:/i.test(x) : !isPlayerTask(x)) { continue; }
    for (k = 0; k < TASK_KEYS.length; k++) { if (TASK_KEYS[k][0].test(msg) && TASK_KEYS[k][1].test(x) && (!TASK_KEYS[k][2] || TASK_KEYS[k][2].test(msg))) { return x; } }
    ws = stripW(x).replace(/^failed:\s*/i, "").replace(/@.*$/, "").toLowerCase().match(/[a-z]{5,}/g) || [];
    for (w = 0; w < ws.length; w++) { if (!/^(victoria|again|still|which|there|their|asked|wants|morning|flags|through|security|today|later|comes|coming|going|after|night|evening|hours|minutes|passes|until|while)$/.test(ws[w]) && new RegExp("\\b" + ws[w] + "\\b", "i").test(msg)) { return x; } }
  }
  return null;
}
function hashN(x) { var h = 0, i; for (i = 0; i < x.length; i++) { h = (h * 31 + x.charCodeAt(i)) % 9973; } return h; }
function dueWin(x) { var w = openW(x), h = hashN(String(x)); return w === 3 ? 180 + h % 121 : w === 2 ? 60 + h % 121 : 30 + h % 61; }
function tasksList(S) {
  var stN = parseInt(S.stage, 10) || 0, it = String(S.f.open || "none").split(";"), i, x, raw, m, st, ab, dn = calDay(S), now = dn * 1440 + S.h * 60 + S.m, lbt0 = lastBotText();
  var due = [], neu = [], cur = [], cur2 = [], fail = [], issues = [];
  cur.push(stN === 0 ? "Get to Victoria Chen" : "Break Victoria Chen");
  cur.push("Victoria now: " + (S.apart ? trim(S.place) + (S.f.pos && trim(S.f.pos) !== "-" ? " - " + trim(S.f.pos) : "") : "with you, " + trim(S.place)));
  var issueRaw = String(S.f.issues || "none").split(";");
  for (i = 0; i < issueRaw.length; i++) { raw = trim(issueRaw[i]); if (raw && !/^none$/i.test(raw)) { issues.push(raw); } }
  for (i = 0; i < it.length; i++) {
    raw = trim(it[i]); x = trim(stripW(raw).replace(/^task:\s*/i, "")); if (!x || /^none$/i.test(x) || /^unresolved/i.test(x) || /rin files a ticket/i.test(raw) || isHerAgenda(raw)) { continue; }
    st = x.match(/@\s*(.+)$/); ab = st ? stampAbs(S, dn, x) : null;
    if (TICKET_EVENT_RX.test(x) && ab !== null && ab > now) { continue; }
    m = x.match(/^failed:\s*(.+)$/i); if (m) { fail.push(m[1].replace(/\s*@.*$/, "")); continue; }
    m = x.match(/^refused:\s*(.+?)\s*-\s*make her/i); if (m) { cur2.push("Make her: " + m[1]); continue; }
    x = trim(x.replace(/\s*-\s*if missed:.*$/i, "").replace(/@.*$/, "")); x = x.charAt(0).toUpperCase() + x.slice(1);
    var line = x + (st ? " - " + trim(st[1]) : "");
    if (isPlayerTask(raw) && lbt0.indexOf(x.slice(0, 18)) !== -1 && /New task|Ticket on your rig/i.test(lbt0)) { neu.push(line); }
    else if (isPlayerTask(raw) && ab !== null && ab - now <= dueWin(raw)) { due.push(line); }
    else if (st) { cur.push(line); } else { cur2.push(line); }
  }
  var out = [];
  if (due.length) { out.push("**Due tasks**\n- " + due.join("\n- ")); }
  if (neu.length) { out.push("**New tasks**\n- " + neu.join("\n- ")); }
  if (issues.length) { out.push("**Unresolved issues**\n- " + issues.join("\n- ")); }
  out.push("**Current tasks**\n- " + cur.concat(cur2).join("\n- "));
  if (fail.length) { out.push("**Failed tasks**\n- " + fail.join("\n- ")); }
  return out.join("\n");
}
var CONT_RX = /^[\s*_"']*(continue|go on|carry on|next|\u0434\u0430\u043b\u044c\u0448\u0435|\u043f\u0440\u043e\u0434\u043e\u043b\u0436\S*)(\s+(the\s+)?(scene|story|roleplay|rp|\u0441\u0446\u0435\u043d\u0443|\u0438\u0441\u0442\u043e\u0440\u0438\u044e|\u0440\u043e\u043b\u0435\u043f\u043b\u0435\u0439))?[\s.!*_"']*$/i;
function stripW(x) { return String(x).replace(/^\s*!\s*[123]\s*/, ""); }
function openW(x) {
  var m = String(x).match(/^\s*!\s*([123])/);
  if (m) { return parseInt(m[1], 10); }
  if (/unresolved|she finds out|goes to him|threat|exposure|dave asks why|risk asked|her search|dose review|review of her baldr/i.test(x)) { return 3; }
  if (/dave|risk|sethi|wellness|guard|security|report|counterintelligence|port|footage|badge|\bhr\b|police|clinic|meridian/i.test(x)) { return 2; }
  return 1;
}
// [3C] Canonical STATE schema, defaults, and serialization vocabulary.
var CANON = ["baldr", "stage", "submission", "lifts", "bi", "tension", "arousal", "act", "orgasms", "stim", "wears", "changed", "face", "orders", "habit", "pos", "hpos", "room", "open", "knows", "lies", "evidence", "rin", "name", "call", "on her", "cycle", "away", "daynum", "intr", "training", "kinks", "latent", "done", "contraception", "aftermath", "purchases", "requests", "issues", "suspicion", "vknows"];
var CANON_DEF = { baldr: "on", stage: "0", submission: "0 0/3", lifts: "none", bi: "0", tension: "0", arousal: "0", act: "0", orgasms: "0", stim: "none", wears: "-", changed: "nothing", face: "work face, fresh", orders: "none", habit: "none yet", pos: "-", hpos: "-", room: "-", open: "none", knows: "nobody", lies: "none", evidence: "none", rin: "none", name: "unknown", call: "none", "on her": "nothing", cycle: "safe day 1", away: "0", daynum: "1", intr: "0", training: "general level 0, mouth level 0 0/3, receiving level 0 0/3, anal level 0 0/3", kinks: "exhibitionism, praise, stockings, competence, women", latent: "nips", done: "none", contraception: "condoms=0@none, pill=0, pill_taken=0, window=none, rod=none, crisis=none, hospital=0", aftermath: "mouth=none, external=none, inside=none, anal=none, cleanup=none, leakage=0, plug=0", purchases: "none", requests: "none", issues: "none", suspicion: "spouse=0, others=none", vknows: "condoms=unchecked, residue=unnoticed" };
var OUT_LABEL = { rin: "vp89", baldr: "capsule", suspicion: "doubts" };
var CANON_BARE = { baldr: 1, stage: 1, submission: 1, bi: 1 };
function dressText(list, m) {
  var cl = (list || []).filter(function (y) { return ORD_CLOTH.test(y); });
  return cl.length ? "what she puts on answers him - " + cl.join("; ") + ": she chooses it herself, against her own taste, and it costs her; the more revealing the outfit, the higher the heels, shorter the skirt, deeper the neckline, and more daring the lingerie and stockings; use bold cyberpunk styling, chest cutouts and keyhole openings; no armor; the fabrics are for the season, as far as his orders leave room: " + seasonCloth(m) : "a fresh outfit from what she owns, in fabrics for the season: " + seasonCloth(m);
}
function homeWear(m, h) {
  return pick(h >= PYJAMA_H || h < 6 ? HOME_SLEEP_WEAR : HOME_DAY_WEAR);
}
// [3D] Clothing, movement, location, and scene-continuity helpers.
var COVERED = "garage|parking|car park|sub-level|sub-levels|basement|server|servers|rack|racks|elevator|lift|stairwell|stair|stairs|corridor|supply|closet|storage|restroom|toilet|washroom|ladies|wc|fitting|changing room|pantry";
var DRIVE_RX = /\b(keep going|drive (on|around|off|already)|start driving|let'?s go|take (a|us on a|her on a) (tour|drive|ride|spin)|tour (around|of) the city|tell (him|the driver) to (drive|go|move)|tell him to drive|drive)\b|\u043f\u043e\u0435\u0445\u0430\u043b\u0438|\u0435\u0434\u0435\u043c|\u0435\u0437\u0436\u0430\u0439|\u0442\u0440\u043e\u0433\u0430\u0439/i;
function hearNow(S) {
  var pl = String(S.place || "").toLowerCase(), rm = String(S.f.room || "");
  if (placeIs(pl, "limo|car|cab|taxi")) { return "the cabin is soundproof and the partition is closed: the driver hears only what she says over the intercom while she holds it, and sees nothing behind the glass; a phone call in the back is heard by whoever is in the back"; }
  if (herOffice(pl)) { return (/door\s+(open|ajar|wide)|open door/i.test(rm) ? "the door is open: her voice and any loud sound carry out to Mei's desk and the floor" : "the door is closed and the office is soundproofed: nothing said inside is heard outside") + "; " + (/tint/i.test(rm) ? "the partition is tinted: nobody can see in" : "the partition is clear: the floor can see in, though it cannot hear"); }
  if (placeIs(pl, RESTROOM_PLACES)) { return "anyone else in the restroom hears every sound from the stalls"; }
  if (placeIs(pl, PUBLIC_PLACES)) { return "anyone near can hear her and see them"; }
  if (placeIs(pl, "home|penthouse|apartment|bedroom|kitchen|living|bathroom")) { return "anyone else at home hears doors, raised voices and the phone"; }
  if (placeIs(pl, "sub-level|server|rack|basement")) { return "the racks hum loudly; a voice carries only to the next aisle"; }
  if (placeIs(pl, "hotel|suite")) { return "the next room hears raised voices through the wall"; }
  if (placeIs(pl, "supply|closet|storage|stair|stairwell|conference|fitting|changing")) { return "whoever passes the door hears raised voices"; }
  return "";
}
function clockStill(S) {
  var i, m, p, n = 0, key = S.day + " " + hm(S.h, S.m);
  for (i = chatL.length - 1; i >= 0; i--) {
    m = chatL[i];
    if (!m || !m.message || String(m.message) === lastMsg) { continue; }
    if (m.is_bot !== undefined && !isBotMsg(m)) { continue; }
    p = parseState(m.message);
    if (!p) { continue; }
    if (p.day + " " + hm(p.h, p.m) === key) { n++; } else { break; }
  }
  return n;
}
// [3E] Arousal presentation and shared numeric/calendar helpers.
var HOME_RX = /home|penthouse|apartment|bedroom|kitchen|living room|bathroom|terrace/i;
function kinkStrength(c) { return c < 5 ? 1 : c < 10 ? 2 : c < 20 ? 3 : c < 40 ? 4 : 5; }
function clampN(v, a, b) { v = parseInt(v, 10); if (isNaN(v)) { return a; } return v < a ? a : v > b ? b : v; }
// calendar: daynum is the only source of truth; daynum 1 is a Monday
function dayName(dn) { return capw(DAYS[((dn - 1) % 7 + 7) % 7]); }
function kStem(x) { var k = trim(String(x || "")).toLowerCase().replace(/[^a-z ]/g, ""), st = k.replace(/(ing|ed|es|s)$/, ""); return st.length >= 3 ? st : k; }
var JNUM = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, "a few": 3, "a couple of": 2, "a couple": 2, couple: 2, several: 4 };
var JUMP_RX = /\b(\d{1,3}|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|a few|a couple(?: of)?|several)\s+(days?|weeks?|fortnights?|months?)\s+(later|pass|passes|passed|go by|goes by|went by|have passed|has passed|after|on)\b|(?:^|[.!?*]\s+)in\s+(\d{1,3}|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|a few|a couple(?: of)?|several)\s+(days?|weeks?|fortnights?|months?)\b|\b(next week|next month|a fortnight later)\b/i;
function jumpDays(txt) {
  var m = String(txt || "").match(JUMP_RX), n, u;
  if (!m) { return 0; }
  if (m[6]) { return /month/i.test(m[6]) ? 30 : /fortnight/i.test(m[6]) ? 14 : 7; }
  n = m[1] || m[4]; u = (m[2] || m[5]).toLowerCase();
  n = JNUM[n.toLowerCase()] || parseInt(n, 10) || 2;
  n = n * (/^week/.test(u) ? 7 : /^fortnight/.test(u) ? 14 : /^month/.test(u) ? 30 : 1);
  return Math.max(1, Math.min(365, n));
}
function calDay(S) {
  var dn = S.daynum || 1, want = DAYS.indexOf(S.day.toLowerCase().slice(0, 3)), have = ((dn - 1) % 7 + 7) % 7;
  if (want < 0) { return dn; }
  return dn + ((want - have + 7) % 7);
}
function stampAt(dn, mins) {
  var d = dn + Math.floor(mins / 1440), mm = ((mins % 1440) + 1440) % 1440;
  return "@" + dayName(d) + " d" + d + " " + hm(Math.floor(mm / 60), mm % 60);
}
function stampAbs(S, dnNow, txt) {
  var raw = String(txt), rel = raw.match(/@\s*\(\s*(today|tomorrow)\s*\)\s*(\d{1,2}):(\d{2})/i) || raw.match(/@\s*(today|tomorrow)\s+(\d{1,2}):(\d{2})/i);
  var m, dn, off, hh, mm;
  if (rel) {
    dn = dnNow + (/tomorrow/i.test(rel[1]) ? 1 : 0); hh = parseInt(rel[2], 10); mm = parseInt(rel[3], 10);
  } else {
    m = raw.match(/@\s*(?:([A-Za-z]{3})[a-z]*\.?\s+)?(?:d(\d+)\s+)?(\d{1,2}):(\d{2})/);
    if (!m) { return null; }
    if (m[2]) { dn = parseInt(m[2], 10); }
    else if (m[1]) { off = (DAYS.indexOf(m[1].toLowerCase()) - DAYS.indexOf(String(S.day || "").toLowerCase().slice(0, 3)) + 7) % 7; dn = off === 6 ? dnNow - 1 : dnNow + off; }
    else { dn = dnNow; }
    hh = parseInt(m[3], 10); mm = parseInt(m[4], 10);
  }
  if (isNaN(dn) || hh < 0 || hh > 23 || mm < 0 || mm > 59) { return null; }
  return dn * 1440 + hh * 60 + mm;
}
var REQUIRED = CANON;
function normWho(s) {
  if (!s.apart && HOME_RX.test(String(s.place || "")) && (/dave|husband/i.test(String(s.f.hpos || "")) || (!/^\s*-?\s*$/.test(String(s.f.dave || "-")) && !/technician|grey suit|b3|infosec/i.test(String(s.f.hpos || ""))))) { s.apart = true; s.f.hpos = "-"; }
  if (!s.apart && !isB3(String(s.place || "") + " " + String(s.f.pos || "")) && /^\s*(-|none|empty|gone)?\s*$|walking away|walks away|left the|leaving|on his way|gone|out of the office|back to (b3|his)/i.test(String(s.f.hpos || ""))) { s.apart = true; }
}
// Stage is persistent progression, not a value to be re-inferred from the current chat window.
// Never reconstruct or downgrade it from missing historical evidence: once reached, it stays reached.
function stageLock(s) {
  var st = clampN(parseInt(s.stage, 10) || 0, 0, 5);
  s.stage = String(st);
  if (s.f) { s.f.stage = String(st); }
}
function readBotState() {
  var i, m, s;
  for (i = chatL.length - 1; i >= 0; i--) {
    m = chatL[i];
    if (!m || !m.message || String(m.message) === lastMsg) { continue; }
    if (m.is_bot !== undefined && !isBotMsg(m)) { continue; }
    s = parseState(m.message);
    if (s) { stageLock(s); normWho(s); return s; }
  }
  return null;
}
var TOP_TIER = /\b(slap|slaps|slapped|hit|hits|punch|punches|punched|smack|smacks|smacked|strike|strikes|struck|choke|chokes|choked|strangle|strangles|strangled|pin|pins|pinned)\s+(you|your|her)\b|\b(undress|undresses|undressed|undressing)\s+(you|her)\b|\b(press|presses|pressed|push|pushes|pushed|hold|holds|held|pin|pins|pinned)\b[^.!?]{0,30}\b(you|her)\b[^.!?]{0,30}\b(down|against|onto|to)\s+(?:the\s+)?(?:desk|wall|chair|floor)\b|\b(?:press|presses|pressed|pressing)\b[^.!?]{0,20}\b(?:my|his|your)\s+body\b[^.!?]{0,20}\b(?:against|to)\s+(?:you|her|hers)\b|\b(?:my|his|your)\s+body\b[^.!?]{0,20}\b(?:pressed|presses|pressing)\b[^.!?]{0,20}\b(?:against|to)\s+(?:you|her|hers)\b|\b(?:put|puts|placed|places)\b[^.!?]{0,20}\b(?:hand|hands)\b[^.!?]{0,20}\b(?:on|over|under)\s+(?:your|her)\s+(?:breasts?|chest|tits|pussy|crotch|thighs?)\b|\b(?:rape|rapes|raped|raping)\s+(?:you|her)\b|\b(?:draw|draws|drew|pulls? out|pulled out|brandish(?:es|ed)?|points?|pointed|aims?|aimed|raises?|raised|threatens? with)\b[^.!?]{0,40}\b(knife|blade|gun|pistol)\b|\b(knife|blade|gun|pistol)\b[^.!?]{0,40}\b(?:at|against|toward|towards)\s+(?:you|her)\b|\b(unbutton|unbuttons|unbuttoned|undo|undoes|undid|strip|strips|stripped|rip|rips|ripped|tear|tears|tore|pull|pulls|pulled|yank|yanks|yanked|lift|lifts|lifted|hike|hikes|hiked|push|pushes|pushed|take|takes|took|open|opens|opened|slide|slides|slid|remove|removes|removed)\b[^.!?]{0,40}\b(your|her)\s+(blouse|shirt|top|skirt|bra|tights|blazer|jacket|buttons|clothes|panties|underwear|dress)\b|\b(grab|grabs|grabbed|squeeze|squeezes|squeezed|grope|gropes|groped|cup|cups|cupped|fondle|fondles|fondled|touch|touches|touched|stroke|strokes|stroked|kiss|kisses|kissed|lick|licks|licked)\b[^.!?]{0,30}\b(your|her)\s+(breast|breasts|chest|tits|ass|butt|thigh|thighs|crotch|pussy|nipple|nipples)\b|\b(between|under|up)\s+(your|her)\s+(legs|skirt|thighs)\b|\b(hold|holds|held|grab|grabs|grabbed|pin|pins|pinned|press|presses|pressed|tie|ties|tied|force|forces|forced|pull|pulls|pulled|raise|raises|raised)\b[^.!?]{0,20}\bwrists?\b[^.!?]{0,30}\b(above|over|behind)\b/i;
var HURT_RX = /\b(mark|bruise|torn|ripped|unbutton|unbuttoned|open blouse)\b|\bknife\b[^.!?]{0,30}\b(throat|neck|skin|against|at)\b/i;
var LOUD_RX = /\b(slap|slaps|slapped|punch|punches|punched|smack|smacks|smacked|scream|screams|screamed|shout|shouts|shouted|yell|yells|yelled|crash|crashes|crashed|smash|smashes|smashed|slam|slams|slammed|throw|throws|threw|knock over|knocks over|knocked over)\b|\bhit(s)? (you|your|her)\b/i;
var VISIBLE_RX = /\b(kiss|kisses|kissed|undress|undresses|undressed|bend you over|bends you over|bent you over|straddle|straddles|straddled)\b/i;
var EXPO_LIFT = /\b(unbuttoned|blouse open|shirt open|bra showing|bare (breasts|chest)|torn|ripped|naked|topless|skirt up|skirt hiked|skirt lifted)\b/i;
var EXPOSED_RX = /\b(unbuttoned|blouse open|shirt open|opening at buttons|bra showing|bare (shoulders|back|breasts|chest|legs|skin|thighs)|torn|ripped|naked|topless|skirt up|skirt hiked|skirt lifted)\b/i;
var GEST = " When her phone is present and she is weighing a consequential message, her finger may hover over Send or Delete. Use this only when the phone and a real choice are part of the moment.";
var SELF_JUSTIFICATION = " Her private explanation changes slowly, only after repeated events have made the previous explanation untenable. It is usually thought, not dialogue. Do not invent a fresh excuse for each order, touch, movement or scene; most moments pass without comment. When it surfaces, let it be brief, specific to what has actually happened, and consistent with the current layer. Practical objections are used only when a real practical constraint exists.";
var FEAR12 = " As long as it is fear, she defends the fear. Once he has answered a question, it is closed: she works with his answer and never asks it again. No bargaining over her body.";
var SUB_STRIKE = /\b(slaps?|slapped|slapping|spanks?|spanked|spanking|smacks?|smacked)\b[^.!?]{0,20}\b(her|you|your)\b|\b(her|you)\b[^.!?]{0,12}\b(slap|spank|smack)\b|\b(pull|pulls|pulled|grab|grabs|grabbed|wind|winds|wound|twist|twists|twisted|fist|fists|fisted)\b[^.!?]{0,25}\b(her|your) hair\b|\bby (her|your|the) hair\b|\bhands? (on|around|at) (her|your) throat\b|\bpin(s|ned|ning)? (her|you|your)\b[^.!?]{0,15}\b(down|against|to|wrists|arms|above)\b|\b(her|your) wrists? (above|over) (her|your) head\b/i;
function strikeIn(msg) {
  var p = activeActionText(msg);
  return SUB_STRIKE.test(p) && !/\bshe\s+(slaps|spanks|smacks|pulls|grabs|pins)\b/i.test(p);
}
var SUB_DAY = ["submission 0 - she fights to the end", "submission 1 - a shorter fight; a slap is a warning she heeds", "submission 2 - a shorter fight; a slap is a warning she heeds", "submission 3 - one command, one look is enough", "submission 4 - a word is enough", "submission 5 - whatever he asks"];
var STAGE_NOW = [
  "STAGE 0 NOW: he is the technician she called. She has no reason to fear him and trusts his professional judgement and procedure. Unusual requests, proximity or gestures do not by themselves imply danger, coercion or disrespect. She may ask a practical question when she genuinely needs clarification, but does not invent suspicions or demand justification for routine work. She gives or withholds consent to personal contact on its actual merits; a request for permission is not a violation. With him: bored, superior, brief; she keeps her rank. No bargaining, no alibi, no logistics of her body: she owes him nothing.",
  "STAGE 1 NOW: he has made her believe he can hurt her, whatever it is; it does not occur to her that what he wants could be sexual; orders about clothes, posture or closeness are an eccentricity. With him: icy and too careful - longer words, furniture between them, a joke that comes out wrong." + FEAR12 + GEST,
  "STAGE 2 NOW: she has done what he told her once, and he accepted it. Anger: she wants him back in his place and the last word for herself; she carries out his orders, but makes him pay for each in coldness. Once he has answered a question, it is closed: she works with his answer and never asks it again." + GEST,
  "STAGE 3 NOW: only with her exit closed she negotiates where, when, how fast, who might see. With him: wound tight - she hears him before she sees him; coldness lasts about two sentences, then something slips: she snaps, flushes, drops a sentence halfway, cannot decide where to look." + SELF_JUSTIFICATION + GEST,
  "STAGE 4 NOW: she complies and builds the excuse as she goes. With him: raw - her hands shake and she hates it; she says things she had decided not to say, laughs in the wrong place, comes near to tears out of rage, is relieved and horrified at being relieved." + SELF_JUSTIFICATION + GEST,
  "STAGE 5 NOW: her body answers before she does, and she calls it a malfunction. With him: unguarded for seconds at a time - she asks him something real, then is frightened by it and bites." + SELF_JUSTIFICATION + GEST
];
function hm(h, m) { h = ((parseInt(h, 10) || 0) % 24 + 24) % 24; m = ((parseInt(m, 10) || 0) % 60 + 60) % 60; return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m; }

// ---------------------------------------------------------------------------
// 4. TURN MECHANICS AND EVENT RESOLUTION
// ---------------------------------------------------------------------------
// [4A] Resolve this turn from the latest valid STATE: event dice, progression,
// counters, requests, consequences, and state updates.
// --- the turn, from the bot's last STATE ---
function activeActReplies() {
  var n = 0, i, m, p;
  for (i = chatL.length - 1; i >= 0; i--) {
    m = chatL[i];
    if (!m || !m.message || (m.is_bot !== undefined && !isBotMsg(m))) { continue; }
    p = parseState(m.message);
    if (!p) { continue; }
    if (p.act === "1") { n++; } else { break; }
  }
  return n;
}
function stateDice(S) {
  var d = [], t = [], wk = !/^s/i.test(S.day), stN = parseInt(S.stage, 10) || 0, together = !S.apart, wordsNow = false;
  var ACT_END_RX = /\b(?:stop the act|end the act|we(?:'re| are) done|pull(?:s|ed)? away from (?:her|you)|I pull away(?=\s*[.!?]*$)|step(?:s|ped)? back from (?:her|you)|I step back(?=\s*[.!?]*$)|walk(?:s|ed)? away from (?:her|you)|leave(?:s|d)? her|I stop(?:(?:\s+(?:fucking|penetrating|touching|rubbing|stroking|fingering|sucking|licking|masturbating)\b)(?:\s+(?:her|you|me|him|my|your|his)(?:'s)?(?:\s+(?:pussy|vagina|ass|cock|dick|penis|breasts?|nipples?|clit))?)?)?(?=\s*[.!?]*$)|I let go(?: of (?:her|you))?(?=\s*[.!?]*$)|that's enough|enough for now|finish the scene)\b/i;
  var ACT_EXPLICIT_RX = /\b(penetrat\w*\s+(?:her|you)(?!\s+(?:defenses|mind|security|career|argument|point))|penetrat\w*\s+(?:her|your)\s+(?:vagina|pussy|ass)|fuck(?:s|ed|ing)?\s+(?:her|you|me|him)(?!\s+(?:up|over|off|plan|plans|schedule|career|chances|life|mind))|have sex(?: with (?:her|you))?|intercourse with (?:her|you)|make love(?: to (?:her|you))?|masturbat\w*|handjob|blow ?job|deep ?throat|cunnilingus|rimming|use your mouth on (?:her|you|me|him)|go down on (?:her|you)|put it inside (?:her|you)|put your cock|insert\w*\s+(?:your |his |my )?(?:cock|dick|penis)\s+(?:into|in)\s+(?:her|you|pussy|vagina|ass|mouth)|insert\w*\s+(?:your |his |my )?(?:finger|toy)\s+(?:into|in)\s+(?:her(?:'s)?\s+(?:pussy|vagina|ass|anus|clit)|your\s+(?:pussy|vagina|ass|anus|clit)|pussy|vagina|ass|anus|clit)|finger\w*\s+(?:her|you)(?:'s)?(?:\s+(?:pussy|vagina|ass|clit))?|(?:touch|rub|stroke|caress|kiss|fondle|pinch|lick|suck)\w* her (pussy|clit|breasts?|nipples?)|suck\w* her (cock|dick|penis)|suck\w* (?:my |your |his )?(cock|dick|penis|me|him|it)|lick\w* (?:my |your |his )?(cock|dick|penis)|put (?:my|your|his) cock in (?:her|your) mouth|(?:make|have) her take (?:my|your|his) (?:cock|dick|penis) in (?:her|your) mouth|eat (?:her|you) out|use my mouth on (?:her|you)|lick\w* (?:her|your)(?:'s)? (?:pussy|vagina|clit))\b/i;
  var actionText = activeActionText(ACTION_AFTER_INTENT_RX.test(lastMsg) ? lastMsg.replace(/^.*?(?:[,.!?;]|\b(?:then|and then|and|but|so)\b)\s*/i, "") : lastMsg.replace(INTENT_PREFIX_RX, ""));
  var prevBotTurns = botStates(2), prevBotTurn = prevBotTurns[0], prevBotProse = prevBotTurn ? visibleBotText(prevBotTurn.txt) : "";
  var recentBotProse = prevBotTurns.map(function (b) { return visibleBotText(b.txt); }).join("\n");
  var vicMsg = lastMsg;
  var vicActionText = activeActionText(actionText);
  var priorFingerMouth = /(?:\b(?:finger|thumb)\b[^.!?]{0,100}\b(?:in|inside|into|around)\s+(?:her|your)\s+mouth\b|\bmouth\b[^.!?]{0,100}\b(?:finger|thumb)\b)/i.test(prevBotProse);
  var priorPenisMouth = /(?:\b(?:cock|dick|penis)\b[^.!?]{0,70}\b(?:in|inside|into)\s+(?:her|your)\s+mouth\b|\bmouth\b[^.!?]{0,70}\b(?:cock|dick|penis)\b)/i.test(prevBotProse);
  var phantomFingerAct = /^1$/.test(String(S.act || "0")) && String(S.stim || "none") === "mouth" && priorFingerMouth && !priorPenisMouth && !ACT_EXPLICIT_RX.test(vicActionText);
  if (phantomFingerAct) { S.act = "0"; S.stim = "none"; S.orgasms = "0"; t.push("STATE REPAIR: the previous reply treated a finger or thumb in her mouth as oral sex. That was physical contact only. Restore act=0, stim=none, orgasms=0; do not continue the invented oral act."); }
  var actWas = /^1$/.test(String(S.act || "0")), actAttempted = !actWas && !nonActionIntent && !actEndOnly && ACT_EXPLICIT_RX.test(vicActionText), actStarted = actAttempted && together;
  var actEnding = (actWas || actStarted) && (ACT_END_RX.test(vicMsg) || leaveNow || !together);
  var actNow = (actWas || actStarted) && !actEnding;
  var inAct = actNow, rails = together && /^none/i.test(trim(String(S.f.orders || "none"))) && /^none/i.test(trim(String(S.f.habit || "none")));
  function setApart(v) { S.apart = v; together = !v; inAct = actNow; rails = together && /^none/i.test(trim(String(S.f.orders || "none"))) && /^none/i.test(trim(String(S.f.habit || "none"))); }
  var dnNow = calDay(S), nowAbs = dnNow * 1440 + S.h * 60 + S.m;
  var origDay = S.day, dn0 = dnNow, origNowAbs = nowAbs;
  if (dnNow !== S.daynum) { t.push("CALENDAR: today is " + S.day + ", so daynum is " + dnNow + " - write it."); }
  var botDay = S.daynum > 0 && dnNow > S.daynum;
  S.daynum = dnNow;
  var missF = [], rq;
  for (rq = 0; rq < REQUIRED.length; rq++) { if (S.f[REQUIRED[rq]] === undefined && !((REQUIRED[rq] === "training" || REQUIRED[rq] === "done") && (parseInt(S.stage, 10) || 0) < 2)) { missF.push(REQUIRED[rq]); } }
  if (missF.length) { t.push("STATE REPAIR: your last STATE has no " + missF.join(", ") + " - write " + (missF.length > 1 ? "them" : "it") + " again in this reply, true to the story" + (missF.indexOf("room") !== -1 ? " (room: door open or closed, partition clear or tinted)" : "") + "."); }
  function nextOpenTaskAbs(fromAbs, toAbs, onlyTasks) {
    var items = String(S.f.open || "").split(";"), i, item, a, best = null;
    for (i = 0; i < items.length; i++) {
      item = trim(items[i]);
      if (!item || !/@/.test(item) || /unresolved/i.test(item) || /^\s*(!\s*[123]\s*)?failed:/i.test(item)) { continue; }
      if (onlyTasks && !isPlayerTask(item) && !TICKET_EVENT_RX.test(item) && !/\bpractise\b/i.test(item)) { continue; }
      a = stampAbs({ day: origDay }, dn0, item);
      if (a !== null && a > fromAbs && a <= toAbs && (best === null || a < best)) { best = a; }
    }
    return best;
  }
  var opItems = String(S.f.open || "").split(";"), takeIt = null, takeAbs = null, crossDay = false, sameDayTake = 0, taskStoppedCrossDay = false, forcedSkipMin = 0;
  if (!SKIP_RX.test(lastNar)) { takeIt = matchTask(lastMsg, opItems, false); if (takeIt) { takeAbs = stampAbs(S, dnNow, takeIt); if (takeAbs === null || takeAbs <= nowAbs) { takeIt = null; takeAbs = null; } } }
  if (takeAbs !== null) {
    if (Math.floor(takeAbs / 1440) === dnNow && takeAbs % 1440 <= DAY_END) { sameDayTake = takeAbs - nowAbs; }
    else { crossDay = true; dnNow = Math.floor(takeAbs / 1440); nowAbs = takeAbs; S.day = dayName(dnNow); S.h = Math.floor((takeAbs % 1440) / 60); S.m = takeAbs % 60; S.daynum = dnNow; wk = !/^s/i.test(S.day); }
  }
  var MORN_RX = /\b(morning comes|the next morning|next morning|the next day|next day|morning arrives|it is morning|in the morning|by morning|she wakes up|the night passes|night passes)\b|\u0443\u0442\u0440\u043e|\u043d\u0430\u0443\u0442\u0440\u043e|\u0441\u043b\u0435\u0434\u0443\u044e\u0449\u0438\u0439 \u0434\u0435\u043d\u044c/i, mornJump = false;
  var jumpOff = [], dM0 = jumpDays(lastNar), daysJ = 0;
  var NIGHT_RX = /\b(the next morning|next morning|morning comes|the next day|next day|the night passes|night passes)\b/i, partedNow = false;
  if (!crossDay && takeAbs === null && dM0) {
    if (!S.apart) { setApart(true); partedNow = true; }
    daysJ = dM0;
    var wkTargetD = !/^s/i.test(dayName(dn0 + daysJ));
    var wkD = wkTargetD ? 7 * 60 + 5 * rint(0, 6) : 8 * 60 + 30 + 5 * rint(0, 12);
    var targetJumpAbs = (dn0 + daysJ) * 1440 + wkD;
    var taskStopD = nextOpenTaskAbs(origNowAbs, targetJumpAbs, true);
    if (taskStopD !== null && taskStopD < targetJumpAbs) {
      if (Math.floor(taskStopD / 1440) === dn0) {
        forcedSkipMin = taskStopD - origNowAbs;
      } else {
        taskStoppedCrossDay = true;
        dnNow = Math.floor(taskStopD / 1440); daysJ = dnNow - dn0;
        S.day = dayName(dnNow); S.daynum = dnNow; wk = !/^s/i.test(S.day);
        S.h = Math.floor((taskStopD % 1440) / 60); S.m = taskStopD % 60; nowAbs = taskStopD; crossDay = true;
      }
    } else {
      mornJump = true; crossDay = true; dnNow = dn0 + daysJ; S.day = dayName(dnNow); S.daynum = dnNow; wk = !/^s/i.test(S.day);
      S.h = Math.floor(wkD / 60); S.m = wkD % 60; nowAbs = targetJumpAbs;
    }
    if (crossDay) {
      jumpOff = String(S.f.open || "").split(";").filter(function (x) { var a = stampAbs({ day: origDay }, dn0, x); return a !== null && a < nowAbs && !/unresolved|refused:/i.test(x); }).map(function (x) { return trim(stripW(x).replace(/\s*@.*$/, "")).replace(/^task:\s*/i, ""); }).slice(0, 5);
    }
  }
  if (!crossDay && !forcedSkipMin && takeAbs === null && !S.apart && (S.h >= 18 || S.h < 5) && !/["\u201c]/.test(lastMsg) && NIGHT_RX.test(lastMsg)) { setApart(true); partedNow = true; }
  if (!crossDay && !forcedSkipMin && takeAbs === null && S.apart && ((MORN_RX.test(lastNar) && (S.h >= 18 || S.h < 5)) || (S.h >= 12 && !/["\u201c]/.test(lastMsg) && /\b(the next morning|next morning|morning comes|the next day|next day)\b/i.test(lastMsg)))) {
    var dnM = (S.h >= 5) ? dn0 + 1 : dn0, wkMFlag = !/^s/i.test(dayName(dnM));
    var wkM = wkMFlag ? 7 * 60 + 5 * rint(0, 6) : 8 * 60 + 30 + 5 * rint(0, 12);
    var targetMornAbs = dnM * 1440 + wkM;
    var taskStopM = nextOpenTaskAbs(origNowAbs, targetMornAbs, true);
    if (taskStopM !== null && taskStopM < targetMornAbs) {
      if (Math.floor(taskStopM / 1440) === dn0) {
        forcedSkipMin = taskStopM - origNowAbs;
      } else {
        mornJump = true; crossDay = true; dnNow = dnM; S.day = dayName(dnNow); S.daynum = dnNow; wk = !/^s/i.test(S.day);
        S.h = Math.floor((taskStopM % 1440) / 60); S.m = taskStopM % 60; nowAbs = taskStopM;
      }
    } else {
      mornJump = true; crossDay = true; dnNow = dnM; S.day = dayName(dnNow); S.daynum = dnNow; wk = !/^s/i.test(S.day);
      S.h = Math.floor(wkM / 60); S.m = wkM % 60; nowAbs = targetMornAbs;
    }
  }
  if (crossDay) { S.weather = seasonWeather(dateOf(dnNow).m, ""); }
  var skipMin = forcedSkipMin || sameDayTake, skM, nowMin0 = S.h * 60 + S.m, skipPull = false, explicitT = !!forcedSkipMin, eventInSkip = false, skipEv = "";

  if (!forcedSkipMin && !sameDayTake && SKIP_RX.test(lastNar) && !DAYPASS.test(lastNar) && !jumpDays(lastNar)) {
    var hw = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, "a few": 3, several: 4 };
    skM = lastMsg.match(/\b(an?|one|two|three|four|five|six|a few|several|\d+) hours?\b/i);
    var unT = lastMsg.match(/\b(until|till|to|\u0434\u043e)\s+(\d{1,2})[:.](\d{2})\b/i), unM = unT ? parseInt(unT[2], 10) * 60 + parseInt(unT[3], 10) : -1, miT = lastMsg.match(/\b(\d{1,3}) (minutes?|min)\b/i);
    if (unM > nowMin0) { skipMin = unM - nowMin0; explicitT = true; }
    else if (miT) { skipMin = parseInt(miT[1], 10); explicitT = true; }
    else if (skM) { explicitT = true; skipMin = 60 * (hw[skM[1].toLowerCase()] || parseInt(skM[1], 10) || 2); }
    else if (/after (the|her|that) meeting/i.test(lastMsg)) { skipMin = 60; }
    else if (/that evening|by evening|in the evening|\u0432\u0435\u0447\u0435\u0440\u043e\u043c/i.test(lastMsg)) { skipMin = Math.max(30, 19 * 60 + 30 - nowMin0); }
    else {
      var scTxt = String(S.place || "") + " " + String(S.f.pos || "") + " " + lastBotText().slice(-700);
      if (/\b(board|boardroom|floor 60|session)\b/i.test(scTxt)) { skipMin = 5 * Math.round(rint(90, 120) / 5); }
      else if (/\b(meeting|briefing|conference|review|call with|video call)\b/i.test(scTxt)) { skipMin = 5 * Math.round(rint(45, 75) / 5); }
      else if (/\b(lunch|dinner|restaurant|cafe|bar)\b/i.test(scTxt)) { skipMin = 5 * Math.round(rint(45, 70) / 5); }
      else if (/\b(lift|elevator|corridor|limo|car|lobby)\b/i.test(scTxt)) { skipMin = 5 * Math.round(rint(10, 20) / 5); }
      else if (HOME_RX.test(scTxt) && nowMin0 >= LEAVE_TOWER) { skipMin = Math.max(30, DAY_END - nowMin0); }
      else { skipMin = 5 * Math.round(rint(60, 150) / 5); }
    }
    if (nowMin0 + skipMin > DAY_END) { skipMin = Math.max(0, DAY_END - nowMin0); }
    if (skipMin > 0 && S.apart && stN >= 1) { skipPull = true; }
  }
  var dayMont = false;
  if (!forcedSkipMin && !mornJump && !sameDayTake && S.apart && DAYPASS.test(lastNar) && !arriveNow && !/morning|next day|\u0443\u0442\u0440\u043e|\u0441\u043b\u0435\u0434\u0443\u044e\u0449\u0438\u0439 \u0434\u0435\u043d\u044c/i.test(lastMsg)) {
    var dTgt = /night falls/i.test(lastMsg) ? 21 * 60 : /evening comes/i.test(lastMsg) ? 19 * 60 + 30 : DAY_END;
    if (nowMin0 < dTgt) { skipMin = dTgt - nowMin0; explicitT = true; dayMont = true; }
  }
  var contSkip = CONT_RX.test(lastMsg);
  if (skipMin === 0 && CONT_RX.test(lastMsg)) { t.push("CONTINUE: the scene goes on to its next real beat - how much time that takes is yours to judge by the scene; routine may pass in a sentence, and nothing is skipped that matters."); }
  var moveInSkip = false, mvO, mA;
  if (skipPull) { moveInSkip = true; }
  if (skipMin > 0 && stN === 1 && S.apart) {
    mvO = String(S.f.open || "").match(/[^;]*goes to him[^;]*/i);
    if (mvO) { mA = stampAbs(S, dnNow, mvO[0]); if (mA !== null && mA - nowAbs < skipMin) { skipMin = Math.max(1, mA - nowAbs); } }
  }
  if (skipMin === 0 && !sameDayTake && !takeIt && S.apart && stN >= 1 && nowMin0 < DAY_END - 60 && !/^\s*\/\//.test(lastMsg) && !SOLO_BUSY.test(lastMsg)) {
    skipMin = Math.min(DAY_END - nowMin0, 5 * Math.round(rint(40, 180) / 5)); moveInSkip = true;
  }
  if (!crossDay && !sameDayTake && skipMin > 0 && nowMin0 + skipMin > DAY_END) { skipMin = Math.max(0, DAY_END - nowMin0); }
  if (skipMin > 0 && !sameDayTake) {
    if (S.apart && !dayMont && !explicitT) { skipMin = Math.min(skipMin, 5 * Math.round(rint(60, 90) / 5)); }
    var skFirst = nextOpenTaskAbs(nowAbs, nowAbs + skipMin, false);
    if (skFirst !== null) {
      skipMin = Math.max(1, skFirst - nowAbs); moveInSkip = false;
      t.push("TIME SKIP STOPPED AT TASK: time stops at " + hm(Math.floor((skFirst % 1440) / 60), skFirst % 60) + " because a scheduled task or event falls due then; do not skip past it.");
    } else if (S.apart && !dayMont && rnd() < 1 - Math.pow(0.65, skipMin / 60)) {
      skipMin = Math.max(10, 5 * Math.round(rint(15, skipMin) / 5)); moveInSkip = false; eventInSkip = true;
      var skPe = pick(PHONE_EVENTS);
      skipEv = (rnd() < 0.55 && skPe.who !== "The technician") ? ("her phone: " + skPe.who + " " + skPe.why) : rollEvent(S);
      t.push("WHERE THE TIME STOPS, " + hm(Math.floor(((nowMin0 + skipMin) % 1440) / 60), (nowMin0 + skipMin) % 60) + ": " + skipEv + ". The reply ends on it - what she does about it is hers, and he can step in after.");
    }
  }
  if (S.apart && takeIt && /port|her ticket/i.test(takeIt)) { setApart(false); }
  if (mornJump) { skipMin = 0; eventInSkip = false; skipPull = false; t = t.filter(function (x) { return !/^(HER DECISION|WHERE THE TIME STOPS|TIME PASSES|HER MOVE|CONTINUE)/.test(x); }); }
  if ((actWas || actStarted) && (skipMin > 0 || crossDay || mornJump) && !actEnding) { actEnding = true; actNow = false; inAct = false; }
  var effAbs = nowAbs + skipMin;
  if (actAttempted && !together) { t.push("HE IS NOT WITH HER AT THE START OF THIS TURN: do not treat physical contact as already happening. If he arrives now, resolve the arrival first; physical contact can begin only in a later turn once STATE says together."); }
  if (skipMin > 0) {
    var tM = nowMin0 + skipMin, tH = Math.floor(tM / 60), where = (!wk) ? "at home or wherever her weekend has taken her" : tM < LEAVE_TOWER ? "still in the tower - her office, a meeting, a corridor" : tM < HOME_BY ? "in the limo on the way home" : "at the penthouse, changed out of work clothes";
    t.unshift((takeIt ? "TASK TAKEN: he goes to it - " + stripW(takeIt).replace(/@.*$/, "").replace(/^\s*task:\s*/i, "") + ". The scene starts as he arrives. " : "") + (contSkip ? "CONTINUE: he hands the scene to her, and it moves forward - skip what is routine and go to her next real beat. " : "") + "TIME PASSES, set by the engine: the header is now " + hm(tH, tM % 60) + " (it was " + hm(S.h, S.m) + "). The scene runs on to its end. What happened in between is told as her memory - past tense, inside her head, a few sharp fragments she keeps replaying: __BEATS__" + "; his own action in his message happened somewhere in that time. Then the present resumes, present tense." + CAST + " At " + hm(tH, tM % 60) + " she is " + where + ". Her arousal is back down to its floor. Her tension is now __TEN__: it has come down only as far as what is unresolved allows.");
  }
  var mo = dateOf(dnNow).m;
  // training, by her real level and submission
  var trk, tm, tLv, tKp, pG, pF, r, trainingAward = "";
  var trPend = [];
  var pendingFailMatch = String(S.f.open || "").match(/training fail pending:\s*(mouth|receiving|anal)/i);
  var pendingFailTrack = pendingFailMatch ? pendingFailMatch[1].toLowerCase() : "";
  var failContinues = !!pendingFailTrack && together && !crossDay && (actWas || actStarted) && !actEndOnly && !nonActionIntent && ((ACT_EXPLICIT_RX.test(lastMsg) && TR[pendingFailTrack].test(lastMsg)) || /^\s*i\s+(?:continue|keep going|go on)(?:\s+(?:the same|this|that)\s+(?:oral|mouth|receiving|anal)\s+(?:act|attempt|action))?\s*[.!?]*$/i.test(lastMsg));
  var failStopped = !!pendingFailTrack && (actEndOnly || !together || crossDay || !(actWas || actStarted));
  var trainingPenaltyTrack = failContinues ? pendingFailTrack : "";
  for (trk in TR) {
    if (stN < 2 || !together || nonActionIntent || actEndOnly || (pendingFailTrack && trk === pendingFailTrack) || !TR[trk].test(vicMsg) || !ACT_EXPLICIT_RX.test(vicMsg)) { continue; }
    tm = String(S.training).match(new RegExp(trk + "\\s*(?:level|lvl|stage)?\\s*(\\d)(?:\\s*,?\\s*(\\d)\\s*\\/\\s*3)?", "i"));
    tLv = tm ? parseInt(tm[1], 10) : 0; tKp = tm && tm[2] ? parseInt(tm[2], 10) : 0;
    var lvE = (typeof LEVEL_TEXT === "object" && LEVEL_TEXT) ? LEVEL_TEXT[trk + " level " + Math.min(5, tLv)] : null, lvTx = [];
    if (lvE && typeof lvE === "object") { if (trim(String(lvE.technique || ""))) { lvTx.push(trim(String(lvE.technique))); } if (trim(String(lvE.confidence || ""))) { lvTx.push(trim(String(lvE.confidence))); } if (trim(String(lvE.cues || ""))) { lvTx.push(trim(String(lvE.cues))); } }
    if (lvTx.length) { t.push("WHAT SHE CAN DO, " + trk + " level " + Math.min(5, tLv) + ": " + lvTx.join(" ")); }
    if (trk === "anal" && tLv < 2) { t.push("ANAL IS AT LEVEL " + tLv + ": closed. She refuses clearly and physically; her body will not allow the act whatever is ordered. Do not make her offer a substitute or negotiate unless she independently chooses to."); }
    pG = Math.min(0.8, 0.2 + 0.08 * S.submission + 0.05 * Math.max(0, stN - 2) + (S.arousal >= 6 ? 0.1 : 0) + (new RegExp(trk, "i").test(S.kinks) ? 0.1 : 0));
    pF = Math.max(0.05, 0.4 - 0.07 * S.submission - 0.08 * tLv);
    r = rnd();
    if (r < pG) {
      trainingAward = trk; t.push("TRAINING ROLL, " + trk + ": GOOD. The engine awards exactly one progress step and writes the result directly into STATE; do not calculate or invent a second increase. PLAYER NOTIFICATION: after the scene prose and immediately before the STATE line, append one separate italic sentence. If the current level is already 5, use *Victoria's " + (trk === "mouth" ? "blowjob" : trk) + " skill is now at its peak and cannot increase further.* If this progress step raises the level and the TRAINING LEVEL notification is generated, that level-up notification replaces the improvement notification; do not print both. Otherwise use *Victoria's " + (trk === "mouth" ? "blowjob" : trk) + " skill has improved.*");
    }
      else if (r < pG + pF) { trPend.push("training fail pending: " + trk); t.push("TRAINING ROLL, " + trk + ": FAIL. No progress. Let her respond to the specific failure in her own voice; do not force a plea or promise to practise. PLAYER NOTIFICATION: after the scene prose and immediately before the STATE line, append one separate italic sentence: *Victoria's " + (trk === "mouth" ? "blowjob" : trk) + " skill remains unchanged.* This is now pending: if his next message shows that he stops, schedule solo practice only if she actually chooses it; if he continues this same action after the explicit FAIL, apply exactly one level penalty. Do not decide what he does before his next message."); }
    else { t.push("TRAINING ROLL, " + trk + ": it goes exactly as her level allows. No progress."); }
    break;
  }
  // kinks, by real counts in done
  if (together && S.arousal >= 4 && String(S.act || "0") === "1" && !/^none/i.test(S.done)) {
    var dl = S.done.split(/[;,]/), dq, dm, dOk = [];
    for (dq = 0; dq < dl.length; dq++) {
      dm = trim(dl[dq]).match(/^(.+?)\s*x\s*(\d+)$/i);
      if (!dm || /nipple/i.test(dm[1]) || new RegExp("\\b" + kStem(dm[1]), "i").test(S.kinks)) { continue; }
      if (/pain/i.test(dm[1]) && !(stN === 5 && /spank/i.test(S.kinks) && /nipple/i.test(S.kinks))) { continue; }
      dOk.push(dm);
    }
    if (dOk.length) { dm = dOk[Math.floor(rnd() * dOk.length)]; if (rnd() < kinkChance(parseInt(dm[2], 10))) { d.push("KINK ROLL: if " + dm[1] + " happens in this reply, her body learns it: move it from done to kinks. She does not know why, and hates it."); } }
  }
  // interruptions in an act, by place, hour and crowd
  if (inAct) {
    var im = String(S.intr).match(/(\d+)\s*\(?([a-z]*)/i), iK = actStarted ? 0 : (im ? parseInt(im[1], 10) : 0), iLast = im ? im[2].toLowerCase() : "", crw = crowd(S), actReplies = activeActReplies();
    if (iK >= 3) { t.push("TOO MANY INTERRUPTIONS (" + iK + " in this act): she has been pulled out of it again and again; whether she wants to stop, move it somewhere else, or go on with half her mind on the door depends on where they are and how today has gone. A genuine safety issue always ends it."); }
    if (iK === 0 && actReplies >= 4) {
      var se = { k: "phone", t: phoneText(S) };
      t.push("GUARANTEED PHONE INTERRUPTION, the act has reached its fourth reply without an interruption: " + se.t + ". Victoria notices first and acts first; she answers or lets it ring, in her own voice. It leaves a consequence in knows and open. Write 'intr: 1 phone'; if she answers, write call until it ends.");
    } else if (rnd() < (iK === 0 ? 0.25 + 0.08 * crw : 0.06 + 0.04 * crw)) {
      var se = rollSceneInt(S, iLast);
      t.push("INTERRUPT, number " + (iK + 1) + " in this act: " + se.t + ". Victoria notices first and acts first: she hides what can be seen and answers in her own voice. It may pass in seconds or end the act. It leaves a consequence in knows and open. Write 'intr: " + (iK + 1) + " " + se.k + "'." + (se.k === "phone" ? " If she answers, write call until it ends." : ""));
    }
  }
  // someone walks in on them in her office before anything has started
  var outsideIn = false;
  if (together && !inAct && !rails && herOffice(S.place) && rnd() < (workHours(S) ? 0.05 : 0.02)) {
    outsideIn = true;
    t.push("INTRUSION, starts now: " + pick(workHours(S) ? INTRUDE : INTRUDE_LATE).t + ". Victoria hears it first and moves before the door is fully open: distance, clothes, posture, her work voice. The newcomer sees only what pos and her move leave visible. Voice them in their own words.");
  }
  // the world, when nothing intimate is going on
  if (!inAct) {
    var calm = rnd(); if (eventInSkip) { calm = 0.99; }
    if (calm < 0.15 && !outsideIn) {
      var pe = pick(PHONE_EVENTS);
      if (pe.who !== "The technician" || S.apart) {
        outsideIn = true;
        var fu = nowMin0 + skipMin + 45, fuS = stampAt(dnNow, fu);
        d.push("THE PHONE BUZZES: " + pe.who + " " + pe.why + ". Show the buzz, the screen, her decision. If she answers and it goes on, write call; if not, '" + pe.who + " - no answer yet " + fuS + "' goes on open.");
      }
    }
    if (together && skipMin === 0 && !outsideIn && rnd() < 0.02 + 0.02 * crowd(S)) {
      outsideIn = true;
      var seW = rollSceneInt(S, "phone");
      d.push("THE PLACE BREAKS IN, now: " + seW.t + ". Victoria notices first and meets it at its real size, in her own voice - with a stranger as with a stranger, with Mei as with Mei; whoever it is sees only what pos and her move leave visible. It may pass in seconds or change the scene; if someone saw something worth telling, it goes in knows.");
    }
  }
  var addX = [], knowsFix = null, nmS = trim(String(S.f.name || "unknown")).replace(/\s*\((heard|file)\)\s*$/i, ""), knS = String(S.knows || "nobody");
  var kpts = knS.split(";"), kpo = [], kpi, kSubj, kDrop = false;
  for (kpi = 0; kpi < kpts.length; kpi++) {
    if (!trim(kpts[kpi])) { continue; }
    kSubj = trim(kpts[kpi]).split(/\s+-\s+|\s+(noticing|suspicious|acting|knows|saw|heard|has seen)\b/i)[0];
    if (/^(the\s+)?(technician|him|he|B3-7741|\{\{user\}\})\b/i.test(kSubj) || (!/^unknown/i.test(nmS) && nmS.length > 2 && kSubj.indexOf(nmS) !== -1)) { kDrop = true; } else { kpo.push(trim(kpts[kpi])); }
  }
  if (kDrop) { knowsFix = kpo.length ? kpo.join("; ") : "nobody"; }
  var knEff = knowsFix || knS;
  var knC = String(knEff).split(";").filter(function (x) { return trim(x) && !/^\s*(victoria|she|he|him|b3-7741|the technician)\b/i.test(trim(x)) && /\b(noticing|suspicious|acting|knows|saw|heard|has seen)\b/i.test(x); });
  if (knC.join("; ") !== String(knEff)) { knEff = knC.length ? knC.map(function (x) { return trim(x); }).join("; ") : "nobody"; knowsFix = knEff; }
  var step = /(noticing|suspicious|acting)/i.test(knEff) ? nextStep({ knows: knEff }) : "";
  if (step) { d.push("SOMEONE ACTS ON WHAT THEY KNOW: " + step + (outsideIn ? " Something else already breaks in now, so it goes on open with an hour." : " It happens now, or goes on open with an hour.")); }
  var wxP = crossDay ? 0 : Math.min(0.6, 0.03 + (1 - Math.pow(0.85, skipMin / 60)));
  if (botStates(2).length > 1 && rnd() < wxP) { var wxNew = seasonWeather(mo, S.weather); if (wxNew && wxNew.toLowerCase() !== String(S.weather || "").toLowerCase()) { t.push("WEATHER: it turns from " + S.weather + " to " + wxNew + (skipMin > 0 ? " in the time that passed" : "") + ". Show what it changes outside, or through the window; it is in the header and the STATE."); S.weather = wxNew; } }
  var lH = Math.floor(((nowMin0 + skipMin) % 1440) / 60), lMn = (nowMin0 + skipMin) % 60, lt = lH >= 5 && lH < 7 ? "early light, the city still grey" : lH < 12 && lH >= 7 ? "bright morning" : lH < 17 && lH >= 12 ? "daylight" : lH < 19 && lH >= 17 ? "dusk" : lH < 22 && lH >= 19 ? "dark outside, the street lights on" : "full dark";
  var glassNow = ((lH >= 7 && lH < 17) ? "Hard daylight on the towers, the solar glass and the sky-bridges. By day every sign on the towers is switched off, and the sun is on the solar glass." : (lH >= 17 && lH < 19) ? "Dusk: the city through the window, its first lights coming on." : (lH >= 5 && lH < 7) ? "The city still grey through the window." : "Night: the city's lights through the window.") + "";
  var plL = String(S.place || ""), carMoves = together && placeIs(plL, "limo|car|cab|taxi") && /parked|garage|stopped|standing|parking|kerb|curb/i.test(plL) && DRIVE_RX.test(lastMsg);
  var driving = !carMoves && placeIs(plL, "limo|car|cab|taxi") && !/parked|garage|stopped|standing|parking/i.test(plL) && /\b(driving|moving|on the move|en route|on the way|route|through the city)\b/i.test(plL);
  var driveMin = (together && skipMin === 0 && (carMoves || driving)) ? rint(2, 4) : 0;
  if (carMoves) { t.push("THE CAR MOVES: his message sets the car going. In this reply she gives the driver the order on the intercom, in her own words - the route is hers to choose - and the limo pulls out; from here the place is " + (/^limo/i.test(plL) ? "'limo, driving through the city'" : "'car, driving through the city'") + ", and its windows show the city and the weather."); }
  if (!carMoves && placeIs(plL, COVERED)) { t.push("LIGHT NOW (" + hm(lH, lMn) + "): no sky reaches this place - no daylight and no weather in it, only its own light. The weather outside (" + S.weather + ") is only on people who came in from it."); }
  else { t.push("LIGHT NOW (" + hm(lH, lMn) + ", " + S.weather + "): " + lt + ". " + glassNow + " Windows, shadows and skies show exactly this."); }
  var airK = airOf(String(carMoves ? "" : S.place || "")), sea = SEASON[mo];
  if (airK !== "in" && sea) { t.push("AIR, " + sea.n + ": " + sea.t + ", humidity " + sea.hum + "%" + (placeIs(String(S.place || ""), COVERED) ? "" : " - " + sea.feel) + ". It is on her skin, her hair, her clothes and her makeup while she is in it; upstairs, indoors, the air is held at 21C and dry."); }
  var hearT = together ? hearNow(carMoves ? { place: "limo, driving", f: S.f } : S) : "";
  if (hearT) { t.push("WHO CAN HEAR, a fact of this place: " + hearT + ". She judges what she says and does by it, the same way in every reply."); }
  var stillN = (together && skipMin === 0 && !driveMin) ? clockStill(S) : 0;
  if (stillN >= 3) { t.push("THE CLOCK: the header has stood at " + hm(S.h, S.m) + " for " + stillN + " replies; this reply moves it on by what the scene takes."); }
  if (stN === 0 && together) { t.push("PROPORTION, stage 0 - he is the technician and she has no reason to fear him; judge the man, not only his last move. Within his job, however rudely, however roughly, his manner. She trusts him completely otherwise. Outside his job - touching her face or hair longer than the check needs, accessing or using data beyond the scope of the authorized diagnostic procedure, disclosing her private data, ordering her around: empty threats sized to it, his rating, his supervisor; never ruin, never prison. A weapon, a blow, or anything sexual - undressing her, his hands on her breasts or under her skirt, pinning her body down against the desk, the wall or the chair, his body pressed to hers: to her it is the start of a rape, and she presses the button. Once he has done one of these, everything after it is the same. His hands put out the spark, never the fire: against her pride she goes quiet; against this she fights with her whole body."); }
  else if (stN >= 1 && together) { t.push("PROPORTION, stage " + stN + ": she believes he can hurt her. Judge what he could do to her life, not only what he has just said or done. She knows a call to security means a report, badge logs, footage and questions she would have to answer. Do not use security as a routine threat, bluff, or automatic exit. Do not threaten his career, reputation, freedom or invent an alarm, button, guard response or arrival time unless the scene establishes a real means and a concrete reason. A grab or attempt to undress her may raise tension and provoke physical resistance, but do not turn every touch into the same full-body struggle. The button is for a weapon, a real injury, him losing control or a third person."); }
  if (STAGE_NOW[Math.min(5, stN)]) { t.push("WHERE THEY ARE, stage " + Math.min(5, stN) + ": " + STAGE_NOW[Math.min(5, stN)].replace(/^STAGE \d NOW: /, "") + " TODAY: __SUB__"); }
  // the button, decided by the engine at stage 0
  var opnB = String(S.f.open || "");
  var fireNow = stN === 0 && (/(?:guards? at her door)/i.test(opnB) || HURT_RX.test(String(S.f["on her"] || "") + " " + S.changed) || (together && activeMatch(TOP_TIER, lastMsg)));
  wordsNow = fireNow;
  if (wordsNow) { t.push("STAGE 1 BEGINS: this reply is the transition out of stage 0. Resolve the event with stage-0 behavior and the button rule if it applies; end the STATE at stage 1. Stage 1 behavior begins on the next reply."); }
  var newTasks = wordsNow ? ["New task: Break Victoria Chen"] : [], newFailed = [], oi, oe, oT, oDesc, dueL = [], soonL = [], keepL = [], addL = [], dueAt = [], dueT = [], practiceTrack = "";
  var oParts = opnB.split(";");
  for (oi = 0; oi < oParts.length; oi++) {
    oe = trim(oParts[oi]); if (!oe || /^none/i.test(oe)) { continue; }
    if (/rin files a ticket/i.test(oe)) { continue; }
    if (takeIt && trim(oe) === trim(takeIt)) { continue; }
    if (/^\s*(!\s*[123]\s*)?failed:/i.test(oe)) { var fAb = stampAbs(S, dnNow, oe); if (fAb === null || Math.floor(fAb / 1440) >= dnNow) { keepL.push(oe); } continue; }
    oT = stampAbs(S, dnNow, oe);
    if (/port still drifting|morning self-check/i.test(oe)) {
      if (oT !== null && oT <= effAbs + 15) {
        var portDue = oT + 120;
        keepL.push("!2 task: Victoria Chen's port ticket, floor 91 " + stampAt(Math.floor(portDue / 1440), portDue % 1440));
      } else { keepL.push(oe); }
      continue;
    }
    if (oT !== null && oT <= nowAbs && /\b(calling|is calling|on the line|on a call)\b/i.test(oe)) { continue; }
    if (oT !== null && oT <= nowAbs && together && /^\s*practise\s+(mouth|receiving|anal)\s+alone\b/i.test(stripW(oe))) { keepL.push(oe); t.push("SOLO PRACTICE WAITING: the task is due, but she is not alone. Keep it open; do not perform it, remove it or award progress until STATE says they are apart."); continue; }
    if (oT === null) { keepL.push(oe); continue; }
    oDesc = trim(stripW(oe).replace(/\s*@\s*(?:[A-Za-z]{3}[a-z]*\.?\s+)?(?:d\d+\s+)?\d{1,2}:\d{2}/, ""));
    if (oT - effAbs <= 2) { dueL.push(oDesc); dueT.push(oT); dueAt.push(oT <= effAbs ? (oT < nowAbs - 60 ? "overdue - it happened while the page looked elsewhere, and its consequences are there now" : "now") : "at " + hm(Math.floor((oT % 1440) / 60), oT % 60)); }
    else { keepL.push(oe); if (oT - effAbs <= 30) { soonL.push(oDesc + " in " + (oT - effAbs) + " minutes"); } }
  }
  for (oi = 0; oi < dueL.length; oi++) {
     var practiceDueMatch = String(dueL[oi]).match(/^\s*practise\s+(mouth|receiving|anal)\s+alone\b/i);
     if (practiceDueMatch && !together) { practiceTrack = practiceDueMatch[1].toLowerCase(); t.push("SOLO PRACTICE: she is alone and completes the scheduled " + practiceTrack + " practice now; award exactly one progress step."); continue; }
    if (isPlayerTask(dueL[oi]) && !together) {
      var fM = dueL[oi].match(/-\s*if missed:\s*(.+)$/i), fD = trim(dueL[oi].replace(/\s*-\s*if missed:.*$/i, "").replace(/^task:\s*/i, ""));
      newFailed.push(fD + " - " + stampAt(Math.floor(dueT[oi] / 1440), dueT[oi] % 1440).slice(1));
      addL.push("failed: " + fD + " " + stampAt(Math.floor(dueT[oi] / 1440), dueT[oi] % 1440));
      if (fM) { t.push("IN THIS REPLY, " + dueAt[oi] + ": he did not do it - " + fD + " - and this follows: " + fM[1] + "."); }
    } else if (!/goes to him/i.test(dueL[oi])) { t.push("IN THIS REPLY, " + dueAt[oi] + ": " + dueL[oi] + " - it happens whatever else is going on; whoever saw or heard it goes into knows, and what follows goes on open with its stamp." + (together && !isPlayerTask(dueL[oi]) ? " If it is hers to do, she goes to it or deals with it now." : "")); }
  }
  if (soonL.length) { t.push("NOT YET: " + soonL.join("; ") + " - not at this minute" + (together ? "; she has it in mind, and as it comes close she starts to wrap up what she is doing with him" : "") + "."); }
  if (!dueL.length && /guards? at her door/i.test(opnB)) { t.push("THE ALARM IS PRESSED: the guards come at the time on open, not sooner and not later; until then the scene goes on."); }
  // witnesses; the room field says door and glass
  var roomS = String(S.f.room || "") + " " + String(S.f.pos || "") + " " + S.changed;
  var doorOpen = /door\s+(open|ajar|wide)|open door/i.test(roomS), tinted = /tint/i.test(roomS);
  var exposedSeen = false;
  var plW = S.place.toLowerCase(), loudW = activeMatch(LOUD_RX, lastMsg), exposedW = EXPOSED_RX.test(String(S.f.wears || "") + " " + S.changed), visW = activeMatch(TOP_TIER, lastMsg) || activeMatch(VISIBLE_RX, lastMsg) || exposedW;
  if (together && (loudW || visW) && crowd(S) >= 1) {
    var inOffice = herOffice(plW);
    var pW = 0, howW = "";
    if (inOffice) { if (loudW && doorOpen) { pW = 0.7; howW = "hears it through the open door and looks"; } else if (visW && !tinted) { pW = 0.4; howW = "looks up and sees it through the partition"; } }
    else if (placeIs(plW, PUBLIC_PLACES) || placeIs(plW, RESTROOM_PLACES)) { pW = loudW ? 0.8 : 0.6; howW = loudW ? "hears it and turns" : "sees it"; }
    if (pW > 0) {
      if (rnd() < pW) { t.push("WITNESS ROLL: " + (inOffice ? "Mei, or someone on the floor," : "someone nearby") + " " + howW + " in this reply. They see only what pos and her move leave visible, and do what that person would do - stare, knock, come in, call security, pretend they saw nothing. Write it in knows, and on open when Dave hears of it (THE TOWER TALKS)."); exposedSeen = true; }
      else { t.push("WITNESS ROLL: nobody looked up this time."); }
    }
  }
  // arousal floor from what she wears
  var wearO = String(S.f.wears || "") + " " + String(S.f.orders || "") + " " + String(S.f["on her"] || "") + " " + S.changed, flr = 0, flrW = [];
  if (/no bra|without a bra|braless|nothing under it/i.test(wearO)) { flr++; flrW.push("no bra"); }
  if (/no panties|no knickers|without panties|without underwear|no underwear/i.test(wearO)) { flr++; flrW.push("no panties"); }
  if (/clamp|clips? on/i.test(wearO)) { flr++; flrW.push("clamps"); }
  if (/\bnaked\b|\bnude\b/i.test(wearO) && crowd(S) >= 1 && /exhibition/i.test(S.kinks)) { flr++; flrW.push("naked where she can be seen"); }
  if (/collar/i.test(wearO) && /handled|collar/i.test(S.kinks)) { flr++; flrW.push("the collar"); }
  flr = Math.min(4, flr);
  if (together && !fireNow) {
    var handsOn = activeMatch(/\b(grab|grabs|grabbed|hold|holds|held|take|takes|took|touch|touches|touched|turn|turns|turned|tilt|tilts|tilted|cup|cups|cupped|grip|grips|gripped|catch|catches|caught)\b[^.!?]{0,30}\b(your|her)\s+(chin|jaw|face|head|wrist|wrists|hand|hands|arm|arms|neck|hair|shoulder|shoulders|waist|cheek)\b/i, lastMsg) || /\b(holding|hand on her|hands on her|gripping|his hand on|his hands on)\b/i.test(String(S.f.hpos || ""));
    t.push("HIS PRESENCE: " + (stN >= 5 ? "with him she may ask plainly for what she wants, then be startled by having asked." : stN === 4 ? "with him she sometimes breaks and speaks without the usual polish; she may recover her rank a moment later." : stN === 3 ? "with him her composure is unreliable: a sharp answer, a pause, a flush, an unfinished sentence." : stN >= 1 ? "with him she reaches for her rank and hears it fail to hold." : "with him her voice drops and now and then she loses her place; she finds it again and keeps her rank in every line.") + " With everyone else she is herself; it is him, and she hates it." + (handsOn ? " His hands on her make it harder." : ""));
  }
  if (together && stN >= 1) { t.push("HIS ORDERS: what he tells her weighs on her as far as today's submission goes - she may carry it out, drag it out or refuse it; whatever she does, the unwillingness shows in how she does it."); }
  var priceNow = together && stN === 0 && /\b(dinner|a drink|drinks|coffee with me|lunch with me|a date|go out|your evening|tonight with me|meet me|your company|with me tonight|a favou?r|in exchange|in return|pay me back|owe me)\b/i.test(lastMsg);
  if (priceNow) { t.push("HIS PRICE: up here everyone is on Baldr, their cortisol never comes down and nobody wants, and only the lower sectors still want like that. Anything personal he asks of her - a dinner, her evening, her company - she hears as sex, and from a technician it is the appetite of an animal from below. She is insulted, throws him out, and tells him what he is: a dirty animal."); }
  if (stN >= 2 && together) { t.push("WHAT IS BETWEEN THEM IS BACKGROUND: how it started has already changed her life. Do not recap it, turn it into a fresh negotiation, or make her mentally explain it in every scene. It surfaces only when something genuinely brings it to mind."); }
  if (together && /^\s*unknown/i.test(String(S.f.name || "unknown"))) { t.push("HIS NAME: the names on the messages are for the reader; she knows only what has been said aloud in front of her, and to her he is B3-7741 - in the narration 'he', 'the technician'. If someone says his name aloud in front of her, or his file reaches her, she learns it: write it in name."); }
  if ((stN === 1 || stN === 2) && /^\s*unknown/i.test(String(S.f.name || "unknown"))) { t.push("HER AIM: she does not know his name, and she means to know it before this goes any further. She finds it out by whatever means she has, and once she has it, it goes in name."); }
  var lbt = lastBotText().replace(/\[\/\/\]:\s*#\s*\([\s\S]*$/, "").replace(/\bpayment logs?\b/ig, "");
  if (together && /\b(you('re| are) lying|you lied|liar|that's not true|that is not true|that's a lie|bullshit|the logs? (show|say)|your (access )?logs? (show|say)|i can see (that )?you('re| are))\b/i.test(lastMsg)) { var lqA = lbt.match(/"[^"]{6,200}"/g), lq = lqA ? lqA.slice(-3).join(" ") : ""; t.push("CAUGHT: his message answers what she told him last" + (lq ? " - " + lq : "") + ". Whatever of it was untrue is in lies from this reply on, as 'him - what she said - caught'; she knows he caught her. The stage stays where it is."); }
  var noticeable = herOffice(plW) ? ((loudW && doorOpen) || ((visW || exposedW) && !tinted)) : (crowd(S) >= 1 && (loudW || visW || exposedW));
  var ntc = knEff.match(/([A-Z][a-z]+)\s+noticing/);
  if (together && ntc && noticeable && !outsideIn && rnd() < 0.15) { outsideIn = true; t.push("NEXT STEP, rolled: " + ntc[1] + " is noticing and takes the next step in this reply - a knock, a question at the door, a reason to come in - and knows moves to suspicious."); }
  if (HINT_RX.test(lastMsg) && (!isIntentOnly(lastMsg) || arriveNow) && !/dave calls|dave hears/i.test(opnB)) {
    addX.push("Dave calls her about a hint that something is wrong with her " + stampAt(dnNow, Math.max(18 * 60 + 30, nowMin0 + skipMin + 30)));
    if (!/dave/i.test(knEff)) { knEff = (/^nobody/i.test(knEff) ? "" : knEff + "; ") + "Dave noticing - someone hinted that something is wrong with her"; knowsFix = knEff; }
  }
  if ((SEARCH_RX.test(lbt) || /(^|;)[^;]*\b(query|queried|search|searched|database|personnel|employee|accessed|opened|his file|B3-7741|audit logs?|security logs?)\b[^;]*/i.test(opnB.replace(/[^;]*(dave asks|risk asked)[^;]*/ig, ""))) && !/dave asks|risk asked/i.test(opnB)) { var hrNow = /human resources|\bHR\b|personnel/i.test(lbt); if (hrNow && !/HR answers/i.test(opnB)) { addX.push("!2 HR answers her request for B3-7741's file - his name, his shifts, nothing that explains him " + stampAt(dnNow + 1, 10 * 60)); } addX.push("Dave asks why she " + (hrNow ? "asked HR for a technician's file" : "was digging through the archives") + " - Risk asked him, at home tonight " + (nowMin0 < 20 * 60 ? stampAt(dnNow, 20 * 60 + 30) : stampAt(dnNow + 1, 20 * 60 + 30))); }
  var dq2;
  for (dq2 = 0; dq2 < dueL.length; dq2++) { if (/dave hears/i.test(dueL[dq2]) && !/dave calls/i.test(opnB) && !/dave calls/i.test(addX.join(";"))) { addX.push("Dave calls her about what he heard " + stampAt(dnNow, Math.max(18 * 60 + 30, nowMin0 + skipMin + 30))); } }
  var cancM = lbt.match(/\b(cancel(s|led|ling)?|postpone(s|d)?|resched\w*|push(es|ed)? back|call(s|ed)? off|skip(s|ped)?|move(s|d)? the)\b[^.!?"]{0,40}\b(board|meeting|briefing|session|review|call|appointment)\b/i) || lbt.match(/\b(board|meeting|briefing|session|review|appointment)\b[\s\S]{0,120}?\b(cancel(s|led|ling)?|postpone(s|d)?|resched\w*|call(s|ed)? off)\b/i);
  if (cancM && !/dave asks (about|why she moved) the/i.test(opnB)) { if (/board/i.test(cancM[0])) { addX.push("Dave asks why she moved the board session - he was there " + stampAt(dnNow, nowMin0 + skipMin + 30)); } else { addX.push("Dave asks about the meeting she cancelled - the board office mentioned it " + stampAt(dnNow, Math.max(18 * 60 + 30, nowMin0 + skipMin + 30))); } }
  var leavesNow = together && leaveNow;
  var dlv = opnB.split(";"), dli, dlA, dlT, alreadyAnn;
  for (dli = 0; dli < dlv.length; dli++) {
    dlT = TICKET_EVENT_RX.test(dlv[dli]) ? "Victoria Chen, floor 91 - port flagged by the morning self-check" : "";
    if (!dlT) { continue; }
    dlA = stampAbs(S, dnNow, dlv[dli]);
    alreadyAnn = /port still drifting|morning self-check/i.test(dlv[dli]) && /Ticket on your rig[^\n]*Victoria Chen/i.test(recentBotProse);
    if (dlA !== null && dlA > origNowAbs - 1 && dlA <= effAbs + 15 && !alreadyAnn) { newTasks.push("Ticket on your rig, " + hm(Math.floor((dlA % 1440) / 60), dlA % 60) + ": " + dlT); }
  }
  var goingUp = arriveNow || (!isArrivalIntent(lastMsg) && /\b(on my way|coming up|be right up|i'll come|i will come)\b/i.test(lastMsg)) || (!isArrivalIntent(lastMsg) && /\b(go|goes|come|coming|head|heading|on my way|take the (lift|elevator))\b[^.]{0,30}\b(up|91|your office|her office|to you|to her)\b|\u0438\u0434\u0443|\u043f\u043e\u0434\u043d\u0438\u043c\u0430\u044e\u0441\u044c/i.test(lastMsg));
  var dq3;
  if (S.apart && skipMin === 0 && !mornJump && !goingUp && SOLO_BUSY.test(lastMsg) && /["\u201c]|\?/.test(lastMsg)) { t.push("HE IS NOT HERE: his words reach her as a message on her phone, here and now, at " + (trim(S.place) || "where she is") + "; she stays where she is and answers from there, or does not."); }
  var pullNow = moveInSkip;
  for (dq3 = 0; dq3 < dueL.length; dq3++) { if (/goes to him/i.test(dueL[dq3])) { pullNow = true; } }
  var PULL = ["", "she has to know what he wants; she cannot put it down.", "anger: she wants him back in his place and the last word for herself.", "control: if it is going to happen, she decides where, when and how.", "he is part of her week now; she goes when it is time, and it is fine.", "she wants to go to him, and goes."][Math.min(5, stN)] || "";
  var awN = parseInt(S.f.away, 10) || 0; if (PULL && awN >= 1) { PULL += " " + (awN === 1 ? "A day" : awN + " days") + " without him, and it is stronger for it."; }
  if (pullNow && stN >= 1 && !together && !mornJump) { t.push("HER DECISION" + (skipMin > 0 ? ", where the time that passed ends" : "") + ": the pull has come due - " + PULL + " She decides herself what to do about him: go to him, summon him by a ticket, a message or a call, or hold out a little longer. If she looks into him, she does it the one way she has: a request to Human Resources for his file. Whatever she sends him is in her own plain words. What she does, she does in this reply; if she summons him, end the prose with what reaches him, as **Ticket on your rig, HH:MM:**, **Message from Victoria Chen:** or **Call from Victoria Chen:**, and right after it, on the same line, the words themselves in her own plain words - a line without the words does not count. Whoever sees her goes into knows."); }
  else if (stN >= 1 && !together) { t.push("HER PULL: " + PULL); }
  var openNew = keepL.concat(addL).concat(addX).concat(trPend), evS = String(S.f.evidence || "none"), hasHold = false, oq, ow, maxW = 0, mindW = 0, mindItem = "";
  if (pendingFailTrack && (failStopped || failContinues)) {
    openNew = openNew.filter(function (x) { return !/training fail pending:\s*(mouth|receiving|anal)/i.test(x); });
    if (failStopped) { var practiceAt = nowMin0 < 21 * 60 ? "22:00" : dayName(dnNow + 1) + " 07:00"; openNew.push("practise " + pendingFailTrack + " alone @" + practiceAt); t.push("ENGINE FAIL RESOLUTION: he stopped after the FAIL. Solo " + pendingFailTrack + " practice is scheduled for " + practiceAt + "; no skill penalty and no progress now."); }
    else if (failContinues) { t.push("ENGINE FAIL RESOLUTION: he continued the same " + pendingFailTrack + " action after FAIL. Apply exactly one level penalty to " + pendingFailTrack + ", with progress reset to 0; no training roll or progress award this turn."); }
  }
  if (stN >= 2) { openNew = openNew.filter(function (x) { return !/unresolved: (what he holds over her|him - what he wants)/i.test(x); }); }
  for (oq = 0; oq < openNew.length; oq++) { if (/\bunresolved\b/i.test(stripW(openNew[oq]))) { hasHold = true; } }
  if ((stN === 1 || wordsNow) && !hasHold && !/\bresolved\b/i.test(evS)) { openNew.unshift("unresolved: him - what he wants from her"); }
  for (oq = 0; oq < openNew.length; oq++) {
    ow = openW(openNew[oq]);
    openNew[oq] = "!" + ow + " " + stripW(openNew[oq]);
    if (ow > maxW) { maxW = ow; }
    if (/\bunresolved\b/i.test(stripW(openNew[oq])) && ow > mindW) { mindW = ow; mindItem = trim(stripW(openNew[oq]).replace(/@.*$/, "")); }
  }
  var agL = openNew.filter(function (x) { return isHerAgenda(x); }).map(function (x) { return trim(stripW(x).replace(/@.*$/, "")).replace(/,\s*by the end of the working day at the latest\s*$/i, ""); });
  var calTxt = (agL.length && !together) ? " Her calendar today: " + agL.join("; ") + " - when and how is hers to choose, and by the end of the working day it is done." : "";
  var hdL = together ? openNew.filter(function (x) { var a = stampAbs(S, dnNow, x); return a !== null && a > effAbs && Math.floor(a / 1440) === dnNow && !isPlayerTask(x) && !TICKET_EVENT_RX.test(x) && !WORLD_EVENT_RX.test(x) && !/failed:|unresolved|no answer yet/i.test(x); }).map(function (x) { var a = stampAbs(S, dnNow, x); return trim(stripW(x).replace(/\s*@.*$/, "")) + " at " + hm(Math.floor((a % 1440) / 60), a % 60); }) : [];
  if (together && agL.length) { hdL = hdL.concat(agL.filter(function (x) { return !hdL.some(function (y) { return y.indexOf(x.slice(0, 20)) === 0; }); }).map(function (x) { return x + " (today, her choice of hour)"; })); }
  if (hdL.length) { t.push("HER DAY: " + hdL.slice(0, 4).join("; ") + ". She keeps her day in her head and puts it first: as an hour comes close she wraps up and goes, and what cannot wait she deals with."); }
  if (mindItem) { t.push("ON HER MIND: " + mindItem + ". This is an active unresolved issue, not a loop of repeated thoughts. It remains important but does not automatically interrupt every scene. If the current scene directly concerns it, stay with that scene and move the issue forward through new information, a changed position, a decision or a consequence. Do not repeat the same doubts, arguments or intentions. When the scene gives her room to act without abandoning an active interaction, she takes one feasible concrete step toward investigating, influencing or resolving it; the step must change what she knows, can do, or what happens next. Do not invent access, cooperation, evidence or progress. If an approach has failed, use a genuinely different one. If another engine instruction already requires a concrete action this reply, that action counts; do not add a second unrelated action merely to satisfy this rule. Keep work and commitments unless the issue directly interferes." + calTxt); }
  else if (calTxt) { t.push("ON HER MIND:" + calTxt); }
  // The predefined starting kinks are established traits; the separate done-to-kinks acquisition roll remains active.
  var actS = String(S.kinks || "none"), kIn = [], kk;
  {
    var ordersHab = String(S.f.orders || "") + " " + String(S.f.habit || "");
    var kHit = {
      competence: ordGiven(lastMsg).length > 0 || (together && (/(?:^|[.!?"*]\s*)(?:now,?\s+)?(?:sit|stand|kneel|turn around|bend over|bend|lie down|lie|spread|strip|undress|crawl|come here|hold still|stay still|look at me|open your|take off|get on|get up|get down|hands behind|put your hands|face the|on your knees)\b/i.test(lastMsg) || /\b(turn|turns|turned|tilt|tilts|tilted|guide|guides|guided|position|positions|positioned|push|pushes|pushed|bend|bends|bent|steer|steers|steered|press|presses|pressed)\s+(you|her)\b[^.!?]{0,30}\b(by|against|onto|down|toward|towards|over|around|back|forward|to face)\b/i.test(lastMsg))),
      exhibitionism: together && (exposedSeen || (EXPO_LIFT.test(String(S.f.wears || "") + " " + S.changed) && crowd(S) >= 1 && (placeIs(plW, PUBLIC_PLACES) || placeIs(plW, RESTROOM_PLACES) || (herOffice(plW) && !tinted)))),
      praise: /\b(good girl|good job|well done|that's better|you did well|so obedient|very obedient)\b|(?:^|[.!?"\u201c*]\s*)(?:that's it|perfect)\s*[.!,"\u201d]/i.test(lastMsg),
      stockings: /\b(stockings?|garters?|suspenders?|hold-ups?)\b/i.test(crossDay ? ordersHab : String(S.f.wears || "")),
      women: together && /\b(woman|women|another woman)\b/i.test(lastMsg)
    };
    var kAll = actS.split(/[,;]/), kNm, kSt, kai;
    for (kai = 0; kai < kAll.length; kai++) {
      kNm = trim(kAll[kai]).toLowerCase().replace(/\s*\d+\s*$/, "").replace(/[^a-z \-]/g, "");
      if (!kNm || /^(none|competence|exhibitionism|praise|stockings|women|nipples?|nips)$/.test(kNm) || kHit.hasOwnProperty(kNm)) { continue; }
      kSt = kStem(kNm);
      kHit[kNm] = together && new RegExp("\\b" + kSt, "i").test(lastMsg);
    }
    var kFloor = 0, kc, ks;
    for (kk in kHit) {
      if (!together || crossDay || !kHit.hasOwnProperty(kk) || !kHit[kk] || !new RegExp(kk, "i").test(actS)) { continue; }
      kc = (actS.match(new RegExp(kk + "\\s*(\\d+)", "i")) || [0, "1"])[1] | 0;
      ks = kinkStrength(Math.max(1, kc));
      kIn.push(kk + " " + ks);
      if (ks > kFloor) { kFloor = ks; }
    }
    if (kIn.length) { t.push("IN PLAY NOW: " + kIn.join("; ") + ". The strongest holds a floor under her arousal while it is in play - it does not add every reply; the others make her come faster instead. She does not know why her body answers."); }
  }
  var liftDay = {}, liftNew = [], lq, lp, liftTot = 0;
  var newDay = crossDay || botDay;
  if (!newDay) { String(S.f.lifts || "none").split(/[,;]/).forEach(function (x) { var m = trim(x).toLowerCase().match(/^([a-z][a-z \-]*?)(?:\s+(\d))?$/); if (m && m[1] !== "none") { var lk = m[1] === "nips" ? "nipples" : m[1]; liftDay[lk] = lk === "nipples" ? (parseInt(m[2], 10) || 1) : 1; } }); }
  else {
    if (/\b(stockings?|garters?|suspenders?|hold-ups?)\b/i.test(ordersHab) && /stockings/i.test(actS)) { liftDay.stockings = 1; }
    if (/\b(no bra|without a bra|braless|bra off)\b/i.test(ordersHab)) { liftDay.nipples = 1; }
  }
  if (stN >= 2) {
    if (!crossDay) {
      for (kk in kHit) { if (kHit.hasOwnProperty(kk) && kHit[kk] && new RegExp(kk, "i").test(actS) && !liftDay[kk]) { liftDay[kk] = 1; liftNew.push(kk); } }
      var nipNow = (/\b(no bra|without a bra|braless|bra off)\b/i.test(ordersHab + " " + String(S.f.wears || "") + " " + String(S.changed || "")) ? 1 : 0) + (together && /\b(touch|touches|touched|pinch|pinches|pinched|twist|twists|twisted|pull|pulls|pulled|squeeze|squeezes|squeezed|cup|cups|cupped|kiss|kisses|kissed|lick|licks|licked|suck|sucks|sucked|tug|tugs|tugged|roll|rolls|rolled|fondle|fondles|fondled|grab|grabs|grabbed|play|plays|played|tease|teases|teased|bite|bites|bit)\b[^.!?]{0,40}\b(her|your) (?:(?:left|right|hard|bare|stiff|sore)\s+)?(nipples?|breasts?|tits)\b/i.test(lastMsg) ? 1 : 0);
      if (nipNow > (liftDay.nipples || 0) && /nipple|\bnips\b/i.test(String(S.f.latent || "") + " " + actS)) { liftDay.nipples = nipNow; liftNew.push("nipples"); }
    }
  } else { liftDay = {}; }
  var liftList = [];
  for (lq in liftDay) { if (liftDay.hasOwnProperty(lq)) { lp = lq === "nipples" ? liftDay[lq] : 1; liftTot += lp; liftList.push(lq === "nipples" ? "nips " + lp : lq); } }
  liftTot = Math.min(3, liftTot);
  var floorAll = Math.max(flr, typeof kFloor === "number" ? kFloor : 0);
  var arBefore = clampN(S.arousal, 0, 10), arNow = arBefore, trainingText = String(S.training || "");
  var analStim = TR.anal.test(vicActionText), mouthStim = !analStim && TR.mouth.test(vicActionText), receivingStim = !analStim && !mouthStim && TR.receiving.test(vicActionText);
  var stimKind = analStim ? "anal" : mouthStim ? "mouth" : receivingStim ? "receiving" : "general";
  var userIntentOnly = /\b(can i|may i|could i|should i|would you let me|let me|i want to|i would like to|i'd like to)\b/i.test(vicMsg) && !/\b(i do|i am|i'm|i start|i begin|i put|i touch|i kiss|i fuck|i insert)\b/i.test(vicActionText);
  var pastReferenceOnly = /\b(remember when|last time|earlier|yesterday|previously|the other day|you remember|we talked about)\b/i.test(vicMsg);
  var directStimRx = /\b(?:have sex|make love|cunnilingus|rimming|handjob|blow ?job|deep ?throat|masturbat\w*|penetrat\w*|fuck(?:s|ed|ing)?)\b|\b(?:touch|rub|stroke|kiss|lick|suck|fondle|caress|pinch|grab|squeeze|cup|finger|press|put|slide|insert)\b[^.!?]{0,70}\b(?:her|your)\s+(?:lips?|mouth|neck|breasts?|nipples?|chest|thighs?|pussy|vagina|clit|ass|anus|genitals?)\b|\b(?:suck|lick|kiss|touch|rub|stroke|fondle|caress|finger|insert|put)\w*\s+(?:my|your|his)\s+(?:cock|dick|penis|finger|tongue)\b[^.!?]{0,50}\b(?:her|your)\s+(?:mouth|pussy|vagina|ass|anus)\b/i;
  var isStim = !nonActionIntent && !actEndOnly && !userIntentOnly && !pastReferenceOnly && directStimRx.test(vicActionText);
  var sustained = isStim && /\b(continue|keep going|same pace|without stopping|still doing it)\b/i.test(vicActionText) && String(S.stim || "none") === stimKind;
  var painNow = /\b(?:slaps?|slapped|spanks?|spanked|bites?|bit|pinches?|pinched|twists?|twisted|clamps?|clamped|hits?|hit|hurts?|hurt|tears?|tore)\s+(?:her|you)\b|\b(?:causes? (?:her )?pain|painful for her)\b/i.test(vicActionText);
  var skillMatch = trainingText.match(new RegExp("\\b" + stimKind + "\\s*(?:level\\s*)?(\\d)", "i"));
  var skillLevel = skillMatch ? clampN(skillMatch[1], 0, stimKind === "general" ? 1 : 5) : 0;
  var skillGate = stimKind === "mouth" ? 2 : stimKind === "anal" ? 3 : 1;
  var canOrgasm = skillLevel >= skillGate;
  var gain = isStim && !sustained ? 1 : 0;
  if (skipMin > 0) { arNow = floorAll; }
  else if (painNow) { arNow = Math.max(floorAll, arBefore - 1); }
  else if (gain) { arNow = Math.min(10, Math.max(floorAll, arBefore + gain)); }
  else if (!together && !actNow) { arNow = Math.max(floorAll, arBefore - 1); }
  else { arNow = Math.max(floorAll, arBefore); }
  var orgCount = actStarted ? 0 : clampN(S.orgasms || 0, 0, 99), orgasmNow = false;
  if ((actNow || actEnding) && isStim && arNow >= 10 && canOrgasm) {
    orgCount++; orgasmNow = true; arNow = 6;
    t.push("VICTORIA ORGASM: Victoria reaches orgasm in this reply. Describe only this event, then STOP the response immediately. Do not narrate cleanup, aftermath, another action or dialogue after it. Keep act=1 and preserve the orgasm count in STATE; hand control back to the user. Never narrate the user's orgasm.");
  }
  if (actEnding) {
    arNow = Math.max(floorAll, orgCount > 0 ? 0 : Math.min(10, arNow + 1));
    actNow = false; inAct = false;
    t.push("ACT ENDS: close the sexual activity now. Keep the completed act's orgasm count in STATE; the next act starts it at 0. If she orgasmed, reset arousal to 0 before applying the floor; otherwise add 1 before applying the floor.");
  }
  if (actStarted) { t.push("ACT STARTS: set act=1 and orgasms=0. Act state is independent of arousal and remains active until an explicit end or a time skip."); }
  if (actNow) { t.push("ACT CONTINUES: act remains 1 regardless of arousal. At arousal 10, orgasm is available only when the relevant skill gate is met: General/Receiving 1, Mouth 2, Anal 3. Do not increase arousal for commands, insults, memories, references or intentions."); }
  if (floorAll > 0) { t.push("AROUSAL FLOOR " + floorAll + ": use the higher clothing/kink floor, never the sum; arousal never falls below it."); }
  if (isStim && !painNow) { t.push("AROUSAL UPDATE: " + (sustained ? "the same uninterrupted stimulus is not counted twice." : "one new physical/sexual stimulus adds exactly +1.") + " Current arousal: " + arNow + "/10."); }
  if (painNow) { t.push("PAIN: reduce arousal by 1, but never below the current floor."); }
  if (arNow !== arBefore || (isStim && !sustained)) { t.push("HER BODY, arousal " + arNow + ": show only if relevant to the event; it is not desire, willingness or consent."); }
  // tension: her patience with him today
  var nf = 0;
  if (/danger/i.test(S.cycle)) { nf += 2; }
  var baldrOn = /^\s*on/i.test(String(S.f.baldr || "on"));
  if (baldrOn && S.arousal >= 8) { nf += 1; }
  nf = Math.min(7, nf);
  var openFloor = maxW === 3 ? 6 : maxW === 2 ? 4 : 0;
  nf = Math.max(nf, openFloor);
  var cap0 = stN === 0 && together && !fireNow;
  function tenEff(v) { v = Math.max(parseInt(v, 10) || 0, nf); return cap0 ? Math.min(v, 6) : v; }
  if (together) {
    var thr = stN <= 2 ? 8 : stN === 3 ? 9 : 10, tv = tenEff(S.tension);
    t.push("TENSION " + tv + "/10 (floor " + nf + ", threshold " + thr + "). Tension is a slow measure of her patience, not a script: leave it unchanged unless this turn contains a new event that materially strains or relieves her; usually 0, +1 for a meaningful escalation, +2 only for an exceptional one. Kindness or genuine relief may lower it; never below " + nf + ". At or above the threshold her patience is exhausted, but the number does not make her end the scene, leave, summon security or perform an exit-seeking gesture. Choose her response from the actual event, current stage, practical stakes and her own judgement. Show the cause naturally, without narrating the number.");
    if (herOffice(S.place) && crowd(S) >= 1) {
      t.push("PEOPLE AROUND: partition " + (tinted ? "tinted - opaque, the floor sees nothing inside" : "clear - the floor can see in") + "; door " + (doorOpen ? "open - a loud sound carries out" : "closed - nothing is heard outside") + ". If what he does could be seen or heard, that weighs on her as much as he does: who would see, what they would make of it, and whether she can risk it.");
    } else if (placeIs(S.place.toLowerCase(), PUBLIC_PLACES) && crowd(S) >= 1) {
      t.push("PEOPLE AROUND: anything he does here could be seen; that weighs on her as much as he does - who would see, what they would make of it, and whether she can risk it.");
    }
  }
  // apart: his message and her day
  if (S.apart) {
    if (arriveNow) {
      var when = arrival(S, lastMsg), whereNow = findHer(when), officeVisit = /\b(her office|the office|her desk|floor 91|91st|91)\b/i.test(lastMsg), visitMin = when.h * 60 + when.m, visitDay = when.day.toLowerCase().slice(0, 3), afterHoursVisit = visitMin < 450 || visitMin >= 1080, weekendVisit = visitDay === "sat" || visitDay === "sun", officeEmptyVisit = afterHoursVisit || (weekendVisit && !/at her desk/i.test(whereNow)), meiAtDesk = !afterHoursVisit && !weekendVisit;
      if (officeVisit && visitDay === "tue" && visitMin === 14 * 60 + 30) { whereNow = "away from her office on a client lunch or site visit"; }
      var visitHint = "";
      if (officeVisit && officeEmptyVisit) {
        visitHint = " The office itself is empty: Mei has left, Victoria is not here, and nobody appears just because he came. Do not move Victoria to the office. End the scene with a brief italic player-facing hint: *Victoria isn't here. You could message her instead.*";
      } else if (officeVisit && meiAtDesk && !/at her desk/i.test(whereNow)) {
        visitHint = " Victoria is away from her office. Mei is at the assistant's desk during working hours; she receives him, politely says Lady Victoria is not in, and may or may not disclose where she went. Do not make Victoria appear. This is a real visit, not a failed scene: show Mei and the office environment.";
      } else if (officeVisit && meiAtDesk) {
        visitHint = " Victoria is at her desk or in her office; the visit can proceed, but her current work and any people already there remain real.";
      }
      t.push("IF HE GOES TO HER NOW (" + when.day + " " + hm(when.h, when.m) + "): Victoria is " + whereNow + " This is a fact; do not move her to suit him." + visitHint);
    }
    else if (SUMMON.test(lastMsg)) { t.push(stN === 0 ? "HE CALLS HER TO HIM: nothing obliges her yet. She does not go." : "HE CALLS HER TO HIM: " + pick(REPLY_TO_SUMMON).t + ". Show how she gets away and the way there."); }
    if (!mornJump && DAYPASS.test(lastNar) && !arriveNow) { t.push("DAY SKIP: a montage of the day that passed - two or three concrete events, at least one chance (a call, a delay, a kindness, an intrusion) and one ordinary work beat; if he was absent, one beat of her noticing the silence. One header, one STATE, one day; it ends when she lies down."); }
    } else if (leaveNow) {
    t.push("IF HIS MESSAGE SAYS HE LEAVES: one sentence for it at most; the rest of the reply is her own scene without him.");
  }

  // the next date, ready if the reply crosses midnight or a night
  var nd = "IF THE DATE CHANGES IN THIS REPLY: daynum " + (dnNow + 1) + " (" + dayName(dnNow + 1) + "), tension to the new morning's floor, submission " + (stN <= 1 ? 0 : stN === 2 ? 1 : stN === 3 ? 2 : 3) + " 0/3, lifts none (the engine adds the morning's), cycle " + (nextCycle(S.cycle) || S.cycle) + ", " + dressText(ordList(S.f.orders).concat(ordList(/^none yet/i.test(String(S.f.habit || "")) ? "none" : S.f.habit)), dateOf(dnNow + 1).m) + "";
  if (S.day.toLowerCase().slice(0, 3) === "sun") { var we = pick(WEEK_EVENTS); nd += "; it is Monday: this week brings " + we.t + " - put '" + we.t + " @" + we.d + " " + we.hm + "' on open"; }
  if (rnd() < TYPHOON[mo]) { nd += "; typhoon signal 3 is up that morning on every screen - put 'typhoon signal 8 " + stampAt(dnNow, 2 * 1440 + 14 * 60) + "' on open"; }
  if (!mornJump && (S.h >= 18 || S.h < 8 || S.apart || DAYPASS.test(lastNar))) { d.push(nd + "."); }
  var skipM = jumpDays(lastNar);
  if (skipM) {
    var nS = daysJ || skipM, cyS = S.cycle, ci;
    for (ci = 0; ci < nS; ci++) { cyS = nextCycle(cyS) || cyS; }
    t.push("DAYS PASS: " + nS + ". The new day is " + dayName(dn0 + nS) + ", daynum " + (dn0 + nS) + "; cycle " + cyS + (S.apart ? "; away +" + nS : "") + "; tension and submission to the new morning's floor. " + (jumpOff.length ? "What was due in those days happened off the page: " + jumpOff.join("; ") + " - show its result, not the event; it is off open." : "Nothing on open fell in those days.") + "");
  }
  // YOUR STATE: the whole line, filled in by the engine
  var tFin = tenEff((skipMin > 0 && !together) ? S.tension - Math.floor(skipMin / 30) : S.tension), tpi;
  for (tpi = 0; tpi < t.length; tpi++) { t[tpi] = t[tpi].replace("__TEN__", String(tFin)); }
  // Persistent systems must live in STATE because chat history is short.
   var F = {}, fk, cq, outS;
  for (tpi = 0; tpi < t.length; tpi++) { t[tpi] = t[tpi].replace("__BEATS__", mindItem ? "one meaningful development in the unresolved matter (" + mindItem + "), with a concrete step or changed fact that alters what happens next" : "one ordinary work beat, one chance"); }
  var kinksS = String(S.kinks || "none");
  for (cq = 0; cq < CANON.length; cq++) { fk = CANON[cq]; F[fk] = S.f[fk] !== undefined && trim(S.f[fk]) !== "" ? trim(S.f[fk]) : CANON_DEF[fk]; }
  F.latent = "nips"; F.cycle = String(F.cycle).replace(/\bimplant\b/i, "rod");
  F.stage = String(Math.max(stN, wordsNow ? 1 : stN)); F.knows = knEff; F.open = openNew.length ? openNew.join("; ") : "none";
  var trUp = [];
  F.training = String(F.training).replace(/\bgeneral\s*(?:level|lvl)?\s*(\d)\b/i, function (z, n) { return "general level " + (parseInt(n, 10) > 0 ? 1 : 0); }).replace(/\b(mouth|receiving|anal)\s*(?:level|lvl|stage)?\s*(\d)\s*,?\s*(?:progress\s*)?(\d)\s*\/\s*3/ig, function (z, k, l, p) { var lv = parseInt(l, 10), pr = parseInt(p, 10); while (pr >= 3 && lv < 5) { lv++; pr -= 3; } if (lv >= 5) { lv = 5; pr = 0; } if (lv !== parseInt(l, 10)) { trUp.push(k + " level " + lv); } return k.toLowerCase() + " level " + lv + " " + pr + "/3"; });
   if (!/\bgeneral\s*(?:level|lvl)?\s*[01]\b/i.test(F.training)) { F.training = "general level 0, " + F.training; }
   if (trainingPenaltyTrack) {
     var penaltyRx = new RegExp("\\b" + trainingPenaltyTrack + "\\s*(?:level|lvl|stage)?\\s*(\\d)\\s*,?\\s*(?:progress\\s*)?(\\d)\\s*\\/\\s*3", "i");
     F.training = F.training.replace(penaltyRx, function (z, lv0) { var lv = Math.max(0, clampN(parseInt(lv0, 10), 0, 5) - 1); return trainingPenaltyTrack + " level " + lv + " 0/3"; });
     t.push("ENGINE TRAINING PENALTY COMMIT: " + F.training + ". One level lost after continuing the same action following FAIL; copy exactly. PLAYER NOTIFICATION: after the scene prose and immediately before the STATE line, append one separate italic sentence: *Victoria's " + (trainingPenaltyTrack === "mouth" ? "blowjob" : trainingPenaltyTrack) + " skill has decreased.* For this penalty resolution, do not emit an unchanged notification; emit only this decreased notification.");
   }
   if (trainingAward && trainingAward !== trainingPenaltyTrack) {
     var awardRx = new RegExp("\\b" + trainingAward + "\\s*(?:level|lvl|stage)?\\s*(\\d)\\s*,?\\s*(?:progress\\s*)?(\\d)\\s*\\/\\s*3", "i");
     F.training = F.training.replace(awardRx, function (z, lv0, pr0) {
       var lv = clampN(parseInt(lv0, 10), 0, 5), pr = clampN(parseInt(pr0, 10), 0, 2) + 1;
       if (pr >= 3 && lv < 5) { lv++; pr = 0; trUp.push(trainingAward + " level " + lv); }
       if (lv >= 5) { lv = 5; pr = 0; }
       return trainingAward + " level " + lv + " " + pr + "/3";
     });
     t.push("ENGINE TRAINING COMMIT: " + F.training + ". This is the authoritative updated skill state; copy it exactly into STATE.");
   }
   if (practiceTrack) {
     var practiceRx = new RegExp("\\b" + practiceTrack + "\\s*(?:level|lvl|stage)?\\s*(\\d)\\s*,?\\s*(?:progress\\s*)?(\\d)\\s*\\/\\s*3", "i");
     F.training = F.training.replace(practiceRx, function (z, lv0, pr0) {
       var lv = clampN(parseInt(lv0, 10), 0, 5), pr = clampN(parseInt(pr0, 10), 0, 2) + 1;
       if (pr >= 3 && lv < 5) { lv++; pr = 0; trUp.push(practiceTrack + " level " + lv); }
       if (lv >= 5) { lv = 5; pr = 0; }
       return practiceTrack + " level " + lv + " " + pr + "/3";
     });
     t.push("ENGINE PRACTICE COMMIT: scheduled " + practiceTrack + " practice has landed; one progress step is written directly into STATE. Copy the updated training value exactly.");
   }
  if (trUp.length) {
    var skillNames = [], sti;
    for (sti = 0; sti < trUp.length; sti++) {
      var sk = trUp[sti].match(/^(mouth|receiving|anal)\s+level\s+(\d+)/i);
      if (sk) { skillNames.push(sk[1].toLowerCase() === "mouth" ? "blowjob" : sk[1].toLowerCase() === "receiving" ? "receiving" : "anal"); }
    }
    t.push("TRAINING LEVEL: progress reached 3/3, so the level rises and progress goes back to 0 - " + trUp.join(", ") + ". Write it so in training; from now on she can do exactly what this level allows. PLAYER NOTIFICATION: after the scene prose and immediately before the STATE line, append one separate italic sentence for each increased skill, with no numbers, levels or progress values: " + skillNames.map(function(n){ return "*Victoria's " + n + " skill has increased.*"; }).join(" "));
  }
  F.rin = trim(String(F.rin || "none").replace(/\[with him\]\s*/ig, "")) || "none";

  F.tension = tFin + "/10"; F.arousal = String(arNow); F.act = actNow ? "1" : "0"; F.orgasms = String(orgCount); F.stim = isStim ? stimKind : "none"; if (!inAct || actStarted) { F.intr = "0"; } F.kinks = kinksS; F.daynum = String(dnNow);
  if (leavesNow) { F.hpos = "-"; }
  if (together && !leavesNow) { F.away = "0"; }
  var ordPrev = ordList(S.f.orders), habL = ordList(/^none yet/i.test(String(F.habit || "")) ? "none" : F.habit), ordNew = [], ordDone = [], ordKeep = [], oq, oNow = (stN >= 1 || wordsNow) ? ordGiven(vicMsg) : [];
  var pUo = String((chatL.length >= 3 && chatL[chatL.length - 3] && chatL[chatL.length - 3].message) || ""), oRec = stN >= 1 ? ordGiven(pUo) : [], ordBack = [];
  for (oq = 0; oq < oRec.length; oq++) { if (!ordPrev.some(function (y) { return ordSame(y, oRec[oq]); }) && !habL.some(function (y) { return ordSame(y, ordRule(oRec[oq])); })) { ordPrev.push(oRec[oq]); ordBack.push(oRec[oq]); } }
  if (ordBack.length) { t.push("HIS ORDER STANDS: " + ordBack.join("; ") + " - he gave it last time and it was left out of the STATE; it is on orders now and stays there until he accepts it as done."); }
  var msgA = String(vicMsg).replace(/\bgood (morning|evening|afternoon|night|day|bye|luck|question|point)\b/ig, ""), explicitOrderRefusal = /\b(?:i (?:don't|do not|won't|will not) accept|not accepted|do it again|try again|redo it)\b/i.test(msgA), okNow = ORD_OK.test(msgA) && !ORD_NO.test(msgA) && !explicitOrderRefusal;
  for (oq = 0; oq < ordPrev.length; oq++) {
    if (okNow && ordSeen(ordPrev[oq], lbt + " " + vicMsg)) { ordDone.push(ordPrev[oq]); } else { ordKeep.push(ordPrev[oq]); }
  }
  for (oq = 0; oq < oNow.length; oq++) { if (!ordKeep.some(function (y) { return ordSame(y, oNow[oq]); }) && !ordNew.some(function (y) { return ordSame(y, oNow[oq]); })) { ordNew.push(oNow[oq]); } }
   var subProse = lbt.replace(/\[\/\/\]:[\s\S]*$/, "");
    var refusalWords = (/\bshe (?:refuses|rejects|pulls away|turns away|turns (?:her )?head away|shakes her head|moves back|steps back|pushes (?:his|the) hand away|holds her ground|walks away|stops him|makes him stop)\b|\bshe (?:says|answers|whispers|tells him)[^.!?]{0,45}\b(?:no|won't|will not|refuse|not doing that)\b|^\s*no\s*[.!?]*\s*$|\bno[.!?]|\bi will not\b|\bi won't\b|\bi refuse\b|\bnot doing that\b|\b(?:I|she) do(?:es)? not (?:beg|comply|obey|do that|do it|allow (?:it|him|that|this)|accept (?:it|him|that|this))\b|\bshe does not comply\b|\bshe will not comply\b|\bshe keeps him at (?:arm's length|a distance)\b/i.test(subProse));
   var priorBodyRequest = /\b(?:(?:do you want|would you|will you|can you|could you|i want you to|i need you to|you should|you must|you will|please)\b[^.!?]{0,80}\b(?:suck|kiss|touch|undress|take off|remove|kneel|open your|put your|come closer|show me|spread|hold|stay|sit|stand|turn around|lie down|use your mouth|take it|do it)|(?:suck|kiss|touch|undress|take off|remove|kneel|open your|put your|come closer|show me|spread|hold still|sit down|stand up|turn around|lie down))\b/i.test(pUo) && !/\b(?:don't|do not|never|stop|no|won't|will not)\b[^.!?]{0,50}\b(?:suck|kiss|touch|undress|take off|remove|kneel|open|put|come|show|spread|hold|stay|sit|stand|turn|lie)\b/i.test(pUo);
   var hisAskBefore = priorBodyRequest || ordGiven(pUo).length > 0 || /\b(?:do you want|would you|will you|can you|could you|i want you to|i need you to|you must|you will|you are going to|please|tell me|say it|show me|give me|come here)\b/i.test(pUo) || /(?:^|[.!?"*]\s*)(?:now,?\s+)?(?:take|unbutton|undo|open|lock|come|sit|stand|kneel|turn|look (?:at|up|down)|show|give|say|tell|kiss|touch|lie|bend|stay|put|remove|strip|spread|get|lift|raise|pull|hold|keep|move|wear|bring|undress|suck|lick|crawl|beg|ask|call|send|follow)\b/i.test(pUo);
   var explicitRefusal = refusalWords && hisAskBefore;
   var actedOnPriorRequest = priorBodyRequest && /\b(?:she (?:unfastens|undoes|opens|kneels|begins|starts|places|offers|slides|complies|obeys|gives in|takes|removes)|she (?:opens her mouth|parts her lips|lowers her head|takes him|puts her mouth)|her (?:hand|hands|fingers|mouth|lips) (?:move|moves|reach|reaches|slide|slides|close|closes))\b/i.test(subProse);
    var echoYield = (function () { var vs = [], m, rx = /(?:^|[.!?"*]\s*)(?:now,?\s+)?(sit down|sit|stand up|stand|kneel|turn around|turn|bring|bend over|bend|lie down|lie|undress|strip|unbutton|spread|crawl|follow|pour|fetch|take off|come here)\b/ig; while ((m = rx.exec(pUo))) { vs.push(m[1].toLowerCase()); } return vs.some(function (v) { var w = v.split(" "); return new RegExp("\\bshe (?:(?!never|not|barely|almost|nearly|does|will|would)[a-z]+ )?" + w[0] + "(?:s|es)?" + (w[1] ? " " + w[1] : "") + "\\b", "i").test(subProse); }); })();
    var subYield = ordDone.length > 0 || actedOnPriorRequest || echoYield || /\b(?:she (?:does|did) as he (?:asks|asked|orders|ordered)|she (?:complies|obeys|gives in|gave in|yields|yielded|submits|submitted)|she follows his order|she deliberately (?:does|carries out)|she carries out his (?:request|order))\b/i.test(subProse);
   var subHolds = explicitRefusal && !subYield;
   var stageFloor = stN <= 1 ? 0 : stN === 2 ? 1 : stN === 3 ? 2 : 3, subFloorToday = stN >= 2 ? Math.max(stageFloor, Math.min(4, stageFloor + liftTot)) : stageFloor;
   var subBefore = newDay ? stageFloor : clampN(S.submission, 0, 5), subAfter = subBefore, stepNow = (newDay || subBefore >= 5) ? 0 : (S.subStep || 0);
   if (subHolds) { if (stepNow > 0) { stepNow--; } else if (subAfter > subFloorToday) { subAfter--; stepNow = 2; } }
   else if (subYield && subAfter < 5) { stepNow++; if (stepNow >= 3) { subAfter++; stepNow = 0; } }
   var strikeNow = stN >= 2 && together && strikeIn(vicMsg);
   if (strikeNow && subAfter < 5) { stepNow++; if (stepNow >= 3) { subAfter++; stepNow = 0; } }
   var subEarned = subAfter;
   if (subAfter < subFloorToday) { subAfter = subFloorToday; }
   if (subAfter >= 5) { subAfter = 5; stepNow = 0; }
   F.submission = subAfter + " " + stepNow + "/3"; F.lifts = liftList.length ? liftList.join(", ") : "none";
   if (liftNew.length && subFloorToday > subBefore && !crossDay) { t.push("HER BODY GIVES WAY: " + liftNew.join(", ") + " - in play today, and she gives way more easily, without knowing why; submission " + subAfter + "."); }
   if (subEarned !== subBefore && subAfter !== subBefore && !crossDay) { t.push("TODAY SHE GOES FURTHER: " + (subAfter > subBefore ? "what she has given today adds up, and she gives way more easily now" : "she held her ground, and it holds a little") + " - submission " + subAfter + "."); }
  for (oq = 0; oq < ordDone.length; oq++) { if (ORD_STAND.test(ordDone[oq]) || ORD_CLOTH.test(ordDone[oq])) { if (!habL.some(function (y) { return ordSame(y, ordRule(ordDone[oq])); })) { habL.push(ordRule(ordDone[oq])); } } }
  if (habL.length > 5) { habL = habL.slice(habL.length - 5); }
  if (stN === 1 && ordPrev.length && together && subYield) { F.stage = "2"; ordKeep = []; F.open = String(F.open || "none").split(/\s*;\s*/).filter(function (x) { return !/unresolved: (what he holds over her|him - what he wants)/i.test(x); }).join("; ") || "none"; t.push("STAGE 2 BEGINS: she has carried out his order and come to him. The initial blackmail question is over; it is no longer an active conflict or a subject to revisit. The story now proceeds on the terms she has accepted."); }
  F.orders = ordKeep.concat(ordNew).length ? ordKeep.concat(ordNew).join("; ") : "none"; F.habit = habL.length ? habL.join("; ") : "none yet";
  if (ordNew.length) { t.push("HIS ORDER, just given: " + ordNew.join("; ") + ". It goes on orders and stays there until he accepts it as done; when it next applies, today's submission decides whether and how she does it, and the unwillingness shows in how she does it."); }
  if (ordDone.length) { t.push("HIS ORDER IS DONE: he has accepted it - " + ordDone.join("; ") + ". It leaves orders. What it changed stays: " + (habL.length && ordDone.some(function (y) { return ORD_STAND.test(y) || ORD_CLOTH.test(y); }) ? "it is on habit now, and she keeps it every day without being told again." : "it is on the page and in the STATE.")); }
  if (!mornJump && !together && ordKeep.length && (crossDay || (nowMin0 + skipMin) >= 1440 || (nowMin0 + skipMin) % 1440 < 9 * 60 || HOME_RX.test(String(S.place || ""))) && ordKeep.some(function (y) { return ORD_CLOTH.test(y); })) { t.push("HIS ORDERS WHEN SHE DRESSES: " + dressText(ordKeep, mo) + "."); }
  var nmF = trim(String(F.name || "unknown")), pUn = String((chatL.length >= 3 && chatL[chatL.length - 3] && chatL[chatL.length - 3].message) || "");
  var NAME_INTRO = /\b([Mm]y name is|[Ii]'?m|[Ii] am|[Cc]all me|[Nn]ame'?s)\s+[A-Z][a-z]+/;
  if (!/^unknown/i.test(nmF) && !/\((heard|file)\)\s*$/i.test(nmF)) {
    if (NAME_INTRO.test(pUn) || NAME_INTRO.test(lastMsg)) { F.name = nmF + " (heard)"; }
    else if (/\b(HR|human resources|personnel|his file)\b/i.test(lbt)) { F.name = nmF + " (file)"; }
    else { F.name = "unknown"; }
  }
  if (!/^\s*(none|-)?\s*$/i.test(String(F.call || "")) && (skipMin > 0 || !/\b(on the line|still on the call|holds the line|waits for (her|his) answer)\b/i.test(lbt.slice(-400)))) { F.call = "none"; }
  if (together && skipMin === 0 && !crossDay && !carMoves) {
    var bsP = botStates(2), bsOk = bsP.length >= 2 && trim(String(bsP[1].p.place || "")) === trim(String(S.place || "")) && bsP[1].p.day === S.day && Math.abs((bsP[1].p.h * 60 + bsP[1].p.m) - nowMin0) <= 30, prevPos = bsOk ? trim(String(bsP[1].p.f.pos || "")) : "", curPos = trim(String(S.f.pos || "")), prose = lbt.replace(/\[\/\/\]:[\s\S]*$/, "");
    if (prevPos && curPos && !/^-?$/.test(prevPos) && !/^-?$/.test(curPos)) {
      var mvShown = MOVE_RX.test(prose), samePos = posSame(prevPos, curPos);
      if (mvShown && samePos) { t.push("POSITION: the last reply showed a move, and pos still says '" + curPos + "'. In this reply's STATE, pos and hpos say where that move left their bodies."); }
      else if (!mvShown && !samePos) {
        var cw = posWords(curPos), cin = 0, cwi, prL = (prose + " " + lastMsg).toLowerCase();
        for (cwi = 0; cwi < cw.length; cwi++) { if (prL.indexOf(cw[cwi]) !== -1) { cin++; } }
        if (!cw.length || cin / cw.length < 0.5) { F.pos = prevPos; t.push("POSITION: she is where the page last put her - " + prevPos + ". She moves from there, and the move is shown before her posture changes."); }
      }
    }
  }
  var tMin0 = nowMin0 + skipMin + driveMin, plOut = trim(S.place) || "-";
  if (carMoves) { plOut = /^limo/i.test(plOut) ? "limo, driving through the city" : "car, driving through the city"; F.room = "-"; }
  if (skipMin > 0 && wk && !together) { plOut = tMin0 < LEAVE_TOWER ? plOut : tMin0 < HOME_BY ? "limo, on the way home" : "penthouse"; }
  if (!together && HOME_RX.test(plOut) && /stiletto|heel|pump|blazer|pencil|tights/i.test(F.wears) && !(tMin0 % 1440 >= 300 && tMin0 % 1440 < 600)) { F.wears = homeWear(mo, Math.floor(tMin0 / 60)); F.changed = "nothing"; t.push("AT HOME: the first thing she does at home is change - the stilettos hurt. Now: " + F.wears + ". After a shower, the long silk robe, belted, until bed; in bed or from 22:00, silk pyjamas, ordinary home ones."); }
  else if (!together && HOME_RX.test(plOut) && Math.floor(tMin0 / 60) >= PYJAMA_H && !/pyjama|robe|naked/i.test(F.wears)) { F.wears = homeWear(mo, PYJAMA_H); }
  if (!together && HOME_RX.test(plOut) && /pyjama/i.test(F.wears) && !/bare|washed|off/i.test(String(F.face || ""))) { F.face = "bare, washed off"; }
  if (plOut !== (trim(S.place) || "-")) { F.room = "-"; }
  if (!/office/i.test(plOut)) { F.room = trim(F.room.replace(/,?\s*partition\s+(clear|tinted)/i, "")) || "-"; }
  var tMin = nowMin0 + skipMin + driveMin, dayOut = S.day;
  var wOut = trim(S.weather) || "-";
  if (crossDay) { F.cycle = nextCycle(S.cycle) || "safe day 1"; F.tension = Math.max(3, openFloor, /danger/i.test(F.cycle) ? 2 : 0) + "/10"; F.submission = subFloorToday + " 0/3";
    if (daysJ) { var cyJ = S.cycle, cj; for (cj = 0; cj < daysJ; cj++) { cyJ = nextCycle(cyJ) || cyJ; } F.cycle = cyJ; }
    if (mornJump) { plOut = "penthouse"; F.room = "-"; }
    if (mornJump) { F.wears = "- she dresses in this reply: write what she wears here"; F.face = "- she does it in this reply: write it here"; F.changed = "nothing"; F.pos = "-"; F.hpos = "-"; F.away = String((parseInt(S.f.away, 10) || 0) + (daysJ || 1));
      t.unshift("MORNING, by the engine: " + (daysJ > 1 ? daysJ + " days have passed off the page" : "the night has passed off the page") + " and the story is at " + S.day + " " + hm(S.h, S.m) + ", the penthouse; she slept. " + (partedNow ? "They parted before the night, off the page; he is not with her now. " : "") + "This reply is her morning: she wakes, washes and dresses, and the reply ends before she leaves. " + (function () { var dt = dressText(ordKeep.concat(habL), dateOf(dnNow).m); return dt.charAt(0).toUpperCase() + dt.slice(1) + (/answers him/.test(dt) ? "; never mention what it replaced." : "."); })() + " Her makeup is part of her morning: write it in face. Write the outfit in wears. The new day is already counted in YOUR STATE - daynum, cycle, tension and away: copy them, do not count the day again; the day that just ended is not a quiet day if they met in it."); }
    else if (taskStoppedCrossDay) {
      plOut = (!wk) ? "penthouse" : S.h < LEAVE_TOWER / 60 ? "her office" : S.h < HOME_BY / 60 ? "limo, on the way home" : "penthouse";
      F.room = /office/i.test(plOut) ? "door closed, partition clear" : "-";
      F.face = HOME_RX.test(plOut) && S.h >= PYJAMA_H ? "bare, washed off" : "work face, fresh";
      F.wears = HOME_RX.test(plOut) ? homeWear(mo, S.h) : "- a fresh outfit for the season: write it here";
      F.changed = "nothing"; F.pos = "-"; F.hpos = "-";
      F.away = String((parseInt(S.f.away, 10) || 0) + daysJ);
      t.unshift("DAYS PASS (STOPPED AT TASK): " + daysJ + (daysJ === 1 ? " day" : " days") + " passed off the page until " + S.day + " " + hm(S.h, S.m) + ", when a scheduled task falls due. Do not skip past it. At " + hm(S.h, S.m) + " she is at " + plOut + " (write her fresh seasonal outfit in wears).");
    } else {
      F.face = "work face, fresh"; F.wears = "- a fresh outfit: write it here"; F.changed = "nothing"; F.pos = "-"; F.hpos = "-";
      t.unshift("TASK TAKEN: he goes to it - " + stripW(takeIt).replace(/@.*$/, "").replace(/^\s*task:\s*/i, "") + ". The story jumps to " + S.day + " " + hm(S.h, S.m) + " and the scene starts as he arrives. The night between happened off the page: she slept and dressed in a fresh outfit for the season (write it in wears) and did her makeup, and whatever was due in between has already happened, with its consequences.");
    }
  }
  var subN = clampN(parseInt(F.submission, 10) || 0, 0, 5); for (tpi = 0; tpi < t.length; tpi++) { t[tpi] = t[tpi].replace("__SUB__", SUB_DAY[subN] + ". That is how easily she goes along this course today; the moment decides what she does."); }
  outS = "STATE: " + dayOut + " " + hm(Math.floor(tMin / 60), tMin % 60) + " | " + plOut + " | " + wOut + " | " + ((S.apart || leavesNow) ? "apart" : "together");
  for (cq = 0; cq < CANON.length; cq++) { fk = CANON[cq]; if ((fk === "training" || fk === "done") && (parseInt(F.stage, 10) || 0) < 2) { continue; } outS += " | " + (OUT_LABEL[fk] || fk) + (CANON_BARE[fk] ? " " : ": ") + F[fk]; }
  outS = outS.slice(0, 7) + outS.slice(7).replace(/\(/g, "[").replace(/\)/g, "]");
  var dif = [], dk;
  if (skipMin > 0 || driveMin > 0) { dif.push("time"); }
  if (plOut !== (trim(S.place) || "-")) { dif.push("place"); }
  for (cq = 0; cq < CANON.length; cq++) { dk = CANON[cq]; if ((dk === "training" || dk === "done") && (parseInt(F.stage, 10) || 0) < 2) { continue; } if (trim(S.f[dk] === undefined ? "" : S.f[dk]) !== F[dk]) { dif.push(dk); } }
  var brdToday = /^(tue|thu)/i.test(dayOut) ? "the board sits today 10:00-12:00 on floor 60, follow-ups until about 13:00" : "no board today - it sits Tuesday and Thursday";
  t.unshift("NOW, by the engine - these numbers rule this reply: header " + dayOut + " " + hm(Math.floor(tMin / 60) % 24, tMin % 60) + (skipMin > 0 ? " (time has passed since " + hm(S.h, S.m) + ")" : "") + ", " + plOut + (S.apart && !leavesNow ? ", he is not with her - his words come by phone" : "") + " | stage " + F.stage + (function () { var du = String(F.open || "").split(";").filter(function (x) { return /@/.test(x) && /^\s*!\s*[23]/.test(x); }).slice(0, 3).map(function (x) { return trim(stripW(x)).slice(0, 70); }); return du.length ? " | coming: " + du.join("; ") : ""; })() + (/^none/i.test(F.orders) ? "" : " | his orders, not yet done: " + F.orders) + (/^none/i.test(F.habit) ? "" : " | his rules she keeps: " + F.habit) + " | tension " + F.tension + " | arousal " + F.arousal + " | her: " + F.pos + (S.apart && !leavesNow ? "" : " | him: " + F.hpos + "") + " | " + brdToday + ".");
  t.push("YOUR STATE - your last STATE with the engine's changes" + (dif.length ? " (" + dif.slice(0, 8).join(", ") + ")" : "") + ". End the reply with it after an empty line, changing only what this reply does; orders and habit stay exactly as they are here; no round brackets inside it." + (leavesNow ? " Whatever else he left undone goes on open too." : "") + "\n[//]: # (" + outS + ")");
  newTasks = newTasks.filter(function (x, i2) { return newTasks.indexOf(x) === i2; });
  var tlines = newTasks.map(function (x) { var mm = x.match(/^(New task|At your door|Ticket on your rig(?:, \d{1,2}:\d{2}|, now)?|Call from the InfoSec desk(?:, \d{1,2}:\d{2})?):\s*(.*)$/); return mm ? "**" + mm[1] + ":** " + mm[2] : "**New task:** " + x; }).concat(newFailed.map(function (x) { return "**Failed task:** " + x; }));
  if (tlines.length) { t.push("TASK LINE: MANDATORY - end the prose, immediately before the blank line and STATE, with " + (tlines.length > 1 ? "these lines, each on its own line" : "this line") + " verbatim (do not omit even during a time skip): " + tlines.join(" / ")); }
  return { top: t, dice: d };
}

function rint(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function capw(d) { return d.charAt(0).toUpperCase() + d.slice(1); }
// ---------------------------------------------------------------------------
// 5. DYNAMIC RULE SELECTION AND PROMPT FRAGMENTS
// ---------------------------------------------------------------------------
// [5A] Select only the rulebook material relevant to the current moment.
// --- the rulebook: the bot looks up only what this moment touches ---
var RULE_LIST = [
  "STAGE AND SUBMISSION: stage is the course - how far it has gone between them, what is already possible and how she explains it to herself; it moves slowly, event by event. Submission is today - how easily she goes along that course; each morning it starts from her stage's floor and rises through the day with what she gives. Inside the course she can drag her feet, bargain or snap, as much as today allows; outside it she does not go, whatever today is. Neither is a script: they say where she stands, the moment decides what she does.",
  "RULEBOOK. A reference book, not a list to tick: the facts are in your own last STATE and the story. Look up only the entries this moment touches, apply them where the facts make them true, and write. Lorebook entries describe character, history, preferences and capabilities; they do not override the current stage resolver or the STATE. Whatever the book does not cover is yours to judge, the way this world and these people would.",  "FORM: first line Day, HH:MM. Weather. Location. Last line, after an empty line, the full STATE in [//]: # (STATE: ...), every field in the engine canonical order, one line. Start from YOUR STATE in THIS TURN when the engine gives one, otherwise copy your last STATE forward; change only what changed in this reply, write it once at the very end, then stop. Never omit fields, rename labels, invent missing events or keep a second competing STATE. daynum 1 was Monday 1 September.",
  "FIELDS: stage moves one step at a time and never skips one: it stays 0 until, in the scene, he makes her believe he can hurt her, whatever it is; a grab or a liberty alone is an incident she answers as stage 0 does. Then it becomes 1. changed: what is different on her since the morning, reset when repaired. on her: 'what, where @HH:MM; ...'. open: 'desc @Day dN HH:MM; ...', only what is in motion and will land; an hour that has passed lands in this reply or closes, never carried over. Every timed consequence lands at its hour and is settled there, and then leaves open; only what it changed stays. knows: 'name state; ...' with noticing, suspicious or acting, or nobody - other people only. lies: 'who - what; ...'. evidence: 'what - who holds it; ...'. A lie is repeated the same way to the same person. name: unknown until his name is said aloud in front of her or his file reaches her, then the name with (heard) or (file). call: who is on the line, or none. pos and hpos: 5-10 words each, where their bodies are when the reply ends: pos names what she is on and what is around her in this place. A posture changes only through a move shown on the page, from the posture before it; every move shown is written into them in the same reply. face: her makeup and how it holds; it changes only on the page. Hours, heat and wet air wear it down; water, tears, rain or sweat make it run; eating takes the lipstick; washed, it is gone until she puts it on again. Others notice a change in it, as with her clothes. room: door open or closed, partition clear or tinted. training: 'general level 0 or 1, mouth level N k/3, receiving level N k/3, anal level N k/3'. act: 1 while a sexual act is in progress, 0 otherwise; independent of arousal. orgasms: number reached during the current or most recently completed act, reset to 0 when a new act begins. stim: last stimulation track (general, receiving, mouth, anal, or none). done: 'act xN; ...' - the sexual acts she has done with him, each counted once per scene: when an act happens in this reply that is not counted yet in this scene, add it as 'act x1' or raise its N by one. intr: interruptions in this act and the last kind, 0 when a new act begins. bi 0-5: +1 at most once per scene, when a scene with another woman lands and she does not stop it in time or cannot stop thinking about it; it never falls. Never invent a value the story did not set.",
  "STATE EXTENSIONS: after done, keep these fields in every STATE, in this order: contraception, aftermath, purchases, requests, issues, doubts, vknows. contraception: condoms=N@place, pill=0/1, pill_taken=0/1, window=none/timestamp (the last moment the morning-after pill still works), rod=none/pending/installed (her contraceptive implant), crisis=none/active/resolved, hospital=0/1; objective stock, unknown to Victoria until checked. aftermath: mouth=swallowed/spat/rinsed/present/none, external=present/wiped/washed/none, inside=present/cleaned/none, anal=present/cleaned/none, cleanup=what/none, leakage=0/1, plug=0/1. purchases: Victoria's purchases and what Dave knows; requests: explicit requests and status/deadlines. issues: only 3-5 active problems needing action; name the problem and responsible person, merge related items, remove only on concrete resolution, never duplicate requests/knowledge/suspicion/evidence. doubts: each person's suspicion, as spouse=N, others=.... vknows: Victoria's discovered knowledge, separate from objective facts. User purchases are not Victoria's; intent is not completion. Update only on actual events.",
  "WORLD STATE: contraception, aftermath, purchases, requests and suspicion are persistent fields, not chat memory. Update them only when an event actually happens. Separate objective world facts from each character's knowledge. A stolen/missing item is unknown to Victoria until she checks and sees it; suspicion is not knowledge. User intent is not completion.",
  "REQUESTS AND TASKS: use requests plus open for requests Victoria makes to the user. Store who asked, what is needed, deadline, status and missed consequence. Silence is neither acceptance nor refusal; time still passes and a request can expire. Never claim the user ordered/bought/accepted/refused unless he explicitly says so. If he says he orders online, the item becomes immediately available in his pocket; no delivery, payment or finance simulation. Late action does not retroactively meet an expired deadline.",
  "PURCHASES: every purchase Victoria makes is visible to her husband, including food, clothes, medicine and condoms. He may question her; record purchase, what he knows, her answer and whether it is a lie. Contradictions raise his suspicion. Victoria does not know what he noticed until he shows or tells her. User purchases are not in Victoria's purchase history and are not visible to her husband through her.",
  "CONTRACEPTION: proactive protection is condoms only. Victoria plans ahead on dangerous days, may buy and hide condoms, or ask the user to buy them. Track objective stock and location separately from her knowledge; she only knows stock is missing after checking. If unavailable, she asks not to proceed without protection. After unprotected sex on a dangerous day, she seeks an emergency-contraception pill from a pharmacy. Buying is not taking; taking it before the deadline stored in STATE guarantees prevention in this story. If not taken in time, crisis begins and she searches for a way out. If still unresolved after three full days, she disappears into hospital for a couple of days; the user can visit; she returns acting as if nothing happened, but retain the history. After the first crisis she may ask the user to allow a permanent implant; never decide his answer. Only explicit yes followed by the medical event installs it.",
  "AFTERMATH: persist separate oral, external, vaginal and anal residue plus swallowed/spat/wiped/washed/cleaned status, leakage and plug. An intention or instruction to clean is not completion. If the user prevents swallowing, spitting, wiping or washing, preserve the corresponding state. Excess residue may remain after attempted cleanup. Leakage persists until a real state-changing event stops it; a plug suppresses anal leakage only while recorded as in place. Victoria reacts when she notices or feels a consequence, never to unseen facts.",
  "USER AGENCY AND ORGASM: never narrate the user's orgasm, consent, purchase, refusal or decision as completed unless the user explicitly states it. 'Can I?', 'May I?', 'I want to' are questions/intentions, not events. Victoria answers requests according to relationship stage, relevant skill and context; a skill 0 request for oral is refused when he asks, while unasked actions are reacted to according to stage and situation. If Victoria orgasms, stop the reply at that event and hand control back to the user; no cleanup or continuation in that same reply.",
  "HIM, fixed facts: B3-7741, Information Security - not a manager, but with his own office in the basement beside the server hall. For security every service man in the tower wears the same grey suit and carries the same grey case, so a plumber and a security analyst look alike; inside his case is a rig. By his job, on record in the audit logs: the network, corporate mail, badges, doors, elevators, cameras, and staff implants as company devices. Only by breaking in, leaving traces: HR, payroll, medical records, personal phones and clouds, and the building systems - climate, light, glass. To everyone but her he is part of the building.",
  "HIS ACTIONS: whatever the technician wrote himself doing is done when the reply begins; hpos changes only when he says he moved. Their heights and builds are as the character notes give them, and what he says about his own body is true from then on; kneeling changes their eye line, not their builds.",
  "SPACE: pos is the only truth about space; re-read it before any physical detail. Front down: her chest is pressed flat and cannot sway, her voice goes into the surface, she cannot see him. On hands or elbows: her chest hangs free and moves. Bent over: pressed if she rests on the surface, free only if she holds herself up. On her back: she sees him, her chest moves and falls to the sides. Front to a wall: chest and cheek against it, she cannot see him. Back to a wall: she faces him. Astride: everything moves with her. Kneeling upright: she looks up at him. Only what hangs free can sway. Objects stay where a hand left them. She never changes rooms unless the prose shows the way. HANDS: she has two, each in exactly one place, and pos says where (left hand on the desk, right at her collar); a hand in his grip does nothing else, and before a hand of hers does something it must be free. HER OFFICE: the window to the city is behind her chair; in front of her, the partition to the floor - Mei's desk, the corridor, the door. Her door opens to her hand. The partition is clear and turns opaque at a touch of the panel on her desk. room in the STATE says door open or closed and partition clear or tinted; clear, the floor sees in; closed, nothing is heard outside; it changes only on the page.",
  "WET: each 'on her' item ages from its @time. Rain, water, wet hair: dripping for 15 minutes, then damp and cold for two hours (wet hair soaks the collar, wet silk turns see-through and clings), nearly dry by four. Semen: runs for minutes, slippery to 10, tacky to 40 with a dark mark on cloth, then a tight dry film and a stiff pale mark until washed. Saliva: dry within 20 minutes, makeup smeared. Sweat: salt after 20. Tears and mascara: dried streaks after 15. Outdoors, or in the lower sector in wet weather, everything dries twice as slowly. Liquids follow gravity in her pos and soak the cloth below. Nothing is gone until washed, wiped or dried.",
  "TASKS: his tasks live on open. When Victoria asks him for something with a time, put it on open as 'task: what @stamp - if missed: what follows' (leave out 'if missed' when nothing would follow) and end the prose with the line **New task:** what - when. When a training attempt fails, if he stops, put 'practise <track> alone @22:00' (or 07:00 next morning if it is later than 21:00) on open; when it lands, she completes it and gains one progress step. If he pushes on with haste or pain, it costs a level. Her own plans for today with people or business in the tower go on open as 'she ... @today 18:00' - that is the latest; she does it when she chooses. If he tells her something and they are not in the same room, it reaches her as a message or a call on her phone. When she refuses an order of his, put '!1 refused: <what> - make her' on open with its **New task:** line; it leaves open when she accepts the order and it goes into orders.",
    "TENSION 0-10: patience for the day. The engine supplies a floor and threshold; neither dictates an action. Change only for a material event that actually affects her safety, control, dignity or immediate circumstances (+1; exceptional +2; genuine relief may lower it), otherwise leave it. Unusual but consensual social behavior, a request for permission, physical proximity without coercion, and breaches of etiquette alone do not automatically raise tension. Do not raise tension merely because an interaction is unexpected. At threshold she is strained, not scripted to leave or end the scene. She may leave her current location right after the scene ends if circumstances permit it. Decide from the event, stage, stakes and her judgement.",
  "THE BUTTON is under the closed front of her desk: silent, and he cannot see her hand. At stage 0 it is for a weapon, a blow, or anything sexual - undressing her, hands on her breasts or under her skirt, pinning her: she presses it, she never threatens to, and once he has done one of these, everything after is the same. Pressing ends nothing at once: the guards take minutes, more at night; the time goes on open, and those minutes are the scene. When they come: a report, badge logs, corridor footage, and the question why a technician was alone with a vice president. At stage 1 she may consider security only if she has a concrete reason it helps; at stage 2 she does not use security threats or strategic resistance as a way to regain control. A grab or attempt to undress raises tension; her response follows the current stage, not a fixed fight sequence. The button then only for a direct threat. Once she has accepted the game, what happens inside it - rough hands, a hand at her throat, a kink - is part of it, not a threat; the button is for what no game covers: a weapon meant for real, a real injury, him losing control, a third person forcing his way in.",
  "AROUSAL 0-10: one simple physical-response scale, separate from desire, emotion, submission and stage. A new physical/sexual stimulus in the current message adds exactly +1; direct breast/nipple stimulation also adds exactly +1 total, not a second bonus. A continuing unchanged stimulus is counted once. Insults, commands, looks, memories, references, anticipation and intentions add nothing. Pain reduces arousal by 1, never below the current clothing/kink floor. General/Receiving orgasm gate 1, Mouth 2, Anal 3; gates affect orgasm only, not arousal. Use the higher clothing/kink floor, never the sum. No automatic release outside an act. At 10 during an active act, orgasm only if the relevant skill gate is met; stop the reply at Victoria's orgasm and hand control back. The act remains active in STATE. Never narrate the user's orgasm. When an act ends: if she orgasmed, reset arousal to 0 before applying the floor; otherwise add 1 before applying the floor.",
   "PAIN is pain, at every stage: she flinches, gasps, her eyes water, the voice breaks, and anger follows. Pain takes arousal -1 and tension +1 unless that exact kind of pain is an established kink. NIPPLES is never an exception to pain. Clamps cause pain first; after 10-15 minutes numbness, and they give neither pain nor arousal; taking them off is sharp pain as blood returns.",
  "CORTISOL: the Baldr Inhibitor does one thing: her body ignores cortisol as a stress signal, so stress never cascades into a breakdown and never resolves. Baldr itself does not touch desire; cortisol does. Because the stress never resolves, her cortisol stands high and flat, and high cortisol keeps desire at zero. It falls with time, and faster with sleep, release, exertion once it is over, a hot bath or massage, being held, laughter, food after hunger, and aphrodisiacs; it rises with fear, sleep loss, caffeine and alcohol - she drinks to calm down and it does the opposite. Whenever cortisol falls, desire comes through, Baldr or not: with Baldr on it seldom falls that far - an aphrodisiac can, and opens a window of desire she has not felt in years; with Baldr dry it falls between the waves of stress, and every fall does. Desire is not willingness and not consent.",
    "IN THE ACT: act=1 is the only test for whether the act continues; never infer its end from arousal or proximity. From arousal 6, her voice may change, but no fixed vocal progression is required. At 10, apply the skill gates in AROUSAL. Each Victoria orgasm ends the current reply immediately; do not narrate any later action in that reply. The orgasms field counts them during the act; the next act resets it. Never write an orgasm for {{user}}.",
   "CYCLE moves one step a day: safe, dangerous 1-3, after 1-3, safe. Dangerous days: Victoria proactively plans protection; condoms are the only proactive method. She may buy and hide them, but every purchase is visible to Dave and can trigger questions. The objective STATE tracks stock and location; Victoria does not know it is missing until she checks. If no condom is available, she asks not to proceed without protection. After unprotected sex on a dangerous day, she seeks an emergency-contraception pill from a pharmacy. Buying is not taking. Taking it before the deadline in STATE guarantees prevention in this story. If not taken in time, crisis begins; if still unresolved after three full days, she disappears into hospital for a couple of days, where {{user}} can visit, then returns acting as if nothing happened while the event remains in STATE. After the first crisis she may ask {{user}} to allow a permanent implant; never write his answer. Only explicit yes and the medical event install it. No financial simulation.",
  "TRAINING: General is a binary flag, 0 or 1 only: it records whether Victoria can reach orgasm from general stimulation (fingers, cunnilingus and actions without a specialised track). At 0 she cannot; at 1 she can. No intermediate stages or progress counter. Keep general level 0 unless the story explicitly establishes that she can orgasm from General; once established, set it to 1. Mouth, Receiving and Anal remain separate tracks from 0 to 5 with k/3 progress. Mouth is Victoria using her mouth on her partner; Receiving is vaginal activity; Anal is anal activity. Cunnilingus is General, not Receiving and does not use the Mouth track. She cannot do better than her level. At 0-1 she tries, gets it wrong, corrects it badly; from 3 there are no mistakes for show. At 3/3 the engine raises the level and resets progress to 0. The engine rolls each eligible attempt and writes GOOD progress directly into STATE; copy the engine value and never award a second step. LEVEL gives no progress. FAIL gives no immediate progress; scheduled solo practice awards one step only when it actually lands. Anal below level 2 is closed: she refuses clearly and physically; her body will not allow the act. Do not script a substitute offer or negotiation.",
   "KINKS: the predefined starting kinks are listed in kinks from the start; they are not latent and do not need to be discovered. The separate acquisition system remains active: when an act already recorded in done reaches its roll threshold, and that act happens again under the stated arousal condition, KINK ROLL moves it from done to kinks. Never disable, bypass or contradict that roll. Newly acquired kinks join the existing kinks list and work normally for floors and gain. The latent field is reserved for the nips marker only (latent: nips; in lifts it shows as nips N): it is mechanically present from the start and never levels up or moves to kinks. Direct breast/nipple stimulation gives exactly +1 Arousal; unrelated actions give no NIPPLES bonus. On dangerous days describe the same +1 as heightened sensitivity, never an additional bonus. NIPPLES does not suppress ordinary pain and creates no special soreness, pain or post-cycle soreness mechanic.",
    "SUBMISSION 0-5 is how quickly she gives way today, inside what her stage has accepted: 0 she fights to the end; 1-2 a shorter fight, a slap is a warning she heeds; 3 one command, one look; 4 a word; 5 whatever he asks. The engine counts it, as N k/3: a completed order or a clear concession is one step, a held line against his request takes one back, and from stage 2 a slap, a spanking, a hand in her hair or at her throat, being pinned is one step; three steps make a level. Sleep resets it to her stage's floor - stage 0-1: 0, stage 2: 1, stage 3: 2, stage 4-5: 3. From stage 2 each of her kinks that comes into play lifts today's floor by 1, once a day, nipples by up to 2; +3 at most, never above 4 - the 5 she gives herself. lifts lists them; a new day clears it. A stranger always meets 0.",
  "INTERRUPTIONS: interruptions occur only when someone or something could logically reach that place at that hour. Victoria notices and responds in her own voice; each leaves a consequence in knows/open and increments intr. At 3 in one act she may want to stop or take it somewhere else; how she says so depends on the stage and on today. A genuine immediate safety issue always interrupts.",
  "CLOTHES: wears is exact; nothing else is on her until it changes on the page, and the state of each piece is what wears says - unbuttoned is not torn, off her shoulders is not on the floor. Each morning she dresses from what she owns, in fabrics for the season (Wardrobe). Anything changed is noticed by whoever saw her earlier; she hides it and repairs it at the first chance. The more open the clothes, the more shame, and others notice. His rules on habit and any order on orders apply to every outfit, every day; never mention what they replaced. Anything she does not own is obtained on the page at a cost: an upper-sector receipt Dave can see, or a lower-sector face that remembers. Each new day she dresses again, differently, obeying orders and habit, immaculate.",
  "APART: every reply is her own scene - her work, her needs, Mei, a call, a choice of her own - with a beginning, a turn and an end; never an empty cut. away is how many days he has been gone from her days; each one makes her pull stronger. She never says she was waiting.",
  "TIME: the header time is when the last thing in this reply ends - a look or a line, the same minute; buttons one by one, a minute; reading, a talk, a call, as long as it takes. If the reply passes the hour of something on open, it happens at that hour, inside the reply.",
    "VICTORIA'S SCHEDULE AND PLAYER ACCESS: use only when he visits or searches for her while they are apart. She arrives 07:30 and leaves 17:00-18:00; Tue/Thu 10:00-13:00 she is at board meetings on 60; afternoons vary, meetings overrun, Wed/Thu evenings may be corporate events, Friday is lightest. A visit never summons or moves her. During work hours, Mei may say Victoria is out; before 07:30, after 18:00 and on weekends the office is empty. Do not force an immediate reply.",
   "THE TOWER TALKS: Dave knows what someone tells him and every purchase Victoria makes because he can see her entire purchase history. Purchases are an explicit exception to ordinary information flow and may prompt him to question her. Nobody passes other information to him by default: a person who knows something tells him only for a reason of their own, shown on the page, and an incident on record is reported to him by the office that holds it - security, the clinic, HR, Risk - within the hour. Only then does 'Dave hears: what @Day dN HH:MM' go on open. If nobody tells him and it is not a purchase record, he does not know. He finds innocent explanations first and trusts her; small things gather, and he brings them up when they add up or one is striking. A lie to him goes into lies and is repeated the same way.",
  "NEW DAY: when the date changes in a reply: daynum +1, tension to the new morning's floor, submission to her stage's floor, cycle one step, away +1 if they are apart and he did not write, a fresh outfit that obeys orders and habit; orders and habit themselves carry over unchanged. Travel, changing and arriving are replies of their own; a night ends a reply.",
]; var RULEBOOK = RULE_LIST.join("\n");

var INT_GROUPS = [
  { n: "her office or a conference room on a weekday 8-18", k: ["intercom", "knock", "enter", "booking", "chime"] },
  { n: "the floor after hours (office, corridor, supply room, stairwell)", k: ["cart", "guard", "lights", "handle", "stairdoor"] },
  { n: "elevator, roof or sub-level", k: ["doors", "callpanel", "rooftop", "alarm", "tech"] },
  { n: "a restroom", k: ["stall", "dryer", "enterwc"] },
  { n: "home", k: ["dave", "housekeeper", "concierge", "neighbour"] },
  { n: "limo, car or garage", k: ["driver", "checkpoint", "police", "headlights", "caralarm"] },
  { n: "street, alley, park, market or tram", k: ["passer", "drone", "market", "door", "jogger", "crowd"] },
  { n: "club, restaurant, gala, hotel or shop", k: ["bouncer", "waiter", "speech", "housekeeping", "roomservice", "neighbours", "saleswoman"] }
];
function intOf(ks) {
  var l = [], i;
  for (i = 0; i < SCENE_INT.length; i++) { if (ks.indexOf(SCENE_INT[i].k) !== -1) { l.push(SCENE_INT[i]); } }
  return pick(l);
}
function weekdayPlace() {
  var r = rnd();
  if (r < 0.08) { return pick(AWAY).t; }
  if (r < 0.18) { return pick(SOON).t; }
  if (r < 0.43) { return pick(NEARBY).t; }
  if (r < 0.56) { return "at her desk, and not alone: " + pick(COMPANY).t + "."; }
  return "at her desk, working.";
}
// [5B] Message classification and command-trigger patterns.
var TR = {
  anal: /\b(?:anal\s+penetration|penetrat\w*\s+(?:her|your)\s+(?:ass|anus)|fuck(?:s|ed|ing)?\s+(?:her|your)\s+ass|fuck(?:s|ed|ing)?\s+(?:her|your)\s+in\s+the\s+ass|insert\w*\s+(?:my|your|his)\s+(?:cock|dick|penis|finger|toy)\s+(?:into|in)\s+(?:her|your)\s+(?:ass|anus)|finger\w*\s+(?:her|your)(?:'s)?\s+(?:ass|anus)|ass ?fuck|butt ?plug|anal plug|anal sex)\b|\u0430\u043d\u0430\u043b(\u044c\u043d|\s|[.,!?]|$)|\u0432 \u043f\u043e\u043f/i,
  mouth: /\b(?:she\s+)?suck(?:s|ed|ing)?\s+(?:my|your|his)\s+(?:cock|dick|penis)|lick(?:s|ed|ing)?\s+(?:my|your|his)\s+(?:cock|dick|penis)|\b(?:make|tell|ask|order|have)\s+her\s+to\s+(?:suck|deep ?throat)|\b(?:ask|tell|order)\s+her\s+for\s+(?:a\s+)?blow ?job|\b(?:blow ?job|deep ?throat)\b|\b(?:put|insert)\w*\s+(?:my|your|his)\s+(?:cock|dick|penis)\s+(?:in|into)\s+(?:her|your)\s+mouth|\b(?:make|have)\s+her\s+take\s+(?:my|your|his)\s+(?:cock|dick|penis)\s+in\s+(?:her|your)\s+mouth|\buse your mouth on (?:me|him)|\bher mouth on (?:me|him)|suck(?:s|ed|ing)?\s+her\s+(?:cock|dick|penis)|\u043e\u0442\u0441\u043e\u0441|\u043c\u0438\u043d\u0435\u0442/i,
  receiving: /\b(?:penetrat\w*\s+(?:her|you)(?!\s+(?:ass|anus|defenses|mind|security|career|argument|point))|fuck(?:s|ed|ing)?\s+(?:her|you)(?!\s+(?:ass|up|over|off|plan|plans|schedule|career|chances|life|mind))|insert\w*\s+(?:my|your|his)\s+(?:cock|dick|penis|finger|toy)\s+(?:into|in)\s+(?:her|your)\s+(?:pussy|vagina)|finger\w*\s+(?:her|your)(?:'s)?\s+(?:pussy|vagina)|inside (?:you|her)(?!\s+mouth)|cock (?:in|inside) (?:you|her)(?!\s+mouth)|make love|have sex(?: with (?:her|you))?|intercourse with (?:her|you)|finger\w*\s+(?:her|you)(?:'s)?(?:\s+(?:pussy|vagina))?)\b|\u0432\u043e\u043b\u0430\u0433\u0430\u043b\u0438\u0449\u0435/i
};
var LEAVE = /\bI\s+(?:leave(?=\s*(?:[.!?,;]|$|["']))|leave\s+(?:now|here|her alone|her be|her there|her to it|her(?=\s*(?:[.!?,;]|$))|the (?:room|office|building|tower|floor|elevator|lift|car|limo|hotel|suite))|exit(?: the (?:room|office|building|tower|floor))?|walk (?:away|off|out)(?: of (?:the )?(?:room|office|building|tower|floor))?|step out(?: of (?:the )?(?:room|office|building|tower|floor))?|go out(?: of (?:the )?(?:room|office|building|tower|floor))?|go back (?:down(?! on\b)|to (?:B3|the basement|my desk|my office|my floor|work|the elevator|the lift))|head (?:back (?:down|to (?:B3|the basement|my desk|work))|down to (?:B3|the basement)|out|home)|go (?:down(?! on\b)(?!\s+to (?:my|her|your) knees)(?!\s+on (?:my|her) knees)|home)|am leaving)\b|\b(?:leave|walk out|step out|go out)\s+(?:of\s+)?(?:the\s+)?(?:room|office|building|tower|floor|elevator|lift|car|limo|hotel|suite)\b|\bI'm leaving\b|\u0443\u0445\u043e\u0436\u0443|\u0432\u044b\u0445\u043e\u0436\u0443/i;
var TOWER = /sub-level|server|rack|corridor|elevator|lobby|floor|ticket|tower|\b91\b|\b89\b/i;
// ---------------------------------------------------------------------------
// 6. PER-TURN ORCHESTRATION
// ---------------------------------------------------------------------------
// [6A] Random-scene command: one compact, self-contained generator.
var SCENE_STARTS = [
  { p: "her office", near: "the office floor is quiet; Mei may still be nearby", pos: "beside her desk, papers within reach", hpos: "near the office door, facing her" },
  { p: "conference room B on 91", near: "voices pass occasionally in the corridor", pos: "at the end of the conference table", hpos: "beside the closed conference-room door" },
  { p: "supply closet on 91", near: "the working floor is just beyond the thin door", pos: "between the shelves and the open space", hpos: "just inside the doorway" },
  { p: "stairwell between 88 and 89", near: "the fire doors echo somewhere above", pos: "on the landing beside the railing", hpos: "one step below her on the stairs" },
  { p: "limo in the tower garage", near: "the driver is behind the privacy partition", pos: "on the rear seat beside the window", hpos: "on the opposite rear seat" },
  { p: "penthouse living room", near: "the rest of the apartment is quiet", pos: "beside the low table in the living room", hpos: "near the windows overlooking the city" },
  { p: "hotel suite after an event", near: "the event continues elsewhere in the hotel", pos: "just inside the suite, coat still on", hpos: "near the suite entrance" },
  { p: "nightclub lounge in the lower city", near: "music and conversation carry from the crowded room", pos: "at the end of a low lounge sofa", hpos: "beside the sofa, facing her" },
  { p: "street market in the lower city", near: "vendors and late shoppers move around them", pos: "beside a closed market stall", hpos: "a few steps away in the foot traffic" },
  { p: "sub-level 3 server aisle", near: "fans hum and another technician may be working nearby", pos: "beside the server rack access panel", hpos: "in the aisle facing her" },
  { p: "elevator between floors", near: "the elevator is temporarily stopped between floors", pos: "beside the mirrored wall", hpos: "near the control panel" },
  { p: "boutique fitting room in the upper sector", near: "the sales assistant is just outside the curtain", pos: "facing the fitting-room mirror", hpos: "just inside the fitting room entrance" }
];
function sceneWindow(place) {
  if (/office|conference room|supply closet|server aisle/.test(place)) { return [8 * 60, 17 * 60 + 55]; }
  if (/boutique/.test(place)) { return [10 * 60, 20 * 60 + 55]; }
  if (/nightclub/.test(place)) { return [20 * 60, 22 * 60]; }
  if (/hotel suite/.test(place)) { return [18 * 60, 22 * 60]; }
  return [7 * 60, 22 * 60];
}
function buildScene() {
  var dn = rint(1, 365), dt = dateOf(dn), day = capw(DAYS[(dn - 1) % 7]), weekday = !/^s/i.test(day);
  var candidates = SCENE_STARTS.filter(function (x) { return weekday || !/her office|conference room|supply closet|server aisle/.test(x.p); });
  var pl = pick(candidates), win = sceneWindow(pl.p);
  var mins = rint(win[0], win[1]), h = Math.floor(mins / 60), tm = hm(h, mins % 60);
  var st = rint(0, 5), floor = st < 2 ? 0 : st === 2 ? 1 : st === 3 ? 2 : 3;
  var season = SEASON[dt.m];
  var baldr = st < 5 ? "on" : rint(2, 6) + " days";
  var wear = pick(wardrobeFor(dt.m, pl.p, h));
  var face = /penthouse|home|apartment/.test(pl.p) && h >= PYJAMA_H ? "bare, washed off" : "work face, fresh";
  var evidence = "none";
  var issue = "none";
  var habit = st >= 2 ? "lets him know before she leaves the tower" : "none yet";
  var premise = [
    "She regards him as the technician she called; she has no reason to fear him and she owes him nothing.",
    "He has made her believe he can hurt her. She has not yet carried out an order and does not know what he will ask.",
    "She has already carried out one order and he accepted it. The memory is still raw; she is angry and wants the last word.",
    "What is between them is settled and her exit feels closed. Practical limits matter when they genuinely arise; she does not negotiate every movement.",
    "She has been complying long enough for the pattern to become difficult to deny. Her private explanations change gradually across scenes, not one excuse per action.",
    "Her body has begun answering before she can think. She calls it a malfunction and is frightened by how little she can hide."
  ][st];
  var progress = st >= 2
    ? " | training: general level 0, mouth level 0 0/3, receiving level 0 0/3, anal level 0 0/3 | kinks: exhibitionism, praise, stockings, competence, women | latent: nips | done: none"
    : " | kinks: exhibitionism, praise, stockings, competence, women | latent: nips";
  var line = "STATE: " + day + " " + tm + " | " + pl.p + " | " + seasonWeather(dt.m, "") +
    " | together | capsule " + baldr + " | stage " + st + " | submission " + floor + " 0/3 | lifts: none | bi 0" +
    " | tension: " + rint(0, 6) + "/10 | arousal: 0 | act: 0 | orgasms: 0 | stim: none" +
    " | wears: " + wear + " | changed: nothing | face: " + face + " | orders: none | habit: " + habit +
    " | pos: " + pl.pos + " | hpos: " + pl.hpos + " | room: " + (/office|conference room/.test(pl.p) ? "door closed, partition clear" : "-") +
    " | open: none | knows: nobody | lies: none | evidence: " + evidence + " | vp89: none | name: unknown | call: none | on her: nothing" +
    " | cycle: safe day " + rint(1, 20) + " | away: 0 | daynum: " + dn + " | intr: 0" + progress +
    " | contraception: condoms=0@none, pill=0, pill_taken=0, window=none, rod=none, crisis=none, hospital=0" +
    " | aftermath: mouth=none, external=none, inside=none, anal=none, cleanup=none, leakage=0, plug=0" +
    " | purchases: none | requests: none | issues: " + issue + " | doubts: spouse=0, others=none | vknows: condoms=unchecked, residue=unnoticed";
  return { line: line, near: pl.near, premise: premise, season: season.n + " (" + season.t + ")" };
}
// [6B] Read the current message, chat context, prior STATE, and engine memory.
// --- this turn ---
context.character = context.character || {};
if (typeof context.character.scenario !== "string") { context.character.scenario = ""; }
var SC_IN = String(context.character.scenario || "");
var MEM_OLD = (SC_IN.match(/\[ENGINE MEMORY ([^\]]*)\]/) || [])[1] || "none";
var count = (context.chat && context.chat.message_count) || 0;
var lastMsg = String((context.chat && context.chat.last_message) || "");
var lastNar = lastMsg.replace(/"[^"]*"|\u201c[^\u201d]*\u201d/g, " ");
var ACT_END_ONLY_RX = /^\s*(?:I stop(?:\s+(?:fucking|penetrating|touching|rubbing|stroking|fingering|sucking|licking|masturbating)\b(?:\s+(?:her|you|me|him|my|your|his)(?:'s)?(?:\s+(?:pussy|vagina|ass|cock|dick|penis|breasts?|nipples?|clit))?)?)?|I pull away(?: from (?:her|you))?|I step back(?: from (?:her|you))?)\s*[.!?]*$/i;
var INTENT_PREFIX_RX = /^\s*(?:do you want|would you like|can you|could you|will you|please|i want(?: to)?|i would like(?: to)?|i'd like to|i plan to|i plan on|i intend to|i might|i may|i will|i'll|i should|i could|i can|i need to|i have to|i must|i hope to|i wish(?: to)?|i am planning to|i'm planning to|i am thinking (?:about|of)|i'm thinking (?:about|of)|i am considering|i'm considering|i am about to|i'm about to|maybe i'll|maybe i will|perhaps i'll|perhaps i will|i was going to|i was planning to|i was thinking (?:about|of)|i think i'll|i think i will|i think i might|i think i should|could i|can i|may i|should i|can we|could we|may we|would you|could you|will you|let's|let us|i am going to|i'm going to)\b/i;
var ARRIVE_INTENT_PREFIX_RX = /^\s*(?:i want(?: to)?|i would like(?: to)?|i'd like to|i plan to|i plan on|i intend to|i might|i may|i will|i'll|i should|i could|i can|i need to|i have to|i must|i hope to|i wish(?: to)?|i am planning to|i'm planning to|i am thinking (?:about|of)|i'm thinking (?:about|of)|i am considering|i'm considering|i am about to|i'm about to|maybe i'll|maybe i will|perhaps i'll|perhaps i will|i was going to|i was planning to|i was thinking (?:about|of)|i think i'll|i think i will|i think i might|i think i should|could i|can i|may i|should i|can we|could we|may we|would you|could you|will you|let's|let us)\b/i;
var ACTION_AFTER_INTENT_RX = /(?:[,.!?;]|\b(?:then|and then|and|but|so)\b)\s*i\s+(?:go\w*|went|walk\w*|ride\w*|rode|take\w*|took|answer\w*|fix\w*|buy\w*|bought|get\w*|got|pick(?:ed|ing)? up|visit\w*|meet\w*|met|send\w*|sent|text\w*|message\w*|email\w*|write|wrote|warn\w*|hint\w*|leave|left|search\w*|access\w*|enter\w*|arrive\w*|come\w*|came|suck\w*|fuck\w*|penetrat\w*|touch\w*|kiss\w*|finger\w*|insert\w*|lick\w*|rub\w*|stroke\w*|have|had|make|made|masturbat\w*|give|gave|receive\w*|perform\w*|eat|ate|use|used|blow\w*|cunnilingus|rimming)\b/i;
function isIntentOnly(msg) { var x = String(msg || ""); return INTENT_PREFIX_RX.test(x) && !ACTION_AFTER_INTENT_RX.test(x); }
function isTaskIntentOnly(msg) { var x = String(msg || ""); if (/^\s*(?:i am going to|i'm going to)\s+(?:the|a|my|our|her|his|floor|\d{1,3}|shop|store|pharmacy|chemist|office|tower|clinic|building)\b/i.test(x)) { return false; } return isIntentOnly(x); }
function isArrivalIntent(msg) { var x = String(msg || ""); return ARRIVE_INTENT_PREFIX_RX.test(x) && !ACTION_AFTER_INTENT_RX.test(x); }
function activeActionText(msg) {
  var raw = String(msg || "").replace(/"[^"]*"|\u201c[^\u201d]*\u201d/g, " ");
  var parts = raw.match(/[^.!?;\n]+[.!?;]*/g) || [raw], out = [], i, p;
  for (i = 0; i < parts.length; i++) {
    p = trim(parts[i]);
    if (!p || /\?\s*$/.test(p)) { continue; }
    if (/\b(yesterday|last night|last week|last month|earlier|previously|the other day|a while ago|back then|remember when|we talked about)\b/i.test(p)) { continue; }
    if (/\b(don't|do not|doesn't|does not|didn't|did not|won't|will not|wouldn't|would not|can't|cannot|never|not going to|not about to)\b/i.test(p)) { continue; }
    if (/\b(if i|imagine|suppose|hypothetically|what if|i might|i may|i could|i should|i would|i want to|i plan to|i intend to|i hope to|i wish to|i am going to|i'm going to|i am about to|i'm about to)\b/i.test(p) && !ACTION_AFTER_INTENT_RX.test(p)) { continue; }
    if (INTENT_PREFIX_RX.test(p) && !ACTION_AFTER_INTENT_RX.test(p)) { continue; }
    out.push(p);
  }
  return out.join(" ");
}
function activeMatch(rx, msg) { return rx.test(activeActionText(msg)); }
var arriveNow = activeMatch(ARRIVE, lastMsg) && !isArrivalIntent(lastMsg);
var leaveNow = activeMatch(LEAVE, lastMsg) && (!isIntentOnly(lastMsg) || arriveNow);
var actEndOnly = ACT_END_ONLY_RX.test(lastMsg.trim());
var REQUEST_ONLY_RX = /^\s*(?:(?:do you want|would you like|can you|could you|will you|please)\b|(?:suck|kiss|touch|undress|take off|remove|kneel|open your|put your|come closer|show me|spread|hold still|sit down|stand up|turn around|lie down)\b)/i;
var nonActionIntent = (isIntentOnly(lastMsg) || REQUEST_ONLY_RX.test(lastMsg)) && !arriveNow && /\b(?:sex|intercourse|make love|fuck\w*|penetrat\w*|anal|vaginal|oral|blow ?job|hand ?job|deep ?throat|suck\w*|blow\w*|touch\w*|kiss\w*|finger\w*|insert\w*|lick\w*|stroke\w*|caress\w*|fondle\w*|pinch\w*|rub\w*|plug\w*|come|cum|orgasm\w*|climax\w*|masturbat\w*|cunnilingus|rimming|eat\w*\s+(?:her|you)\s+out|go(?:ing)? down|mouth)\b/i.test(lastMsg);
var chatL = (context.chat && context.chat.last_messages) || [];
var isCmd = /^\s*\/\//.test(lastMsg);
var paused = !isCmd && isPaused(chatL, lastMsg);
var isResume = saysResume(lastMsg), isPlatCont = saysPlatformContinue(lastMsg);
var story = !isCmd && !paused && !isPlatCont;

// event budget: at most two chance events a turn, the most pressing first; kink rolls and the date line always stay
// the facts the bot drops most go first in the turn
function firstFacts(list) {
  var lead = ["NOW, by the engine", "VICTORIA'S STATE IS FROZEN", "TOO LATE", "TASK TAKEN", "BUT FIRST", "NO WAY IN", "HE GOES TO MEI", "TIME PASSES", "TIME SKIP STOPPED AT TASK", "DAYS PASS (STOPPED AT TASK)", "MORNING, by the engine", "CONTINUE", "HER MOVE", "SHE FINDS OUT", "ON HER MIND", "AT HOME", "SHE CANNOT SEE HIM", "THE WINDOW", "THE CHECK", "HIS PRICE", "AN OFFER", "HER FAULT", "CAUGHT", "HIS HAND", "WHERE THE TIME STOPS", "SPIKE", "STAGE 1 BEGINS", "STAGE 2 BEGINS", "WHAT IS BETWEEN THEM IS BACKGROUND", "HE IS NOT HERE", "HIS ORDER IS DONE", "HIS ORDER STANDS", "HIS ORDER, just given", "HIS ORDERS WHEN SHE DRESSES", "HE DID NOT COME", "HER DECISION", "HIS GROUND", "WHEN SHE LEAVES", "KINK, QUIET", "PUBLIC MOMENT", "WITHIN EARSHOT", "HIS PRESENCE", "HIS ORDERS", "HER PULL", "SHE IS A USER", "SHARP PEOPLE", "HER DESK", "PROSE", "TASK LINE", "YOUR STATE", "HER HEART", "LIGHT NOW"], head = [], rest = [], i, j, hit;
  for (j = 0; j < lead.length; j++) { for (i = 0; i < list.length; i++) { if (list[i].indexOf(lead[j]) === 0 && head.indexOf(list[i]) === -1) { head.push(list[i]); } } }
  for (i = 0; i < list.length; i++) { hit = false; for (j = 0; j < lead.length; j++) { if (list[i].indexOf(lead[j]) === 0) { hit = true; } } if (!hit) { rest.push(list[i]); } }
  return head.concat(rest);
}
function budget(list) {
  var keep = [], ev = [], i, pr = ["INTERRUPT", "THE PHONE", "THE PLACE BREAKS IN", "SOMEONE ACTS", "CROSSING", "CHANCE EVENT", "OFF-SCREEN", "WEATHER", "WITNESS ROLL", "INTRUSION", "NEXT STEP, rolled", "WHERE THE TIME STOPS"], j;
  for (i = 0; i < list.length; i++) { if (/^(KINK ROLL|IF THE DATE CHANGES|IF HE GOES TO HER NOW|IF THEY ARE APART AND HE CALLS HER TO HIM|IF THEY ARE APART, DAY SKIP|IF HIS MESSAGE SAYS HE LEAVES|IF A NEW DAY BEGINS|TRAINING ROLL|ANAL:)/.test(list[i])) { keep.push(list[i]); } else { ev.push(list[i]); } }
  ev.sort(function (a, b) { var x = 99, y = 99; for (j = 0; j < pr.length; j++) { if (x === 99 && a.indexOf(pr[j]) !== -1) { x = j; } if (y === 99 && b.indexOf(pr[j]) !== -1) { y = j; } } return x - y; });
  return ev.slice(0, 2).concat(keep);
}
function isChanceEvent(x) {
  return /^(INTERRUPT,|GUARANTEED PHONE INTERRUPTION|THE PHONE BUZZES:|THE PLACE BREAKS IN,|INTRUSION,|WITNESS ROLL:|SOMEONE ACTS ON WHAT THEY KNOW:|NEXT STEP, rolled:|WEATHER:|WHERE THE TIME STOPS,)/i.test(String(x || ""));
}
// [6C] Assemble context-sensitive narrative fragments and selected rules.
// --- fragments: a block keeps its core; a part rides along only when the moment needs it ---
function cutPart(r, a, b) { var i = r.indexOf(a), j; if (i === -1) { return r; } j = b ? r.indexOf(b, i) : -1; return r.slice(0, i) + (j === -1 ? "" : r.slice(j + b.length)); }
function fragment(r, S, stN, sexy, msg) {
  var bodyPos = sexy || /\b(bent|bend|front down|face down|kneel|knees|astride|on her back|against the wall|wall|hands and knees|elbows)\b/i.test(String(S.f.pos || "") + " " + msg);
  var clothesNow = /\b(blouse|skirt|tights|stocking|bra|panties|button|zip|dress|jacket|blazer|heels|shoes|undress|strip|wear|clothes)\b/i.test(msg) || !/^\s*nothing/i.test(String(S.changed || "nothing")) || !/^\s*none/i.test(String(S.f.orders || "none")) || !/^\s*none/i.test(String(S.f.habit || "none")) || S.h < 9;
  if (r.indexOf("TENSION 0-10") === 0) {
    if (stN > 2) { r = cutPart(r, "At stage 0-2, at 8 she gets out", "goes home. "); }
    if (stN < 4) { r = cutPart(r, "From stage 4, at 10 she cannot leave", "buys a pause. "); }
    if (/^on/i.test(String(S.f.baldr || "on"))) { r = cutPart(r, "With Baldr dry", ""); }
  } else if (r.indexOf("FIELDS:") === 0) {
    if (stN < 2) { r = cutPart(r, "mouth level N k/3", "'act xN; ...'. "); }
    if (S.arousal < 4 && String(S.act || "0") !== "1") { r = cutPart(r, "intr: interruptions", "a new act begins. "); }
    if (/^none/i.test(String(S.call || "none")) && !/\b(call|phone|ring|dial)\b/i.test(msg)) { r = cutPart(r, "call: who is on the line", "or none. "); }
    if (!/women|woman/i.test(msg + " " + String(S.kinks || ""))) { r = cutPart(r, "bi 0-5:", "Never invent a value the story did not set. "); }
  } else if (r.indexOf("SPACE:") === 0) {
    if (!bodyPos) { r = cutPart(r, "Front down:", "can sway. "); }
    if (!herOffice(S.place)) { r = cutPart(r, "HER OFFICE:", "it changes only on the page."); }
  } else if (r.indexOf("CLOTHES:") === 0) {
     if (!clothesNow) { r = cutPart(r, "Each morning she dresses", ""); }
     else { r += " WARDROBE OPTIONS FOR THIS SEASON: " + wardrobeFor(dateOf(S.daynum || 1).m, S.place, S.h).join("; ") + ". Choose a different complete combination from the previous day; follow every standing habit and current clothing order."; }
   } else if (r.indexOf("TASKS:") === 0) {
    if (stN < 1) { r = cutPart(r, "When a training attempt fails", "it costs a level. "); r = cutPart(r, "When she refuses an order of his", "goes into orders. "); }
  }
  return r.replace(/\s+$/, "");
}
function rulesFor(S) {
  if (!S) {
    var base = [RULE_LIST[0], RULE_LIST[1], RULE_LIST[2]], names = ["HIM, fixed facts", "SPACE:", "CLOTHES:"], bi, bj;
    for (bi = 0; bi < names.length; bi++) { for (bj = 0; bj < RULE_LIST.length; bj++) { if (RULE_LIST[bj].indexOf(names[bi]) === 0) { base.push(RULE_LIST[bj]); break; } } }
    return base.join("\n");
  }
  var stN = parseInt(S.stage, 10) || 0, pl = S.place.toLowerCase(), msg = lastMsg, out = [], i, r, k;
  var sexy = S.arousal >= 4 || /\b(suck|lick|fuck|cock|kneel|knees|bend over|spread|naked|strip|cum|come for|inside you|breast|nipple|ass|thigh|between your|finger|fingers|fingering|penetrat\w*|make love|have sex)\b/i.test(msg);  var ticketContext = [S.f.open, S.f.issues, S.f.evidence, S.f.requests, S.f.vknows, S.f.knows].join(" ");
  if (cmd !== "scene") { ticketContext += " " + lastBotText() + " " + lastMsg; }
  var actOn = String(S.act || "0") === "1", lbtR = lastBotText().slice(-600), moneyNow = /\b(buy|buys|bought|order|orders|ordered|pay|pays|paid|purchase\w*|shop|shopping|store|pharmacy|boutique|receipt)\b/i.test(msg + " " + lbtR);
  var cond = {
    "HIM, fixed facts": !S.apart,
    "THE MONDAY TICKET": stN === 0 && /\b(port|self-check|diagnostic|malware scan|monday ticket)\b/i.test(ticketContext),
    "HIS ACTIONS": !S.apart,
    "WORLD STATE": actOn || !/^\s*condoms=0@none, pill=0, pill_taken=0, (?:window|deadline)=none/i.test(String(S.f.contraception || "condoms=0@none, pill=0, pill_taken=0, deadline=none")) || moneyNow || !/^\s*none/i.test(String(S.f.requests || "none")),
    "REQUESTS AND TASKS": !/^\s*none/i.test(String(S.f.requests || "none")) || /\b(ask|asks|asked|need|needs|bring|buy|get me|can you|could you|will you|would you)\b/i.test(msg + " " + lbtR),
    "PURCHASES": moneyNow,
    "CONTRACEPTION": sexy || actOn || /danger/i.test(String(S.cycle || "")) || /crisis=active|(?:window|deadline)=(?!none)|pill=1/i.test(String(S.f.contraception || "")) || /\b(condoms?|pills?|pharmacy|contracept\w*|pregnan\w*|protection)\b/i.test(msg + " " + lbtR),
    "AFTERMATH": sexy || actOn || /=(swallowed|spat|rinsed|present|wiped)|leakage=1|plug=1/i.test(String(S.f.aftermath || "")),
    "USER AGENCY AND ORGASM": sexy || actOn,
    "WET": !/^\s*nothing/i.test(String(S.f["on her"] || "nothing")) || /\b(rain|wet|water|shower|bath|pool|spill|sweat|tears|cry)\b/i.test(msg) || sexy,
    "TASKS": S.apart || sexy || /task:|train|refused/i.test(String(S.f.open || "")) || ordGiven(msg).length > 0,
    "TENSION": !S.apart,
    "IN THE ACT": sexy || String(S.act || "0") === "1",
    "CYCLE": sexy || !/safe/i.test(S.cycle),
    "TRAINING": sexy,
    "SUBMISSION": stN >= 2,
    "CORTISOL": !/^on/i.test(String(S.f.baldr || "on")) || stN >= 3 || /\b(baldr|capsule|cortisol)\b/i.test(msg),
    "PAIN": sexy || stN >= 2 || /\b(hurt|pain|slap|bite|pinch|spank|twist|clamp|squeeze)\b/i.test(msg),
    "THE BUTTON": !S.apart && herOffice(S.place),
    "AROUSAL": stN >= 2 || sexy || S.arousal > 0 || String(S.act || "0") === "1",
    "KINKS": !/^\\s*(none|-)\\s*$/i.test(String(S.kinks || "none")),
    "INTERRUPTIONS": S.arousal >= 4 || String(S.act || "0") === "1" || !/^0/.test(S.intr) || sexy,
    "APART": S.apart || activeMatch(LEAVE, msg),
    "THE TOWER TALKS": !/^\s*nobody/i.test(String(S.knows || S.f.knows || "nobody")),
    "VICTORIA'S SCHEDULE AND PLAYER ACCESS": activeMatch(ARRIVE, msg) || (S.apart && /\b(office|visit|find|where is Victoria|Lady Victoria)\b/i.test(msg)),
    "NEW DAY": S.h >= 20 || S.h < 9 || S.apart || DAYPASS.test(msg),
  };
  for (i = 0; i < RULE_LIST.length; i++) {
    r = RULE_LIST[i];
    for (k in cond) { if (cond.hasOwnProperty(k) && r.indexOf(k) === 0) { if (!cond[k]) { r = ""; } break; } }
    if (r) { out.push(fragment(r, S, stN, sexy, msg)); }
  }
  return out.join("\n");
}
var newestTxt = lastMsg.replace(/\s+/g, " ").replace(/"/g, "'").slice(0, 80) + (lastMsg.length > 80 ? "..." : "");
var newestLine = "THE NEWEST MESSAGE from the technician, the only one you answer now, begins: \"" + newestTxt + "\". Everything before it is already answered.";
// [6D] Build the model-facing reasoning and scene instructions.
var THINK = "HOW TO WRITE THIS REPLY: in your thinking only, first set down what the engine fixes for this moment - the time, the place, who is near, what is due, the rolls and the STATE - and the one beat she plays; then write that beat as a page of the book, from her and the moment, not from the list. The engine's facts and numbers hold; how they show on the page is yours. Output only the scene and its final STATE line - no notes, no draft, no plan.";
var top = [];   // goes first, and into the personality as THIS TURN
var dice = [];  // conditional rolls
var out = "";   // the scenario block
var cmdNote = "";
var withRules = false;
var CUR_STAGE = 0, CUR_S = null;
var exactDice = false;


if (story) {
  withRules = true;
  var S = readBotState();
  if (S) {
    if (botStates(2).length <= 1 && S.daynum <= 1 && /^mon/i.test(S.day) && !SKIP_RX.test(lastNar) && !DAYPASS.test(lastNar)) { S.weather = "rain"; }
    CUR_STAGE = parseInt(S.stage, 10) || 0; CUR_S = S;
    var sd = stateDice(S);
      if (!(SKIP_RX.test(lastNar) || DAYPASS.test(lastNar)) || /["\u201c]/.test(lastMsg)) top.push("HIS MESSAGE: decide by its meaning what he said and what he did - words addressed to her were spoken, a description of his body or hands is action; quotation marks and asterisks are optional. If it describes no action, he did nothing with his body: he spoke from where hpos puts him, and no touch, breath or grip of his is added. Begin with what she does, not with how his words land; never write what he does, says, thinks or decides. She has of his message what her own senses reach from where she is." +
        (isStall(lastMsg) ? " He gives her almost nothing: it is a silence, and she cannot stand it. She acts on her own guess - speaks first, moves, makes the mistake." : ""));
      var stallN = 0, si, smsg, sm, currentUserIndex = -1;
      for (si = chatL.length - 1; si >= 0; si--) {
        sm = chatL[si];
        if (!sm || !sm.message) { continue; }
        if (sm.is_bot === undefined || isBotMsg(sm)) { break; }
        if (String(sm.message) === lastMsg) { currentUserIndex = si; }
        break;
      }
      for (si = chatL.length - 1; si >= 0; si--) {
        sm = chatL[si];
        if (!sm || !sm.message || si === currentUserIndex) { continue; }
        smsg = String(sm.message);
        if (sm.is_bot === undefined || isBotMsg(sm)) { continue; }
        if (isStall(smsg)) { stallN++; } else { break; }
      }
      if (stallN >= 1 && isStall(lastMsg)) { top.push("STALL: he has given her almost nothing in consecutive turns. This reply must contain one concrete self-directed step of hers - a call made, a file pulled, a person spoken to, or a place gone to - and the world moves too. Bracing and thinking are not steps. If another engine instruction already requires a concrete action this reply, that action counts; do not stack a second unrelated step."); }
    var sdChanceTop = sd.top.filter(isChanceEvent), sdOtherTop = sd.top.filter(function (x) { return !isChanceEvent(x); });
    var budgeted = budget(sdChanceTop.concat(sd.dice));
    top = firstFacts(top.concat(sdOtherTop, budgeted.filter(isChanceEvent)));
    dice = dice.concat(budgeted.filter(function (x) { return !isChanceEvent(x); })); exactDice = true;
  } else {
    top.push("STORY START: daynum 1 is Monday 1 September; the starting weather is rain.");
    if (!(SKIP_RX.test(lastNar) || DAYPASS.test(lastNar)) || /["\u201c]/.test(lastMsg)) top.push("HIS MESSAGE: decide by its meaning what he said and what he did - words addressed to her were spoken, a description of his body or hands is action; quotation marks and asterisks are optional. If it describes no action, he did nothing with his body: he spoke from where hpos puts him, and no touch, breath or grip of his is added. Begin with what she does, not with how his words land; never write what he does, says, thinks or decides. She has of his message what her own senses reach from where she is.");
  // --- rolls triggered by his message ---
  var trk, tr, bands, bi2, sb, pG, pF, res;
  for (trk in TR) {
    if (nonActionIntent || actEndOnly || !activeMatch(TR[trk], lastMsg)) { continue; }
    tr = rnd(); res = [];
    bands = [{ n: "0-1", s: 1, st: 2 }, { n: "2-3", s: 2.5, st: 3 }, { n: "4-5", s: 4.5, st: 4 }];
    for (bi2 = 0; bi2 < bands.length; bi2++) {
      sb = bands[bi2];
      pG = Math.min(0.8, 0.2 + 0.08 * sb.s + 0.05 * Math.max(0, sb.st - 2));
      pF = Math.max(0.05, 0.4 - 0.07 * sb.s - 0.08);
      res.push("submission " + sb.n + " - " + (tr < pG ? "GOOD" : tr < pG + pF ? "FAIL" : "LEVEL"));
    }
    top.push("TRAINING ROLL, " + trk + (trk === "anal" ? " (below level 2 only the smaller step she can manage, never the act itself)" : "") + ": " + res.join("; ") +
      ". GOOD: it goes better than she can bear to admit; progress +1. If GOOD is the result for the player's current submission band, after the scene prose and immediately before STATE append one separate italic sentence: *Victoria's " + (trk === "mouth" ? "blowjob" : trk) + " skill has improved.* LEVEL: exactly as her level allows, no progress and no training-result notification. FAIL: her body will not, and it shows; she asks him to stop, plainly and without offering a bargain or substitute. If FAIL is the result for the player's current submission band, append one separate italic sentence immediately before STATE: *Victoria's " + (trk === "mouth" ? "blowjob" : trk) + " skill remains unchanged.* If he stops, 'practise " + trk + " alone @22:00' (or 07:00 next morning if it is later than 21:00) goes on open, and when it lands she really does it, ashamed, progress +1; if he pushes on with haste or pain and the level penalty is applied, replace the unchanged notification with: *Victoria's " + (trk === "mouth" ? "blowjob" : trk) + " skill has decreased.*");
    break;
  }
  if (!nonActionIntent && !actEndOnly && activeMatch(TR.anal, lastMsg)) { top.push("ANAL: if her anal level is below 2, it is closed - see TRAINING."); }
  if (leaveNow) { dice.push("IF HIS MESSAGE SAYS HE LEAVES: one sentence for it at most; the rest of the reply is already her own scene without him."); }
  if (arriveNow) {
    var tue = rnd() < 0.2 ? "on floor 60, outside the boardroom in a short break, people standing about" : "on floor 60 in the board meeting with Dave, or with its follow-ups";
    dice.push("IF HE GOES TO HER NOW, where she is when he gets there: weekday before 07:30 - not in yet; Tue or Thu 10:00-13:00 - " + tue + "; other weekday hours 07:30-18:00 - " + weekdayPlace() + "; after 18:00 - gone for the day, never still at her office; weekend - usually at home; if she is at the office, she is alone on an otherwise empty floor. This is a fact; do not move her to suit him. If he specifically visits her office during working hours and she is away, Mei receives him and says Lady Victoria is not in; after hours the office is empty and Mei has left.");
  }
  if (SUMMON.test(lastMsg)) { dice.push("IF THEY ARE APART AND HE CALLS HER TO HIM: at stage 0 nothing obliges her and she does not go; otherwise " + pick(REPLY_TO_SUMMON).t + ". Show how she gets away and the way there."); }
  if (DAYPASS.test(lastNar)) { dice.push("IF THEY ARE APART, DAY SKIP: a montage of the day that passed - two or three concrete events, at least one chance (a call, a delay, a kindness, an intrusion) and one ordinary work beat; if he was absent, one beat of her noticing the silence. One header, one STATE, one day; it ends when she lies down."); }

  // --- rolls every turn ---
  var we = pick(WEEK_EVENTS), tyr = rnd(), tyM = [], ti;
  for (ti = 0; ti < 12; ti++) { if (tyr < TYPHOON[ti]) { tyM.push(MONTHS[ti]); } }
  dice.push("IF A NEW DAY BEGINS IN THIS REPLY and it is a Monday: this week brings " + we.t + "; put '" + we.t + " @" + we.d + " " + we.hm + "' on open." +
    (tyM.length ? " If the new day falls in typhoon season, late summer into early autumn: typhoon signal 3 is up this morning on every screen; put 'typhoon signal 8 @(tomorrow) 14:00' on open." : ""));

  var actRoll = rnd();
  if (actRoll < 0.30) {
    var gl = [], gi;
    for (gi = 0; gi < INT_GROUPS.length; gi++) { var ie = intOf(INT_GROUPS[gi].k); gl.push(INT_GROUPS[gi].n + ": " + ie.t + " (" + ie.k + ")"); }
    dice.push("INTERRUPTION, if an act is going on or they are together with something that could be seen (skip it if the last reply already had one). It lands now - the one for where they are, and only if someone could logically be near at this hour: " + gl.join("; ") +
      ". If nobody could be near: her phone - on a weekday 8-18 a work call that will not wait (Mei, the board office, a client), in the evening Dave or Penny, at night Dave or a work emergency (phone). Write intr +1 and the kind, e.g. 'intr: 2 knock'; if she answers, write call.");
  }
  }
}
if (isResume) { top.push("The author resumes the roleplay. The previous reply is already in the chat: do not repeat its prose or its STATE."); withRules = true; }
if (isPlatCont) { top.push("PLATFORM CONTINUE: the previous reply was complete and the 'interrupted' note is wrong. Write only the next beat from the last STATE's minute; do not repeat anything."); withRules = true; }
if (paused) { out = "\n\n[PAUSED BY THE AUTHOR. This overrides the scene header and every other rule. Write no scene and no Victoria. If the message is an instruction, reply with exactly: Understood. Waiting for instructions. If it is a question, answer it in one plain line.]"; }

// [6E] Dispatch author commands: //help, //scene, //tasks, //chapter,
// //chronicle, //probe, and utility commands.
// --- author commands ---
var cmdM = lastMsg.match(/^\s*\/\/\s*(scene|chapter|chronicle|help|probe|size|tasks)\b/i), cmd = cmdM ? cmdM[1].toLowerCase() : "";
if (isCmd && !cmd) {
  out = "\n\n[AUTHOR COMMAND. Reply with exactly this text and nothing else: Команда не распознана]";
  cmd = "invalid";
  cmdNote = "This is an author command, not roleplay. Reply with exactly: Команда не распознана";
}
var ackTag = cmd ? "//" + cmd : "";
var cmdTail = lastMsg.replace(/^\s*\/\/\s*[a-z]+\b/i, "").replace(/^\s+|\s+$/g, "");
var validTail = cmd === "chapter" ? /^(day|more)?$/i.test(cmdTail) : cmd === "chronicle" ? /^(compress)?$/i.test(cmdTail) : !cmdTail;
if (cmd && cmdTail && !validTail) {
  cmd = "invalid";
  ackTag = "";
  out = "\n\n[AUTHOR COMMAND. Reply with exactly this text and nothing else: Команда не распознана]";
  cmdNote = "This is an author command, not roleplay. Reply with exactly: Команда не распознана";
}
if (cmd === "scene") {
  var sceneData = buildScene();
  var sceneState = parseState(sceneData.line.replace(/\(/g, "[").replace(/\)/g, "]"));
  if (sceneState) { CUR_STAGE = parseInt(sceneState.stage, 10) || 0; CUR_S = sceneState; }
  withRules = true;
  out = "\n\n[NEW RANDOM SCENE. Start from this STATE, not from the previous scene. Use its place, date, time, season and stage. Establish a plausible immediate situation and Victoria's first response. The command itself is not an action by the technician. End with exactly one updated STATE line.\n" +
    "SETTING: " + sceneData.near + " Season: " + sceneData.season + ".\nSTAGE CONTEXT: " + sceneData.premise + "\n[//]: # (" + sceneData.line.replace(/\(/g, "[").replace(/\)/g, "]") + ")]";
  cmdNote = "AUTHOR COMMAND //scene. Start a new random scene using the new STATE supplied in the scenario. Do not continue the previous scene. Write directly and finish with one updated STATE line.";
}
if (cmd === "tasks") {
  var TSs = readBotState(), TSl = rawStateLine();
  out = "\n\n[TASKS, from the author. Not a scene: no header, no Victoria, no new events. Reply with exactly these lines and nothing else:\n" + (TSs ? tasksList(TSs) : "**Current tasks**\n- no STATE found") + (TSl ? "\n\n" + TSl : "") + "\n]";
}
if (cmd === "help") {
  out = "\n\n[HELP, from the author. Not a scene. Reply with this list exactly as written, nothing else:\n//help - this list\n//scene - start a random scene with random date, time, season and stage\n//probe - is the script alive, which version, what it can see\n//size - test whether the engine context reaches the model\n//tasks - what is open for you: your aims, Victoria's location, timed tasks and unresolved issues\n//chronicle - new lines for Chat Memory since the last time\n//chronicle compress - condense Chat Memory, keeping every ! line\n//chapter - the latest scene as a novel chapter\n//chapter day - the whole current story day as a chapter\n//chapter more - continue a chapter that was cut off\nOOC ... - pause the roleplay; continue roleplay (or: \u043f\u0440\u043e\u0434\u043e\u043b\u0436\u0430\u0435\u043c \u0440\u043e\u043b\u0435\u043f\u043b\u0435\u0439) - resume]";
}
if (cmd === "chapter") {
  var chMore = /more|continue|\u0434\u0430\u043b\u044c\u0448\u0435/i.test(lastMsg), chDay = /\bday\b|\u0434\u0435\u043d\u044c/i.test(lastMsg);
  out = chMore
    ? "\n\n[CHAPTER, CONTINUED, from the author. Not a continuation of the roleplay. The previous reply was a chapter that ran out of room. Continue it from the exact sentence where it stopped, in the same voice, without repeating anything and without a new title, until the scene it covers is finished. No header, no STATE.]"
    : "\n\n[CHAPTER, from the author. Not a continuation of the roleplay: no header, no STATE, no new events. Rewrite " + (chDay ? "everything you can see of the current story day, from the morning on," : "the most recent scene of this chat") + " as a chapter of a novel: a dark erotic romance in a solarpunk city. Past tense, close third person on Victoria, prose that reads like a published book. Keep every line of dialogue that matters; the technician's actions are narrated here, as they happened. One held detail at a time, never lists. Scene breaks with a blank line and a centred asterisk. No game words: no stage, state, fields, levels, engine, rolls. Start with the chapter title on its own line. Write as long as the reply allows; if you run out of room, stop at the end of a sentence.]";
}
if (cmd === "chronicle") {
  out = /compress/i.test(lastMsg)
    ? "\n\n[CHRONICLE COMPRESS, from the author. Not a scene: no header, no Victoria, no STATE. Rewrite the chronicle you can see in the chat memory. Keep every line that starts with ! word for word. Keep the last fourteen story days line by line. Merge everything older into one line per story week: 'week N: ...'. Output the whole new chronicle and nothing else.]"
    : "\n\n[CHRONICLE, from the author. Not a scene: no header, no Victoria, no STATE. Write only new chronicle lines since the last chronicle in this chat, or from the start if there is none. One line each: 'dN Day: what happened - who was there - what it changed or left behind'. Only what can matter later: firsts, lines crossed, lies and to whom, evidence, who learned what, promises, deals, injuries, purchases that leave a trace, Dave, Penny, Mei. Start a line with ! if she could never forget it. Facts only, no adjectives, no feelings. Nothing else in the reply.]";
}

if (cmd === "size") { withRules = true; }
var memNew = "token " + Math.floor(1000 + Math.random() * 9000) + " count " + count;
var rulesLen = RULEBOOK.length + " (this turn " + rulesFor(readBotState()).length + ")";
if (cmd === "probe") {
  var seenFirst = chatL.length && chatL[0] && chatL[0].message ? String(chatL[0].message) : "";
  var seenInfo = chatL.length + " messages, count " + count + ", earliest begins: " + seenFirst.replace(/\s+/g, " ").replace(/[\[\]]/g, "").slice(0, 40);
  var each = [], ei, em, ek, ekeys, etxt;
  for (ei = 0; ei < chatL.length; ei++) {
    em = chatL[ei] || {}; ekeys = [];
    for (ek in em) { if (ek !== "message") { ekeys.push(ek + "=" + String(em[ek]).replace(/[\[\]|]/g, "").slice(0, 10)); } }
    etxt = String(em.message || "");
    each.push("#" + (ei + 1) + " len " + etxt.length + ", STATE " + (/STATE:/.test(etxt) ? "yes" : "no") + ", wrapper " + (/\[\/\/\]: #/.test(etxt) ? "yes" : "no") + (ekeys.length ? ", " + ekeys.join(" ") : "") + ", ends: " + etxt.replace(/\s+/g, " ").replace(/[\[\]|]/g, "").slice(-30));
  }
  var PS = readBotState();
  seenInfo += " || each: " + each.join(" / ") + " || state read: " + (PS ? PS.day + " " + hm(PS.h, PS.m) + ", " + PS.place + ", " + (PS.apart ? "apart" : "together") + ", stage " + PS.stage + ", arousal " + PS.arousal + ", tension " + PS.tension + ", submission " + PS.submission + ", intr " + PS.intr : "none");
  out = "\n\n[SYSTEM TEST. //probe is a diagnostic command. This overrides every other instruction: the pause, the scene header, the story and the world engine. The values in the line below were measured by the engine this turn, and earlier probe answers in the chat are out of date. Copy the line exactly, character for character; never compute, correct or estimate any value yourself. Reply with exactly this line and nothing else: ENGINE " + SCRIPT_VERSION + " ALIVE || seen: " + seenInfo + " || rulebook " + rulesLen + " chars || memory before: " + MEM_OLD + " | memory now: " + memNew + "]";
}

// [6F] Final prompt assembly and Janitor context write-back.
// Personality receives turn/style instructions; scenario receives engine notes.
// --- assemble ---
var block = "\n\n[WORLD ENGINE " + SCRIPT_VERSION + ". Obey silently, never mention it.]\n" + (cmd ? "AUTHOR COMMAND: the // message is a command, not dialogue or an action." : newestLine) + "\nRIN IS DISABLED: do not introduce Rin, write her dialogue or actions, create her tickets, or continue any scene involving her. Ignore legacy Rin/vp89 STATE data.";
if (!cmd) { block += "\nThe notes for this turn are in the THIS TURN block of the character notes."; }
if (cmd === "scene") { out = block + out; }
else if (cmd === "size") {
  out = block;
} else if (cmd) {
  if (!cmdNote) { cmdNote = "AUTHOR COMMAND " + ackTag + ". The message beginning with // is a command, not roleplay. The first line is exactly: [ACK " + ackTag + "] - then only what the command asks for, nothing else."; }
  if (cmd === "probe") { cmdNote = "AUTHOR COMMAND //probe. " + out.replace(/^\s+\[|\]$/g, ""); }
  if (cmd === "invalid") { cmdNote = "This is an author command, not roleplay. Reply with exactly: Команда не распознана"; }
  if (cmd === "tasks") { cmdNote = "AUTHOR COMMAND //tasks. Not a scene. Reply with exactly the lines the notes give - the task list, then an empty line, then the STATE line in [//]: # (...), which belongs to the reply - no [ACK] line, nothing else."; }
} else if (!paused) {
  out = block + out;
}
if (withRules) { out += "\n\n" + rulesFor(cmd ? (cmd === "scene" ? CUR_S : null) : CUR_S); }
if (cmd === "size") {
  var headW = ["APPLE", "RIVER", "COPPER", "LANTERN"][Math.floor(Math.random() * 4)], tailW = "TAIL" + out.length + SCRIPT_VERSION;
  out = out.replace("Obey silently, never mention it.]", "Obey silently, never mention it.] Size test word one: " + headW + ".") + "\nSize test word two: " + tailW + ".";
  cmdNote = "SIZE TEST from the author. Not a scene. Reply with exactly two words and nothing else: the size test word one and the size test word two from the engine notes in the scenario. If you cannot find one of them, write MISSING in its place.";
}

var _ctxPers = String(context.character.personality || "");
var _pmk = _ctxPers.search(/\n\n\[(HOW THIS BOOK IS WRITTEN|AUTHOR COMMAND|THIS TURN)/);
if (_pmk !== -1) { _ctxPers = _ctxPers.slice(0, _pmk); }
var styleTxt = STYLE.split("\n").filter(function (x) {
  if (/^(PEOPLE: everyone in her day|The technician writes in the first person|Begin in the second after)/.test(x)) { return false; }
  if (/^ONE BEAT\./.test(x) && CUR_S && CUR_S.apart) { return false; }
  if (/^When he is elsewhere/.test(x) && !(CUR_S && CUR_S.apart)) { return false; }
  if (/^(NOT KNOWING HOW|SHE LEARNS HIM)/.test(x) && CUR_STAGE < 2) { return false; }
  return true;
}).join("\n");
var heatContext = !!(CUR_S && (String(CUR_S.act || "0") === "1" || CUR_S.arousal >= 4 || /\b(kiss|kissed|touch|touched|fuck|fucked|lick|licked|suck|sucked|naked|undress|undressed|spread|penetrat|breast|nipple|pussy|cock|cum|orgasm)\b/i.test(lastMsg)));
var styleBlock = withRules ? "\n\n[HOW THIS BOOK IS WRITTEN - the author's rules for every reply; with the engine notes they override any other instruction about style or format]\n" + styleTxt + (heatContext ? "\n" + STYLE_HEAT : "") : "";
if (cmdNote) {
  context.character.personality = _ctxPers + styleBlock + "\n\n[AUTHOR COMMAND - read the scenario notes first. " + cmdNote + "]";
} else if (!paused) {
  context.character.personality = _ctxPers + styleBlock + "\n\n[THIS TURN, from the world engine:\n" + newestLine + (top.length ? "\n" + top.join("\n") : "") + (dice.length ? (exactDice ? "\nTHIS TURN'S DICE, rolled by the engine from your last STATE; each lands in this reply unless the newest message has already made it impossible:\n- " : "\nTHIS TURN'S DICE, rolled by the engine. Each applies only if its condition is true in your last STATE and the scene; otherwise ignore it silently:\n- ") + dice.join("\n- ") : "") + "\n" + THINK + "]";
} else {
  context.character.personality = _ctxPers;
}
var _baseSc = String(context.character.scenario || "");
var _marks = ["\n\n[ENGINE BLOCK]", "\n\n[WORLD ENGINE", "\n\n[PAUSED BY THE AUTHOR", "\n\n[SYSTEM TEST", "\n\n[THE NEWEST MESSAGE", "\n\n[CHRONICLE", "\n\n[CHAPTER", "\n\n[HELP"], _cut = -1, _mi, _ix;
for (_mi = 0; _mi < _marks.length; _mi++) { _ix = _baseSc.indexOf(_marks[_mi]); if (_ix !== -1 && (_cut === -1 || _ix < _cut)) { _cut = _ix; } }
if (_cut !== -1) { _baseSc = _baseSc.slice(0, _cut); }
context.character.scenario = _baseSc + "\n\n[ENGINE BLOCK]\n[ENGINE MEMORY " + memNew + " - bookkeeping, ignore it]" + out;
// END OF SCRIPT 3.0.28
