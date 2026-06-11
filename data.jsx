// === Journey Management — data.jsx ===

// ---- collaborators ----
const PEOPLE = {
  alex:   { name: "Alex Morgan",  initials: "AM", color: "#1B87E6", role: "CX Lead" },
  priya:  { name: "Priya Shah",   initials: "PS", color: "#7C3AED", role: "Researcher" },
  diego:  { name: "Diego Luna",   initials: "DL", color: "#16A34A", role: "Designer" },
  mei:    { name: "Mei Chen",     initials: "MC", color: "#EA580C", role: "PM" },
  sam:    { name: "Sam Rivera",   initials: "SR", color: "#DB2777", role: "Support Mgr" },
};

// ---- left nav (icon rail + drawer share this) ----
const NAV = [
  { group: "Journey", items: [
    { id: "map", name: "Map", icon: "grid" },
    { id: "persona", name: "Persona", icon: "people" },
    { id: "interview", name: "Interview Canvas", icon: "chat" },
    { id: "frameworks", name: "Frameworks", icon: "frameworks" },
  ]},
  { group: "Planning & Outcomes", items: [
    { id: "initiatives", name: "Initiatives", icon: "home" },
    { id: "backlog", name: "Backlog", icon: "backlog" },
    { id: "analytics", name: "Analytics", icon: "insights" },
    { id: "action", name: "Actions", icon: "bolt" },
    { id: "opportunity", name: "Opportunities", icon: "rocket" },
    { id: "solution", name: "Solutions", icon: "bulb" },
  ]},
];
const NAV_FOOTER = [
  { id: "admin", name: "Admin", icon: "shield" },
  { id: "settings", name: "Settings", icon: "settings" },
];

// ---- workspaces (My Workspaces landing) ----
const WORKSPACES = [
  { id: "lifecycle", name: "Customer Lifecycle", date: "June 9, 2026", journeys: 12, personas: 8 },
  { id: "onboarding", name: "Onboarding & Activation", date: "June 9, 2026", journeys: 6, personas: 4 },
  { id: "research", name: "Discovery & Research", date: "May 18, 2026", journeys: 9, personas: 14 },
  { id: "website", name: "Website Experience", date: "May 26, 2025", journeys: 1, personas: 12 },
  { id: "retail", name: "Retail", date: "October 10, 2024", journeys: 21, personas: 28 },
  { id: "default", name: "Default", date: "October 10, 2024", journeys: 16, personas: 25 },
];

// ---- boards per workspace, each with nested journey previews ----
const J = (id, name, updated, sentiment, members) => ({ id, name, updated, sentiment, members });
const BOARDS_BY_WS = {
  lifecycle: [
    { id: "b_life", name: "Acquisition & onboarding", color: "#1B87E6",
      stats: { maps: 8, personas: 8, opportunities: 6, solutions: 3, actions: 4 },
      members: ["alex","priya","diego"],
      journeys: [
        J("obx","New customer onboarding","2h ago",[.4,.55,.32,.58,.82],["alex","priya","diego"]),
        J("purchase","First purchase & checkout","Yesterday",[.6,.45,.3,.65],["mei","diego"]),
        J("renew","Annual renewal decision","Mar 20, 2026",[.7,.5,.55,.75],["sam","alex"]),
      ], more: 5 },
    { id: "b_support", name: "Support & Success", color: "#7C3AED",
      stats: { maps: 8, personas: 15, opportunities: 9, solutions: 5, actions: 7 },
      members: ["sam","alex","priya"],
      journeys: [
        J("ticket","Support ticket resolution","Jun 9, 2026",[.5,.3,.4,.7],["sam"]),
        J("escal","Escalation & recovery","May 20, 2026",[.45,.35,.5,.72],["sam","alex"]),
        J("selfserve","Self-serve help journey","Feb 13, 2026",[.6,.5,.55,.8],["priya","diego"]),
      ], more: 5 },
  ],
  retail: [
    { id: "b_store", name: "In-store experience", color: "#16A34A",
      stats: { maps: 11, personas: 16, opportunities: 12, solutions: 7, actions: 9 },
      members: ["mei","diego","alex"],
      journeys: [
        J("instore","First store visit","1d ago",[.55,.7,.5,.78],["mei","diego"]),
        J("returns","Returns & exchange","3d ago",[.6,.4,.3,.62],["sam"]),
        J("loyalty","Loyalty & rewards","1w ago",[.65,.75,.7,.85],["priya","alex"]),
      ], more: 4 },
    { id: "b_omni", name: "Omnichannel", color: "#EA580C",
      stats: { maps: 10, personas: 12, opportunities: 8, solutions: 4, actions: 6 },
      members: ["mei","sam"],
      journeys: [
        J("bopis","Buy online, pick up in store","2d ago",[.5,.6,.45,.7],["mei"]),
        J("app","Mobile app shopping","5d ago",[.6,.55,.5,.72],["diego"]),
        J("delivery","Home delivery & tracking","2w ago",[.55,.4,.6,.75],["sam","mei"]),
      ], more: 3 },
  ],
};
// workspaces with no boards yet (empty state)
const EMPTY_WS = ["onboarding","research","website","default"];

