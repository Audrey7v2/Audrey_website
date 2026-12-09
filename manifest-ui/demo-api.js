(() => {
'use strict';
const now = () => new Date().toISOString();
const uuid = () => crypto.randomUUID();
const fact = (state,label) => ({state,label});
const waiting = fact('waiting','待处理');
const success = fact('success','填报完成');
const batches = new Map(), groups = new Map(), records = new Map(), configHistory = [];
let revision = 1;
const samples = window.manifestCases.map((c,i) => ({
  ...c, id:c.system.order_id, number:c.order, target:'TEST-'+c.order, targetId:uuid(), file:uuid(),
  scenario:c.selfDeclared?'self':'normal', kind:'specific', group:'legacy:selected',
  note:{text:'',revision:0}, runs:[], carrier:c.system.carrier.name, destination:c.system.destination
}));
function config(key,value,state='published',basis='演示初始配置'){
  const record={key,value:{schema_version:'1',...value},state,basis,revision:(records.get(key)?.revision||0)+1,updated_at:now()};
  records.set(key,record);configHistory.unshift(record);return record;
}
config('demo-mail',{kind:'mailbox',name:'上海资料公邮',address:'documentation@example.invalid',branches:[1],folders:['INBOX','截单资料']});
config('shanghai',{kind:'scope',name:'上海 EMC',branches:[1],carriers:[4538],ports:[],routes:[],vessel:'',mailbox_key:'demo-mail',window:{start:'2026-12-01',end:'2026-12-31'},rule_keys:['general']});
config('general',{kind:'rule',name:'通用默认填写规则',capability:'manifest_precheck_v1',stage:'filing',basis:'保存前核对提单字段',compatible_release:'0.12.0'});
config('shenzhen-emc',{kind:'rule',name:'深圳 EMC 专项填写规则',capability:'shenzhen_emc_v1',stage:'filing',basis:'按原单条件匹配深圳 EMC',compatible_release:'0.12.0'});
groups.set('scope:shanghai',{key:'scope:shanghai',name:'上海 EMC 测试组',source_kind:'production_test',source_scope:'shanghai',rule_keys:['general'],execution:'manual'});
const stages=[['documents','读取客户邮件及附件'],['recognition','提取 M 单与 VGM 字段'],['precheck','核对订单及附件'],['filing','保存并回读测试单'],['correspondence','生成结果正文']];
function operatorMail(s){
 const {result,todos,customer}=window.manifestReviews[s.number];
 const reference = `订单 ${s.number}（M 提单号 ${s.system.mbl_number}）`;
 const opening = `您好，${reference}的截单资料已处理，请核对以下结果。`;
 const reply = customer.replace(/^您好，/, `您好，关于${reference}，`);
 return [opening,'处理结果',result,'待办事项',todos.map((t,i)=>(i+1)+'. '+t).join('\n'),'对客话术',reply].join('\n\n');
}
function outcome(s){
  return window.manifestReviews[s.number].result;
}
function start(s,completed=false){
  const r={id:uuid(),created_at:now(),phase:completed?5:0,comparison:completed};s.runs.unshift(r);revision++;
  if(!completed){
    const timer=setInterval(()=>{r.phase++;revision++;if(r.phase>=5){r.comparison=true;clearInterval(timer);}},1100);
  }
  return r;
}
samples.forEach(s=>start(s,true));
function eligibleResult(s,r){return r?.phase===5 && ['normal','self'].includes(s.scenario);}
function preview(s){
  const r=s.runs[0];
  return {action:r?'rerun':'start',order_id:s.id,order_number:s.number,target_id:s.targetId,target_number:s.target,run_id:r?.id,selected_message_id:r?s.file:null,archive_eml_file_id:r?null:s.file,material_id:s.file,rule_references:['通用默认填写规则'],mail_subject:s.subject,received_at:s.received,eligible:!r||r.phase===5,reason:r&&r.phase<5?'batch_order_running':null};
}
function row(s,r=s.runs[0]){
  const saved=eligibleResult(s,r), finished=r?.phase===5, comparing=saved&&r.comparison;
  const state=!r?'waiting':!finished?'running':saved?'completed':'waiting';
  const label=!r?'未运行':!finished?stages[r.phase][1]:saved?'填报及正文流程已完成':outcome(s);
  return {...s.system, nodes:s.system.nodes||['待截单'], material_id:s.file, run_id:r?.id, sort_group:1,pending_materials:0,
    review:r?.phase===5?{...window.manifestReviews[s.number],mail:operatorMail(s)}:null,note:s.note,test_run:preview(s),test_target:{number:s.target,state:'created',label:'已建好'},processing_state:state,progress:{state,label,detail:r&&finished?outcome(s):'',started_at:r?.created_at},
    mail:fact('received','已收到'),filing:fact(state,label),m:saved?success:waiting,vgm:saved?(s.scenario==='self'?fact('not_applicable','自行申报'):success):waiting,body:finished?fact('ready','可查看'):waiting,notification:fact('disabled','演示外发关闭'),
    comparison:comparing?fact('completed','比较完成'):waiting,comparison_counts:comparing?{content:s.content_count,normal:0,format:0}:{}};
}
function comparison(s,r){
 const specs=s.content_fields.map(field=>field==='hs_code'?['content','HS 编码','空','740311']:['content','空箱重量','空','六个箱均已填写']);
 const differences=specs.map(([category,title,ai,human],i)=>({id:'m:'+i,kind:s.content_fields[i]==='tare_weight'?'vgm':'m',field:s.content_fields[i],title,category,ai,human,change:'changed',ai_location:'page:1/'+title,human_location:'page:1/'+title,ai_fragments:[{text:ai,changed:category==='content'}],human_fragments:[{text:human,changed:category==='content'}]}));
 const groups=differences.map(d=>({...d,situation:'ai_empty',boxes:[],difference_ids:[d.id]}));
 const members=differences.flatMap((d,index)=>{
   if(d.field!=='tare_weight')return [d];
   const boxes=['DEMU9803023','DEMU9803024','DEMU9803025','DEMU9803026','DEMU9803027','DEMU9803028'];
   const rows=boxes.map(box=>({...d,id:d.id+':'+box,box,human:'已填写',human_fragments:[{text:'已填写',changed:true}]}));
   groups[index]={...groups[index],boxes,difference_ids:rows.map(row=>row.id)};
   return rows;
 });
 return {id:'result-'+r.id,state:'completed',created_at:r.created_at,coverage:{m:'已比较双方最新有效版本',vgm:s.scenario==='self'?'客户自行申报，本轮未保存':'已核对本轮 VGM'},version_ids:s.selfDeclared?['m-ai','m-human']:['m-ai','m-human','vgm-ai','vgm-human'],content_count:groups.length,normal_count:0,format_count:0,unresolved_count:0,differences:members,groups};
}
function query(q){
 let rows=samples.filter(s=>s.kind===q.source_kind&&(!q.source_key||s.group===q.source_key)).map(s=>row(s));
 for(const k of ['order_number','mbl_number','carrier','customer','operators','nodes','route','mail','filing','body','comparison','notification','vessel','voyage','origin','destination','created_at','etd','cutoff']){
  const v=q[k];if(!v||v==='any'||Array.isArray(v)&&!v.length)continue;
  rows=rows.filter(r=>{const val=r[k]?.state??r[k]?.name??r[k];if(k==='body')return (val==='ready')===(v==='yes');
    if(typeof v==='object'&&!Array.isArray(v)){const date=(val||'').slice(0,10);return (!v.start||date>=v.start)&&(!v.end||date<=v.end);}
    const list=Array.isArray(val)?val:[val];return (Array.isArray(v)?v:[v]).some(x=>list.some(y=>String(y?.name??y).toLowerCase().includes(String(x).toLowerCase())));});
 }
 const rules={all:()=>true,unrun:r=>!r.run_id,exceptions:r=>r.progress.label.includes('冲突'),cutoff_today:r=>new Date(r.cutoff).toLocaleDateString()===new Date().toLocaleDateString(),awaiting_materials:r=>r.pending_materials>0,m_completed:r=>r.m.state==='success',m_incomplete:r=>r.m.state!=='success',vgm_completed:r=>r.vgm.state==='success',vgm_incomplete:r=>r.vgm.state==='waiting',vgm_self_declared:r=>r.vgm.state==='not_applicable'};
 const summary=Object.fromEntries(Object.entries(rules).map(([k,p])=>[k,rows.filter(p).length]));
 window.manifestQualityQuery={...q};
 rows=rows.filter(rules[q.quick_filter]||rules.all);
 return {items:rows.slice((q.page-1)*q.page_size,q.page*q.page_size),total:rows.length,candidates:{},summary,queried_at:now()};
}
function endpoint(url,method,b){
 const p=url.pathname.split('/').filter(Boolean).slice(2),[area,env,key,id,sub]=p;
 const s=samples.find(s=>s.id===id),r=s&&(s.runs.find(r=>r.id===url.searchParams.get('run'))||s.runs[0]);
 if(area==='system')return {environment:'development',code_version:'演示版',production_processing:false};
 if(area==='settings'){
  if(!key)return {records:[...records.values()],history:configHistory,operational:{external_mode:'模拟',production_processing:'未启用',order_read:'本地样本',mail_read:'演示附件',save:'仅测试单',send:'外发关闭',rules:'通用规则与专项规则'}};
  if(key==='preview')return {matched:[],excluded:0,unknown:0};
  if(method==='PUT')return config(key,b.value,b.state,b.basis);
 }
 if(area==='directory')return {items:[...new Set(samples.map(s=>({carrier:s.carrier,operator:s.system.operators[0]?.name,customer:s.system.customer.name,port:s.destination,nodes:'待截单'})[key]).filter(Boolean))].filter(name=>name.toLowerCase().includes((url.searchParams.get('keyword')||'').toLowerCase())).map(name=>({id:name,name,label:name,query_value:name})),has_more:false};
 if(area==='workbench'){
  if(key==='query')return query(b);
  if(key==='changes')return {revision:String(revision),active:samples.some(s=>s.runs[0]?.phase<5)};
  if(key==='catalog')return {routes:[]};
  if(s&&sub==='note'){s.note={text:b.text,revision:s.note.revision+1};revision++;return s.note;}
  if(s)return {item:row(s,r),runs:s.runs.map(x=>({...x,state:x.phase<5?'running':'completed'})),steps:r?stages.slice(0,Math.min(r.phase+1,5)).map(([name,label],i)=>({name,label,state:i===r.phase?'running':name==='filing'&&!eligibleResult(s,r)&&r.phase===5?'skipped':'succeeded',started_at:r.created_at,attempt_count:1})):[],problems:[],source_history:[],pending:[],material:{received_original:s.received,qualification_ref:s.subject},rules:null,correspondence:r?.phase===5?{body:operatorMail(s)}:null};
 }
 if(area==='testing'){
  if(key==='groups'){if(sub==='members'){b.order_ids.forEach(order=>{const s=samples.find(s=>s.id===order);if(s)s.group=id;});revision++;return {};}
   if(method==='PUT'){groups.set(id,b);return b;}return {groups:[...groups.values()]};}
  if(key==='batches')return id?batches.get(id):{batches:[...batches.values()]};
  if(key==='runs'){if(batches.has(b.request_id))return batches.get(b.request_id);
   const items=b.items.map(it=>{const s=samples.find(s=>s.id===it.order_id);return {id:uuid(),order_id:s.id,order_number:s.number,run_id:start(s).id,state:'queued'};});
   const batch={id:b.request_id,concurrency:items.length,created_at:now(),stopped:false,items};batches.set(batch.id,batch);return batch;}
  if(sub==='run-preview')return preview(s);
  if(s)return {sources:[{source_kind:s.kind,source_key:s.group,simulation:true}],targets:[{number:s.target,state:'created'}],candidates:[],preparations:[],import_results:[],imported_files:[{id:s.file,source_reference:s.mail}]};
 }
 if(area==='quality'&&s){
  const result=eligibleResult(s,r)?comparison(s,r):null;
  if(sub==='compare')return result;
  return {order_id:id,order_number:s.number,run_id:r?.id,versions:result?result.version_ids.map(id=>({id,kind:id.split('-')[0],role:id.split('-')[1]})):[],history:[],field_labels:{},current:result};
 }
 throw Error('当前演示样本未配置此操作');
}
window.readManifestQuality=()=>{
 const q=window.manifestQualityQuery||{source_kind:JSON.parse(localStorage.getItem('manifest:development:workbench:source')||'"specific"')};
 return query({...q,quick_filter:'all',page:1,page_size:samples.length}).items;
};
window.fetch=async(input,init)=>{
 const req=input instanceof Request?input:new Request(input,init),url=new URL(req.url);
 try{const body=['GET','HEAD'].includes(req.method)?{}:await req.clone().json();
 return Response.json(endpoint(url,req.method,body)??{});}
 catch(error){return Response.json({detail:error.message},{status:400});}
};
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href*="/api/v1/"]');if(!a)return;
 event.preventDefault();
 const parts=new URL(a.href).pathname.split('/'),s=samples.find(s=>s.id===parts[6]);if(!s)return;
 const r=s.runs.find(r=>'result-'+r.id===parts.at(-1))||s.runs[0];
 let text,name;
 if(parts.includes('reports')){text=[s.number,'字段 | AI 测试单 | 人工正式单',...comparison(s,r).differences.map(d=>[d.title,d.ai,d.human].join(' | '))].join('\n');name='比较报告.txt';}
 else if(parts.includes('versions')){const version=parts[parts.indexOf('versions')+1], [kind,role]=version.split('-');text=s.number+' · '+kind.toUpperCase()+' 单差异摘录\n'+comparison(s,r).differences.filter(d=>d.kind===kind).map(d=>(d.box?d.box+' ':'')+d.title+'：'+(role==='human'?d.human:d.ai)).join('\n');name=kind+'-差异摘录.txt';}
 else {
   const link=document.createElement('a');
   link.download=parts.at(-1)==='m'?s.attachment:s.mail;
   link.href='data:application/octet-stream;base64,'+s.downloads[link.download];
   link.click();return;
 }
 const link=document.createElement('a'),blob=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));link.href=blob;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(blob),1000);
});
const prefix='manifest:development:workbench:';
if(localStorage.getItem(prefix+'source')===null)localStorage.setItem(prefix+'source','"specific"');
const observer=new MutationObserver(()=>{
 const bar=document.querySelector('.topbar');if(!bar||bar.querySelector('.demo-links'))return;
 const links=document.createElement('div');links.className='demo-links';links.innerHTML='<b>五票模拟资料回放</b><a href="documents/manifest/data-flow.html">五票资料与分步演示</a><a href="documents/manifest/prd.html">查看 PRD</a><a href="work.html">返回项目集</a>';bar.append(links);
});
observer.observe(document.body,{childList:true,subtree:true});
})();
