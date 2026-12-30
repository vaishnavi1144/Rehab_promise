import {useState,type ReactNode} from 'react'
import {AppointmentForm,type BookingSlot,type View} from './Care'
import {bookingRoster,canEditBooking,conflict,day,flow,pretty,sessionAssignment,therapists,visitMinutes,type Appointment,type Patient} from './demo'
import {Avatar,Badge,Button,CardHead,Dialog,Empty,Field,formValues,Heading,Icon,IconButton,input,panel,Tabs} from './ui'

const iso=(date:Date)=>date.toISOString().slice(0,10)
const shift=(value:string,days:number)=>iso(new Date(Date.parse(`${value}T12:00:00Z`)+days*86400000))
const label=(value:string,options:Intl.DateTimeFormatOptions)=>new Date(`${value}T12:00:00Z`).toLocaleDateString('en-IN',{...options,timeZone:'UTC'})
const time=(value:string)=>{
  const [h,m]=value.split(':').map(Number)
  return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`
}
const viewTabs=['Schedule','Calendar','Therapist queue','Recurring','Waitlist','Cancellations']
const viewPaths=['/appointments','/appointments/calendar','/appointments/queue','/appointments/recurring','/appointments/waitlist','/appointments/cancellations']
const queueStatuses=['Checked in','Waiting','In session']
const inactive=['Completed','Cancelled','No-show']
const colors:Record<string,string>={Physiotherapy:'border-l-blue-500 bg-blue-50','Initial assessment':'border-l-violet-500 bg-violet-50',Rehabilitation:'border-l-teal-500 bg-teal-50','Follow-up':'border-l-amber-500 bg-amber-50','Tele-Rehab':'border-l-sky-500 bg-sky-50'}

function PatientCard({a,p,open,compact=false,groupSize}:{a:Appointment;p?:Patient;open:()=>void;compact?:boolean;groupSize:number}) {
  return <button type="button" aria-label={`Open assignment for ${p?.name??a.patient}, ${time(a.time)}`} onClick={open} className={`group grid w-full min-w-0 items-center gap-2 border border-line border-l-4 ${colors[a.type]??'border-l-slate-400 bg-slate-50'} p-2.5 text-left transition hover:border-blue-400 hover:shadow-sm ${compact?'':'sm:grid-cols-[5.1rem_minmax(0,1fr)_auto]'}`}>
    <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0 sm:block"><strong className="block tabular-nums text-ink">{time(a.time)}</strong><span className="text-muted">{a.duration} min</span></div>
    <div className="flex min-w-0 items-center gap-2.5"><Avatar name={p?.name??a.patient}/><div className="min-w-0"><span className="block break-words font-bold group-hover:text-brand">{p?.name??a.patient}</span><span className="block break-words text-sm text-muted">{a.type} · {a.therapist} · {a.room}</span>{groupSize>1&&<span className="mt-1 inline-flex items-center gap-1 bg-teal-100 px-1.5 py-0.5 text-xs font-semibold text-teal-900"><Icon name="UsersRound" size={13}/> Group · {groupSize} patients</span>}</div></div>
    <div className="flex items-center justify-between gap-2 sm:justify-end"><Badge>{a.status}</Badge><Icon name="ChevronRight" size={16} className="shrink-0 text-brand"/></div>
  </button>
}

function TreeBranch({icon,title,caption,children}:{icon:string;title:string;caption:string;children:ReactNode}) {
  return <li className="relative before:absolute before:top-5 before:-left-4 before:w-4 before:border-t before:border-blue-200"><details open className="group border border-line bg-white">
    <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 p-2 font-semibold hover:bg-blue-50 [&::-webkit-details-marker]:hidden"><span className="grid size-8 shrink-0 place-items-center bg-blue-50 text-brand"><Icon name={icon} size={17}/></span><span className="min-w-0 flex-1">{title}<span className="block break-words font-normal text-muted">{caption}</span></span><Icon name="ChevronDown" size={16} className="shrink-0 text-muted transition group-open:rotate-180"/></summary>
    <div className="border-t border-line p-3">{children}</div>
  </details></li>
}

function AssignmentTree({v,a,onEdit,onPatient}:{v:View;a:Appointment;onEdit:()=>void;onPatient:(other:Appointment)=>void}) {
  const {data,setData,go,notify}=v
  const p=data.patients.find(x=>x.id===a.patient)
  const linked=data.sessions.find(s=>s.appointment===a.id&&s.patient===a.patient)
  const plan=linked?.plan?data.plans.find(x=>x.id===linked.plan&&x.patient===a.patient):undefined
  const plans=data.plans.filter(x=>x.patient===a.patient&&['Approved','Active'].includes(x.status))
  const options=data.sessions.filter(s=>s.patient===a.patient&&!s.appointment&&!s.signed&&['Draft','Scheduled'].includes(s.status))
  const next=flow[flow.indexOf(a.status)+1]
  const assignable=flow.slice(0,-1).includes(a.status)
  const editable=!inactive.includes(a.status)&&a.status!=='In session'
  const canEdit=canEditBooking(data,a)
  const roster=bookingRoster(data,a)
  const [error,setError]=useState('')
  const [assigning,setAssigning]=useState(false)
  const update=(status:string)=>{
    setError('')
    setData(d=>({...d,appointments:d.appointments.map(x=>x.id===a.id?{...x,status}:x)}))
    notify(`Appointment ${status.toLowerCase()}`)
  }
  return <div className="grid gap-4">
    <div className="flex flex-wrap items-center gap-3 border border-blue-200 bg-blue-50 p-3"><Avatar name={p?.name??a.patient}/><div className="min-w-0 flex-1"><h2 className="break-words text-lg font-bold">{p?.name??a.patient}</h2><p className="text-muted">{a.patient}{p?.category?` · ${p.category}`:''}</p></div><Badge>{a.status}</Badge></div>
    <ul aria-label="Patient assignment tree" className="ml-3 grid gap-3 border-l border-blue-200 pl-4">
      <TreeBranch icon="CalendarDays" title="Appointment" caption={`${a.type} · ${a.id}`}>
        <div className="flex flex-wrap items-center justify-between gap-2"><p><strong>{pretty(a.date)} · {time(a.time)}</strong><span className="block text-muted">{a.duration} min · {a.branch}</span></p>{canEdit&&<Button icon="Pencil" onClick={onEdit}>Edit time & booking</Button>}</div>
      </TreeBranch>
      {(roster.length>1||canEdit&&a.status!=='Waitlisted')&&<TreeBranch icon="UsersRound" title="Session roster" caption={`${roster.length} ${roster.length===1?'patient':'patients'} · shared time slot`}>
        <ul className="divide-y divide-line border-l border-teal-200 pl-2">{roster.map(other=>{const patient=data.patients.find(p=>p.id===other.patient);return <li className="flex flex-wrap items-center justify-between gap-1 py-1" key={other.id}>{other.id===a.id?<span className="px-2 py-2 font-semibold">{patient?.name??other.patient} <span className="text-sm font-normal text-muted">· Viewing</span></span>:<Button kind="quiet" icon="ArrowRight" onClick={()=>onPatient(other)}>{patient?.name??other.patient}</Button>}<Badge>{other.status}</Badge></li>})}</ul>
        {canEdit&&a.status!=='Waitlisted'&&<div className="mt-2"><Button icon="UserRoundPlus" onClick={onEdit}>Add patients to this session</Button></div>}
      </TreeBranch>}
      <TreeBranch icon="UsersRound" title="Care team & resources" caption={a.therapist}>
        <dl className="grid gap-2 border-l border-line pl-3 sm:grid-cols-2"><div><dt className="text-muted">Treatment room</dt><dd className="font-semibold">{a.room}</dd></div><div><dt className="text-muted">Equipment</dt><dd className="font-semibold">{a.equipment||'None requested'}</dd></div></dl>
      </TreeBranch>
      <TreeBranch icon="Stethoscope" title="Therapy session" caption={linked?`${linked.id} · ${linked.status}`:'No session linked'}>
        {linked?<div className="grid gap-2 border-l border-teal-200 pl-3"><p><strong>Treatment plan</strong><span className="block text-muted">{plan?`${plan.name} · ${plan.id}`:'No treatment plan linked to this session.'}</span></p><div className="flex flex-wrap gap-2"><Button kind="primary" icon="ArrowRight" onClick={()=>go(`/sessions/${linked.id}/workspace`)}>Open session</Button>{plan&&<Button onClick={()=>go(`/physiotherapy/plans/${plan.id}`)}>View plan</Button>}</div></div>:!assignable?<p className="text-muted">Confirm a waitlist request before assigning a session. Closed appointments cannot be assigned.</p>:!plans.length?<div className="grid gap-2"><p className="text-muted">An approved treatment plan for this patient is required for session assignment.</p><div><Button onClick={()=>go(`/physiotherapy/plans/new?patient=${a.patient}`)}>Create treatment plan</Button></div></div>:assigning?<form className="grid gap-3 border-l border-teal-200 pl-3" onSubmit={e=>{
          const f=formValues(e)
          const result=sessionAssignment(data,a.id,f['Treatment plan'].split(' · ')[0],f.Session==='Create a new session'?undefined:f.Session.split(' · ')[0])
          if('error' in result){setError(result.error);return}
          const session=result.session
          setData(d=>d.sessions.some(s=>s.appointment===a.id)?d:{...d,sessions:[...d.sessions.filter(s=>s.id!==session.id),session]})
          setAssigning(false);setError('');notify('Patient assigned to therapy session')
        }}><Field label="Treatment plan" options={plans.map(x=>`${x.id} · ${x.name}`)} required/><Field label="Session" options={['Create a new session',...options.map(x=>`${x.id} · ${x.name} (${pretty(x.date)})`)]}/><div className="flex flex-wrap gap-2"><Button kind="primary" type="submit">Save assignment</Button><Button onClick={()=>{setAssigning(false);setError('')}}>Cancel assignment</Button></div></form>:<Button kind="primary" icon="Plus" onClick={()=>setAssigning(true)}>Assign to session</Button>}
      </TreeBranch>
    </ul>
    {error&&<p role="alert" className="bg-red-50 p-3 text-red-800">{error}</p>}
    <div className="flex flex-wrap gap-2 border-t border-line pt-3">
      {a.status==='Waitlisted'&&<Button kind="primary" onClick={()=>{if(conflict(data,{...a,status:'Scheduled'})){setError('This slot is still occupied. Edit the booking to select another time.');return}update('Scheduled')}}>Book requested slot</Button>}
      {assignable&&next!=='Completed'&&<Button kind="primary" onClick={()=>update(next)}>{next==='Checked in'?'Check in':next==='Confirmed'?'Confirm appointment':`Mark ${next.toLowerCase()}`}</Button>}
      <Button icon="UserRound" onClick={()=>go(`/patients/${a.patient}`)}>Patient profile</Button>
      {editable&&<Button onClick={()=>{if(window.confirm('Cancel this patient’s appointment? Other patients in the session will stay booked.'))update('Cancelled')}}>Cancel appointment</Button>}
      {editable&&a.status!=='Waitlisted'&&<Button onClick={()=>{if(window.confirm('Mark this appointment as a no-show?'))update('No-show')}}>Mark no-show</Button>}
    </div>
  </div>
}

function AppointmentCrumbs({go,current,patient}:{go:View['go'];current?:string;patient?:Patient}) {
  const links=patient?[['Dashboard','/dashboard'],['Patients','/patients'],[patient.name,`/patients/${patient.id}`]]:[['Dashboard','/dashboard'],...(current?[['Appointments','/appointments']]:[])]
  return <nav aria-label="Appointment breadcrumbs" className="mb-3"><ol className="flex flex-wrap items-center gap-x-1.5 text-sm"><li className="mr-1"><button type="button" aria-label={`Back to ${links.at(-1)?.[0]}`} className="grid size-11 place-items-center border border-line bg-white text-brand hover:bg-blue-50" onClick={()=>go(links.at(-1)?.[1]??'/dashboard')}><Icon name="ChevronLeft" size={17}/></button></li>{links.map(([name,path])=><li key={path} className="flex items-center gap-1.5"><a className="flex min-h-11 items-center font-semibold text-brand hover:underline" href={path} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();go(path)}}>{name}</a><Icon name="ChevronRight" size={13} className="text-muted"/></li>)}<li aria-current="page" className="font-semibold">{current??'Appointments'}</li></ol></nav>
}

function MonthPicker({value,onChange,rows}:{value:string;onChange:(date:string)=>void;rows:Appointment[]}) {
  const start=`${value.slice(0,7)}-01`
  const first=new Date(`${start}T12:00:00Z`)
  const lead=(first.getUTCDay()+6)%7
  const move=(n:number)=>onChange(iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+n,1,12))))
  return <section className={`${panel} p-3`}>
    <div className="flex items-center justify-between gap-1"><IconButton name="ChevronLeft" label="Previous month" onClick={()=>move(-1)}/><h2 className="font-bold">{label(value,{month:'long',year:'numeric'})}</h2><IconButton name="ChevronRight" label="Next month" onClick={()=>move(1)}/></div>
    <div className="grid grid-cols-7 text-center">{['M','T','W','T','F','S','S'].map((d,i)=><span key={i} aria-hidden="true" className="py-1 text-xs font-semibold text-muted">{d}</span>)}
      {Array.from({length:42},(_,i)=>shift(start,i-lead)).map(d=><button type="button" key={d} aria-label={pretty(d)} aria-pressed={d===value} className={`relative min-h-11 min-w-0 text-sm tabular-nums ${d===value?'bg-brand font-bold text-white':d===day()?'bg-blue-50 font-bold text-brand':d.slice(0,7)===value.slice(0,7)?'text-ink hover:bg-blue-50':'text-muted hover:bg-blue-50'}`} onClick={()=>onChange(d)}>{Number(d.slice(-2))}{rows.some(a=>a.date===d)&&<span aria-hidden="true" className={`absolute bottom-1 left-1/2 size-1 -translate-x-1/2 ${d===value?'bg-white':'bg-care'}`}/>}</button>)}
    </div>
  </section>
}

export default function Appointments(v:View) {
  const {path,data,branch,go}=v
  const route=path.split('/')[2]??'list'
  const params=new URLSearchParams(window.location.search)
  const detail=data.appointments.find(a=>a.id===route)
  const [date,setDate]=useState(day)
  const [period,setPeriod]=useState('Selected day')
  const [mode,setMode]=useState('Week')
  const [search,setSearch]=useState('')
  const [status,setStatus]=useState('All statuses')
  const [provider,setProvider]=useState('All therapists')
  const [modal,setModal]=useState<{kind:'book'|'assignment'|'edit';id?:string;preset?:BookingSlot}|null>(null)
  const calendar=route==='calendar'
  const queue=route==='queue'
  const bookings=data.appointments.filter(a=>a.branch===branch).sort((a,b)=>`${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
  const scheduled=bookings.filter(a=>!['Waitlisted','Cancelled','No-show','Rescheduled'].includes(a.status))
  const todayRows=scheduled.filter(a=>a.date===date)
  const arrivals=todayRows.filter(a=>queueStatuses.includes(a.status))
  const getPatient=(a:Appointment)=>data.patients.find(p=>p.id===a.patient)
  const rows=bookings.filter(a=>{
    const p=getPatient(a)
    if(search.trim()&&!`${p?.name??''} ${a.patient} ${a.id} ${a.type}`.toLowerCase().includes(search.trim().toLowerCase()))return false
    if(status!=='All statuses'&&status!==a.status||provider!=='All therapists'&&provider!==a.therapist)return false
    if(queue)return queueStatuses.includes(a.status)
    if(route==='recurring')return Boolean(a.series)
    if(route==='waitlist')return a.status==='Waitlisted'
    if(route==='cancellations')return ['Cancelled','No-show'].includes(a.status)
    if(!scheduled.includes(a))return false
    if(calendar)return true
    return period==='All dates'||(period==='Upcoming'?a.date>=date:a.date===date)
  })
  const request=route==='waitlist'?'Waitlist':route==='recurring'?'Weekly series':params.get('kind')??'Single'
  const book=(preset?:BookingSlot)=>setModal({kind:'book',preset:{date,...preset}})
  const open=(a:Appointment)=>setModal({kind:'assignment',id:a.id})
  const modalAppointment=data.appointments.find(a=>a.id===modal?.id)
  const dismiss=()=>setModal(modal?.kind==='edit'&&modalAppointment&&!detail?{kind:'assignment',id:modalAppointment.id}:null)
  const booking=(a:Appointment)=>{setDate(a.date);setModal(detail?null:{kind:'assignment',id:a.id})}
  const modalUI=modal&&(modal.kind==='assignment'&&modalAppointment?<Dialog key="assignment" name="Patient assignment" onClose={dismiss}><div className="mb-3"><Button icon="ChevronLeft" onClick={dismiss}>Back to schedule</Button></div><AssignmentTree key={modalAppointment.id} v={v} a={modalAppointment} onPatient={open} onEdit={()=>setModal({kind:'edit',id:modalAppointment.id})}/></Dialog>:modal.kind!=='assignment'?<Dialog key={modal.kind} name={modal.kind==='edit'?'Edit time & session roster':'Book a 45-minute session'} onClose={dismiss} drawer><p className="mb-3 text-sm text-muted">Appointments <span aria-hidden="true">›</span> {modal.kind==='edit'?'Patient assignment › Edit session':'New session'}</p><AppointmentForm {...v} appointment={modal.kind==='edit'?modalAppointment:undefined} request={request} preset={modal.preset} onCancel={dismiss} onSaved={booking}/></Dialog>:null)
  const card=(a:Appointment,compact=false)=><PatientCard key={a.id} a={a} p={getPatient(a)} open={()=>open(a)} compact={compact} groupSize={bookingRoster(data,a).filter(x=>!['Cancelled','No-show'].includes(x.status)).length}/>
  const weekStart=shift(date,-((new Date(`${date}T12:00:00Z`).getUTCDay()+6)%7))
  const week=Array.from({length:7},(_,i)=>shift(weekStart,i))
  const monthStart=`${date.slice(0,7)}-01`
  const monthFirst=new Date(`${monthStart}T12:00:00Z`)
  const monthDates=Array.from({length:42},(_,i)=>shift(monthStart,i-((monthFirst.getUTCDay()+6)%7)))
  const slotTherapist=provider==='All therapists'?therapists[0]:provider
  const slots=['09:00','10:00','11:30','14:00','15:00','16:30'].flatMap(t=>{
    const room=['Room 1','Room 2','Room 3','Room 4'].find(room=>!conflict(data,{id:'',patient:'',therapist:slotTherapist,branch,date,time:t,duration:visitMinutes,type:'Physiotherapy',room,equipment:'',status:'Scheduled'}))
    return room?[{time:t,room}]:[]
  })
  if(route==='new'){
    const patient=data.patients.find(p=>p.id===params.get('patient'))
    const back=()=>go(patient?`/patients/${patient.id}`:'/appointments')
    return <><AppointmentCrumbs go={go} current="New session" patient={patient}/><Heading name="Book a 45-minute session" description="Choose one or more patients, then set the start time and care team."/><div className={`${panel} max-w-2xl p-4 sm:p-5`}><AppointmentForm {...v} patient={patient} request={request} onCancel={back}/></div></>
  }
  if(detail)return <><AppointmentCrumbs go={go} current="Appointment details"/><Heading name="Appointment details" description={`${detail.id} · ${pretty(detail.date)} at ${time(detail.time)}`}/><section className={`${panel} max-w-3xl border-t-4 border-t-brand p-4 sm:p-5`}><AssignmentTree key={detail.id} v={v} a={detail} onPatient={other=>go(`/appointments/${other.id}`)} onEdit={()=>setModal({kind:'edit',id:detail.id})}/></section>{modalUI}</>
  if(!['list','calendar','queue','recurring','waitlist','cancellations'].includes(route))return <><Heading name="Appointment not found" description="This appointment may no longer be available."/><Button onClick={()=>go('/appointments')}>Back to schedule</Button></>
  const current=viewTabs[viewPaths.indexOf(path)]??'Schedule'
  const metrics=[['Booked visits',todayRows.length,'CalendarDays','bg-blue-100 text-brand'],['Arrived / in care',arrivals.length,'UsersRound','bg-teal-100 text-teal-800'],['Completed',todayRows.filter(a=>a.status==='Completed').length,'CircleCheck','bg-emerald-100 text-emerald-800'],['Waitlist requests',bookings.filter(a=>a.status==='Waitlisted').length,'CalendarClock','bg-amber-100 text-amber-900']] as const
  return <>
    <AppointmentCrumbs go={go} current={current==='Schedule'?undefined:current}/>
    <Heading name={current==='Schedule'?'Appointments':current==='Calendar'?'Appointment calendar':current} description="Schedule 45-minute visits, add patients to shared slots, and manage arrivals." actions={<Button kind="primary" icon="Plus" onClick={()=>book()}>{route==='waitlist'?'Add waitlist request':route==='recurring'?'Book recurring visits':'Book session'}</Button>}/>
    <div className="mb-4 grid grid-cols-2 gap-2 lg:grid-cols-4">{metrics.map(([name,count,icon,tone])=><div key={name} className={`${panel} flex flex-wrap items-center gap-2.5 p-3`}><span className={`grid size-9 shrink-0 place-items-center ${tone}`}><Icon name={icon} size={17}/></span><div><strong className="block text-xl leading-tight tabular-nums">{count}</strong><span className="text-sm text-muted">{name}</span></div></div>)}</div>
    <div className={`${panel} mb-4 px-2 sm:px-4`}><Tabs items={viewTabs} active={current} select={s=>go(viewPaths[viewTabs.indexOf(s)])}/></div>
    <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_18rem]">
      <section className={panel}>
        <div className="grid gap-3 border-b border-line p-3 sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="text-lg font-bold">{route==='list'||calendar?label(date,{weekday:'long',day:'numeric',month:'long'}):current}</h2><p className="text-sm text-muted">{branch} · {calendar?'Select a patient card to open its assignment tree.':`${rows.length} ${rows.length===1?'visit':'visits'} displayed`}</p></div><div className="flex items-center gap-1"><IconButton name="ChevronLeft" label="Previous day" onClick={()=>setDate(shift(date,calendar&&mode==='Week'?-7:-1))}/><Button onClick={()=>{setDate(day());setPeriod('Selected day')}}>Today</Button><IconButton name="ChevronRight" label="Next day" onClick={()=>setDate(shift(date,calendar&&mode==='Week'?7:1))}/></div></div>
          {(route==='list'||calendar)&&<div className="grid grid-cols-4 gap-1 sm:grid-cols-7">{week.map(d=><button type="button" onClick={()=>{setDate(d);setPeriod('Selected day')}} aria-pressed={date===d} key={d} className={`grid min-h-12 place-content-center border px-1 text-center ${date===d?'border-brand bg-blue-50 text-brand':'border-line text-muted hover:bg-slate-50'}`}><span className="text-xs font-semibold">{label(d,{weekday:'short'})}</span><strong className="text-base tabular-nums">{Number(d.slice(-2))}</strong></button>)}</div>}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,1fr))]">
            <label className="relative flex min-w-0 items-center"><Icon name="Search" size={17} className="pointer-events-none absolute left-3 text-muted"/><input aria-label="Search appointments" placeholder="Patient name or ID" value={search} onChange={e=>setSearch(e.target.value)} className={`${input} !pl-9`}/></label>
            <select aria-label="Filter by therapist" className={input} value={provider} onChange={e=>setProvider(e.target.value)}>{['All therapists',...therapists].map(x=><option key={x}>{x}</option>)}</select>
            <select aria-label="Filter by status" className={input} value={status} onChange={e=>setStatus(e.target.value)}>{['All statuses',...(queue?queueStatuses:route==='waitlist'?['Waitlisted']:route==='cancellations'?['Cancelled','No-show']:route==='recurring'?[...flow,'Cancelled','No-show']:flow)].map(x=><option key={x}>{x}</option>)}</select>
            {calendar?<select aria-label="Calendar view" className={input} value={mode} onChange={e=>setMode(e.target.value)}>{['Day','Week','Month','Therapists'].map(x=><option key={x}>{x}</option>)}</select>:route==='list'?<select aria-label="Appointment date range" className={input} value={period} onChange={e=>setPeriod(e.target.value)}>{['Selected day','Upcoming','All dates'].map(x=><option key={x}>{x}</option>)}</select>:<Button onClick={()=>{setSearch('');setProvider('All therapists');setStatus('All statuses')}}>Clear filters</Button>}
          </div>
        </div>
        <div className="p-3 sm:p-4">
          {calendar&&mode==='Week'?<div className="grid gap-2 md:grid-cols-2 2xl:grid-cols-7">{week.map(d=><section className={`min-w-0 border p-2 ${date===d?'border-blue-300 bg-blue-50/40':'border-line bg-slate-50'}`} key={d}><div className="flex items-center justify-between gap-1"><h3 className="font-bold">{label(d,{weekday:'short',day:'numeric'})}</h3><IconButton name="Plus" label={`Book appointment for ${pretty(d)}`} onClick={()=>book({date:d})}/></div><div className="grid gap-2">{rows.filter(a=>a.date===d).map(a=>card(a,true))}</div>{!rows.some(a=>a.date===d)&&<p className="px-1 pb-2 text-muted">No visits</p>}</section>)}</div>:
          calendar&&mode==='Month'?<><div className="grid grid-cols-7 gap-1">{monthDates.map(d=>{const total=rows.filter(a=>a.date===d).length;return <button type="button" key={d} aria-label={`${pretty(d)}, ${total} appointments`} aria-pressed={date===d} onClick={()=>setDate(d)} className={`min-h-12 border text-sm ${date===d?'border-brand bg-blue-50 font-bold text-brand':'border-line hover:bg-slate-50'}`}><span className="block">{Number(d.slice(-2))}</span>{total>0&&<span className="text-xs">{total}</span>}</button>})}</div><div className="mt-3 grid gap-2">{rows.filter(a=>a.date===date).map(a=>card(a))}</div></>:
          calendar&&mode==='Therapists'?<div className="grid gap-3 md:grid-cols-2">{(provider==='All therapists'?therapists:[provider]).map(t=><section className="border border-line p-2" key={t}><div className="flex items-center justify-between gap-2"><h3 className="font-bold">{t}</h3><IconButton name="Plus" label={`Book with ${t}`} onClick={()=>book({therapist:t})}/></div><div className="grid gap-2">{rows.filter(a=>a.date===date&&a.therapist===t).map(a=>card(a,true))}</div></section>)}</div>:
          <div className="grid gap-2">{rows.filter(a=>!calendar||a.date===date).map((a,i,all)=><div key={a.id}>{(period!=='Selected day'||queue||!['list','calendar'].includes(route))&&(!i||all[i-1].date!==a.date)&&<h3 className="my-2 text-sm font-bold text-muted">{pretty(a.date)}</h3>}{card(a)}</div>)}{!rows.some(a=>!calendar||a.date===date)&&<Empty name="No matching appointments" description="Try a different day or filter, or book a new visit."/>}</div>}
        </div>
      </section>
      <aside aria-label="Scheduling tools" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1"><section className={`${panel} border-t-4 border-t-care p-3`}><CardHead name="Quick booking" description={`Suggested ${visitMinutes}-minute slots · ${slotTherapist}`}/><div className="mt-3 grid grid-cols-2 gap-2">{slots.map(slot=><Button key={slot.time} icon="Plus" onClick={()=>book({...slot,therapist:slotTherapist})}>{time(slot.time)}</Button>)}</div>{!slots.length&&<p className="mt-2 text-muted">No suggested slots for this therapist. Change the therapist or date to see more.</p>}<p className="mt-3 text-sm text-muted">Pick a slot, add patients, and adjust the start time if needed. Availability is checked when you save.</p></section><MonthPicker value={date} onChange={d=>{setDate(d);setPeriod('Selected day')}} rows={scheduled}/></aside>
    </div>
    {modalUI}
  </>
}
