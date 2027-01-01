/* Full Tilt onboarding: the whole path, in order.
   Edit copy here; the recruit app and the hub both read this file.

   ★ EverLife onboarding form: paste the current link between the quotes below.
     Until then the step tells the recruit the link is on its way. */
const EVERLIFE_FORM_URL = "";

const API_URL = "https://script.google.com/macros/s/AKfycbzHS0ydymbhxBTV4cra092SYV9xht6tVO3yqiTyLAZlrwNrWxiWNZpqk6DYEnkBfQvh/exec";
const SITE_URL = "https://pmoney498.github.io/fulltilt-onboarding/";

const XCEL = {
  url: "https://partners.xcelsolutions.com/fflusa-2WJ3Eq",
  code: "fflusa-2WJ3Eq",
  phone: "866-559-9235",
  email: "support@xcelsolutions.com",
};

const NONRES_STATES = ["AL", "AR", "AZ", "GA", "IL", "IN", "KY", "LA", "MI", "MO", "NC", "OH", "PA", "SC", "TX", "UT", "VA"];
const STATE_NAMES = { AL: "Alabama", AR: "Arkansas", AZ: "Arizona", GA: "Georgia", IL: "Illinois", IN: "Indiana", KY: "Kentucky", LA: "Louisiana", MI: "Michigan", MO: "Missouri", NC: "North Carolina", OH: "Ohio", PA: "Pennsylvania", SC: "South Carolina", TX: "Texas", UT: "Utah", VA: "Virginia" };
const NONRES_COUNT = 7;          // home state + 7 = 8 states total

/* A step: key (saved), title, body (short), optional link / copy / tool.
   tool: "exam_date" | "everlife_form" | "ft_form" | "path" | "states"
   onlyPath: "new" | "experienced" limits a step to one contracting path. */
const STAGES = [
  {
    key: "exam", label: "Book your exam", phase: "Licensing",
    intro: "Book your test date first. Then study toward it.",
    steps: [
      { key: "exam_lookup", title: "Find your state's exam", body: "Open XCEL, go to State Requirements, and pick your state. It shows the testing company and how to schedule.", link: { href: XCEL.url, label: "Open XCEL" } },
      { key: "exam_booked", title: "Book it for one week out", body: "Schedule it no later than one week after you sign up. Save the confirmation email.", tool: "exam_date" },
    ],
    note: "Some states require the course to be finished before you can schedule or sit for the exam. If yours does, XCEL's State Requirements page will say so; book the earliest date it allows.",
  },
  {
    key: "course", label: "Pre-licensing course", phase: "Licensing",
    intro: "Your XCEL course is $0 through EverLife's partner link (state fees may still apply). Work through it every day until your exam.",
    steps: [
      { key: "xcel_enrolled", title: "Enroll in XCEL", body: "Open the partner site. Choose your state, Get License, and the Life line of authority, then add the package to your cart and check out. If it asks for a code, use the one below.", link: { href: XCEL.url, label: "Open XCEL" }, copy: XCEL.code },
      { key: "xcel_done", title: "Finish the course", body: "Complete every module and the practice exams. Back in later through the same partner link, then My Training." },
    ],
    note: "XCEL support: " + XCEL.phone + " · " + XCEL.email,
  },
  {
    key: "pass", label: "Pass your exam", phase: "Licensing",
    steps: [
      { key: "exam_passed", title: "Pass the state exam", body: "Take it on your scheduled date." },
      { key: "score_saved", title: "Save your score report", body: "Keep the passing report. You'll need it for your license application." },
    ],
  },
  {
    key: "license", label: "Resident license", phase: "Licensing",
    intro: "Apply for your home-state license through NIPR.",
    steps: [
      { key: "nipr_applied", title: "Apply through NIPR", body: "Apply for an insurance license, Individual, then Producer Licensing, Initial, Resident. Pick your state and select Life. Leave the rest blank and check out.", link: { href: "https://nipr.com/licensing-center/apply-for-a-license", label: "Open NIPR" } },
      { key: "fingerprints", title: "Fingerprints, if your state requires them", body: "XCEL's State Requirements page lists your state's fingerprint steps. Skip this if your state doesn't need them.", optional: true },
    ],
  },
  {
    key: "npn", label: "Get your NPN", phase: "Licensing",
    intro: "Your National Producer Number usually shows up within a few days of the license being processed.",
    steps: [
      { key: "npn_issued", title: "Look up your NPN", body: "Search by Individual SSN on NIPR's site. Check once a day until it appears, then come back and check this off.", link: { href: "https://nipr.com/help/look-up-your-npn", label: "Look up NPN" } },
    ],
    note: "Your SSN only ever goes into NIPR's own site. We never ask for it.",
  },
  {
    key: "everlife", label: "EverLife setup", phase: "Getting appointed",
    intro: "Two short forms, then your EverLife email.",
    steps: [
      { key: "everlife_form", title: "EverLife onboarding form", body: "Submit EverLife's form so they can set you up.", tool: "everlife_form" },
      { key: "ft_form", title: "Full Tilt details", body: "The same basics for our records.", tool: "ft_form" },
      { key: "email_active", title: "Activate your EverLife email", body: "Within a day or two you'll get a Google Workspace invite for firstname.lastname@tryeverlife.com. Check spam. Activate it the same day; the link expires in 24 hours." },
    ],
    note: "From here on, use your EverLife email for everything contracting. Never your personal one.",
  },
  {
    key: "contracting", label: "Contracting", phase: "Getting appointed",
    intro: "Your path depends on whether you've sold life insurance before.",
    steps: [
      { key: "path_chosen", title: "Choose your path", body: "", tool: "path" },
      { key: "hcms", title: "Set up HCMS", body: "Watch your EverLife inbox for the HCMS invite and the welcome email from Contracting@tryeverlife.com. Complete the HCMS setup." },
      { key: "nlc", title: "Set up NLC", body: "Follow the NLC walkthrough and finish your setup.", onlyPath: "new" },
      { key: "nlc_requests", title: "Request contracts in NLC", body: "Submit your carrier contract requests through NLC.", onlyPath: "new" },
      { key: "surelc", title: "Register in SureLC", body: "Use only the SureLC link in your EverLife welcome email. Ignore any other SureLC link you get. Choose Register New Account and sign up with your EverLife email." },
      { key: "surelc_requests", title: "Request contracts in SureLC", body: "Request every carrier contract through SureLC. Not NLC.", onlyPath: "experienced" },
      { key: "eo", title: "Get E&O insurance", body: "Errors and omissions coverage is required before carriers will appoint you." },
      { key: "aml", title: "Complete AML certification", body: "Finish the anti-money laundering course through SureLC." },
    ],
    note: "Allow about 3 weeks for all your contracts to come back. Questions go to Contracting@tryeverlife.com.",
  },
  {
    key: "states", label: "State licenses", phase: "Getting appointed",
    intro: "You'll hold 8 states: your home state plus 7 non-resident licenses.",
    steps: [
      { key: "states_picked", title: "Pick your 7 states", body: "Choose from the states we write in.", tool: "states" },
      { key: "states_active", title: "All 8 states active", body: "Every license approved and showing active." },
    ],
  },
  {
    key: "rts", label: "Ready to sell", phase: "Getting appointed",
    steps: [
      { key: "carriers_active", title: "3 or more carrier appointments active", body: "Your appointments show active with each carrier." },
      { key: "rts_confirmed", title: "EverLife confirms you're ready", body: "Wait for the confirmation. Until then, don't quote, solicit, or submit anything." },
    ],
  },
  {
    key: "producing", label: "Start producing", phase: "Producing",
    steps: [
      { key: "day_one", title: "Day one setup", body: "Dialer and CRM access, your first lead order, and the script." },
      { key: "first_deal", title: "First deal, cemented", body: "Confirm they can comfortably afford it, set the exact draft date, send the welcome text, call within two days, and call again before the first draft." },
      { key: "first_15k", title: "First $15K month", body: "The floor every month after." },
      { key: "persistency", title: "85% of your deals still on the books", body: "Two months in a row." },
      { key: "builder", title: "Build your own", body: "Someone you recruited reaches ready to sell, then closes their first deal." },
    ],
  },
];

