import {useState} from 'react'
import {modules,routes,title} from './routes'
import {Badge,Button,download,Heading,input,panel} from './ui'

const browserJourney = new Set([
  '/patients/new','/patients/:id','/appointments/new','/appointments/:id','/appointments/queue',
  '/assessments/new','/assessments/:id/pain','/assessments/:id/body-map','/physiotherapy/plans/new',
  '/rehabilitation/programmes/new','/sessions/:id/workspace','/home-programmes/new',
  '/portal/exercises/:id','/recovery/patients/:id','/billing/invoices/:id','/rehabilitation/discharge',
])
const interactionRoutes=new Set([
  '/dashboard','/appointments','/appointments/new','/appointments/:id','/appointments/queue','/appointments/recurring','/appointments/waitlist','/appointments/calendar','/appointments/cancellations',
  '/patients','/patients/new','/patients/:id','/patients/:id/edit','/patients/:id/documents','/patients/:id/referrals','/patients/:id/consents','/patients/:id/timeline',
  '/assessments/new','/assessments/:id','/assessments/:id/body-map','/assessments/:id/pain','/assessments/:id/rom','/assessments/:id/strength',
  '/physiotherapy/plans/new','/physiotherapy/plans/:id','/rehabilitation/programmes/new','/rehabilitation/programmes/:id','/rehabilitation/discharge',
  '/sessions/:id/workspace','/home-programmes/new','/home-programmes/:id','/home-programmes/adherence','/home-programmes/feedback','/recovery/patients/:id','/billing/invoices/new','/billing/invoices/:id','/billing/outstanding','/follow-ups','/follow-ups/new',
  '/exercises/routines','/exercises/routines/new','/exercises/routines/:id','/security/permissions',
  '/portal/home','/portal/exercises','/portal/exercises/:id','/portal/appointments','/portal/appointments/book','/portal/progress','/portal/documents','/portal/billing','/portal/profile','/audit',
])
const generic = /^(\/(?:insurance|equipment|inventory|staff|reports|organisation|security|settings)(?:\/.*)?|\/(?:feedback|surveys|communication\/templates|facilities\/.*))$/
const simulations = /^\/(?:login|register|forgot-password|reset-password|verify|onboarding|tele-rehab|motion-lab|messages)(?:\/|$)/
const notDistinct = /^(?:\/billing\/(?:refunds|expenses|price-master|packages\/.+)|\/(?:assessments\/templates|physiotherapy\/(?:interventions|notes)|rehabilitation\/(?:templates|milestones|care-team)))$/
export const coverage=routes.map(route=>{
  const match=[...modules].sort((a,b)=>b[1].length-a[1].length).find(m=>route===m[1]||route.startsWith(`${m[1]}/`))
  const module=match?.[0]??(route.startsWith('/portal/')?'Patient portal':simulations.test(route)?'Demo account':'Workspace')
  const page=route===match?.[1]?module:title((route.split('/').at(-1)??'').replace(':id','Record details'))
  const standalone=interactionRoutes.has(route)
  const implementation=standalone?'Functional prototype':notDistinct.test(route)?'Shared view — workflow missing':simulations.test(route)?'Simulation — partial':generic.test(route)?'Shared records — partial':'Partial prototype'
  const interaction=standalone?'Dedicated demo actions':notDistinct.test(route)?'Navigation only for requested feature':simulations.test(route)?'Simulated interactions':'Shared or limited actions'
  const testing=browserJourney.has(route)?'Route smoke + browser journey':'Route smoke only'
  return {module,page,route,implementation,interaction,testing}
})
export default function Audit() {
  const [q,setQ]=useState('')
  const rows=coverage.filter(r=>`${r.module} ${r.page} ${r.route} ${r.implementation}`.toLowerCase().includes(q.toLowerCase()))
  return <><Heading name="Route coverage matrix" description="Compare declared pages against implemented behavior. A route rendering does not establish workflow completeness." actions={<Button icon="Download" onClick={()=>download('rehabone-route-coverage',[['Module','Page','Route','Implementation','Interaction','Testing'],...rows.map(r=>[r.module,r.page,r.route,r.implementation,r.interaction,r.testing])])}>Export coverage CSV</Button>}/><section className={panel}><div className="flex flex-wrap items-center gap-3 p-4"><input className={`${input} max-w-md`} aria-label="Filter route coverage" placeholder="Search routes, modules, and status" value={q} onChange={e=>setQ(e.target.value)}/><Badge>{rows.length} of {coverage.length} routes</Badge></div><div className="overflow-x-auto"><table className="w-full min-w-[860px] text-left"><thead className="bg-blue-50 text-ink"><tr>{['Module','Page','Route','Implementation','Interaction','Testing'].map(h=><th scope="col" className="p-3" key={h}>{h}</th>)}</tr></thead><tbody className="divide-y divide-line">{rows.map(r=><tr key={r.route} data-audit-route={r.route}><td className="p-3 font-semibold">{r.module}</td><td className="p-3">{r.page}</td><td className="p-3 font-mono text-sm text-brand">{r.route}</td><td className="p-3">{r.implementation}</td><td className="p-3">{r.interaction}</td><td className="p-3">{r.testing}</td></tr>)}</tbody></table></div></section></>
}
