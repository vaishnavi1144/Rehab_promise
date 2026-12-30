import {useEffect,useRef,useState,type CSSProperties,type ReactNode} from 'react'
import Dashboard from './Dashboard'
import Audit from './Audit'
import {AppointmentForm,Patients,type View} from './Care'
import Appointments from './Appointments'
import Clinical from './Clinical'
import {Billing,CatalogView,Motion,Recovery} from './Modules'
import {Auth,Portal} from './Entrances'
import {Permissions,RoomCalendar,Routines} from './Workspaces'
import {branches,day,load,pretty,roles,save,seed} from './demo'
import {groups,matchRoute,modules,title} from './routes'
import {Avatar,Badge,Brand,Button,CardHead,Dialog,Empty,Heading,Icon,IconButton,input,panel} from './ui'

const loc=()=>window.location.pathname+window.location.search
const read=(key:string,fallback:string)=>localStorage.getItem(`rehabone-${key}`)??fallback
const put=(key:string,value:string)=>localStorage.setItem(`rehabone-${key}`,value)
const authPath=(path:string)=>['/login','/register','/forgot-password','/reset-password','/verify'].includes(path)||path.startsWith('/onboarding')
const admin=(role:string)=>['Organisation administrator','Super administrator','Clinical director'].includes(role)
const sidebarPalette={
  '/dashboard':['#1458d4','#e5efff'],
  '/appointments':['#6540ad','#f0e9fc'],
  '/patients':['#08736a','#dff6f0'],
  '/dashboard/tasks':['#8c500b','#fff0d6'],
  '/assessments':['#0f6691','#e3f3fb'],
  '/physiotherapy':['#087856','#dff6e9'],
  '/rehabilitation':['#a33b53','#fce9ee'],
  '/sessions':['#4654a7','#e9edfd'],
  '/exercises':['#8c4c12','#fff0e0'],
  '/motion-lab':['#713c9c','#f2e7fa'],
  '/recovery':['#087387','#e1f5f8'],
  '/home-programmes':['#48671a','#edf4df'],
  '/tele-rehab':['#2256a1','#e7efff'],
  '/messages':['#923d78','#faeaf5'],
  '/follow-ups':['#9a4024','#ffede4'],
  '/billing':['#1d7039','#e5f5e8'],
  '/insurance':['#3b5889','#eaf0fa'],
  '/equipment':['#29616b','#e7f3f5'],
  '/inventory':['#785722','#f7efdc'],
  '/staff':['#844d4a','#f8ecea'],
  '/reports':['#563fa0','#eee9fc'],
  '/organisation':['#1c6a78','#e6f3f6'],
  '/security':['#42487d','#ebecf8'],
  '/settings':['#4b5f72','#ecf1f6'],
  help:['#146588','#e7f4fb'],
  logout:['#9f3645','#fcecef'],
  collapse:['#4b5f72','#ecf1f6'],
} as const satisfies Record<(typeof modules)[number][1]|'help'|'logout'|'collapse',readonly [string,string]>
function sidebarColor(key:keyof typeof sidebarPalette):CSSProperties {
  const [accent,tint]=sidebarPalette[key]
  return {'--nav-accent':accent,'--nav-tint':tint} as CSSProperties
}
function permitted(role:string,path:string){
  const root=path.split('/')[1]
  if(role==='Patient')return root==='portal'
  if(root==='portal')return ['Organisation administrator','Super administrator','Clinical director','Physiotherapist','Occupational therapist','Speech therapist','Rehabilitation specialist','Receptionist'].includes(role)
  if(admin(role))return true
  if(['dashboard','settings','notifications','403','404'].includes(root))return true
  if(role==='Receptionist')return ['appointments','patients','follow-ups','messages','tele-rehab'].includes(root)
  if(role==='Billing executive')return ['billing','insurance','reports'].includes(root)
  if(role==='Inventory manager')return ['inventory','reports'].includes(root)
  if(role==='Equipment manager')return ['equipment','facilities','reports'].includes(root)
  return ['appointments','patients','assessments','physiotherapy','rehabilitation','sessions','exercises','motion-lab','recovery','home-programmes','tele-rehab','messages','follow-ups'].includes(root)
}