/* Full Tilt track: runs alongside licensing from day one. */
const GULAG = {
  key: "gulag", label: "The Gulag",
  intro: "Runs alongside your licensing from day one. You learn the phones by setting appointments for the team.",
  steps: [
    { key: "g_excel", title: "Excel training and test", body: "Full Tilt's phone training, separate from your XCEL licensing course. Finish it and pass the test." },
    { key: "g_setting", title: "Set appointments", body: "Start setting appointments in the Gulag." },
    { key: "g_first", title: "First set closed", body: "When one of your sets closes, request your carriers." },
    { key: "g_carriers", title: "Carriers in", body: "Your carrier contracts are back." },
    { key: "g_five", title: "5 sets closed", body: "You're out of the Gulag and closing your own. Full Tilt buys your first 3 state licenses; you add the other 4." },
  ],
};

/* Hub thresholds (days). */
const HUB_RULES = { examBookBy: 2, examWithin: 7, stalled: 4, quiet: 5 };

function stepsFor(stage, path) {
  return stage.steps.filter((s) => !s.onlyPath || s.onlyPath === (path || "new"));
}
function requiredSteps(stage, path) { return stepsFor(stage, path).filter((s) => !s.optional); }
function stageDone(stage, rec) { return requiredSteps(stage, rec.path).every((s) => rec.steps && rec.steps[s.key]); }
function currentStage(rec) { return STAGES.find((st) => !stageDone(st, rec)) || null; }
function progress(rec) {
  let total = 0, done = 0;
  STAGES.forEach((st) => requiredSteps(st, rec.path).forEach((s) => { total++; if (rec.steps && rec.steps[s.key]) done++; }));
  return total ? done / total : 0;
}
function nextStep(rec) {
  const st = currentStage(rec);
  if (!st) return null;
  return { stage: st, step: requiredSteps(st, rec.path).find((s) => !(rec.steps && rec.steps[s.key])) };
}
