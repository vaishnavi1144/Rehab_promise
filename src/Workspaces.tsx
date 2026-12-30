import {useState} from 'react'
import type {View} from './Care'
import {day,pretty,roles,uid} from './demo'
import {AppointmentTable} from './Dashboard'
import {Badge,Button,CardHead,Empty,Field,formValues,Heading,IconButton,input,panel} from './ui'

type Entry = {key:string;exercise:string;sets:string;repetitions:string;note:string}
export function Routines({data,setData,path,go,notify}:View) {
  const storage='/exercises/routines'
  const id=path.split('/')[3]
  const rows=data.misc[storage]??[]
  const selected=rows.find(x=>x.id===id)
  const [entries,setEntries]=useState<Entry[]>(()=>{try{return selected?JSON.parse(selected.detail):[]}catch{return []}})
  const [query,setQuery]=useState('')
  const [active,setActive]=useState<string|null>(entries[0]?.key??null)
  const [message,setMessage]=useState('')
  const activeEntry=entries.find(x=>x.key===active)
  function shift(from:number,to:number){
    if(from===to||to<0||to>=entries.length||from<0)return
    setEntries(list=>{const copy=[...list], [item]=copy.splice(from,1);copy.splice(to,0,item);return copy})
  }
  if(!id)return <><Heading name="Exercise routines" description="Build reusable, therapist-reviewed exercise sequences." actions={<Button onClick={()=>go(`${storage}/new`)} kind="primary" icon="Plus">New routine</Button>}/><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{rows.map(r=><section key={r.id} className={`${panel} border-t-2 border-t-care p-4`}><CardHead name={r.name} description={`${r.category} exercises`} action={<Badge>{r.status}</Badge>}/><div className="mt-3"><Button onClick={()=>go(`${storage}/${r.id}`)}>Edit routine</Button></div></section>)}</div>{!rows.length&&<section className={panel}><Empty name="No routines saved" description="Start with the shared exercise library and save a reusable sequence."/></section>}</>
  if(id!=='new'&&!selected)return <><Heading name="Routine not found" description="This routine may have been removed or the link is incorrect."/><Button onClick={()=>go(storage)}>Back to routines</Button></>
  return <><Heading name={selected?.name??'Build exercise routine'} description="Add an exercise, arrange its order, and set therapist-defined instructions." actions={<Button onClick={()=>go(storage)}>All routines</Button>}/>
  <form onSubmit={e=>{const f=formValues(e);if(!entries.length){setMessage('Add at least one exercise before saving.');return}const key=selected?.id??uid('ROU');setData(d=>({...d,misc:{...d.misc,[storage]:[{id:key,name:f['Routine name'],category:String(entries.length),detail:JSON.stringify(entries),status:'Template'},...rows.filter(r=>r.id!==key)]}}));notify('Routine template saved');go(`${storage}/${key}`)}} className="grid gap-4">
    <div className={`${panel} flex flex-wrap items-end justify-between gap-3 p-4`}><div className="w-full max-w-sm"><Field label="Routine name" initial={selected?.name} required/></div><Button type="submit" icon="Check" kind="primary">Save template</Button></div>
    {message&&<p role="alert" className="rounded-lg bg-amber-50 p-3 text-amber-900">{message}</p>}
    <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)]">
      <section className={`${panel} p-4`}><CardHead name="Exercise library" description="Choose exercises from the shared catalogue."/><input aria-label="Search exercises" className={`${input} my-3`} placeholder="Search exercises" value={query} onChange={e=>setQuery(e.target.value)}/><div className="grid max-h-72 gap-1 overflow-auto">{data.exercises.filter(e=>e.name.toLowerCase().includes(query.toLowerCase())).map(e=><Button key={e.id} icon="Plus" onClick={()=>{const key=uid('ITEM');setEntries([...entries,{key,exercise:e.id,sets:'',repetitions:'',note:''}]);setActive(key);setMessage('')}}>{e.name}</Button>)}</div></section>
      <section className={`${panel} p-4`}><CardHead name="Routine sequence" description="Drag to reorder or use the move buttons."/><div className="mt-3 grid gap-2">{entries.map((e,index)=><div key={e.key} draggable onDragStart={event=>event.dataTransfer.setData('text/plain',e.key)} onDragOver={event=>event.preventDefault()} onDrop={event=>{event.preventDefault();shift(entries.findIndex(x=>x.key===event.dataTransfer.getData('text/plain')),index)}} className={`flex flex-wrap items-center gap-1 rounded-lg border p-1 ${e.key===active?'border-blue-300 bg-blue-50':'border-line'}`}><button type="button" aria-pressed={e.key===active} className="min-h-11 flex-1 px-2 text-left font-semibold" onClick={()=>setActive(e.key)}>{index+1}. {data.exercises.find(x=>x.id===e.exercise)?.name??e.exercise}</button><div className="flex flex-wrap"><IconButton name="ArrowUp" label={`Move exercise ${index+1} up`} onClick={()=>shift(index,index-1)}/><IconButton name="ArrowDown" label={`Move exercise ${index+1} down`} onClick={()=>shift(index,index+1)}/><IconButton name="Plus" label={`Duplicate exercise ${index+1}`} onClick={()=>{const copy={...e,key:uid('ITEM')};setEntries([...entries.slice(0,index+1),copy,...entries.slice(index+1)]);setActive(copy.key)}}/><IconButton name="Trash2" label={`Remove exercise ${index+1}`} onClick={()=>{setEntries(entries.filter(x=>x.key!==e.key));if(active===e.key)setActive(null)}}/></div></div>)}</div>{!entries.length&&<Empty name="Start your sequence" description="Choose an exercise from the library."/>}</section>
      <section className={`${panel} p-4`}><CardHead name="Exercise settings" description="No treatment values are suggested automatically."/>{activeEntry?<div className="mt-3 grid gap-3">{(['sets','repetitions','note'] as const).map(k=><label className="grid gap-1.5 text-sm font-semibold" key={k}>{k[0].toUpperCase()+k.slice(1)}<input className={input} value={activeEntry[k]} onChange={e=>setEntries(entries.map(x=>x.key===active?{...x,[k]:e.target.value}:x))}/></label>)}</div>:<Empty name="Select an exercise" description="Its configuration will appear here."/>}</section>
    </div>
  </form></>
}
export function RoomCalendar({data,path,branch,go}:View){
  const [date,setDate]=useState(day())
  const [room,setRoom]=useState('All rooms')
  const rows=data.appointments.filter(a=>a.branch===branch&&a.date===date&&(room==='All rooms'||a.room===room)&&!['Cancelled','No-show','Waitlisted'].includes(a.status))
  return <><Heading name="Room calendar" description={`Reservations are linked to the same appointment records · ${branch}`} actions={<Button onClick={()=>go('/appointments/new')} kind="primary" icon="Plus">Reserve a room</Button>}/><section className={panel}><div className="flex flex-wrap gap-2 border-b border-line p-4"><input className={`${input} !w-auto`} aria-label="Reservation date" type="date" value={date} onChange={e=>setDate(e.target.value||day())}/><select aria-label="Filter room" className={`${input} !w-auto`} value={room} onChange={e=>setRoom(e.target.value)}>{['All rooms','Room 1','Room 2','Room 3','Room 4'].map(r=><option key={r}>{r}</option>)}</select><span className="self-center text-muted">{pretty(date)} · {rows.length} reservations</span></div><AppointmentTable rows={rows} data={data} go={go}/></section></>
}
export function Permissions({can}:{can:(role:string,path:string)=>boolean}){
  const areas=[['Patients','/patients'],['Scheduling','/appointments'],['Clinical','/assessments'],['Billing','/billing'],['Inventory','/inventory'],['Equipment','/equipment'],['Administration','/organisation'],['Portal','/portal/home']]
  return <><Heading name="Demo permissions matrix" description="Read-only view of the navigation rules used in this prototype. A production backend must enforce permissions independently."/><section className={`${panel} overflow-x-auto`}><table className="w-full min-w-[790px] text-left"><thead className="bg-blue-50"><tr><th className="p-3">Role</th>{areas.map(([label])=><th className="p-3" scope="col" key={label}>{label}</th>)}</tr></thead><tbody className="divide-y divide-line">{roles.map(r=><tr key={r}><th scope="row" className="p-3 font-semibold">{r}</th>{areas.map(([label,path])=><td className="p-3" key={label}>{can(r,path)?<span className="font-semibold text-teal-800">Allowed</span>:<span className="text-muted">—</span>}</td>)}</tr>)}</tbody></table></section></>
}