// flat lookup: journeyId -> {boardId, wsId, name, sentiment}
const JOURNEY_INDEX = {};
Object.entries(BOARDS_BY_WS).forEach(([wsId, boards]) => boards.forEach(b => b.journeys.forEach(j => {
  JOURNEY_INDEX[j.id] = { wsId, boardId: b.id, boardName: b.name, wsName: (WORKSPACES.find(w=>w.id===wsId)||{}).name, ...j };
})));

// ---- template gallery ----
const TPL_CATS = [
  { id: "all", name: "All templates", icon: "grid" },
  { id: "cx", name: "Customer experience", icon: "smile" },
  { id: "onboard", name: "Onboarding", icon: "compass" },
  { id: "support", name: "Support & service", icon: "people" },
  { id: "research", name: "Research", icon: "bulb" },
  { id: "blueprint", name: "Service blueprint", icon: "layers" },
];
const TEMPLATES = [
  { id: "t1", cat: "cx", name: "Customer journey (current state)", desc: "Stages, sentiment, actions, pains & opportunities.", lanes: 6, tags: ["Most used","CX"], grad: "linear-gradient(135deg,#1B3380,#1B87E6)" },
  { id: "t2", cat: "onboard", name: "SaaS onboarding & activation", desc: "From signup to first value moment.", lanes: 5, tags: ["Onboarding"], grad: "linear-gradient(135deg,#0F4682,#3D97EA)" },
  { id: "t3", cat: "support", name: "Support ticket resolution", desc: "Service journey across channels & teams.", lanes: 6, tags: ["Support"], grad: "linear-gradient(135deg,#7C3AED,#A855F7)" },
  { id: "t4", cat: "blueprint", name: "Service blueprint", desc: "Frontstage, backstage & support processes.", lanes: 7, tags: ["Blueprint","Ops"], grad: "linear-gradient(135deg,#0D9488,#16A34A)" },
  { id: "t5", cat: "research", name: "Empathy map", desc: "Says · Thinks · Does · Feels quadrants.", lanes: 4, tags: ["Research"], grad: "linear-gradient(135deg,#EA580C,#F59E0B)" },
  { id: "t6", cat: "cx", name: "Future-state (to-be) journey", desc: "Design the ideal experience & opportunities.", lanes: 5, tags: ["CX"], grad: "linear-gradient(135deg,#DB2777,#F472B6)" },
];

// ---- lane type registry ----
const LANE_TYPES = {
  sentiment: { name: "Sentiment", icon: "smile",    color: "#1B87E6", bg: "#EAF4FD", desc: "Emotional highs & lows across the journey" },
  touchpoint:{ name: "Touchpoints", icon: "target",  color: "#0F4682", bg: "#EAF4FD", desc: "Where the customer interacts at each step" },
  action:    { name: "Actions",   icon: "bolt",     color: "#1B87E6", bg: "#EAF4FD", desc: "What the customer does at each step" },
  thought:   { name: "Thoughts & quotes", icon: "quote", color: "#6B768C", bg: "#F7F8FA", desc: "What they say & think — verbatim" },
  insight:   { name: "Insights",  icon: "compass",   color: "#7C3AED", bg: "#F3E9FE", desc: "Research findings & evidence" },
  pain:      { name: "Pain points", icon: "warn",    color: "#DC2626", bg: "#FEE2E2", desc: "Friction, frustration & blockers" },
  opp:       { name: "Opportunities", icon: "rocket",color: "#16A34A", bg: "#DCFCE7", desc: "Ideas to improve the experience" },
  channel:   { name: "Channels",  icon: "globe",     color: "#1B87E6", bg: "#EAF4FD", desc: "Touchpoints & channels in use" },
  metric:    { name: "Metrics",   icon: "insights",  color: "#0F4682", bg: "#EAF4FD", desc: "Linked survey scores & KPIs" },
};
// order shown in the "add row" picker
const LANE_MENU_ORDER = ["touchpoint","action","thought","insight","pain","opp","channel","metric","sentiment"];

