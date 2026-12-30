export const groups = [
  ['Overview', [
    ['Dashboard','/dashboard','LayoutDashboard','executive therapist reception tasks'],
    ['Appointments','/appointments','CalendarDays','calendar new :id queue recurring cancellations waitlist'],
    ['Patients','/patients','UsersRound','new :id :id/edit :id/history :id/documents :id/timeline :id/referrals :id/consents'],
    ['Clinical tasks','/dashboard/tasks','ListChecks',''],
  ]],
  ['Clinical care', [
    ['Clinical assessments','/assessments','ClipboardPlus','new :id :id/body-map :id/pain :id/rom :id/strength :id/posture :id/gait :id/functional :id/outcomes :id/reassessment templates'],
    ['Physiotherapy','/physiotherapy','Activity','plans plans/new plans/:id interventions notes history'],
    ['Rehabilitation','/rehabilitation','HeartPulse','programmes programmes/new programmes/:id templates goals milestones care-team discharge'],
    ['Therapy sessions','/sessions','Stethoscope','today :id :id/workspace history unsigned'],
    ['Exercise studio','/exercises','Dumbbell',':id new categories routines routines/new routines/:id'],
    ['AI Motion Lab','/motion-lab','ScanLine','new live posture movement history reports/:id'],
    ['Recovery analytics','/recovery','ChartNoAxesCombined','patients/:id outcomes comparison goals adherence cohorts'],
  ]],
  ['Patient engagement', [
    ['Home exercise programmes','/home-programmes','House','new :id adherence feedback'],
    ['Tele-Rehab','/tele-rehab','Video','schedule waiting-room session/:id history remote-monitoring'],
    ['Messages','/messages','MessageSquare',':id'],
    ['Follow-ups','/follow-ups','CalendarClock','new'],
  ]],
  ['Operations', [
    ['Billing and finance','/billing','Receipt','invoices invoices/new invoices/:id payments receipts refunds packages packages/new packages/:id expenses price-master outstanding'],
    ['Insurance','/insurance','ShieldPlus','providers policies pre-authorisations claims claims/:id settlements'],
    ['Equipment','/equipment','MonitorCog','new :id allocation maintenance utilisation'],
    ['Inventory','/inventory','Boxes','items categories stock suppliers purchase-orders goods-receipts stock-issues transfers adjustments reports'],
    ['Staff management','/staff','ContactRound','new :id schedules attendance leaves workload performance payroll'],
  ]],
  ['Administration', [
    ['Reports','/reports','ChartColumn','clinical outcomes appointments revenue packages therapists equipment inventory patient-retention custom exports'],
    ['Organisation','/organisation','Building2','branches departments rooms services specialisations clinical-templates masters referral-sources'],
    ['Users and permissions','/security','ShieldCheck','users roles permissions audit-logs sessions'],
    ['Settings','/settings','Settings','profile preferences branding notifications integrations clinical billing privacy data'],
  ]],
] as const

export const auxiliary = [
  '/login','/register','/forgot-password','/reset-password','/verify','/onboarding','/onboarding/branch','/onboarding/department','/onboarding/invite','/onboarding/complete','/403','/404',
  '/notifications','/communication/templates','/feedback','/surveys','/facilities/rooms','/facilities/room-calendar','/design-system','/audit',
  '/portal/home','/portal/appointments','/portal/appointments/book','/portal/exercises','/portal/exercises/:id','/portal/progress','/portal/tele-rehab','/portal/messages','/portal/documents','/portal/billing','/portal/feedback','/portal/profile',
]
export const modules = groups.flatMap(([, items]) => [...items])
export const routes = [...new Set([...modules.flatMap(([,base,,children]) => [base, ...children.split(' ').filter(Boolean).map(child => `${base}/${child}`)]),...auxiliary])]
  .sort((a,b) => Number(a.includes(':')) - Number(b.includes(':')))
export const title = (s: string) => s.replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
export const matchRoute=(path:string)=>routes.find(r=>new RegExp(`^${r.replace(/:[^/]+/g,'[^/]+')}$`).test(path))
