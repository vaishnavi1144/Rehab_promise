export const branches = ['Hyderabad Central', 'Secunderabad']
export const departments = ['Orthopaedics','Neurology','Sports Rehabilitation','Paediatric Therapy','Cardiopulmonary','Occupational Therapy']
export const therapists = ['Dr. Ananya Rao','Dr. Vikram Shah','Dr. Priya Menon','Dr. Arjun Reddy','Dr. Neha Kapoor','Dr. Kiran Das','Dr. Meera Iyer','Dr. Rahul Nair','Dr. Sana Khan','Dr. Aditya Verma','Dr. Kavya Patel','Dr. Rohan Sen']
export const roles = ['Organisation administrator','Clinical director','Physiotherapist','Occupational therapist','Speech therapist','Rehabilitation specialist','Receptionist','Billing executive','Inventory manager','Equipment manager','Super administrator','Patient']
export const zones = ['Shoulder','Elbow','Wrist','Hand','Spine','Hip','Knee','Ankle','Foot']
export const stages = ['Assessment','Early rehabilitation','Functional restoration','Advanced rehabilitation','Maintenance','Discharge']
export const flow = ['Scheduled','Confirmed','Checked in','Waiting','In session','Completed']
export const visitMinutes = 45
export const day = (offset = 0) => {
  const d = new Date(Date.now() + offset * 86400000)
  return d.toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'})
}
export const pretty = (d: string) => new Date(d+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
export const rupee = (n: number) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n)
export const uid = (prefix: string) => `${prefix}-${crypto.randomUUID().slice(0,8).toUpperCase()}`
export type Patient = {id:string;name:string;age:number;gender:string;phone:string;email:string;condition:string;category:string;therapist:string;branch:string;status:string;created:string;history:string;precautions:string;consent:boolean;emergency?:string;medications?:string;referral?:string;allergies?:string;insurer?:string;policy?:string}
export type Appointment = {id:string;patient:string;therapist:string;branch:string;date:string;time:string;duration:number;type:string;room:string;equipment:string;status:string;series?:string;group?:string}
export type RecordItem = {id:string;patient:string;name:string;date:string;status:string;notes:string;link?:string;values?:Record<string,string>;done?:number;target?:number}
export type Session = RecordItem & {appointment?:string;plan?:string;programme?:string;signed?:boolean;amendments?:string[]}
export type Invoice = {id:string;patient:string;date:string;items:{name:string;amount:number}[];paid:number;discount:number;tax:number;session?:string}
export type Catalog = {id:string;name:string;category:string;status:string;detail:string;quantity?:number}
export type State = {patients:Patient[];appointments:Appointment[];assessments:RecordItem[];plans:RecordItem[];programmes:RecordItem[];sessions:Session[];home:RecordItem[];followups:RecordItem[];messages:RecordItem[];tasks:RecordItem[];timeline:RecordItem[];invoices:Invoice[];exercises:Catalog[];equipment:Catalog[];inventory:Catalog[];staff:Catalog[];misc:Record<string,Catalog[]>}
export const total = (i: Invoice) => Math.round(Math.max(0,i.items.reduce((s,x)=>s+x.amount,0)-i.discount)*(1+i.tax/100))
const names = 'Aarav Sharma|Anika Patel|Rohan Mehta|Diya Nair|Ishaan Gupta|Meera Reddy|Arjun Kumar|Saanvi Rao|Kabir Singh|Aditi Verma|Vivaan Shah|Kavya Iyer|Advik Joshi|Sara Khan|Reyansh Das|Myra Kapoor|Vihaan Bhat|Tara Sinha|Atharv Bose|Ira Menon|Dhruv Jain|Nisha Raju|Yash Reddy|Leela Devi|Ravi Prasad|Saira Ali|Akash Naidu|Ishita Roy|Dev Malhotra|Pooja Sen'.split('|')
const conditions = ['Post-operative knee recovery','Rotator cuff rehabilitation','Lumbar mobility restriction','Ankle sprain recovery','Post-stroke mobility','Cervical stiffness','Sports knee rehabilitation','Balance and mobility']
export const exerciseNames = 'Heel slides|Seated knee extension|Wall slides|Supported calf raises|Sit to stand|Ankle pumps|Shoulder pendulum|Side stepping|Supported marching|Heel-toe walking|Seated trunk rotation|Scapular setting|Hand opening|Wrist circles|Diaphragmatic breathing|Step-ups|Supported reach|Grip practice|Tandem stance|Hip bridge|Seated heel raise|Straight leg raise|Toe taps|Shoulder flexion|Hip abduction|Knee flexion|Elbow flexion|Finger opposition|Ankle inversion|Ankle eversion|Standing weight shift|Seated weight shift|Controlled squat|Pelvic tilt|Chin tuck|Thoracic rotation|Supported hip hinge|Lateral reach|Controlled lowering|Trunk side bend'.split('|')
export function seed(): State {
  const patients = names.map((name,i):Patient=>({id:`P-${1001+i}`,name,age:24+i%47,gender:i%2?'Female':'Male',phone:`+91 98${String(45010000+i)}`,email:`${name.toLowerCase().replace(' ','.')}@example.test`,condition:conditions[i%8],category:departments[i%6],therapist:therapists[i%12],branch:branches[i<24?0:1],status:i<27?'Active':'Discharged',created:day(i<5?0:-i),history:'',precautions:i===0?'Review weight-bearing precautions before session.':'',consent:i%5!==4}))
  const records = (prefix:string,n:number,label:string,status:string) => Array.from({length:n},(_,i):RecordItem=>({id:`${prefix}-${1001+i}`,patient:patients[i%30].id,name:label,date:day(-i%6),status,notes:'Synthetic demonstration record.',...(prefix==='PRG'?{done:3+i%4,target:10,values:{stage:stages[1+i%3]}}:prefix==='HEP'?{done:2+i%4,target:7,values:{exercise:exerciseNames[i]}}:prefix==='AS'?{values:{Pain:String(2+i%6),ROM:String(65+i*2),Strength:String(2+i%4)}}:{})}))
  const appointments = Array.from({length:40},(_,i):Appointment=>({id:`A-${1001+i}`,patient:patients[i%30].id,therapist:therapists[i%12],branch:branches[i>=32?1:0],date:day(i<24?0:i-30),time:`${String(9+Math.floor(i%24/3)).padStart(2,'0')}:${['00','20','40'][i%3]}`,duration:20,type:['Physiotherapy','Initial assessment','Rehabilitation','Follow-up'][i%4],room:`Room ${i%4+1}`,equipment:'',status:i<5?['Confirmed','Checked in','Scheduled','In session','Completed'][i]:i<12?'Completed':i<16?'Confirmed':'Scheduled'}))
  return {patients,appointments,assessments:records('AS',20,'Clinical assessment','Completed').map((r,i)=>({...r,status:i<6?'Draft':'Completed'})),plans:records('PL',15,'Treatment plan','Approved'),programmes:records('PRG',10,'Rehabilitation programme','Active'),sessions:records('S',60,'Therapy session','Completed').map((r,i)=>({...r,status:i<12?'Scheduled':'Completed',signed:i>=12&&i%4!==0,appointment:i<12?appointments[i].id:undefined})),home:records('HEP',15,'Home exercise programme','Active'),followups:records('FU',5,'Follow-up review','Scheduled'),messages:records('MSG',4,'Rehabilitation check-in','Demo inbox'),tasks:[
    {...records('T',1,'Assessments awaiting signature','High')[0],notes:'Review and sign completed clinical assessments.'},
    {...records('T',2,'Upcoming reassessments','Due today')[1],notes:'Review patients with a scheduled reassessment.'},
    {...records('T',3,'Home exercise adherence','Review')[2],notes:'Check recent reports and missed activity.'},
  ],timeline:[],invoices:Array.from({length:20},(_,i)=>({id:`INV-${1001+i}`,patient:patients[i].id,date:day(-i),items:[{name:'Therapy sessions',amount:2400+i*200}],paid:i%3===0?1000:i%3===1?2400+i*200:0,discount:0,tax:0})),
  exercises:exerciseNames.map((name,i)=>({id:`EX-${1001+i}`,name,category:zones[i%zones.length],status:i%4===0?'Intermediate':'Foundational',detail:i%3===0?'Chair or support':'No equipment'})),
  equipment:Array.from({length:20},(_,i)=>({id:`EQ-${1001+i}`,name:`${['Treatment plinth','Balance board','Treadmill','Stationary cycle','Hand dynamometer'][i%5]} ${Math.floor(i/5)+1}`,category:branches[i%2],status:i%7===0?'Maintenance':'Available',detail:`Room ${i%4+1}`})),
  inventory:Array.from({length:30},(_,i)=>({id:`STK-${1001+i}`,name:`${['Resistance band','Therapy tape','Disposable electrodes','Cold pack','Sanitising wipes','Exercise ball'][i%6]} · Lot ${Math.floor(i/6)+1}`,category:i%2?'Consumables':'Accessories',status:i%7===0?'Reorder':'In stock',detail:'Clinic store',quantity:(i*9+4)%84})),
  staff:therapists.map((name,i)=>({id:`ST-${1001+i}`,name,category:departments[i%6],status:i<8?'Available':'Off shift',detail:branches[i%2]})),misc:{}}
}
const storageKey='rehabone-demo-v1'
export const load = ():State => {try{const s=localStorage.getItem(storageKey);return s?JSON.parse(s):seed()}catch{return seed()}}
export const save = (data:State) => {try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{/* Browser storage may be unavailable. */}}
const mins=(time:string)=>Number(time.slice(0,2))*60+Number(time.slice(3))
const reservesSlot=(a:Appointment)=>!['Cancelled','No-show','Rescheduled','Waitlisted'].includes(a.status)
export const bookingRoster=(data:State,a:Appointment)=>a.group?data.appointments.filter(b=>b.group===a.group):[a]
export const canEditBooking=(data:State,a:Appointment)=>!['Cancelled','No-show','Rescheduled','Completed','In session'].includes(a.status)&&!bookingRoster(data,a).some(b=>['Completed','In session'].includes(b.status))
export function conflict(data:State,a:Appointment) {
  if(!reservesSlot(a))return undefined
  return data.appointments.find(b=>{
    if(b.id===a.id||b.date!==a.date||!reservesSlot(b)||mins(a.time)>=mins(b.time)+b.duration||mins(b.time)>=mins(a.time)+a.duration)return false
    if(a.patient&&b.patient===a.patient)return true
    if(a.group&&a.group===b.group&&a.time===b.time&&a.duration===b.duration&&a.branch===b.branch&&a.therapist===b.therapist&&a.room===b.room&&a.equipment===b.equipment)return false
    return b.therapist===a.therapist||(a.branch===b.branch&&(a.room===b.room||Boolean(a.equipment&&a.equipment===b.equipment)))
  })
}
export function appointmentSeries(a:Appointment,count:number):Appointment[] {
  if(count<=1)return [a]
  const start=Date.parse(`${a.date}T00:00:00Z`), series=a.series??uid('SER')
  return Array.from({length:Math.min(8,count)},(_,i)=>({...a,series,id:i?uid('A'):a.id,date:new Date(start+i*7*86400000).toISOString().slice(0,10)}))
}
type BookingInput=Pick<Appointment,'therapist'|'branch'|'date'|'time'|'type'|'room'|'equipment'>
export function saveVisitBooking(data:State,slot:BookingInput,patientIds:string[],options:{id?:string;visits?:number;waitlist?:boolean}={}):{data:State;appointment:Appointment;participants:number;occurrences:number}|{error:string} {
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(slot.time)||mins(slot.time)+visitMinutes>1440)return {error:'Choose a start time that leaves 45 minutes before midnight.'}
  if(!/^\d{4}-\d\d-\d\d$/.test(slot.date)||!Number.isFinite(Date.parse(slot.date)))return {error:'Choose a valid appointment date.'}
  const current=options.id?data.appointments.find(a=>a.id===options.id):undefined
  if(options.id&&(!current||!canEditBooking(data,current)))return {error:'This appointment can no longer be edited.'}
  const roster=current?bookingRoster(data,current):[]
  const live=roster.filter(a=>a.status==='Waitlisted'||reservesSlot(a))
  const ids=[...new Set([...live.map(a=>a.patient),...patientIds])]
  if(!ids.length||ids.some(id=>!data.patients.some(p=>p.id===id&&p.branch===slot.branch)))return {error:'Select at least one patient from this clinic branch.'}
  const waiting=current?current.status==='Waitlisted':Boolean(options.waitlist)
  if(waiting&&ids.length!==1)return {error:'A waitlist request is for one patient. To book a group, select Single visit or Weekly series.'}
  const template:Appointment={...slot,id:current?.id??uid('A'),patient:ids[0],duration:visitMinutes,status:waiting?'Waitlisted':'Scheduled',series:current?.series}
  const dates=appointmentSeries(template,current||waiting?1:options.visits??1)
  const replacements=dates.flatMap(visit=>{
    const group=ids.length>1?current?.group??uid('GRP'):current?.group
    return ids.map((patient,i)=>{
      const prior=live.find(a=>a.patient===patient)
      return {...visit,id:prior?.id??(i===0?visit.id:uid('A')),patient,group,status:prior?.status??visit.status}
    })
  })
  const replacing=new Set(replacements.map(a=>a.id))
  const base={...data,appointments:data.appointments.filter(a=>!replacing.has(a.id))}
  for(const a of replacements){
    const clash=conflict(base,a)
    if(clash){
      const name=data.patients.find(p=>p.id===a.patient)?.name??a.patient
      return {error:`${name} · ${pretty(a.date)} at ${a.time}: ${clash.patient===a.patient?'the patient already has an appointment':'the therapist, room, or equipment is already booked'}. No changes were saved.`}
    }
  }
  const indexed=new Map(replacements.map(a=>[a.id,a]))
  const sessions=data.sessions.map(s=>{const a=s.appointment?indexed.get(s.appointment):undefined;return a&&a.patient===s.patient&&!s.signed&&['Scheduled','Draft'].includes(s.status)?{...s,date:a.date}:s})
  return {data:{...base,appointments:[...base.appointments,...replacements],sessions},appointment:replacements.find(a=>a.id===current?.id)??replacements[0],participants:ids.length,occurrences:dates.length}
}
export function sessionAssignment(data:State,appointmentId:string,planId:string,sessionId?:string):{session:Session}|{error:string} {
  const appointment=data.appointments.find(a=>a.id===appointmentId)
  if(!appointment||!flow.slice(0,-1).includes(appointment.status))return {error:'This appointment cannot be assigned to a therapy session.'}
  if(data.sessions.some(s=>s.appointment===appointmentId))return {error:'A therapy session is already linked to this appointment.'}
  if(!data.plans.some(p=>p.id===planId&&p.patient===appointment.patient&&['Approved','Active'].includes(p.status)))return {error:'Select an approved treatment plan belonging to this patient.'}
  const prior=sessionId?data.sessions.find(s=>s.id===sessionId&&s.patient===appointment.patient&&!s.appointment&&!s.signed&&['Draft','Scheduled'].includes(s.status)):undefined
  if(sessionId&&!prior)return {error:'That therapy session is no longer available for this patient.'}
  return {session:{...prior,id:prior?.id??uid('S'),name:prior?.name??'Therapy session',patient:appointment.patient,date:appointment.date,status:appointment.status==='In session'?'In session':'Scheduled',notes:prior?.notes??'',appointment:appointment.id,plan:planId}}
}
export function finish(data:State, session:Session):State {
  const stored=data.sessions.find(s=>s.id===session.id)
  if(!stored||stored.patient!==session.patient||stored.signed)return data
  const updated={...stored,status:'Completed'}
  const already=data.timeline.some(t=>t.link===session.id&&t.name==='Therapy session completed')
  const programme=data.programmes.find(p=>p.patient===stored.patient&&p.status==='Active'&&(!stored.programme||p.id===stored.programme))
  return {...data,sessions:data.sessions.map(s=>s.id===session.id?updated:s),appointments:data.appointments.map(a=>a.id===stored.appointment&&a.patient===stored.patient?{...a,status:'Completed'}:a),
    programmes:already?data.programmes:data.programmes.map(p=>p.id===programme?.id?{...p,done:Math.min(p.target??10,(p.done??0)+1)}:p),
    invoices:data.invoices.some(i=>i.session===session.id)?data.invoices:[...data.invoices,{id:uid('INV'),patient:session.patient,date:day(),items:[{name:'Therapy session',amount:1200}],paid:0,discount:0,tax:0,session:session.id}],
    timeline:already?data.timeline:[{id:uid('EV'),patient:session.patient,name:'Therapy session completed',date:day(),status:'Completed',notes:'Clinical session closed.',link:session.id},...data.timeline]}
}
export function completeHome(data:State, id:string, patient:string):State {
  const item=data.home.find(r=>r.id===id&&r.patient===patient&&r.status==='Active')
  if(!item||(item.done??0)>=(item.target??1))return data
  return {...data,home:data.home.map(r=>r.id===id?{...r,done:(r.done??0)+1}:r)}
}