export default function App() {
  const [url,setUrl]=useState(loc),[data,setData]=useState(load)
  const [role,setRole]=useState(()=>read('role',roles[0])),[signedOut,setSignedOut]=useState(()=>read('signed-out','false')==='true')
  const [branch,setBranch]=useState(()=>read('branch',branches[0]))
  const [collapsed,setCollapsed]=useState(()=>read('collapsed','false')==='true'),[mobile,setMobile]=useState(false)
  const [submenu,setSubmenu]=useState<string[]>(()=>{try{return JSON.parse(read('submenus','[]'))}catch{return []}})
  const [modal,setModal]=useState(''),[toast,setToast]=useState(''),[search,setSearch]=useState('')
  const mainRef=useRef<HTMLElement>(null)
  const modalOpener=useRef<HTMLElement|null>(null)
  const route=(url.split('?')[0].replace(/\/+$/,'')||'/dashboard')
  const match=matchRoute(route)
  const path=match?route:'/404'
  const current=[...modules].sort((a,b)=>b[1].length-a[1].length).find(x=>path===x[1]||path.startsWith(x[1]+'/'))
  useEffect(()=>{const pop=()=>{setUrl(loc());setMobile(false);setModal('')};window.addEventListener('popstate',pop);return()=>window.removeEventListener('popstate',pop)},[])
  useEffect(()=>{save(data)},[data])
  useEffect(()=>{put('submenus',JSON.stringify(submenu))},[submenu])
  useEffect(()=>{if(!toast)return;const timeout=setTimeout(()=>setToast(''),4200);return()=>clearTimeout(timeout)},[toast])
  useEffect(()=>{const handler=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(!modal)modalOpener.current=document.activeElement as HTMLElement;setSearch('');setModal('search')}if(e.key==='Escape')setMobile(false)};if(!signedOut&&!authPath(path))window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[signedOut,path,modal])
  const go=(target:string)=>{if(target!==loc()){window.history.pushState({},'',target);setUrl(loc())}setMobile(false);setModal('');window.scrollTo(0,0);requestAnimationFrame(()=>mainRef.current?.focus({preventScroll:true}))}
  const notify=(s:string)=>setToast(s)
  const login=(r:string)=>{setRole(r);put('role',r);setSignedOut(false);put('signed-out','false');go(r==='Patient'?'/portal/home':r==='Receptionist'?'/dashboard/reception':r==='Physiotherapist'?'/dashboard/therapist':'/dashboard');notify('Signed into the simulated workspace')}
  const logout=()=>{setSignedOut(true);put('signed-out','true');go('/login')}
  const v:View={path,data,setData,go,notify,branch}
  const open=(s:string)=>{if(!modal)modalOpener.current=document.activeElement as HTMLElement;setSearch('');setModal(s)}
  const close=()=>{const opener=modalOpener.current;setModal('');requestAnimationFrame(()=>{if(opener?.isConnected)opener.focus({preventScroll:true})})}
  const visible=(p:string)=>permitted(role,p)
  const toastEl=toast&&<div role="status" className="fixed right-4 bottom-5 z-50 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-lg bg-[#172b4d] px-4 py-3 text-white shadow-lg"><Icon name="CircleCheck" size={18}/>{toast}</div>
  if(authPath(path)||signedOut)return <><Auth key={signedOut&&!authPath(path)?'/login':path} path={signedOut&&!authPath(path)?'/login':path} go={go} notify={notify} login={login}/>{toastEl}</>
  if(path.startsWith('/portal')&&visible(path)||role==='Patient'){
    const requestedPatient=role!=='Patient'&&visible('/patients')?new URLSearchParams(url.split('?')[1]).get('patient'):null
    const patientId=data.patients.find(p=>p.id===requestedPatient)?.id??'P-1001'
    return <><Portal key={url} {...v} patientId={patientId} go={target=>go(target.startsWith('/portal')&&patientId!=='P-1001'?`${target}?patient=${encodeURIComponent(patientId)}`:target)} path={path.startsWith('/portal')?path:'/portal/home'} leave={()=>role==='Patient'?logout():go(patientId==='P-1001'?'/dashboard':`/patients/${patientId}`)}/>{toastEl}</>
  }
  const viewName=path==='/dashboard'?'Dashboard':current?.[0]??title(path.slice(1))
  let page:ReactNode
  if(!visible(path)||path==='/403'||path==='/404')page=<><Heading name={path==='/404'?'Page not found':'Access denied'} description={path==='/404'?'This route does not exist in the demo.':'The current demo role cannot open this workspace.'}/><Button onClick={()=>go('/dashboard')}>Back to dashboard</Button></>
  else if(path.startsWith('/dashboard'))page=<Dashboard {...v} can={visible} onBook={()=>open('appointment')} onPatient={()=>go('/patients/new')}/>
  else if(path.startsWith('/appointments'))page=<Appointments key={url} {...v}/>
  else if(path.startsWith('/patients'))page=<Patients {...v}/>
  else if(path.startsWith('/exercises/routines'))page=<Routines key={url} {...v}/>
  else if(path==='/facilities/room-calendar')page=<RoomCalendar {...v}/>
  else if(path==='/security/permissions')page=<Permissions can={permitted}/>
  else if(['/assessments','/physiotherapy','/rehabilitation','/sessions','/home-programmes','/follow-ups','/messages'].some(x=>path===x||path.startsWith(x+'/')))page=<Clinical key={url} {...v}/>
  else if(path.startsWith('/billing'))page=<Billing key={url} {...v}/>
  else if(path.startsWith('/motion-lab')||path.startsWith('/tele-rehab'))page=<Motion key={url} {...v}/>
  else if(path.startsWith('/recovery'))page=<Recovery {...v}/>
  else if(path==='/audit')page=<Audit/>
  else if(path.startsWith('/settings'))page=<><Heading name="Settings" description="Manage the demonstration workspace and local preferences."/><section className={`${panel} grid gap-4 p-5`}><CardHead name={path==='/settings'?'Workspace preferences':title(path.split('/')[2])}/><div className="flex flex-wrap gap-2"><Button onClick={()=>open('profile')}>Switch demo role</Button><Button onClick={()=>go('/portal/home')}>Open patient portal</Button>{admin(role)&&<><Button onClick={()=>go('/audit')}>Route coverage matrix</Button><Button onClick={()=>open('reset')}>Reset demonstration data</Button></>}</div><p className="text-muted">Language: English · Time zone: Asia/Kolkata · Currency: INR</p></section></>
  else if(path==='/design-system')page=<><Heading name="Component showcase" description="Core variants used throughout RehabOne AI."/><section className={`${panel} grid gap-4 p-5`}><CardHead name="Buttons, fields and clinical status"/><div className="flex flex-wrap gap-2"><Button kind="primary" onClick={()=>notify('Primary action clicked')}>Primary action</Button><Button onClick={()=>open('help')}>Open dialog</Button><Button disabled>Disabled</Button></div><div className="flex flex-wrap gap-2">{['Completed','Scheduled','Draft','Cancelled'].map(s=><Badge key={s}>{s}</Badge>)}</div><input aria-label="Example input" className={`${input} max-w-xs`} placeholder="Example input"/></section></>
  else if(path==='/notifications')page=<><Heading name="Notification centre" description="Demo clinical attention and workflow alerts."/><section className={`${panel} divide-y divide-line`}>{data.tasks.map(t=><div className="p-4" key={t.id}><CardHead name={t.name} description={t.notes} action={<Badge>{t.status}</Badge>}/></div>)}</section></>
  else page=<CatalogView key={url} {...v}/>
  const needle=search.trim().toLowerCase()
  const patientResults=visible('/patients')&&needle?data.patients.filter(p=>p.branch===branch&&`${p.name} ${p.id}`.toLowerCase().includes(needle)).slice(0,6):[]
  const pageResults=modules.filter(m=>visible(m[1])&&m[0].toLowerCase().includes(needle)).slice(0,7)
  const navLink=(text:string,to:string,icon:string,active:boolean)=> <a href={to} title={text} aria-label={text} aria-current={path===to?'page':undefined} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();go(to)}} className={`flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-1 font-medium transition-colors ${active?'font-bold text-[color:var(--nav-accent)]':'text-slate-700 hover:bg-[var(--nav-tint)] hover:text-[color:var(--nav-accent)]'} ${collapsed?'lg:justify-center lg:px-0':''}`}><span className={`grid size-7 shrink-0 place-items-center rounded-md ${active?'bg-[var(--nav-accent)] text-white':'bg-[var(--nav-tint)] text-[color:var(--nav-accent)]'}`}><Icon name={icon} size={16}/></span><span className={`leading-tight ${collapsed?'lg:hidden':''}`}>{text}</span></a>
  const sidebarAction=(key:keyof typeof sidebarPalette,icon:string,label:string,onClick:()=>void)=><button type="button" style={sidebarColor(key)} title={label} aria-label={label} onClick={onClick} className="grid size-11 shrink-0 place-items-center rounded-lg text-[color:var(--nav-accent)] hover:bg-[var(--nav-tint)]"><span className="grid size-8 place-items-center rounded-md bg-[var(--nav-tint)]"><Icon name={icon} size={17}/></span></button>
  return <div className="min-h-dvh">
    <a href="#main-content" className="sr-only z-50 focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:rounded-lg focus:bg-white focus:p-3">Skip to main content</a>
    {mobile&&<button aria-label="Close navigation" onClick={()=>setMobile(false)} className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"/>}
    <aside aria-label="Application sidebar" className={`fixed inset-y-0 left-0 z-40 flex w-[min(248px,90vw)] flex-col rounded-none border-r border-line bg-white transition-[width,transform] duration-200 [&_*]:rounded-none ${mobile?'visible translate-x-0':'invisible -translate-x-full'} lg:visible lg:translate-x-0 ${collapsed?'lg:w-[72px]':'lg:w-[248px]'} print:hidden`}>
      <div className={`flex h-16 shrink-0 items-center justify-between border-b border-line ${collapsed?'px-3 lg:justify-center lg:px-0':'px-4'}`}><a href="/dashboard" aria-label="RehabOne AI dashboard" onClick={e=>{e.preventDefault();go('/dashboard')}}>{collapsed?<><div className="lg:hidden"><Brand/></div><div className="hidden lg:block"><Brand compact/></div></>:<Brand/>}</a><div className="lg:hidden"><IconButton name="X" label="Close navigation" onClick={()=>setMobile(false)}/></div></div>
      <div className="shrink-0 px-3 pt-3 pb-1"><button title="Switch clinic branch" onClick={()=>open('branch')} className={`flex min-h-12 w-full items-center gap-2 rounded-lg border border-line bg-slate-50 px-2 text-left hover:border-blue-300 ${collapsed?'lg:justify-center':''}`}><span className="grid size-8 shrink-0 place-items-center rounded-md bg-white text-brand ring-1 ring-line"><Icon name="Building2" size={16}/></span><span className={`min-w-0 flex-1 ${collapsed?'lg:hidden':''}`}><strong className="block truncate">RehabOne Clinics</strong><span className="block truncate text-xs text-muted">{branch}</span></span><Icon name="ChevronsUpDown" size={15} className={`shrink-0 text-muted ${collapsed?'lg:hidden':''}`}/></button></div>
      <nav aria-label="Main navigation" className="min-h-0 flex-1 overflow-y-auto px-3 pb-2 [scrollbar-width:thin]">{groups.map(([group,items])=>items.some(m=>visible(m[1]))&&<div className="mt-3" key={group}><p style={sidebarColor(items[0][1])} className={`mb-1 flex items-center gap-2 rounded-md bg-[var(--nav-tint)] px-2 py-1 text-xs font-bold tracking-[.085em] text-[color:var(--nav-accent)] uppercase ${collapsed?'lg:hidden':''}`}><span className="size-1.5 shrink-0 rounded-full bg-[var(--nav-accent)]"/>{group}</p>{items.filter(m=>visible(m[1])).map(([text,to,icon,children])=>{
        const active=current?.[1]===to
        const expanded=submenu.includes(to)
        return <div key={to} style={sidebarColor(to)}><div className={`flex items-center rounded-lg ${active?'bg-[var(--nav-tint)] shadow-[inset_3px_0_var(--nav-accent)]':''}`}>{navLink(text,to,icon,active)}{children&&<button type="button" title={`Toggle ${text} pages`} aria-label={`Toggle ${text} pages`} aria-expanded={expanded} onClick={()=>setSubmenu(s=>expanded?s.filter(x=>x!==to):[...s,to])} className={`grid min-h-11 w-8 shrink-0 place-items-center rounded-lg text-[color:var(--nav-accent)] hover:bg-[var(--nav-tint)] hover:brightness-95 ${collapsed?'lg:hidden':''}`}><Icon name={expanded?'ChevronDown':'ChevronRight'} size={13}/></button>}</div>{expanded&&<div className={`my-1 ml-5 border-l-2 border-[var(--nav-tint)] pl-2 ${collapsed?'lg:hidden':''}`}>{children.split(' ').filter(c=>c&&!c.includes(':')&&visible(`${to}/${c}`)).map(c=><a key={c} href={`${to}/${c}`} onClick={e=>{e.preventDefault();go(`${to}/${c}`)}} aria-current={path===`${to}/${c}`?'page':undefined} className={`flex min-h-11 items-center rounded-lg px-2 text-sm ${path===`${to}/${c}`?'bg-[var(--nav-tint)] font-bold text-[color:var(--nav-accent)]':'text-slate-700 hover:bg-[var(--nav-tint)]'}`}>{title(c.replaceAll('/',' / '))}</a>)}</div>}</div>
      })}</div>)}</nav>
      <div className="shrink-0 border-t border-line bg-white px-3 py-1"><div className={`flex ${collapsed?'lg:flex-col':''} items-center justify-between gap-1`}>{sidebarAction('help','CircleHelp','Help centre',()=>open('help'))}{sidebarAction('/settings','Settings','Settings',()=>go('/settings'))}{sidebarAction('logout','LogOut','Log out',()=>open('logout'))}<div className="hidden lg:block">{sidebarAction('collapse',collapsed?'PanelLeftOpen':'PanelLeftClose',collapsed?'Expand sidebar':'Collapse sidebar',()=>{setCollapsed(!collapsed);put('collapsed',String(!collapsed))})}</div></div></div>
    </aside>
    <div className={`min-w-0 transition-[padding] duration-200 ${collapsed?'lg:pl-[72px]':'lg:pl-[248px]'} print:pl-0`}>
      <header className="sticky top-0 z-20 flex h-16 min-w-0 items-center justify-between gap-2 border-b border-line bg-white px-3 sm:px-5 print:hidden">
        <div className="flex min-w-0 items-center gap-2"><div className="lg:hidden"><IconButton name="Menu" label="Open navigation" onClick={()=>setMobile(true)}/></div><nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 whitespace-nowrap lg:flex"><Icon name="House" size={16} className="text-muted"/><Icon name="ChevronRight" size={13} className="text-muted"/><span className="truncate font-semibold">{viewName}</span></nav></div>
        <div className="flex min-w-0 items-center gap-1 sm:gap-2"><button aria-label="Search patients and pages" onClick={()=>open('search')} className="flex h-11 min-w-0 items-center gap-2 rounded-lg border border-line bg-slate-50 px-2.5 text-left text-muted hover:border-blue-300 sm:w-48 xl:w-59"><Icon name="Search" size={17} className="shrink-0"/><span className="hidden truncate sm:block">Search anything...</span><kbd className="ml-auto hidden rounded border border-line bg-white px-1.5 py-0.5 text-xs xl:block">⌘ K</kbd></button>
          <div className="hidden md:block"><Button kind="primary" icon="Plus" onClick={()=>open('quick')}>Quick create<Icon name="ChevronDown" size={14}/></Button></div><div className="md:hidden"><IconButton name="Plus" label="Quick create" onClick={()=>open('quick')}/></div>
          <button onClick={()=>open('branch')} className="hidden min-h-11 max-w-40 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-muted hover:bg-slate-50 xl:flex"><Icon name="MapPin" size={16} className="shrink-0"/><span className="truncate">{branch}</span></button>
          <div className="relative"><IconButton name="Bell" label="Notification centre" onClick={()=>go('/notifications')}/><span className="pointer-events-none absolute top-2 right-2 size-2 rounded-full border border-white bg-[#dc2626]"/></div>
          <div className="hidden xl:block"><IconButton name="ListChecks" label="Clinical tasks" onClick={()=>go('/dashboard/tasks')}/></div>
          <div className="hidden xl:block"><IconButton name="CircleHelp" label="Help centre" onClick={()=>open('help')}/></div>
          <button onClick={()=>open('profile')} aria-label="Profile and demonstration roles" className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-left hover:bg-slate-50"><Avatar name="Ananya Rao"/><span className="hidden min-w-0 xl:block"><strong className="block whitespace-nowrap">Dr. Ananya Rao</strong><span className="block max-w-32 truncate text-xs text-muted">{role}</span></span><Icon name="ChevronDown" size={14} className="hidden text-muted sm:block"/></button>
        </div>
      </header>
      <main ref={mainRef} id="main-content" tabIndex={-1} className="mx-auto min-w-0 max-w-[1700px] px-3 pb-8 outline-none sm:px-5 xl:px-6 print:p-0"><div className="flex min-h-10 flex-wrap items-center justify-between gap-1 py-1.5 print:hidden"><span className="inline-flex items-center gap-1.5 rounded-md border border-[#f3deb1] bg-[#fff8e8] px-2 py-0.5 text-xs font-semibold text-[#845208]"><Icon name="FlaskConical" size={13}/> Demo environment</span><span className="hidden text-xs font-medium text-muted sm:inline">{pretty(day())} · Asia/Kolkata</span></div>{page}</main>
    </div>
    {modal&&<Dialog key={modal} name={{search:'Search workspace',appointment:'New appointment',branch:'Switch clinic branch',quick:'Quick create',profile:'Your profile',help:'Help centre',logout:'Log out of the demo',reset:'Reset demonstration data'}[modal]??'RehabOne AI'} onClose={close} drawer={modal==='appointment'}>
      {modal==='search'&&<><input data-initial-focus className={input} aria-label="Search patients and pages" placeholder="Enter a patient name, ID or page" value={search} onChange={e=>setSearch(e.target.value)}/><div className="mt-3 grid gap-1">{patientResults.map(p=><Button key={p.id} onClick={()=>go(`/patients/${p.id}`)} icon="UserRound">{p.name} · {p.id}</Button>)}{pageResults.map(([label,path,icon])=><Button key={path} onClick={()=>go(path)} icon={icon}>{label}</Button>)}{!pageResults.length&&!patientResults.length&&<Empty name="No matching results"/>}</div></>}
      {modal==='appointment'&&<AppointmentForm {...v} done={()=>setModal('')}/>}
      {modal==='branch'&&<div className="grid gap-2">{branches.map(b=><Button key={b} kind={b===branch?'primary':'secondary'} icon="Building2" onClick={()=>{setBranch(b);put('branch',b);setModal('');notify(`Switched to ${b}`)}}>{b}</Button>)}</div>}
      {modal==='quick'&&<div className="grid gap-2">{visible('/appointments')&&<Button icon="CalendarPlus" onClick={()=>open('appointment')}>New appointment</Button>}{[['Register patient','/patients/new','UserRoundPlus'],['Start assessment','/assessments/new','ClipboardPlus'],['Create treatment plan','/physiotherapy/plans/new','Activity'],['New invoice','/billing/invoices/new','Receipt']].filter(([,target])=>visible(target)).map(([label,target,icon])=><Button key={label} icon={icon} onClick={()=>go(target)}>{label}</Button>)}</div>}
      {modal==='profile'&&<div className="grid gap-3"><CardHead name="Dr. Ananya Rao" description="Simulated role and workspace access"/><label className="grid gap-1">Demo role<select className={input} value={role} onChange={e=>login(e.target.value)}>{roles.map(r=><option key={r}>{r}</option>)}</select></label><Button icon="Settings" onClick={()=>go('/settings/profile')}>Profile settings</Button><Button icon="UserRound" onClick={()=>go('/portal/home')}>Preview patient portal</Button><Button icon="LogOut" onClick={()=>open('logout')}>Log out</Button></div>}
      {modal==='help'&&<div className="grid gap-3"><p>RehabOne AI is a browser-local prototype. Use synthetic information only. Clinical examples are not individual treatment guidance.</p>{admin(role)&&<><Button onClick={()=>go('/design-system')}>Open component showcase</Button><Button onClick={()=>go('/audit')}>Open route coverage matrix</Button></>}</div>}
      {modal==='logout'&&<div className="grid gap-3"><p>Your demonstration data stays in this browser.</p><Button kind="primary" onClick={logout}>Log out</Button></div>}
      {modal==='reset'&&<div className="grid gap-3"><p>This removes changes to demonstration records in this browser and reloads the synthetic dataset.</p><Button kind="primary" onClick={()=>{setData(seed());localStorage.removeItem('rehabone-patient-draft');setModal('');notify('Demonstration data reset');go('/dashboard')}}>Confirm reset</Button></div>}
    </Dialog>}{toastEl}
  </div>
}
