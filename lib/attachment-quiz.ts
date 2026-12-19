// Single source for the quiz and its non-widget fallback. No user/session data.
export const QUIZ_URI = 'ui://attachment-os/reflection-1.2.3.html';
export const QUIZ_MIME = 'text/html;profile=mcp-app';
export const QUIZ_QUESTIONS = [
  'I worry that my partner will lose interest in me.',
  'I feel uncomfortable depending emotionally on someone.',
  'I need frequent reassurance that my partner loves me.',
  'I tend to withdraw when someone gets emotionally close.',
  'Small changes in my partner’s behavior make me anxious.',
  'I prefer handling emotional problems alone.',
  'I fear being abandoned during a relationship.',
  'I feel uncomfortable sharing my deepest feelings.',
];
export const QUIZ_OPTIONS = ['Rarely or never', 'Sometimes', 'Often', 'Almost always'];
export const QUIZ_NOTICE = 'Educational reflection only; not a diagnosis or therapy. For ages 13 and up. You may skip any question or use a fictional example. Leave out identifying details. If someone pressures or scares you, pause and talk to a trusted adult or someone safe. No account or profile is created.';

// Only explicit plan operations contact the first-party plan endpoint.
// Fixed labels and validated numeric results are the only HTML
// interpolations. Individual answers stay in memory until the report button.
export const QUIZ_HTML = String.raw`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Attachment OS — Relationship reflection</title>
<style>
:root{color-scheme:light dark;--bg:#fff9f4;--surface:#fff;--text:#2c1d30;--muted:#645565;--line:#e2d6df;--accent:#9d3d54;--accent-soft:#ffe7e4;--button:#583449;--button-text:#fff;--sage:#367d63;--focus:#91506a;font:16px/1.55 system-ui,-apple-system,BlinkMacSystemFont,sans-serif}
@media(prefers-color-scheme:dark){:root{--bg:#211524;--surface:#302033;--text:#fff4e7;--muted:#decbdc;--line:#69546c;--accent:#ff9989;--accent-soft:#50323e;--button:#ff9989;--button-text:#291828;--sage:#b8d8b1;--focus:#ff9989}}
*{box-sizing:border-box}body{margin:0;background:transparent;color:var(--text)}main{width:100%;max-width:760px;margin:0 auto;padding:clamp(16px,4vw,28px);background:var(--bg);border:1px solid var(--line);border-radius:20px;overflow-wrap:anywhere}
.brand{font-size:.95rem;font-weight:750;letter-spacing:.01em}.brand span{color:var(--accent)}h1,h2,p{margin:0}h1{font-size:1.5rem;line-height:1.2;letter-spacing:-.025em;margin-top:12px}h2{font-size:clamp(1.22rem,3.6vw,1.5rem);line-height:1.35;letter-spacing:-.02em;margin:12px 0 14px}p{color:var(--muted)}.intro{font-size:.95rem;margin-top:8px}.progress-label{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:.875rem;color:var(--muted);margin-top:22px}.track{height:7px;background:var(--line);border-radius:99px;overflow:hidden;margin:8px 0 18px}.fill{height:100%;background:var(--accent);border-radius:99px}.choices{border:0;margin:0;padding:0;min-width:0}.choice{display:flex;gap:12px;align-items:center;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:12px 14px;margin:8px 0;cursor:pointer;min-height:50px}.choice:has(input:checked){border:2px solid var(--accent);padding:11px 13px;background:var(--accent-soft)}.choice input{width:20px;height:20px;margin:0;accent-color:var(--accent);flex:none}.choice:focus-within{outline:2px solid var(--focus);outline-offset:2px}
.actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-top:20px}.right{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}button{border:1px solid var(--line);border-radius:12px;min-height:44px;padding:9px 15px;font:inherit;font-weight:650;background:var(--surface);color:var(--text);cursor:pointer}button.primary{background:var(--button);color:var(--button-text);border-color:var(--button)}button.ghost{background:transparent;border-color:transparent;color:var(--accent)}button:disabled{opacity:.48;cursor:not-allowed}button:focus-visible{outline:3px solid var(--focus);outline-offset:2px}.quiet{font-size:.875rem;margin-top:14px}.status{margin:12px 0;color:var(--accent);font-weight:600}.status:empty{display:none}.review{list-style:none;padding:0;margin:0;display:grid;gap:8px}.review li{display:flex;align-items:center;justify-content:space-between;gap:12px;border:1px solid var(--line);background:var(--surface);border-radius:12px;padding:12px}.review strong{display:block;font-weight:620;font-size:.93rem}.review small{font-size:.9rem;color:var(--muted)}.review button{flex:none;padding:7px 12px}.scores{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:16px 0}.score{padding:14px;background:var(--surface);border:1px solid var(--line);border-radius:14px}.score strong{display:block;font-size:1.75rem;line-height:1.2;margin:6px 0}.score .track{margin:10px 0 6px}.score .sage{background:var(--sage)}.score p{font-size:.85rem}.map{margin:16px 0;padding:14px 14px 10px;border:1px solid var(--line);background:var(--surface);border-radius:14px}.map-title{font-weight:700;font-size:.95rem}.plot{position:relative;height:158px;margin:10px 8px 26px 38px;border-left:2px solid var(--muted);border-bottom:2px solid var(--muted);background:linear-gradient(to right,transparent calc(50% - 1px),var(--line) calc(50% - 1px),var(--line) calc(50% + 1px),transparent calc(50% + 1px)),linear-gradient(to bottom,transparent calc(50% - 1px),var(--line) calc(50% - 1px),var(--line) calc(50% + 1px),transparent calc(50% + 1px))}.plot .dot{position:absolute;width:16px;height:16px;border:3px solid var(--surface);background:var(--accent);box-shadow:0 0 0 2px var(--accent);border-radius:50%;transform:translate(-50%,50%)}.axis{font-size:.75rem;color:var(--muted);position:absolute}.axis.ytop{top:-4px;left:-31px}.axis.ybottom{bottom:-3px;left:-17px}.axis.xzero{bottom:-23px;left:0}.axis.xmax{bottom:-23px;right:0}.axis.xlabel{bottom:-23px;left:50%;transform:translateX(-50%)}.consent{padding:12px 14px;background:var(--surface);border:1px solid var(--line);border-radius:12px;font-size:.9rem;line-height:1.5}
@media(max-width:360px){main{padding:14px}.scores{grid-template-columns:1fr}.actions,.right{width:100%}.right button{flex:1}.review li{align-items:flex-start}.choice{padding:12px 10px}.choice:has(input:checked){padding:11px 9px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto}}
details{margin:12px 0;border:1px solid var(--line);border-radius:14px;background:var(--surface);padding:14px}
summary{font-weight:650;cursor:pointer;padding:6px 0}
details p,details label{display:block;margin:12px 0}
textarea,select,.option,progress{display:block;width:100%;font:inherit;color:inherit;background:var(--surface);accent-color:var(--accent);margin:10px 0}
textarea,select,.option{border-radius:10px;border:1px solid var(--line);padding:12px;text-align:left}
button[aria-pressed=true],.option:hover{background:var(--accent-soft);border-color:var(--accent)}
@media(max-width:450px){.scores{grid-template-columns:1fr}.actions button{font-size:.9rem;padding:8px}}
[hidden]{display:none!important}
#voice{background:transparent;border:0;padding:0;color:var(--accent);font-size:.9rem}
#voice summary{padding:10px 0}
progress{height:9px;border:0;border-radius:10px;overflow:hidden}
progress::-webkit-progress-bar{background:var(--line)}
progress::-webkit-progress-value{background:var(--sage)}
#screen>h2:first-child{font-size:1.4rem}
@media(max-width:450px){.scores{grid-template-columns:repeat(2,minmax(0,1fr))}.score{padding:10px;font-size:.86rem}.score strong{font-size:1.25rem}.score p{font-size:.76rem}}
.story{padding:clamp(16px,4vw,30px);border-radius:22px;color:#211639;background:#cab7ff;margin:16px 0;overflow-wrap:anywhere}
.story h3{font-size:clamp(1.85rem,7vw,3.25rem);line-height:1.04;letter-spacing:-.045em;margin:16px 0}
.story>small{font-weight:750;letter-spacing:.06em;text-transform:uppercase}
.story>p,.story>.quiet{color:inherit;font-size:1.05rem;line-height:1.45;margin:12px 0}
.story svg{display:block;width:70%;max-height:138px;margin:12px auto}
.tone1{color:#fff;background:#452299}.tone1 .map{color:var(--text)}
.tone2{background:#e4ff89}.tone3{background:#ffaf91}.tone4{background:#ace7ce}
.story blockquote{font-size:1.35rem;margin:14px 0;padding:8px 0;line-height:1.3}
.signal{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:6px 0;border-bottom:1px solid #25153d33}
.signal small{grid-column:1/-1}.signal span+span{letter-spacing:3px}
.sync{padding:12px 0}.sync input{display:block;width:100%;padding:12px;font:inherit;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:10px}
.sync button,#voice button{margin:6px 4px 2px 0}
</style>
</head>
<body>
<main id="quiz" aria-label="Attachment OS quiz">
  <div class="brand"><span>Attachment</span> OS</div>
  <details id="safety">
    <summary>Pause for safety and privacy</summary>
    <h2>Take a break</h2>
    <p>You can stop here. This hides the activity and stops browser speech. It does not erase answers, saved copies or chat history. Close this panel to return.</p>
    <p>If someone pressures, threatens or controls you, you do not owe them contact or a conversation. Skip any practice that feels unsafe. Talk to a trusted adult, school counselor or another safe person. If you are in immediate danger, seek local emergency help.</p>
    <p>Leave out names, locations, school names, contact details and private messages. If you are under 13, stop here and ask a trusted adult for help.</p>
  </details>
  <div id="activity">
  <h1>Relationship reflection</h1>
  <p class="intro">Ages 13+. Think of a safe relationship or a fictional example. There are no right or wrong answers. Skip any question. Leave out names and private details.</p>
  <details id="voice"><summary>Prefer to talk? Try ChatGPT Live</summary>
    <p>If Live is available, start it in this chat and say “Start Attachment OS by voice.” Your unshared choices here stay in this view. To discuss results in Live, share them first. If Live stalls, cancel loading and check microphone permissions. <a href="__VOICE_URL__" target="_blank" rel="noopener noreferrer">Try the browser voice quiz</a> in a new tab. This starts fresh and uses browser speech where supported.</p></details>
  <details id="resume" class="sync"><summary>Resume a saved 30-day plan</summary><label>Private recovery code<input type="password" autocomplete="off" id="code" maxlength="43"></label><button id="loadPlan">Resume plan</button></details>
  <div id="progress" class="progress-label"></div>
  <div id="progressTrack" class="track" role="progressbar" aria-label="Questionnaire progress" aria-valuemin="0" aria-valuemax="8" aria-valuenow="0"><div id="progressFill" class="fill" style="width:0%"></div></div>
  <div id="screen"></div><div id="speech"></div>
  <p id="status" class="status" role="status" aria-live="polite"></p>
  <p class="quiet">Educational reflection only, not therapy or a diagnosis. Saving a plan is optional.</p>
  </div>
  <noscript>JavaScript is required for the interactive component. Ask ChatGPT for the text questionnaire instead.</noscript>
</main>
<script>
'use strict';
const QUESTIONS = ${JSON.stringify(QUIZ_QUESTIONS)};
const OPTIONS = ${JSON.stringify(QUIZ_OPTIONS)};
const $ = id => document.getElementById(id);
const screen = $('screen'), status = $('status');
const state = { answers: Array(8).fill(undefined), index: 0, page: 'quiz', editing: false, busy: false, scores: null, source: '', sent: false };
function setStatus(message) {
  status.textContent = message;
}
function processed() {
  return state.answers.filter((value) => value !== undefined).length;
}
function total(parity) {
  const scale = state.answers.filter((_, index) => index % 2 === parity);
  return scale.some((value) => value === null || value === undefined)
    ? null
    : scale.reduce((sum, value) => sum + value, 0);
}
function totals() {
  return { anxietyTotal: total(0), avoidanceTotal: total(1) };
}
function normalized(value) {
  return value === null ? null : Math.round((value / 12) * 1000) / 10;
}
function label(value) {
  return value === null ? 'Skipped' : value === undefined ? 'Not answered' : OPTIONS[value];
}
function progress() {
  $('progress').textContent = ['quiz', 'probe'].includes(state.page)
    ? (state.page === 'probe' ? 'Optional follow-up ' : 'Question ') +
      (route.indexOf(state.index) + 1) +
      ' of 8 · ' +
      processed() +
      ' completed'
    : processed() + ' of 8 completed';
  $('progressTrack').setAttribute('aria-valuenow', String(processed()));
  $('progressFill').style.width = (processed() / 8) * 100 + '%';
}
function button(action, text, className = '', disabled = false) {
  return (
    '<button type="button" data-action="' +
    action +
    '" class="' +
    className +
    '"' +
    (disabled ? ' disabled' : '') +
    '>' +
    text +
    '</button>'
  );
}
function scoreCard(title, value, color) {
  return (
    '<div class="score"><div>' +
    title +
    '</div><strong>' +
    (value === null ? 'Incomplete' : Math.round(value) + ' / 100') +
    '</strong>' +
    (value === null
      ? '<p>A skipped item means this scale cannot be scored.</p>'
      : '<div class="track" aria-hidden="true"><div class="fill ' +
        color +
        '" style="width:' +
        value +
        '%"></div></div><p>Normalized responses, not a percentile.</p>') +
    '</div>'
  );
}
function scoreMap(a, v) {
  if (a === null || v === null)
    return '<p class="quiet">Both complete scales are needed to show the attachment map. No attachment category is assigned.</p>';
  // Dot coordinates use the normalized scores; origin is bottom-left.
  return (
    '<div class="map"><div class="map-title">Attachment map · Anxiety (vertical)</div><div class="plot" role="img" aria-label="Attachment anxiety ' +
    Math.round(a) +
    ' out of 100; attachment avoidance ' +
    Math.round(v) +
    ' out of 100"><span class="axis ytop">100</span><span class="axis ybottom">0</span><span class="axis xzero">0</span><span class="axis xmax">100</span><span class="axis xlabel">Avoidance</span><span class="dot" style="left:' +
    v +
    '%;bottom:' +
    a +
    '%"></span></div></div>'
  );
}
function transitionText(q) {
  const previous = route[route.indexOf(q) - 1];
  const choice = previous === undefined ? null : selectedContext(previous);
  if (!choice || state.editing) return '';
  return (
    '<p class="quiet">You chose “' + choice[0] + '”. Next, consider ' + topics[q][0].toLowerCase() + '.</p>'
  );
}
function render(focus = true) {
  progress();
  const reading = ['plan', 'result'].includes(state.page);
  document.querySelector('.intro').hidden = state.page !== 'quiz' || state.index !== 0;
  $('voice').hidden = state.page !== 'quiz';
  $('progress').hidden = reading;
  $('progressTrack').hidden = reading;
  document.querySelector('h1').hidden = reading;
  if (state.page === 'quiz') {
    const q = state.index,
      selected = state.answers[q];
    screen.innerHTML =
      transitionText(q) +
      '<h2 id="step-title" tabindex="-1">' +
      QUESTIONS[q] +
      '</h2><fieldset class="choices" aria-labelledby="step-title">' +
      OPTIONS.map(
        (option, i) =>
          '<label class="choice"><input type="radio" name="answer" value="' +
          i +
          '"' +
          (i === selected ? ' checked' : '') +
          '><span>' +
          option +
          '</span></label>',
      ).join('') +
      '</fieldset>' +
      (selected === null
        ? '<p class="quiet">This question is currently skipped. Choose an answer to change it.</p>'
        : '') +
      '<div class="actions">' +
      button('back', state.editing ? 'Review' : 'Back', '', q === 0 && !state.editing) +
      '<div class="right">' +
      button('skip', 'Skip', 'ghost') +
      '<button type="button" id="next" class="primary" data-action="next"' +
      (selected === undefined || selected === null ? ' disabled' : '') +
      '>' +
      'Next' +
      '</button></div></div>';
  } else if (state.page === 'probe') {
    screen.innerHTML = followup();
  } else if (state.page === 'plan') {
    screen.innerHTML = planBody();
    screen.querySelectorAll('[data-note]').forEach((t) => (t.value = notes[t.dataset.note]));
  } else if (state.page === 'confirm') {
    screen.innerHTML =
      '<h2 id="step-title" tabindex="-1">Clear all answers, guide edits and plan progress?</h2><div class="actions">' +
      button('cancel', 'Keep answers') +
      button('discard', 'Clear and restart', 'primary') +
      '</div>';
  } else if (state.page === 'review') {
    screen.innerHTML =
      '<h2 id="step-title" tabindex="-1">Review your answers</h2><p>Editing answers clears local progress, notes and guide edits. A saved copy stays accessible with its code. Skipped items remain unscored.</p><ol class="review">' +
      route
        .map(
          (i, n) =>
            '<li><div><strong>' +
            (n + 1) +
            '. ' +
            QUESTIONS[i] +
            '</strong><small>' +
            label(state.answers[i]) +
            (selectedContext(i) ? ' · ' + selectedContext(i)[0] : '') +
            '</small></div><button type="button" data-action="edit" data-index="' +
            i +
            '" aria-label="Edit question ' +
            (n + 1) +
            '">Edit</button></li>',
        )
        .join('') +
      '</ol><div class="actions">' +
      button('restart', 'Restart quiz', 'ghost', state.busy) +
      button(
        'score',
        state.busy ? 'Calculating…' : 'Calculate results',
        'primary',
        state.busy || processed() !== 8,
      ) +
      '</div><p class="quiet">Calculating results sends only the two questionnaire totals to Attachment OS, not individual answers.</p>';
  } else {
    const { anxiety: a, avoidance: v } = state.scores;
    screen.innerHTML = reportBody(a, v);
    if (window.parent === window && !window.openai?.sendFollowUpMessage) {
      screen.querySelector('.consent')?.remove();
      screen.querySelector('[data-action=report]')?.remove();
    }
    $('manual').value =
      manual ??
      highlights()
        .map(
          (i) =>
            'When it comes to ' +
            topics[i][0].toLowerCase() +
            ', I prefer ' +
            selectedContext(i)[0].toLowerCase() +
            '.',
        )
        .join('\n');
    screen.querySelectorAll('button').forEach((b) => {
      if (state.busy) b.disabled = true;
    });
  }
  $('resume').hidden = state.page !== 'quiz' || processed() > 0;
  if ($('savedCode')) $('savedCode').value = planKey;
  setupSpeech();
  if (focus) $('step-title')?.focus();
  reportSize();
}
// The index identifies a scored item, never its display position.
// Each topic has two contextual prompts and three responses with a practice.
const topics = [
  [
    'Interest',
    'When contact slows down, what helps you feel connected?',
    'When interest feels uncertain, what would help most?',
    ['A clear check-in', 'Ask for one realistic check-in time.', 'Could we pick a time to catch up?'],
    ['Time to settle', 'Pause before interpreting a delay.', 'I need a moment to sort out what I’m feeling.'],
    [
      'A familiar routine',
      'Choose a predictable moment to reconnect.',
      'Can we have a short call after dinner?',
    ],
  ],
  [
    'Support',
    'How do you like to receive help?',
    'What would make relying on someone feel easier?',
    [
      'Practical help',
      'Ask for one specific, manageable favor.',
      'Could you take one task off my plate today?',
    ],
    [
      'Someone listening',
      'Explain whether you want advice or company.',
      'Would you listen for a minute before we solve it?',
    ],
    [
      'Room to choose',
      'Agree on the kind of help you want.',
      'Can I think about what would help and get back to you?',
    ],
  ],
  [
    'Reassurance',
    'Which sign of care stands out to you?',
    'When doubt comes up, what reassurance feels meaningful?',
    ['Words', 'Name a phrase you find reassuring.', 'Hearing what you appreciate about us helps me.'],
    ['Actions', 'Notice one concrete act of care.', 'Following through on plans matters to me.'],
    ['Shared time', 'Suggest a short activity together.', 'Could we take a walk together this week?'],
  ],
  [
    'Closeness',
    'What keeps closeness comfortable?',
    'When closeness feels intense, what would help?',
    ['A slower pace', 'Name a pace that feels manageable.', 'Can we take this one step at a time?'],
    [
      'Time apart',
      'Pair a break with a return time.',
      'I’d like an hour alone and then a chance to reconnect.',
    ],
    [
      'A conversation',
      'Check what closeness means to each of you.',
      'What feels like enough time together for you?',
    ],
  ],
  [
    'Change',
    'How do you make sense of a change in plans?',
    'What grounds you when someone seems different?',
    [
      'Asking directly',
      'Check an assumption with a neutral question.',
      'I noticed a change in plans. What happened?',
    ],
    [
      'Checking the facts',
      'List what you observed separately from what you inferred.',
      'I may be misreading this. Can we check?',
    ],
    [
      'Taking a pause',
      'Give yourself a few minutes before responding.',
      'Let me gather my thoughts before we talk.',
    ],
  ],
  [
    'Independence',
    'What helps you work through a hard day?',
    'What would make sharing a problem feel useful?',
    [
      'Thinking alone first',
      'Set a time to revisit the issue.',
      'I process best on my own first. Can we talk later?',
    ],
    [
      'Solving it together',
      'Invite one idea without giving up your choice.',
      'Could we brainstorm a couple of options?',
    ],
    [
      'Quiet company',
      'Ask for presence without problem solving.',
      'Would you sit with me for a few minutes?',
    ],
  ],
  [
    'Continuity',
    'What helps you reconnect after a disagreement?',
    'What helps when a disagreement feels like a possible ending?',
    [
      'A repair attempt',
      'Describe one thing you would like to repair.',
      'Can we try that conversation again?',
    ],
    [
      'Clarity about commitment',
      'Ask what each person wants going forward.',
      'What would you like our next step to be?',
    ],
    [
      'A planned return',
      'Choose a time to resume a hard conversation.',
      'Can we return to this tomorrow morning?',
    ],
  ],
  [
    'Disclosure',
    'How do you prefer to share tender feelings?',
    'What makes opening up feel safer?',
    ['Writing first', 'Draft a short note without sending it.', 'I wrote down something I’d like to share.'],
    [
      'Small steps',
      'Share one feeling with someone you trust, if safe.',
      'I want to share a little and pause there.',
    ],
    [
      'Privacy',
      'Choose a boundary around personal details.',
      'I’m comfortable naming the feeling without going into the details.',
    ],
  ],
];
let route,
  context,
  week,
  done,
  notes,
  partner,
  manual,
  revision = 0;
function fresh() {
  route = [0];
  context = Array(8);
  week = 0;
  done = new Set();
  notes = Array(30).fill('');
  manual = null;
  partner = 0;
  revision++;
}
fresh();
function promptFor(i) {
  const value = state.answers[i];
  const lead =
    value === 3 ? 'You chose “Almost always”. ' : value === 0 ? 'You chose “Rarely or never”. ' : '';
  return lead + topics[i][value >= 2 ? 2 : 1];
}
function selectedContext(i) {
  return topics[i][3 + context[i]];
}
function nextTopic(i) {
  // Follow a related need or contrast it with the other scale. Prefer
  // uncovered themes. Ties vary with the history, without changing scoring.
  const related = [
    [2, 6, 4],
    [5, 7, 3],
    [0, 4, 6],
    [7, 1, 5],
    [0, 6, 2],
    [1, 3, 7],
    [4, 2, 0],
    [3, 5, 1],
  ];
  const alternate = [
    [1, 3, 7, 5],
    [0, 4, 2, 6],
  ];
  const pick = context[i],
    value = state.answers[i];
  const same = value >= 2;
  const primary = same ? related[i] : alternate[i % 2];
  const rest = same ? alternate[i % 2] : related[i];
  // Each contextual choice points to a specific related theme (stable IDs).
  const links = [
    [2, 5, 4],
    [5, 7, 3],
    [0, 4, 3],
    [1, 5, 7],
    [2, 0, 5],
    [3, 1, 7],
    [4, 0, 3],
    [5, 3, 1],
  ];
  if (pick != null && !route.includes(links[i][pick]) && value >= 2) return links[i][pick];
  const shift = (pick ?? 0) % primary.length;
  return [...primary.slice(shift), ...primary.slice(0, shift), ...rest].find((n) => !route.includes(n));
}
function go(page) {
  state.page = page;
  setStatus('');
  render();
}
function followup() {
  const i = state.index;
  return (
    '<h2 id="step-title" tabindex="-1">' +
    promptFor(i) +
    '</h2><p>Choose what fits best. This adds context without changing your scores.</p>' +
    topics[i]
      .slice(3)
      .map(
        (a, n) =>
          '<button class="option" data-action="context" data-index="' +
          n +
          '" aria-pressed="' +
          (context[i] === n) +
          '">' +
          a[0] +
          '</button>',
      )
      .join('') +
    '<div class="actions">' +
    button('previous', 'Back') +
    button('omit', 'Skip this follow-up', 'ghost') +
    '</div>'
  );
}
function advance() {
  const i = state.index;
  if (state.answers[i] != null) return go('probe');
  finishTopic(null);
}
function finishTopic(answer) {
  const i = state.index;
  if (context[i] !== answer) {
    context[i] = answer;
    invalidate();
  }
  if (state.editing || processed() === 8) {
    state.editing = false;
    return go('review');
  }
  state.index = nextTopic(i);
  route.push(state.index);
  go('quiz');
}
function invalidate() {
  detach();
  state.sent = false;
  state.scores = null;
  manual = null;
  partner = 0;
  done.clear();
  notes.fill('');
  week = 0;
}
function panel(title, body, open = false) {
  return '<details ' + (open ? 'open' : '') + '><summary>' + title + '</summary>' + body + '</details>';
}
function highlights() {
  return route.filter((i) => selectedContext(i)).sort((a, b) => state.answers[b] - state.answers[a]);
}
function practice(n) {
  if (resumed?.length) {
    const x = resumed[n % resumed.length];
    return topics[Math.floor(x / 3)][3 + (x % 3)];
  }
  const ids = highlights();
  if (!ids.length)
    return [
      'Your choice',
      'Name one need or boundary you want to understand.',
      'Can we talk about what feels comfortable for each of us?',
    ];
  return selectedContext(ids[n % ids.length]);
}
const dynamics = [
  [
    'Consistent contact',
    'Predictable routines can make it easier to speak up. Check that calm signals agreement for both of you.',
  ],
  ['Frequent reassurance', 'Agree on a reasonable check-in and what to do if a reply is delayed.'],
  ['More independence', 'Make room for time apart and choose a specific time to reconnect.'],
  [
    'Changing needs for closeness',
    'Ask before moving closer or taking space. Agree on how to repair a missed signal.',
  ],
];
function reflection(a, v) {
  if (a == null || v == null)
    return 'At least one scale is incomplete. Explore the answers below without assigning a pattern.';
  if (Math.abs(a - 50) < 9 || Math.abs(v - 50) < 9)
    return 'One or both scores sit near the midpoint. Look for situations where your needs change before choosing a label.';
  return a > 50
    ? v > 50
      ? 'You reported both worry and distance. Notice when you want connection but also need space.'
      : 'Your answers lean toward seeking reassurance. Notice what makes uncertainty easier to manage.'
    : v > 50
      ? 'You reported more distance than worry. Explore when independence helps and when support might be welcome.'
      : 'You reported relatively little worry or distance. Consider what makes closeness and autonomy work together for you.';
}
let chapter = 0;
const itemNames = [
  'Losing interest',
  'Relying on someone',
  'Reassurance',
  'Pulling away',
  'Small changes',
  'Solving things alone',
  'Fear of loss',
  'Opening up',
];
function story(a, v) {
  const ids = highlights(),
    top = ids[0],
    first = practice(0);
  const both = context[3] === 1 && context[6] === 2;
  const complete = a !== null && v !== null;
  const title = both
    ? 'Space with a way back'
    : top === undefined
      ? 'How you connect'
      : first[0] + ', in your own way';
  const focus = both
    ? 'You chose time apart when closeness feels intense and a planned return after conflict. A pause may feel easier when you know when you’ll reconnect.'
    : top === undefined
      ? 'Explore your answers at your own pace. Skips stay unscored.'
      : 'When asked “' + promptFor(top) + '” you chose “' + first[0] + '”. ' + first[1];
  const high = state.answers
    .map((n, i) => ({ n, i }))
    .filter((x) => x.n != null)
    .sort((x, y) => y.n - x.n);
  const strong = high.length ? high.filter((x) => x.n === high[0].n) : [];
  const bars = state.answers
    .map(
      (n, i) =>
        '<div class="signal"><span>' +
        itemNames[i] +
        '</span><span aria-hidden="true">' +
        (n === null ? '—' : '●'.repeat(n) + '○'.repeat(3 - n)) +
        '</span><small>' +
        label(n) +
        '</small></div>',
    )
    .join('');
  const ribbon =
    '<svg viewBox="0 0 260 124" aria-hidden="true"><path d="M12 60 C65 -80 184 205 248 60" stroke="#482473" stroke-width="19" fill="none"/><path d="M12 60 C83 207 177 -76 248 60" stroke="#ea4834" stroke-width="19" fill="none"/><g fill="#e4ff79"><circle cx="12" cy="60" r="11"/><circle cx="248" cy="60" r="11"/></g></svg>';
  const pages = [
    ['Your connection story', title, ribbon + '<p>' + focus + '</p>'],
    [
      'Your two dimensions',
      !complete
        ? 'Room for more context'
        : Math.abs(a - v) < 15
          ? 'Two similar scores'
          : a > v
            ? 'Uncertainty stands out'
            : 'Space stands out',
      '<p>' + reflection(a, v) + '</p>' + scoreMap(a, v),
    ],
    [
      'Your answers',
      strong.length === 1 ? itemNames[strong[0].i] + ' stood out' : 'Your eight signals',
      bars,
    ],
    [
      'In your words',
      both ? 'A pause with a plan' : 'A request to try',
      '<blockquote>“' +
        (both ? 'I need some space to think. Could we reconnect after dinner?' : first[2]) +
        '”</blockquote><p>' +
        (ids.length > 1
          ? 'You also chose “' + practice(1)[0] + '”. ' + practice(1)[1]
          : 'Adapt these words to what feels safe for you.') +
        '</p>',
    ],
    [
      'Your next step',
      'Try it once this week',
      '<p>' +
        first[1] +
        '</p><p>Afterward, ask yourself what felt different. Keep what worked and change what didn’t.</p>' +
        button('plan', 'Explore the 30 days', 'primary'),
    ],
  ];
  const [k, h, body] = pages[chapter];
  return (
    '<div class="story tone' +
    chapter +
    '" aria-live="polite"><small>0' +
    (chapter + 1) +
    ' / 05 &nbsp; · &nbsp; ' +
    k +
    '</small><h3>' +
    h +
    '</h3>' +
    body +
    '<div class="actions">' +
    button('prevStory', 'Back', '', chapter === 0) +
    button('nextStory', chapter === 4 ? 'Replay' : 'Next →') +
    '</div></div>'
  );
}
// Recovery codes are never placed in a URL, tool payload or chat message.
let planKey = '',
  resumed = null,
  syncing = false;
function detach() {
  planKey = '';
  resumed = null;
  chapter = 0;
}
function pack() {
  return [...done].reduce((mask, i) => mask | (1 << i), 0);
}
function syncControls() {
  if (!planKey && resumed)
    return '<p>Disconnected. Close this view and resume with your code to reconnect.</p>';
  if (!planKey)
    return (
      '<details class="sync"><summary>Save progress across sessions</summary><p>Optional. Save your practice choices and completed days for 45 days on Attachment OS. This can reveal personal preferences. No raw answers, notes, guide or account. Future checkmarks sync while connected. Keep the private code safe. Anyone with it can view, change or delete this plan. Never send it in chat.</p>' +
      button('savePlan', 'I agree · Save my plan', 'primary') +
      '</details>'
    );
  return (
    '<div class="sync"><p>Checkmarks sync on change. Refresh to see other devices. Notes stay here.</p>' +
    button('pull', 'Refresh progress') +
    button('disconnect', 'Disconnect from sync') +
    '<details><summary>Private recovery code</summary><p>Copy to a password manager. Never share in chat.</p><input readonly id="savedCode" aria-label="Recovery code"></details><details><summary>Remove saved plan</summary><p>This permanently deletes the saved copy.</p>' +
    button('removePlan', 'Confirm deletion') +
    '</details></div>'
  );
}
async function sync(action, extra = {}) {
  if (syncing) return;
  const ticket = revision;
  syncing = true;
  const frozen = Array.from(document.querySelectorAll('#quiz button,#quiz input')).filter(
    (el) => !el.disabled,
  );
  frozen.forEach((el) => (el.disabled = true));
  const message = $('syncMessage') || status;
  message.textContent = 'Updating…';
  try {
    const data =
      action === 'create'
        ? { action, consent: true, practices: highlights().map((i) => 3 * i + context[i]), completed: pack() }
        : { action, code: planKey, ...extra };
    const response = await fetch('__PLAN_URL__', {
      method: 'POST',
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw Error();
    const r = await response.json();
    if (ticket !== revision) return;
    if (action === 'delete') {
      if (!r.deleted) throw Error();
      planKey = '';
      render(false);
      $('syncMessage').textContent = 'Saved copy deleted. Only this view remains.';
      return;
    }
    if (!Number.isInteger(r.completed) || r.completed < 0 || r.completed > 1073741823) throw Error();
    if (action === 'create') {
      if (!/^[A-Za-z0-9_-]{43}$/.test(r.code)) throw Error();
      planKey = r.code;
    }
    if (action === 'read' && !planKey) {
      if (
        !Array.isArray(r.practices) ||
        r.practices.length > 8 ||
        !r.practices.every((n) => Number.isInteger(n) && n >= 0 && n < 24)
      )
        throw Error();
      resumed = r.practices;
      planKey = data.code;
      week = 0;
      state.page = 'plan';
      $('code').value = '';
      $('resume').open = false;
    }
    done = new Set(Array.from({ length: 30 }, (_, i) => i).filter((i) => r.completed & (1 << i)));
    if (action === 'mark') {
      screen.querySelectorAll('[data-day]').forEach((el) => (el.checked = done.has(Number(el.dataset.day))));
      $('count').textContent = done.size + ' of 30 days complete';
      screen.querySelector('progress').value = done.size;
    } else render(false);

    if (action === 'read' && extra.code) {
      setStatus('');
      $('step-title').focus();
    }
    $('syncMessage').textContent =
      action === 'create'
        ? 'Saved. Open Private recovery code and copy it now to resume later.'
        : 'Progress synced.';
  } catch {
    if (ticket !== revision) return;
    message.textContent =
      action === 'mark'
        ? 'Change not confirmed. Refresh before continuing.'
        : action === 'read'
          ? 'Could not load plan. Check the code, connection and expiry.'
          : 'Update not confirmed. Check your connection and try again.';
    if (action === 'mark') {
      if (extra.checked) done.delete(extra.day);
      else done.add(extra.day);
      screen.querySelectorAll('[data-day]').forEach((el) => (el.checked = done.has(Number(el.dataset.day))));
      $('count').textContent = done.size + ' of 30 days complete';
      screen.querySelector('progress').value = done.size;
    }
  } finally {
    syncing = false;
    frozen.forEach((el) => (el.disabled = false));
  }
}
$('loadPlan').onclick = () => {
  const code = $('code').value.trim();
  if (!/^[A-Za-z0-9_-]{43}$/.test(code)) {
    setStatus('Enter a valid recovery code.');
    return;
  }
  sync('read', { code });
};
// The host owns ChatGPT Live. Standalone speech is opt-in, one utterance
// at a time, with a visible confirmation before applying a spoken choice.
let listener = null,
  spoken = null;
function stopAudio() {
  if (listener) {
    const active = listener;
    listener = null;
    active.abort();
  }
  if (spoken) {
    window.speechSynthesis?.cancel();
    spoken = null;
  }
}
$('safety').addEventListener('toggle', () => {
  $('activity').hidden = $('safety').open;
  if ($('safety').open) stopAudio();
  else setupSpeech();
});
function setupSpeech() {
  stopAudio();
  const controls = $('speech');
  controls.replaceChildren();
  if (window.parent !== window || $('safety').open) return;
  if (['plan', 'result'].includes(state.page) && window.speechSynthesis) {
    const listen = document.createElement('button');
    listen.textContent = 'Listen to this section';
    listen.onclick = () => {
      if (spoken) {
        stopAudio();
        listen.textContent = 'Listen to this section';
        return;
      }
      const text =
        state.page === 'result' ? screen.querySelector('.story').innerText : weeks[week].join('. ');
      spoken = new SpeechSynthesisUtterance(text);
      listen.textContent = 'Stop reading';
      spoken.onend = spoken.onerror = () => {
        spoken = null;
        listen.textContent = 'Listen to this section';
      };
      window.speechSynthesis.speak(spoken);
    };
    screen.querySelector('h2').after(listen);
    return;
  }
  if (!['quiz', 'probe'].includes(state.page)) return;
  const choices = state.page === 'quiz' ? OPTIONS : topics[state.index].slice(3).map((x) => x[0]);
  const actions = [...choices, 'Skip'];
  function add(title, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = title;
    b.onclick = fn;
    controls.append(b);
    return b;
  }
  if (window.speechSynthesis)
    add('Hear question', () => {
      stopAudio();
      spoken = new SpeechSynthesisUtterance(
        $('step-title').textContent + '. ' + actions.map((x, i) => i + 1 + '. ' + x).join('. '),
      );
      spoken.lang = 'en-US';
      spoken.onerror = () => setStatus('Audio unavailable. Use the choices above.');
      window.speechSynthesis.speak(spoken);
    });
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    controls.append(' Voice input unavailable in this browser. Tap an option instead.');
    return;
  }
  const notice = document.createElement('p');
  notice.textContent =
    'Optional voice input. Your browser may send audio to its speech provider. Say one option or its number. Confirm before advancing.';
  controls.append(notice);
  const talk = add('Speak one answer', () => {
    if (listener) {
      stopAudio();
      setupSpeech();
      return;
    }
    stopAudio();
    const rec = new Recognition();
    listener = rec;
    rec.lang = 'en-US';
    rec.continuous = false;
    rec.interimResults = false;
    talk.textContent = 'Stop listening';
    rec.onend = () => {
      if (listener === rec) {
        listener = null;
        talk.textContent = 'Speak one answer';
      }
    };
    rec.onerror = () => {
      if (listener === rec)
        notice.textContent = 'Could not hear an answer. Check microphone access or tap a choice.';
    };
    rec.onresult = (e) => {
      if (listener !== rec) return;
      const word = e.results[0][0].transcript
        .toLowerCase()
        .trim()
        .replace(/[.!?]+$/, '');
      const n = actions.findIndex((s, i) =>
        [s.toLowerCase(), String(i + 1), ['one', 'two', 'three', 'four', 'five'][i]].includes(word),
      );
      if (n < 0) {
        notice.textContent = 'No clear match. Try the option number or tap a choice.';
        return;
      }
      stopAudio();
      controls.replaceChildren();
      add('Confirm “' + actions[n] + '”', () => {
        if (n === choices.length) {
          screen.querySelector(state.page === 'quiz' ? '[data-action=skip]' : '[data-action=omit]').click();
          return;
        }
        if (state.page === 'quiz') {
          screen.querySelectorAll('input[name=answer]')[n].click();
          $('next').click();
        } else screen.querySelectorAll('[data-action=context]')[n].click();
      });
      add('Try again', setupSpeech);
    };
    try {
      rec.start();
    } catch {
      listener = null;
      talk.textContent = 'Speak one answer';
      notice.textContent = 'Voice unavailable. Use the choices above.';
    }
  });
}
function reportBody(a, v) {
  const ids = highlights(),
    first = practice(0);
  const examples = ids
    .map(
      (i) =>
        '<p><b>' + topics[i][0] + ' · ' + selectedContext(i)[0] + '</b><br>' + selectedContext(i)[1] + '</p>',
    )
    .join('');
  const common = state.answers.map((x, i) => '<p>' + QUESTIONS[i] + ' <b>' + label(x) + '</b></p>').join('');
  const conflict = [
    [0, 2, 4, 6].some((i) => state.answers[i] >= 2),
    [1, 3, 5, 7].some((i) => state.answers[i] >= 2),
  ].every(Boolean);
  return (
    '<h2 id="step-title" tabindex="-1">Your relationship report</h2>' +
    story(a, v) +
    '<div class="scores">' +
    scoreCard('Attachment anxiety', a, '') +
    scoreCard('Attachment avoidance', v, 'sage') +
    '</div>' +
    '<p class="quiet">' +
    (state.source === 'local' ? 'Calculated locally.' : 'Scores calculated from your core responses.') +
    ' These are informal scores, not clinical measures. They never excuse pressure or harm. Only try suggestions that feel safe.</p>' +
    button('plan', 'Open my 30-day plan', 'primary') +
    '<p class="quiet">' +
    done.size +
    ' of 30 days complete</p>' +
    panel('Explore your attachment map', scoreMap(a, v)) +
    panel('Your eight core responses', common) +
    panel(
      'Your needs and strengths',
      examples || '<p>No follow-up preferences selected. You can add context in review.</p>',
      true,
    ) +
    panel(
      'A pattern to explore',
      '<p>' +
        (conflict
          ? 'You sometimes report both worry and a wish for space. Do they happen in the same situation?'
          : 'Think of a recent change in connection. What did you notice, assume and do next?') +
        '</p><p>Try this next time. ' +
        first[1] +
        '</p>',
    ) +
    panel(
      'Communication scripts',
      Array.from(
        { length: Math.min(3, Math.max(1, ids.length)) },
        (_, n) => '<p>“' + practice(n)[2] + '”</p>',
      ).join(''),
    ) +
    panel(
      'Explore relationship dynamics',
      '<p>Choose a partner preference to explore. Compatibility depends on both people.</p><select id="partner" aria-label="Partner preference">' +
        dynamics
          .map(
            ([name], n) =>
              '<option value="' + n + '" ' + (partner === n ? 'selected' : '') + '>' + name + '</option>',
          )
          .join('') +
        '</select><p id="dynamic">' +
        dynamics[partner][1] +
        ' ' +
        first[2] +
        '</p>',
    ) +
    panel(
      'Edit your relationship guide',
      '<label>Draft for your own use<textarea id="manual" rows="5"></textarea></label><small>Private to this open view. Edits and plan notes are excluded from sharing.</small>',
    ) +
    '<div class="actions">' +
    button('review', 'Review answers') +
    '</div>' +
    '<p class="consent">Optional · Share your answers, follow-up choices and scores with this ChatGPT conversation for a deeper report. Chat history is separate. Plan progress and private notes are excluded. No profile is saved.</p>' +
    button(
      'report',
      state.sent ? 'Shared with ChatGPT' : state.busy ? 'Sharing…' : 'Share answers with ChatGPT',
      'ghost',
      state.busy || state.sent,
    )
  );
}
const weeks = [
  [
    'Notice patterns',
    'Recall a moment of connection.',
    'Notice a shift in your mood.',
    'Separate an observation from a guess.',
    'Name a feeling in one word.',
    'Notice a need you met independently.',
    'Recall a time support felt easy.',
    'What signals did you notice this week?',
  ],
  [
    'Find steadiness',
    'Try a short pause before replying.',
    'Notice what helps you feel grounded.',
    'Practice asking for a break.',
    'If it feels safe, choose a time to reconnect.',
    'Identify a boundary you want to keep.',
    'Notice how rest changes your response.',
    'Which pause helped you most?',
  ],
  [
    'Speak clearly',
    'Draft a request in your own words.',
    'Practice a gentle opening.',
    'Ask what kind of support someone wants.',
    'Name one thing you appreciate.',
    'Rehearse saying no respectfully.',
    'Try a small request if it feels safe.',
    'Which words felt natural?',
  ],
  [
    'Build connection',
    'Plan a low-pressure check-in.',
    'Listen and reflect back one point.',
    'Ask about a shared routine.',
    'Practice repairing a misunderstanding.',
    'Make space for an independent activity.',
    'Revisit a boundary together if safe.',
    'Which practice would you repeat?',
  ],
  ['Look ahead', 'Compare your first note with today.', 'Choose one practice for next month.'],
];
function planBody() {
  return (
    '<h2 id="step-title" tabindex="-1">Your 30-day plan</h2><p id="count">' +
    done.size +
    ' of 30 days complete</p><progress max="30" value="' +
    done.size +
    '" aria-label="Days completed"></progress><p class="quiet">Skip any unsafe activity. You can practice alone without contacting anyone. Keep names and private details out of notes. Notes are temporary. Save below to resume after a reload. Editing quiz answers disconnects the saved plan.</p>' +
    syncControls() +
    (window.parent !== window || window.openai?.sendFollowUpMessage
      ? '<details><summary>Discuss progress with ChatGPT</summary><p>Send only the numbers of completed days as a snapshot to this conversation. Notes, codes and choices are excluded. Changes require a new share.</p>' +
        button('snapshot', 'Share completed days') +
        '</details>'
      : '') +
    '<p id="syncMessage" role="status"></p><div class="actions">' +
    weeks
      .map(
        (w, n) =>
          '<button data-action="week" data-index="' +
          n +
          '" aria-pressed="' +
          (n === week) +
          '">' +
          (n === 4 ? '29–30' : 'Week ' + (n + 1)) +
          '</button>',
      )
      .join('') +
    '</div><h2>' +
    weeks[week][0] +
    '</h2>' +
    weeks[week]
      .slice(1)
      .map((task, n) => {
        const day = week * 7 + n,
          tip = practice(day);
        return panel(
          'Day ' + (day + 1) + ' · ' + task,
          '<p>' +
            (week === 2 ? 'Rehearse “' + tip[2] + '”' : tip[1]) +
            '</p><label>What did you notice?<textarea rows="2" data-note="' +
            day +
            '"></textarea></label><label class="choice"><input type="checkbox" data-day="' +
            day +
            '" ' +
            (done.has(day) ? 'checked' : '') +
            '>Completed</label>',
          n === 0,
        );
      })
      .join('') +
    '<div class="actions">' +
    (resumed ? button('leave', 'Close plan') : button('result', 'Back to report')) +
    (week < 4 ? button('later', 'Next section', 'primary') : '') +
    '</div>'
  );
}
screen.addEventListener('input', ({ target: t }) => {
  if (t.id === 'manual') manual = t.value;
  if (t.dataset.note !== undefined) notes[Number(t.dataset.note)] = t.value;
});
screen.addEventListener('change', ({ target: t }) => {
  if (t.id === 'partner') {
    partner = Number(t.value);
    $('dynamic').textContent = dynamics[partner][1] + ' ' + practice(0)[2];
  }
  if (t.dataset.day !== undefined) {
    const day = Number(t.dataset.day);
    if (t.checked) done.add(day);
    else done.delete(day);
    $('count').textContent = done.size + ' of 30 days complete';
    screen.querySelector('progress').value = done.size;
    if (planKey) void sync('mark', { day, checked: t.checked });
  }
});
function reset() {
  detach();
  $('code').value = '';
  fresh();
  Object.assign(state, {
    answers: Array(8).fill(undefined),
    index: 0,
    page: 'quiz',
    editing: false,
    busy: false,
    scores: null,
    source: '',
    sent: false,
  });
  setStatus('');
  render();
}
screen.addEventListener('change', (event) => {
  if (state.busy || state.page !== 'quiz' || event.target.name !== 'answer') return;
  const value = Number(event.target.value);
  if (!Number.isInteger(value) || value < 0 || value > 3) return;
  if (state.answers[state.index] !== value) {
    context[state.index] = undefined;
    invalidate();
  }
  state.answers[state.index] = value;
  $('next').disabled = false;
  progress();
  setStatus('');
});
// The bridge follows MCP Apps JSON-RPC with ChatGPT's older API as a fallback
// only if initialization fails. No sensitive information is sent on mount.
let rpcId = 0,
  hostOrigin,
  bridgeMode = 'none',
  lastSize = '';
const pending = new Map();
function notify(method, params) {
  window.parent.postMessage(
    { jsonrpc: '2.0', method, params },
    hostOrigin && hostOrigin !== 'null' ? hostOrigin : '*',
  );
}
function rpc(method, params, timeout = 15000) {
  return new Promise((resolve, reject) => {
    if (window.parent === window) {
      reject(new Error('No host'));
      return;
    }
    const id = ++rpcId;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error('Host did not confirm the request'));
    }, timeout);
    pending.set(id, { resolve, reject, timer, method });
    window.parent.postMessage(
      { jsonrpc: '2.0', id, method, params },
      hostOrigin && hostOrigin !== 'null' ? hostOrigin : '*',
    );
  });
}
window.addEventListener('message', (event) => {
  if (event.source !== window.parent || (hostOrigin !== undefined && event.origin !== hostOrigin)) return;
  const m = event.data;
  if (!m || m.jsonrpc !== '2.0') return;
  if (m.method === 'ui/resource-teardown' && Number.isInteger(m.id)) {
    // Nothing to persist; stop holding any responses when the host tears down.
    reset();
    window.parent.postMessage(
      { jsonrpc: '2.0', id: m.id, result: {} },
      hostOrigin && hostOrigin !== 'null' ? hostOrigin : '*',
    );
    return;
  }
  if (!Number.isInteger(m.id) || !pending.has(m.id)) return;
  const p = pending.get(m.id);
  pending.delete(m.id);
  clearTimeout(p.timer);
  if (m.error) {
    p.reject(new Error('Host rejected the request'));
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(m, 'result')) {
    p.reject(new Error('Invalid host response'));
    return;
  }
  if (p.method === 'ui/initialize') hostOrigin = event.origin;
  p.resolve(m.result);
});
const bridgeReady = (async () => {
  try {
    await rpc(
      'ui/initialize',
      {
        appInfo: { name: 'attachment-os-quiz', version: '1.2.3' },
        appCapabilities: {},
        protocolVersion: '2026-01-26',
      },
      6000,
    );
    bridgeMode = 'mcp';
    notify('ui/notifications/initialized', {});
    reportSize();
  } catch {
    if (
      typeof window.openai?.callTool === 'function' ||
      typeof window.openai?.sendFollowUpMessage === 'function'
    )
      bridgeMode = 'legacy';
  }
  return bridgeMode;
})();
function reportSize() {
  const body = $('quiz');
  if (!body || bridgeMode === 'none') return;
  const box = body.getBoundingClientRect(),
    height = Math.ceil(box.height),
    width = Math.ceil(box.width);
  const key = width + 'x' + height;
  if (key === lastSize) return;
  lastSize = key;
  if (bridgeMode === 'mcp') notify('ui/notifications/size-changed', { width, height });
  else if (typeof window.openai?.notifyIntrinsicHeight === 'function')
    window.openai.notifyIntrinsicHeight(height);
}
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(reportSize).observe($('quiz'));
async function score() {
  if (state.busy || processed() !== 8) return;
  if (state.scores) return go('result');
  state.busy = true;
  setStatus('');
  render(false);
  const args = totals(),
    token = revision;
  const local = { anxiety: normalized(args.anxietyTotal), avoidance: normalized(args.avoidanceTotal) };
  try {
    const mode = await bridgeReady;
    if (token !== revision) return;
    const response =
      mode === 'mcp'
        ? await rpc('tools/call', { name: 'score_attachment_reflection', arguments: args })
        : mode === 'legacy' && typeof window.openai?.callTool === 'function'
          ? await window.openai.callTool('score_attachment_reflection', args)
          : null;
    if (token !== revision) return;
    const s = response?.structuredContent;
    // Reject unexpected, incomplete, nonnumeric or mismatched values.
    if (
      response?.isError ||
      !s ||
      s.scaleMaximum !== 100 ||
      s.anxiety !== local.anxiety ||
      s.avoidance !== local.avoidance
    )
      throw new Error('Score was not confirmed');
    state.scores = local;
    state.source = 'server';
  } catch {
    if (token !== revision) return;
    state.scores = local;
    state.source = 'local';
  }
  state.busy = false;
  state.page = 'result';
  render();
}
async function sendChat(mode, summary) {
  if (mode === 'mcp') {
    const r = await rpc('ui/message', { role: 'user', content: [{ type: 'text', text: summary }] });
    if (r?.isError || r?.success === false) throw new Error('Report request declined');
  } else if (mode === 'legacy' && typeof window.openai?.sendFollowUpMessage === 'function') {
    await window.openai.sendFollowUpMessage({ prompt: summary });
  } else throw new Error('No chat bridge');
}
async function shareDays(b) {
  const token = revision;
  const days = [...done].sort((a, b) => a - b).map((d) => d + 1);
  const summary =
    'I choose to share this Attachment OS progress snapshot. Completed days: ' +
    (days.join(', ') || 'none') +
    '. Use the original plan as the only tracker. Suggest one next step without generating a new checklist or saving a profile.';
  b.disabled = true;
  try {
    const mode = await bridgeReady;
    if (token !== revision || !b.isConnected) return;
    await sendChat(mode, summary);
    if (b.isConnected) $('syncMessage').textContent = 'Snapshot shared. Future changes stay in this plan.';
  } catch {
    if (b.isConnected)
      $('syncMessage').textContent = 'Could not confirm sharing. Check your chat before retrying.';
  } finally {
    b.disabled = false;
  }
}
async function report() {
  if (state.busy || state.sent || !state.scores) return;
  state.busy = true;
  setStatus('');
  render(false);
  // User explicitly chose the report; only these fixed answers and totals
  // become a new chat message. No profile operation is called here.
  const token = revision;
  const details = QUESTIONS.map(
    (q, i) =>
      i +
      1 +
      '. ' +
      q +
      ' — ' +
      label(state.answers[i]) +
      (selectedContext(i) ? ' / ' + promptFor(i) + ' ' + selectedContext(i)[0] : ''),
  ).join('\n');
  const summary =
    'I completed the Attachment OS questionnaire and choose to share these answers for my personalized report.\n' +
    details +
    '\nAttachment anxiety: ' +
    (state.scores.anxiety ?? 'incomplete') +
    '; avoidance: ' +
    (state.scores.avoidance ?? 'incomplete') +
    ' (out of 100, ' +
    (state.source === 'server' ? 'server-scored' : 'calculated locally') +
    '). Keep this suitable for teens. Avoid identifying details and skip any unsafe contact. Please continue with relevant follow-up questions to refine the interpretation, then give me a visual interpretation grounded in my choices. The interactive plan above is the only tracker. Do not create a second checklist or claim access to live progress. Refer me to Open my 30-day plan for daily tasks. Keep the original scores unchanged, do not categorize an incomplete scale, and do not save anything unless I explicitly approve.';
  try {
    const mode = await bridgeReady;
    if (token !== revision) return;
    await sendChat(mode, summary);
    if (token !== revision) return;
    state.sent = true;
    setStatus('Report requested in ChatGPT. Continue the conversation there.');
  } catch {
    if (token !== revision) return;
    setStatus(
      'The report request could not be confirmed. Check the chat before retrying, or ask ChatGPT for the text questionnaire.',
    );
  } finally {
    if (token === revision) {
      state.busy = false;
      render(false);
    }
  }
}
screen.addEventListener('click', (event) => {
  const b = event.target.closest('button[data-action]');
  if (!b || b.disabled || state.busy) return;
  switch (b.dataset.action) {
    case 'nextStory':
      chapter = (chapter + 1) % 5;
      render();
      break;
    case 'prevStory':
      chapter = Math.max(0, chapter - 1);
      render();
      break;
    case 'snapshot':
      void shareDays(b);
      break;
    case 'savePlan':
      void sync('create');
      break;
    case 'pull':
      void sync('read');
      break;
    case 'removePlan':
      void sync('delete', { confirmed: true });
      break;
    case 'disconnect':
      planKey = '';
      render(false);
      $('syncMessage').textContent = 'Disconnected. Future changes stay here.';
      break;
    case 'leave':
      reset();
      break;
    case 'plan':
      go('plan');
      if (planKey) void sync('read');
      break;
    case 'result':
      go(b.dataset.action);
      break;
    case 'week':
      week = Number(b.dataset.index);
      go('plan');
      break;
    case 'later':
      week++;
      go('plan');
      break;
    case 'context':
      finishTopic(Number(b.dataset.index));
      break;
    case 'omit':
      finishTopic(null);
      break;
    case 'previous':
      go('quiz');
      break;
    case 'back':
      if (state.editing) {
        state.page = 'review';
        state.editing = false;
      } else if (route.length > 1) {
        const removed = route.pop();
        state.answers[removed] = undefined;
        context[removed] = undefined;
        state.index = route[route.length - 1];
      }
      setStatus('');
      render();
      break;
    case 'next':
      if (state.answers[state.index] !== undefined && state.answers[state.index] !== null) advance();
      break;
    case 'skip':
      if (state.answers[state.index] !== null) invalidate();
      state.answers[state.index] = null;
      advance();
      break;
    case 'edit':
      state.index = Number(b.dataset.index);
      state.page = 'quiz';
      state.editing = true;
      setStatus('');
      render();
      break;
    case 'review':
      state.page = 'review';
      setStatus('');
      render();
      break;
    case 'restart':
      go('confirm');
      break;
    case 'discard':
      reset();
      break;
    case 'cancel':
      go('review');
      break;
    case 'score':
      void score();
      break;
    case 'report':
      void report();
      break;
  }
});
render(false);
</script>
</body></html>`;