// ---- seeded journey map: "New customer onboarding" ----
const SEED_MAP = {
  name: "New customer onboarding",
  persona: { name: "Maya — New Admin", role: "Ops manager, mid-market", initials: "M" },
  personas: [
    { id:"pa1", name:"Maya — New Admin", role:"Ops manager · mid-market", initials:"M", color:"#1B87E6" },
    { id:"pa2", name:"Devon — IT Approver", role:"IT & security · enterprise", initials:"D", color:"#7C3AED" },
    { id:"pa3", name:"Lena — Daily User", role:"Analyst · end user", initials:"L", color:"#16A34A" },
  ],
  activePersona: 0,
  stages: [
    { id: "s1", name: "Awareness",     color: "#16A34A", touchpoints: ["Search ad", "Peer referral", "Webinar"] },
    { id: "s2", name: "Evaluation",    color: "#1B87E6", touchpoints: ["Website", "Free trial", "Sales call"] },
    { id: "s3", name: "Onboarding",    color: "#7C3AED", touchpoints: ["Setup wizard", "Import data", "Invite team"] },
    { id: "s4", name: "First value",   color: "#EA580C", touchpoints: ["First report", "Dashboard", "Support chat"] },
    { id: "s5", name: "Adoption",      color: "#DB2777", touchpoints: ["Weekly use", "Renewal notice"] },
  ],
  lanes: [
    { id: "l_sent", type: "sentiment" },
    { id: "l_act",  type: "action" },
    { id: "l_th",   type: "thought" },
    { id: "l_pain", type: "pain" },
    { id: "l_opp",  type: "opp" },
    { id: "l_chan", type: "channel" },
    { id: "l_met",  type: "metric" },
  ],
  sentiment: { s1: .55, s2: .68, s3: .32, s4: .58, s5: .82 },
  cells: {
    "l_act:s1": [{ id:"a1", text:"Reads comparison article, asks peers" }],
    "l_act:s2": [{ id:"a2", text:"Starts free trial, books a demo" }],
    "l_act:s3": [{ id:"a3", text:"Runs setup wizard, imports CSV" }, { id:"a3b", text:"Invites 3 teammates" }],
    "l_act:s4": [{ id:"a4", text:"Builds first dashboard, shares it" }],
    "l_act:s5": [{ id:"a5", text:"Logs in weekly, expands usage" }],
    "l_th:s2": [{ id:"t2q", text:"\u201CWill this actually fit how our team works?\u201D", author:"P12" }],
    "l_th:s3": [{ id:"t3q", text:"\u201CI just want my data in and looking right.\u201D", author:"P09" }],
    "l_th:s5": [{ id:"t5q", text:"\u201CThis is now part of our Monday routine.\u201D", author:"P04" }],
    "l_pain:s3": [{ id:"p3", text:"CSV import fails silently on large files", tags:["High","12 reports"] }, { id:"p3b", text:"Unclear which role to assign teammates" }],
    "l_pain:s4": [{ id:"p4", text:"Hard to find the template that fits their use-case", tags:["Medium"] }],
    "l_opp:s3": [{ id:"o3", text:"Guided import with live validation & preview", tags:["Quick win"] }],
    "l_opp:s4": [{ id:"o4", text:"Recommend a starter dashboard by industry" }],
    "l_chan:s1": [{ id:"c1", chans:[["globe","Web"],["people","Referral"]] }],
    "l_chan:s2": [{ id:"c2", chans:[["globe","Website"],["chat","Sales"],["mail","Email"]] }],
    "l_chan:s3": [{ id:"c3", chans:[["phone","In-app"],["mail","Email"]] }],
    "l_chan:s4": [{ id:"c4", chans:[["chat","Support"],["phone","In-app"]] }],
    "l_chan:s5": [{ id:"c5", chans:[["mail","Lifecycle"],["phone","In-app"]] }],
    "l_met:s2": [{ id:"m2", label:"CSAT", val:"72", dl:"+4", dir:"up", linked:true, src:"Trial NPS survey" }],
    "l_met:s3": [{ id:"m3", label:"CES", val:"3.1", dl:"-0.4", dir:"down", linked:true, src:"Setup pulse" }],
    "l_met:s4": [{ id:"m4", label:"CSAT", val:"68", dl:"+2", dir:"up", linked:true, src:"In-app survey" }],
    "l_met:s5": [{ id:"m5", label:"NPS", val:"+41", dl:"+9", dir:"up", linked:true, src:"Relationship NPS" }],
  },
  stickies: [
    { id:"st1", color:"y", text:"Activation drops hard at import — north-star blocker?", x: 560, y: 96, who:"Priya" },
  ],
  comments: [
    { id:"cm1", x: 690, y: 470, by:"diego", n: 2, text:"Should we split 'Import data' into its own stage?", at:"Alex", time:"1h" },
  ],
  cursors: [
    { id:"cu1", who:"priya", x: 880, y: 320 },
    { id:"cu2", who:"mei",   x: 1180, y: 540 },
  ],
};

const AI_SUGGESTIONS = {
  l_pain: [
    "Onboarding emails arrive after the user has already churned out",
    "No mobile path to complete setup started on desktop",
  ],
  l_opp: [
    "Add an in-product checklist that resumes where the user left off",
    "Trigger a proactive support nudge when import fails twice",
    "Offer a 1-click sample dataset so users see value before importing",
  ],
};

Object.assign(window, { PEOPLE, NAV, NAV_FOOTER, WORKSPACES, BOARDS_BY_WS, EMPTY_WS, JOURNEY_INDEX, TPL_CATS, TEMPLATES, LANE_TYPES, LANE_MENU_ORDER, SEED_MAP, AI_SUGGESTIONS });
