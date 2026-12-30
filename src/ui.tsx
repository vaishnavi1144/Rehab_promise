import {useEffect,useId,useRef,type ReactNode,type FormEvent} from 'react'
import { Activity, ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BadgeCheck, Bell, Boxes, Building2, CalendarClock, CalendarDays, CalendarPlus, ChartColumn, ChartNoAxesCombined, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown, Circle, CircleCheck, CircleDot, CircleHelp, ClipboardPlus, ContactRound, Download, Dumbbell, FileCheck2, FlaskConical, FolderOpen, HeartPulse, House, LayoutDashboard, ListChecks, LogOut, MapPin, Menu, MessageSquare, Mic, MicOff, MonitorCog, PanelLeftClose, PanelLeftOpen, Pencil, Play, Plus, Printer, Receipt, ScanLine, ScreenShare, Search, Settings, ShieldCheck, ShieldPlus, Square, Stethoscope, Target, Trash2, UserRound, UserRoundPlus, UsersRound, Video, VideoOff, Wallet, X } from 'lucide-react'
import type {LucideIcon} from 'lucide-react'
import {title} from './routes'

const icons:Record<string,LucideIcon> = { Activity, ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, BadgeCheck, Bell, Boxes, Building2, CalendarClock, CalendarDays, CalendarPlus, ChartColumn, ChartNoAxesCombined, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronsUpDown, Circle, CircleCheck, CircleDot, CircleHelp, ClipboardPlus, ContactRound, Download, Dumbbell, FileCheck2, FlaskConical, FolderOpen, HeartPulse, House, LayoutDashboard, ListChecks, LogOut, MapPin, Menu, MessageSquare, Mic, MicOff, MonitorCog, PanelLeftClose, PanelLeftOpen, Pencil, Play, Plus, Printer, Receipt, ScanLine, ScreenShare, Search, Settings, ShieldCheck, ShieldPlus, Square, Stethoscope, Target, Trash2, UserRound, UserRoundPlus, UsersRound, Video, VideoOff, Wallet, X }
export function Icon({name,size=19,className=''}:{name:string;size?:number;className?:string}) {
  const Component = icons[name] ?? CircleDot
  return <Component size={size} strokeWidth={1.8} className={className} aria-hidden="true"/>
}
export const input = 'min-h-11 min-w-0 max-w-full w-full rounded-lg border border-line bg-white px-3 text-ink placeholder:text-muted hover:border-slate-300'
export const panel = 'min-w-0 rounded-xl border border-line bg-white shadow-[0_1px_2px_#172b4d08]'
export function Button({children,icon,onClick,kind='secondary',type='button',disabled=false}:{children?:ReactNode;icon?:string;onClick?:()=>void;kind?:'secondary'|'primary'|'quiet'|'inverse';type?:'button'|'submit';disabled?:boolean}) {
  return <button type={type} onClick={onClick} disabled={disabled} className={`inline-flex min-h-11 max-w-full items-center justify-center gap-2 rounded-lg px-3.5 text-sm font-semibold transition-colors disabled:opacity-50 ${kind==='primary'?'bg-brand text-white hover:bg-brand-hover':kind==='quiet'?'text-brand hover:bg-blue-50':kind==='inverse'?'border border-white/40 bg-white/10 text-white hover:bg-white/20':'border border-line bg-white text-ink hover:bg-slate-50'}`}>{icon&&<Icon name={icon} size={16} className="shrink-0"/>}{typeof children==='string'?<span className="max-w-full text-balance">{children}</span>:children}</button>
}
export function IconButton({name,label,onClick,active=false}:{name:string;label:string;onClick:()=>void;active?:boolean}) {
  return <button type="button" title={label} aria-label={label} onClick={onClick} className={`grid size-11 shrink-0 place-items-center rounded-lg transition-colors ${active?'bg-blue-50 text-brand':'text-slate-600 hover:bg-slate-100'}`}><Icon name={name}/></button>
}
export function Badge({children}:{children:ReactNode}) {
  const value=String(children)
  const color=/cancel|high|reorder|denied|attention|unpaid|no-show/i.test(value)?'bg-red-50 text-red-800':/waiting|draft|review|pending|maintenance|due|partial/i.test(value)?'bg-amber-50 text-amber-900':/confirm|session|checked|scheduled/i.test(value)?'bg-blue-50 text-blue-800':/^(completed|active|approved|available|paid|in stock|signed|on track|granted)(\b|$)/i.test(value)?'bg-teal-50 text-teal-800':'bg-slate-100 text-slate-700'
  return <span className={`inline-flex items-center gap-1.5 rounded-none px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${color}`}><span className="size-1.5 rounded-full bg-current"/>{children}</span>
}
export function Avatar({name,index=0}:{name:string;index?:number}) {
  return <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-none text-xs font-bold ${['bg-blue-100 text-blue-800','bg-teal-100 text-teal-800','bg-violet-100 text-violet-800','bg-amber-100 text-amber-900'][index%4]}`}>{name.replace(/^Dr\. /,'').split(' ').slice(0,2).map(s=>s[0]).join('')}</span>
}
export function Brand({compact=false}:{compact?:boolean}) {
  return <div className="flex min-w-0 items-center gap-2.5"><span className="grid size-9 shrink-0 place-items-center rounded-none bg-brand text-white"><Icon name="Activity" size={24}/></span>{!compact&&<div className="whitespace-nowrap leading-tight"><div className="font-heading text-[19px] font-extrabold tracking-[-.055em]">RehabOne <span className="text-brand">AI</span></div><div className="mt-0.5 text-[12px] text-muted">Move better. Recover stronger.</div></div>}</div>
}
export function Heading({name,description,actions}:{name:string;description:string;actions?:ReactNode}) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><div className="min-w-0"><h1 className="text-[27px] font-bold leading-tight tracking-[-.045em]">{name}</h1><p className="mt-1.5 text-sm text-muted">{description}</p></div>{actions&&<div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}</div>
}
export function CardHead({name,description,action}:{name:string;description?:string;action?:ReactNode}) {
  return <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h2 className="text-base font-bold tracking-[-.025em]">{name}</h2>{description&&<p className="mt-1 text-sm text-muted">{description}</p>}</div>{action}</div>
}
export function Empty({name='No records to show',description='Try changing your filters or add a new record.'}:{name?:string;description?:string}) {
  return <div className="grid justify-items-center gap-2 px-4 py-12 text-center"><span className="grid size-11 place-items-center rounded-lg bg-blue-50 text-brand"><Icon name="FolderOpen"/></span><h3 className="font-bold">{name}</h3><p className="text-muted">{description}</p></div>
}
export function Dialog({name,children,onClose,drawer=false}:{name:string;children:ReactNode;onClose:()=>void;drawer?:boolean}) {
  const ref=useRef<HTMLDialogElement>(null)
  const label=useId()
  useEffect(()=>{
    const el=ref.current
    const opener=document.activeElement as HTMLElement|null
    el?.showModal()
    el?.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return()=>{el?.close();if(opener?.isConnected)opener.focus({preventScroll:true})}
  },[])
  return <dialog ref={ref} aria-labelledby={label} onCancel={e=>{e.preventDefault();onClose()}} className={`${drawer?'fixed inset-y-0 right-0 left-auto my-0 ml-auto h-dvh max-h-none rounded-l-2xl':'m-auto max-h-[90dvh] rounded-2xl'} w-[min(calc(100%-1rem),34rem)] max-w-full border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-slate-950/35`}>
    <div className="sticky top-0 z-10 flex items-center justify-between border-b border-blue-100 bg-blue-50 px-5 py-2"><h2 id={label} className="text-lg font-bold">{name}</h2><IconButton name="X" label="Close dialog" onClick={onClose}/></div><div className="p-5">{children}</div>
  </dialog>
}
export function Field({label,name=label,type='text',initial='',options,required=false,min,max,step,onChange}:{label:string;name?:string;type?:string;initial?:string|number;options?:string[];required?:boolean;min?:number;max?:number;step?:number|string;onChange?:(value:string)=>void}) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}{options?<select name={name} defaultValue={initial||options[0]} onChange={e=>onChange?.(e.target.value)} className={input} required={required}>{options.map(v=><option key={v} value={v}>{v||'Select an option'}</option>)}</select>:type==='textarea'?<textarea name={name} defaultValue={initial} required={required} className={`${input} min-h-24 py-2`}/>:<input name={name} type={type} defaultValue={initial} required={required} min={min} max={max} step={step} className={input}/>}</label>
}
export const formValues=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();return Object.fromEntries(new FormData(e.currentTarget)) as Record<string,string>}
export function download(name:string,rows:(string|number)[][]) {
  const csv=rows.map(row=>row.map(value=>{const s=String(value);return `"${(/^[=+\-@\t\r]/.test(s)?"'"+s:s).replace(/"/g,'""')}"`}).join(',')).join('\r\n')
  const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}))
  const a=document.createElement('a');a.href=url;a.download=`${name}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(url),500)
}
export function Tabs({items,active,select}:{items:string[];active:string;select:(s:string)=>void}) {
  return <div className="flex flex-wrap gap-x-3 border-b border-line">{items.map(x=><button key={x} aria-current={x===active?'page':undefined} onClick={()=>select(x)} className={`min-h-11 border-b-2 px-2 text-sm font-semibold ${x===active?'border-brand text-brand':'border-transparent text-muted hover:text-brand'}`}>{title(x)}</button>)}</div>
}
