import assert from 'node:assert/strict'
import test from 'node:test'
import {appointmentSeries,branches,completeHome,conflict,day,finish,saveVisitBooking,seed,sessionAssignment,total,visitMinutes} from '../src/demo.ts'
import {matchRoute,routes} from '../src/routes.ts'

test('demo entities have unique IDs and linked records resolve to a patient',()=>{
  const d=seed()
  for(const [collection,count] of Object.entries({patients:30,appointments:40,assessments:20,plans:15,programmes:10,sessions:60,exercises:40,home:15,equipment:20,inventory:30,invoices:20,staff:12})){
    assert.equal(d[collection].length,count)
    assert.equal(new Set(d[collection].map(x=>x.id)).size,count)
    for(const x of d[collection])if('patient' in x)assert.ok(d.patients.some(p=>p.id===x.patient))
  }
  assert.match(day(),/^\d{4}-\d{2}-\d{2}$/)
})
test('overlaps are blocked for a patient, therapist, room, or equipment',()=>{
  const d=seed()
  const a={...d.appointments[0],equipment:'Balance board'}
  d.appointments=[a]
  assert.equal(conflict(d,{...a,id:'OTHER'}),a)
  assert.equal(conflict(d,{...a,id:'OTHER',patient:'P-1002',therapist:'Another therapist',equipment:''}),a)
  assert.equal(conflict(d,{...a,id:'OTHER',patient:'P-1002',therapist:'Another therapist',room:'Room 4'}),a)
  assert.equal(conflict(d,{...a,id:'OTHER',branch:branches[1],therapist:'Another therapist'}),a)
  assert.equal(conflict(d,{...a,id:'OTHER',patient:'P-1002',branch:branches[1],therapist:'Another therapist'}),undefined)
  assert.equal(conflict(d,{...a,id:'OTHER',time:'09:20'}),undefined)
  assert.equal(conflict(d,a),undefined)
})
test('a weekly series uses stable individual reservations and waitlist does not block slots',()=>{
  const d=seed(),a={...d.appointments[0],date:'2026-12-26'}
  const visits=appointmentSeries(a,3)
  assert.deepEqual(visits.map(x=>x.date),['2026-12-26','2027-01-02','2027-01-09'])
  assert.equal(new Set(visits.map(x=>x.id)).size,3)
  assert.equal(new Set(visits.map(x=>x.series)).size,1)
  assert.equal(conflict({...d,appointments:[{...a,status:'Waitlisted'}]},{...a,id:'NEW'}),undefined)
})
test('programme completion refuses another patient and caps assigned work',()=>{
  const d=seed(),h=d.home[0]
  assert.equal(completeHome(d,h.id,'P-1002'),d)
  const final=Array.from({length:12}).reduce(current=>completeHome(current,h.id,h.patient),d)
  assert.equal(final.home[0].done,h.target)
  assert.deepEqual(final.home.slice(1),d.home.slice(1))
})
test('session completion updates only linked records and does not charge twice',()=>{
  const d=seed(),s=d.sessions[0]
  const first=finish(d,s),second=finish(first,s)
  assert.equal(first.sessions[0].status,'Completed')
  assert.equal(first.appointments.find(a=>a.id===s.appointment).status,'Completed')
  assert.equal(first.timeline[0].patient,s.patient)
  assert.equal(first.invoices.filter(i=>i.session===s.id).length,1)
  assert.equal(second.invoices.length,first.invoices.length)
  assert.equal(second.timeline.length,first.timeline.length)
  assert.deepEqual(second.programmes,first.programmes)
  assert.deepEqual(first.programmes.filter(p=>p.patient!==s.patient),d.programmes.filter(p=>p.patient!==s.patient))
})
test('invoice total uses item amounts, discount and configured tax',()=>{
  assert.equal(total({items:[{amount:1200},{amount:800}],discount:100,tax:18}),2242)
  assert.equal(total({items:[{amount:50}],discount:100,tax:18}),0)
})
test('appointment assignment checks approved plans, patient identity, and duplicate links',()=>{
  const d=seed(),a={...d.appointments[0],id:'NEW',date:day(1)}
  d.appointments.push(a)
  assert.ok(sessionAssignment(d,a.id,d.plans[1].id).error)
  assert.ok(sessionAssignment(d,d.appointments[0].id,d.plans[0].id).error)
  const candidate={...d.sessions[0],id:'UNLINKED',appointment:undefined}
  d.sessions.push(candidate)
  assert.ok(sessionAssignment(d,a.id,d.plans[0].id,d.sessions[1].id).error)
  const result=sessionAssignment(d,a.id,d.plans[0].id,candidate.id)
  assert.equal(result.session?.id,candidate.id)
  assert.equal(result.session?.appointment,a.id)
  assert.equal(result.session?.date,a.date)
  assert.equal(result.session?.patient,a.patient)
  assert.equal(sessionAssignment(d,a.id,d.plans[0].id).session?.status,'Scheduled')
  assert.ok(sessionAssignment({...d,appointments:[{...a,status:'Waitlisted'}]},a.id,d.plans[0].id).error)
})
test('group booking shares one 45-minute slot but keeps one appointment per patient',()=>{
  const d=seed(),slot={...d.appointments[0],date:day(21),time:'13:15'}
  const result=saveVisitBooking(d,slot,['P-1001','P-1002','P-1002'],{visits:2})
  assert.ok(result.data)
  const added=result.data.appointments.slice(d.appointments.length)
  assert.equal(added.length,4)
  assert.equal(new Set(added.map(a=>a.id)).size,4)
  assert.equal(new Set(added.map(a=>a.group)).size,2)
  assert.equal(new Set(added.map(a=>a.series)).size,1)
  assert.ok(added.every(a=>a.duration===visitMinutes&&a.time==='13:15'))
  assert.equal(conflict(result.data,added[0]),undefined)
  assert.ok(conflict(result.data,{...added[0],id:'duplicate'}))
  assert.ok(conflict(result.data,{...added[0],id:'outside',patient:'P-1003',group:undefined}))
  assert.ok(saveVisitBooking(d,{...slot,time:'23:45'},['P-1001']).error)
  assert.ok(saveVisitBooking(d,slot,['P-1001','P-1002'],{waitlist:true}).error)
})
test('moving a group checks every patient and updates all group members together',()=>{
  const d=seed(),slot={...d.appointments[0],date:day(21),time:'13:15'}
  const initial=saveVisitBooking(d,slot,['P-1001','P-1002'])
  const blocker={...slot,id:'BLOCK',patient:'P-1002',time:'14:00',room:'Room 4',therapist:'Other'}
  assert.ok(saveVisitBooking({...initial.data,appointments:[...initial.data.appointments,blocker]},{...slot,time:'14:00'},[],{id:initial.appointment.id}).error)
  const moved=saveVisitBooking(initial.data,{...slot,time:'15:00'},['P-1003'],{id:initial.appointment.id})
  const members=moved.data.appointments.filter(a=>a.group===initial.appointment.group)
  assert.equal(moved.appointment.id,initial.appointment.id)
  assert.deepEqual(members.map(a=>a.patient),['P-1001','P-1002','P-1003'])
  assert.ok(members.every(a=>a.time==='15:00'))
})
test('route inventory includes central clinical workflows and portal',()=>{
  for(const path of ['/patients/:id/timeline','/appointments/queue','/assessments/:id/body-map','/sessions/:id/workspace','/rehabilitation/discharge','/billing/invoices/:id','/portal/exercises/:id'])assert.ok(routes.includes(path),path)
  assert.equal(new Set(routes).size,routes.length)
  for(const route of routes)assert.equal(matchRoute(route.replace(':id','QA-ID')),route)
})
