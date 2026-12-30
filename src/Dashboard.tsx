import {useId,useState} from 'react'
import {branches,day,pretty,rupee,therapists,total,type Appointment,type State} from './demo'
import {Avatar,Badge,Button,CardHead,Empty,Heading,Icon,input,panel} from './ui'

export type Go = (path:string)=>void
export function MotionArtwork() {
  return <svg aria-hidden="true" viewBox="0 0 500 168" className="h-full w-full" preserveAspectRatio="xMaxYMid slice" fill="none">
    <defs><pattern id="motion-grid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" stroke="#b0d3ff" strokeOpacity=".16"/></pattern></defs>
    <path d="M98 0h402v168H98z" fill="url(#motion-grid)"/>
    <g stroke="#99d4ff" opacity=".38"><circle cx="341" cy="82" r="54"/><circle cx="341" cy="82" r="79"/><circle cx="341" cy="82" r="103"/><path d="M217 82h250M341 0v168" strokeDasharray="4 6"/><path d="M169 129c58-65 155-79 264-46M177 141c84 12 174-37 239-111M253 139c43 4 112-5 177-29" strokeDasharray="4 7"/></g>
    <g stroke="#c3e8ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="357" cy="36" r="10"/><path d="m350 53-19 25-8 17 29 9 15 32m-44-41-24 22-34 9m68-51 30-2 24-20m-54 22-29-11-15 12m43 1 10 14"/><path d="m367 136 13 2m-115-12-7 6"/></g>
    <g fill="#e2f5ff" stroke="#326cd2" strokeWidth="1"><circle cx="333" cy="75" r="4"/><circle cx="323" cy="95" r="4"/><circle cx="352" cy="104" r="4"/><circle cx="299" cy="117" r="4"/><circle cx="363" cy="73" r="4"/><circle cx="304" cy="64" r="4"/></g>
    <g stroke="#c3e8ff" opacity=".6"><path d="M253 38h13m-6-6v12M414 121h14m-7-7v14M424 39h10m-5-5v10M202 110h10m-5-5v10"/><circle cx="392" cy="93" r="4"/><circle cx="279" cy="91" r="3"/></g>
  </svg>
}
const timeLabel = (time:string) => {const [hour,minute]=time.split(':').map(Number);return `${hour%12||12}:${String(minute).padStart(2,'0')} ${hour<12?'AM':'PM'}`}
export function AppointmentTable({rows,data,go,patientLink=false}:{rows:Appointment[];data:State;go:Go;patientLink?:boolean}) {
  return rows.length?<div className="overflow-x-auto"><table className="w-full min-w-[630px] whitespace-nowrap text-left text-sm"><thead className="bg-slate-50 text-muted"><tr>{['Patient','Time','Therapy type','Therapist','Status',''].map((x,i)=><th key={i} scope="col" className="px-4 py-3 font-semibold">{x}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map((a,i)=>{const p=data.patients.find(x=>x.id===a.patient);return <tr key={a.id} className="hover:bg-slate-50"><td className="px-4 py-1"><button onClick={()=>go(patientLink?`/patients/${a.patient}`:`/appointments/${a.id}`)} className="flex min-h-11 items-center gap-2 text-left font-semibold hover:text-brand"><Avatar name={p?.name??a.patient} index={i}/><span>{p?.name??a.patient}<span className="block text-xs font-normal text-muted">{a.patient}</span></span></button></td><td className="px-4">{timeLabel(a.time)}</td><td className="px-4">{a.type}</td><td className="px-4">{a.therapist}</td><td className="px-4"><Badge>{a.status}</Badge></td><td className="px-3"><button className="grid size-11 place-items-center rounded-lg text-muted hover:bg-blue-50 hover:text-brand" aria-label={`Open appointment for ${p?.name??a.patient}`} onClick={()=>go(`/appointments/${a.id}`)}><Icon name="ChevronRight" size={16}/></button></td></tr>})}</tbody></table></div>:<Empty/>
}
function ActivityChart({data,branch}:{data:State;branch:string}) {
  const id=useId()
  const [period,setPeriod]=useState(7)
  const [selected,select]=useState<number|null>(null)
  const points=Array.from({length:7},(_,i)=>{
    const end=(i-6)*(period===7?1:4), dates=Array.from({length:period===7?1:4},(_,j)=>day(end-j))
    const a=data.appointments.filter(x=>x.branch===branch&&dates.includes(x.date)&&!['Cancelled','No-show','Waitlisted'].includes(x.status))
    const completed=data.sessions.filter(s=>s.status==='Completed'&&dates.includes(s.date)&&data.patients.some(p=>p.id===s.patient&&p.branch===branch)).length
    const count=a.length
    return {label:new Date(day(end)+'T12:00:00').toLocaleDateString('en-IN',period===7?{weekday:'short'}:{day:'numeric',month:'short'}),count,completed}
  })
  const max=Math.max(20,Math.ceil(Math.max(...points.flatMap(p=>[p.count,p.completed]))/4)*4)
  const xy=(i:number,value:number)=>[45+i*91,158-value/max*127]
  const get=(k:'count'|'completed')=>points.map((p,i)=>xy(i,p[k]))
  const line=(ps:number[][])=>ps.map(([x,y],i)=>i?`C ${(ps[i-1][0]+x)/2} ${ps[i-1][1]}, ${(ps[i-1][0]+x)/2} ${y}, ${x} ${y}`:`M ${x} ${y}`).join(' ')
  const blue=line(get('count')),teal=line(get('completed'))
  return <section className={`${panel} p-4 sm:p-5`}><CardHead name={period===7?'Weekly clinical activity':'Clinical activity'} description="Appointments and completed therapy sessions" action={<select aria-label="Chart date range" value={period} onChange={e=>{setPeriod(Number(e.target.value));select(null)}} className={`${input} !w-auto text-sm font-medium`}><option value={7}>Last 7 days</option><option value={28}>Last 28 days</option></select>}/>
    <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-brand"/> Appointments</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-teal-600"/> Completed sessions</span>{selected!==null&&<span>{points[selected].label}: {points[selected].count} booked · {points[selected].completed} completed</span>}</div>
    <svg viewBox="0 0 620 190" role="img" aria-label={points.map(p=>`${p.label}: ${p.count} appointments, ${p.completed} completed`).join('; ')} className="mt-2 w-full overflow-visible"><defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#1458D4" stopOpacity=".16"/><stop offset="1" stopColor="#1458D4" stopOpacity=".015"/></linearGradient></defs>
      {[0,1,2,3,4].map((n)=>{const y=158-n*31.75;return <g key={n}><text x="29" y={y+4} textAnchor="end" className="fill-slate-500 text-[12px]">{max*n/4}</text><path d={`M42 ${y}H601`} stroke="#e2e8f0" strokeDasharray={n?'4 4':undefined}/></g>})}
      <path d={`${blue} L591 158 H45 Z`} fill={`url(#${id})`}/><path d={blue} fill="none" stroke="#1458d4" strokeWidth="2.6"/><path d={teal} fill="none" stroke="#0d9488" strokeWidth="2.6"/>
      {points.map((p,i)=>{const [x,y]=xy(i,p.count),[,y2]=xy(i,p.completed);return <g key={i} onMouseEnter={()=>select(i)} onMouseLeave={()=>select(null)}><rect x={x-16} width="32" height="159" fill="transparent"/><circle cx={x} cy={y} r="3.4" fill="white" stroke="#1458d4" strokeWidth="2"/><circle cx={x} cy={y2} r="3.4" fill="white" stroke="#0d9488" strokeWidth="2"/><text x={x} y="181" textAnchor="middle" className="fill-slate-600 text-[12px]">{p.label}</text></g>})}
    </svg><details className="mt-2 text-sm"><summary className="flex min-h-11 cursor-pointer items-center text-brand">View activity data</summary><ul className="grid gap-1 text-muted">{points.map(p=><li key={p.label}>{p.label}: {p.count} appointments, {p.completed} completed</li>)}</ul></details>
  </section>
}
function Distribution({rows}:{rows:Appointment[]}) {
  const categories=[['Physiotherapy','#1458d4'],['Initial assessment','#0d9488'],['Rehabilitation','#7c66db'],['Follow-up','#e9a23b']]
  const counts=categories.map(([name,color])=>({name,color,n:rows.filter(a=>a.type===name).length}))
  let sum=0
  const stops=counts.map(x=>{const start=sum;sum+=x.n/(rows.length||1)*100;return `${x.color} ${start}% ${sum}%`})
  return <section className={`${panel} p-4 sm:p-5`}><CardHead name="Appointment distribution" description="Today's bookings by therapy type"/><div className="mt-5 flex flex-wrap items-center justify-center gap-5 xl:justify-between"><div role="img" aria-label={`${rows.length} appointments across ${categories.length} therapy types`} className="grid size-[140px] shrink-0 place-items-center rounded-full" style={{background:rows.length?`conic-gradient(${stops.join(',')})`:'#e2e8f0'}}><div className="grid size-[106px] content-center rounded-full bg-white text-center"><strong className="font-heading text-[27px] leading-none">{rows.length}</strong><span className="mt-1 text-xs text-muted">Total bookings</span></div></div><div className="grid min-w-[128px] flex-1 gap-3">{counts.map(c=><div key={c.name} className="flex items-center gap-2 text-sm"><i className="size-2.5 shrink-0 rounded-full" style={{background:c.color}}/><span className="text-muted">{c.name}</span><strong className="ml-auto">{c.n}</strong></div>)}</div></div></section>
}
export default function Dashboard({data,branch,go,path,onBook,onPatient,can}:{data:State;branch:string;go:Go;path:string;onBook:()=>void;onPatient:()=>void;can:(route:string)=>boolean}) {
  const patients=data.patients.filter(p=>p.branch===branch)
  const ids=new Set(patients.map(p=>p.id))
  const today=data.appointments.filter(a=>a.date===day()&&a.branch===branch)
  const active=today.filter(a=>!['Cancelled','No-show','Waitlisted'].includes(a.status))
  const available=data.staff.filter(s=>s.detail===branch&&s.status==='Available')
  const prog=data.programmes.filter(p=>ids.has(p.patient)&&p.status==='Active')
  const goals=data.programmes.filter(p=>ids.has(p.patient))
  const completedGoals=goals.filter(p=>(p.done??0)>=(p.target??1)).length
  const adherence=data.home.filter(p=>ids.has(p.patient))
  const assigned=adherence.reduce((n,p)=>n+(p.target??0),0)
  const done=adherence.reduce((n,p)=>n+(p.done??0),0)
  const metrics=[
    ['Today’s appointments',active.length,'CalendarDays','blue',`${today.filter(a=>a.status==='Confirmed').length} confirmed`,'/appointments'],
    ['Active patients',patients.filter(x=>x.status==='Active').length,'UsersRound','teal','Across this branch','/patients'],
    ['Sessions completed',data.sessions.filter(s=>s.status==='Completed'&&s.date===day()&&ids.has(s.patient)).length,'CircleCheck','green','Completed today','/sessions/today'],
    ['Pending assessments',data.assessments.filter(a=>ids.has(a.patient)&&a.status==='Draft').length,'ClipboardPlus','amber','Awaiting clinical review','/assessments'],
    ['New registrations',patients.filter(x=>x.created===day()).length,'UserRoundPlus','violet','Registered today','/patients'],
    ['Available therapists',available.length,'Stethoscope','cyan','On shift at this branch','/staff/schedules'],
    ['Outstanding payments',rupee(data.invoices.filter(i=>ids.has(i.patient)).reduce((s,i)=>s+Math.max(total(i)-i.paid,0),0)),'Wallet','blue','Open invoice balance','/billing/outstanding'],
    ['Recovery goals achieved',`${completedGoals}/${goals.length}`,'Target','teal','Programme milestones','/recovery/goals'],
  ] as const
  const tones:Record<string,[string,string]>={blue:['bg-blue-100 text-brand','border-t-blue-500'],teal:['bg-teal-100 text-teal-800','border-t-teal-500'],green:['bg-teal-100 text-teal-800','border-t-teal-500'],amber:['bg-amber-100 text-amber-900','border-t-amber-500'],violet:['bg-blue-100 text-blue-800','border-t-blue-500'],cyan:['bg-sky-100 text-sky-800','border-t-sky-500']}
  const dashRole=path.split('/')[2]
  const filtered=(dashRole==='therapist'?metrics.filter((_,i)=>[2,3,5,7].includes(i)):dashRole==='reception'?metrics.filter((_,i)=>[0,1,4,5].includes(i)):dashRole==='executive'?metrics.filter((_,i)=>[1,2,6,7].includes(i)):metrics).filter(m=>can(m[5]))
  const shortcuts=[['Patient directory','Find and review patient records','UsersRound','/patients'],['Therapist queue','Manage patient arrivals','ListChecks','/appointments/queue'],['Clinical assessments','Record and review measurements','ClipboardPlus','/assessments'],['Home programmes','Assign and track exercises','Dumbbell','/home-programmes']].filter(x=>can(x[3]))
  return <>
    <Heading name={dashRole==='tasks'?'Clinical tasks':dashRole?`${dashRole[0].toUpperCase()+dashRole.slice(1)} dashboard`:'Dashboard'} description={dashRole==='tasks'?'Prioritise open clinical work and follow-up.':'Here’s what’s happening across your rehabilitation practice today.'} actions={can('/appointments')&&<><Button icon="CalendarDays" onClick={()=>go('/appointments/calendar')}>{pretty(day())}</Button><Button kind="primary" icon="Plus" onClick={onBook}>New appointment</Button></>}/>
    {dashRole!=='tasks'&&<><section className="relative isolate mb-5 overflow-hidden rounded-xl bg-[#123e9c] px-5 py-5 text-white sm:px-6">
      <div className="pointer-events-none absolute inset-y-0 right-0 -z-10 hidden w-[49%] bg-[#0c776f] [clip-path:polygon(25%_0,100%_0,100%_100%,0_100%)] sm:block"><MotionArtwork/></div>
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[.12em] text-blue-100 uppercase"><span className="size-1.5 rounded-full bg-[#80e7d9]"/> Clinical workspace</div>
      <h2 className="text-[25px] font-bold leading-tight tracking-[-.04em] sm:text-[27px]">Welcome back, Dr. Ananya</h2>
      <p className="mt-1.5 max-w-[40ch] text-sm text-blue-50">{can('/appointments')?`You have ${active.length} appointments scheduled today at ${branch}.`:`You are viewing the ${branch} demonstration workspace.`}</p>
      <div className="mt-3 flex flex-wrap gap-2">{can('/appointments')&&<Button kind="inverse" icon="CalendarDays" onClick={()=>go('/appointments/calendar')}>View schedule</Button>}{can('/patients')&&<Button kind="inverse" icon="UserRoundPlus" onClick={onPatient}>Register patient</Button>}</div>
    </section>
    {filtered.length>0&&<div className="mb-5"><h2 className="mb-2 text-base font-bold tracking-tight">Practice overview</h2><div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,190px),1fr))] gap-3 min-[1120px]:grid-cols-4">{filtered.map(([label,value,icon,tone,hint,url])=><button key={label} onClick={()=>go(url)} className={`${panel} ${tones[tone][1]} group border-t-2 p-3.5 text-left transition-colors hover:bg-blue-50/50`}><div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold">{label}</span><span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tones[tone][0]}`}><Icon name={icon} size={17}/></span></div><div className="mt-1 font-heading text-[28px] leading-none font-extrabold tracking-[-.05em] tabular-nums">{value}</div><div className="mt-2 flex items-center justify-between gap-1"><span className="text-sm text-muted">{hint}</span><Icon name="ArrowUpRight" size={14} className="shrink-0 text-brand"/></div></button>)}</div></div>}
    {shortcuts.length>0&&<nav aria-label="Care workflow shortcuts" className="mb-5 grid gap-2 rounded-xl border border-blue-100 bg-[#eef5ff] p-2 sm:grid-cols-2 min-[1120px]:grid-cols-4">{shortcuts.map(([name,description,icon,url],i)=><button key={url} onClick={()=>go(url)} className="flex min-w-0 items-center gap-2 rounded-lg bg-white p-2.5 text-left hover:bg-blue-100"><span className={`grid size-9 shrink-0 place-items-center rounded-lg ${i%2?'bg-teal-100 text-teal-800':'bg-blue-100 text-brand'}`}><Icon name={icon} size={17}/></span><span><strong className="block">{name}</strong><span className="block text-sm text-muted">{description}</span></span></button>)}</nav>}
    {can('/appointments')&&<div className="mb-5 grid gap-4 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]"><ActivityChart data={data} branch={branch}/><Distribution rows={active}/></div>}
    <div className="mb-5 grid gap-4 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]"><section className={panel}><div className="p-4"><CardHead name="Today’s appointments" description={`${today.length} bookings · ${branch}`} action={<Button kind="quiet" icon="ArrowRight" onClick={()=>go('/appointments')}>View all</Button>}/></div><AppointmentTable rows={today.slice(0,5)} data={data} go={go} patientLink/></section>
    <section className={`${panel} p-4`}><CardHead name="Therapist availability" description="On shift today" action={<Button kind="quiet" onClick={()=>go('/staff/schedules')}>Schedules</Button>}/><div className="mt-2 divide-y divide-line">{available.slice(0,5).map(s=><div className="flex items-center gap-2 py-2" key={s.id}><Avatar name={s.name} index={therapists.indexOf(s.name)}/><div className="flex-1"><strong>{s.name}</strong><p className="text-muted">{s.category}</p></div><Badge>{s.status}</Badge></div>)}</div></section></div></>}
    <div className="grid gap-4 lg:grid-cols-2"><section className={`${panel} p-4`}><CardHead name="Clinical attention" description="Review and follow-up queue"/><div className="mt-3 divide-y divide-line">{data.tasks.filter(t=>ids.has(t.patient)).map(t=><button onClick={()=>go(t.id==='T-1003'?'/home-programmes/adherence':'/assessments')} key={t.id} className="flex min-h-13 w-full items-center justify-between gap-2 text-left hover:text-brand"><span className="font-semibold">{t.name}</span><Badge>{t.status}</Badge></button>)}</div></section>
    <section className={`${panel} p-4`}><CardHead name="Active rehabilitation programmes" description={`${prog.length} active at this branch`} action={<Button kind="quiet" onClick={()=>go('/rehabilitation/programmes')}>View programmes</Button>}/><div className="mt-3 space-y-2">{prog.slice(0,3).map(p=><button key={p.id} onClick={()=>go(`/rehabilitation/programmes/${p.id}`)} className="flex min-h-11 w-full items-center gap-3 text-left hover:text-brand"><span className="flex-1 font-semibold">{patients.find(x=>x.id===p.patient)?.name}</span><progress aria-label="Programme sessions complete" className="h-2 max-w-[35%] accent-teal-600" value={p.done??0} max={p.target??1}/><span>{p.done}/{p.target}</span></button>)}</div></section>
    <section className={`${panel} p-4`}><CardHead name="Home exercise adherence" description={`${done} of ${assigned} assigned activities marked complete`} action={<Button kind="quiet" onClick={()=>go('/home-programmes/adherence')}>View adherence</Button>}/><progress aria-label="Home exercise adherence" className="mt-4 h-2 w-full accent-teal-600" value={done} max={assigned||1}/></section>
    <section className={`${panel} p-4`}><CardHead name="Recent clinical activity"/>{data.timeline.filter(t=>ids.has(t.patient)).slice(0,4).map(t=><p key={t.id} className="mt-2">{t.name} · {pretty(t.date)}</p>)}{!data.timeline.some(t=>ids.has(t.patient))&&<p className="mt-2 text-muted">Workflow updates will appear here as you use the demo.</p>}</section></div>
  </>
}
