(() => {
  const fixtures = new Map(window.preallocationOrders.map(c => [c.id,c]));
  function checks(c) {
    return Object.keys(c.labels).map(field => {
      const values = ["instruction","system","bc"].map(k => c.docs[k][field] ?? null);
      const present = values.filter(v => v !== null);
      const different = new Set(present).size > 1;
      const reviewed = c.reviewed[field]?.every((v,i) => v === values[i]);
      const blocking = different && !reviewed;
      const accepted = c.docs.mail_update[field] || c.docs.system[field] || c.docs.bc[field] || c.docs.instruction[field];
      return {field,label:c.labels[field],so:c.so,status:blocking?"conflict":present.length?"match":"missing",blocking,
        accepted_value:blocking?null:accepted,message:blocking?"来源值不同，请核实":different?"已按本票演示核实记录处理":"",
        sources:Object.fromEntries(["instruction","system","bc"].map((k,i)=>[k,{scope:"so",value:values[i]}]))};
    });
  }
  const orders = window.preallocationOrders.map(c=>{
    const s=c.docs.system;
    return {id:c.id,order_no:c.id,customer:c.customer,fields:{...s,so:[c.so],pod:s.pod||c.docs.bc.pod,vessel:s.vessel_voyage,voyage:s.vessel_voyage.split(" ").pop(),etd:Date.parse(s.etd),people:{},order_tags:[]},
      process:"ready",process_label:"待运行",comparison:"unreviewed",comparison_label:"尚未比较",attention:[],trigger:"manual",duration_ms:null,sample_mode:"retrospective",scope_id:"scope"};
  });
  const records=["scope","group","mailbox"].map((kind,i)=>({kind,id:kind,name:["深圳预配范围","演示批次","客服资料公邮"][i],enabled:true,branch_ids:[2],folders:["INBOX"],order_nos:orders.map(r=>r.order_no),node_groups:["sent"],mailbox_id:"mailbox",address:"archive@example.com",revision:1}));
  let monitor=false;
  const runs=[];
  const results=new Map(), evaluations=new Map(), reviews=new Map();
  const pdf=id=>window.demoFiles[id];
  window.demoDocument=id=>pdf(id)?.preview;
  const messages=new Map();
  window.demoDownload=id=>pdf(id)?.pdf||messages.get(id);
  function saveMessage(m){
    const id=m.id+"-eml";
    if(messages.has(id))URL.revokeObjectURL(messages.get(id));
    const utf8=s=>btoa(Array.from(new TextEncoder().encode(s),b=>String.fromCharCode(b)).join(""));
    const boundary="demo_"+crypto.randomUUID();
    const lines=["MIME-Version: 1.0","From: service@example.invalid","To: "+m.to.map(x=>x.address).join(", "),
      "Cc: "+m.cc.map(x=>x.address).join(", "),"Subject: =?UTF-8?B?"+utf8(m.subject)+"?=",
      'Content-Type: multipart/mixed; boundary="'+boundary+'"',"","--"+boundary,
      'Content-Type: text/plain; charset="utf-8"',"Content-Transfer-Encoding: base64","",utf8(m.body)];
    for(const a of m.attachments){
      lines.push("--"+boundary,"Content-Type: application/pdf","Content-Transfer-Encoding: base64",
        "Content-Disposition: attachment; filename*=UTF-8''"+encodeURIComponent(a.filename),"",pdf(a.id).bytes.match(/.{1,76}/g).join("\r\n"));
    }
    lines.push("--"+boundary+"--","");
    messages.set(id,URL.createObjectURL(new Blob([lines.join("\r\n")],{type:"message/rfc822"})));
    return {...m,eml_file_id:id};
  }
  const attachment=(id,filename)=>({id,filename});
  function compare(r) {
    const ai=results.get(r.id)?.mail;
    const samples=window.demoHumanMail[r.id];
    if(!ai || !samples?.length)return null;
    const human=samples.map((m,i)=>({
      ...m,id:r.id+"-human-mail-"+i,role:i?"supplement":"primary",
      to:m.to.map(address=>({address})),cc:m.cc.map(address=>({address})),
      attachments:m.files.map(id=>attachment(id,r.fields.so[0]+"-人工SO.pdf"))
    }));
    const addresses=ms=>[...new Set(ms.flatMap(m=>[...m.to,...m.cc].map(a=>a.address.toLowerCase())))].sort().join(";");
    const hashes=ms=>[...new Set(ms.flatMap(m=>m.attachments.map(a=>pdf(a.id).hash)))].sort().join(";");
    const cleanSubject=s=>s.replace(/^(?:re|回复)\s*[:：]\s*/i,"").trim();
    const equal=(a,b)=>a===b?"equal":"different";
    const parts={recipients:equal(addresses([ai]),addresses(human)),subject:equal(cleanSubject(ai.subject),cleanSubject(human[0].subject)),
      body:equal(ai.body,human.map(m=>m.body).join("\n")),attachments:equal(hashes([ai]),hashes(human))};
    return {ai,human:human.map(saveMessage),metrics:{parts}};
  }
  function verification(r,issues){
    const c=fixtures.get(r.id);
    return {id:r.id+"-verify",role:"内部核实",to:[{address:"operations@example.invalid"}],cc:[{address:c.cc}],
      subject:"请协助核实预配资料 / "+r.id+" / "+c.so,
      body:"操作同事，您好！\n\n核对 "+c.so+" 的托书、系统和 BC 时，发现以下差异：\n"+
        issues.map(x=>x.label+"：系统为 "+(x.sources.system.value||"未提供")+"，BC 为 "+(x.sources.bc.value||"未提供")+"，托书为 "+(x.sources.instruction.value||"未提供")+"。").join("\n")+
        "\n烦请核对本票应采用的值，并回复确认依据，以便继续准备对客预配。谢谢！",attachments:[attachment(r.id+"-bc",c.so+"-BC.pdf")]};
  }
  function mail(r){
    const c=fixtures.get(r.id);
    const values=Object.fromEntries(checks(c).map(x=>[x.field,x.accepted_value]));
    return {id:r.id+"-ai",to:[{address:c.to}],cc:[{address:c.cc}],subject:"Re: "+c.customer+"订舱 / "+c.id+" / "+c.so,
      body:"您好，\n\n请查收附件 "+c.so+"，并核对以下订舱信息。\n"+["pol","pod","containers","vessel_voyage","etd"].map(k=>c.labels[k]+"："+values[k]).join("\n")+"\n请于 "+c.cutoff+" 前提供补料和 VGM。如有差异，烦请回复告知。谢谢！",
      attachments:[{id:r.id+"-so",filename:c.so+"-对客SO.pdf"}]};
  }
  function detail(r){
    const c=fixtures.get(r.id),result=checks(c),issues=result.filter(x=>x.blocking).map(x=>({so:c.so,message:x.label+"待核实"}));
    const bc=c.id+"-bc",instruction=c.id+"-instruction",so=c.id+"-so",done=r.process==="completed",ran=r.process!=="ready";
    const documents=[{id:bc,filename:c.so+"-BC.pdf"},{id:instruction,filename:c.id+"-托书.pdf"}];
    const files=documents.map((d,i)=>({id:d.id,original_filename:d.filename,file_role:i?"booking_instruction":"bc"}));
    if(done)files.push({id:so,file_role:"customer_so",original_filename:c.so+"-对客SO.pdf"});
    return {order:r,current_review:reviews.get(r.id)||{},business_status:{status:!ran?"ready":issues.length?"manual":"succeeded",stage:ran?"business_done":null},
      demo_mail:results.get(r.id)?.mail,business:{id:r.id+"-"+r.updated_at,checks_json:ran?result:[],result_json:{
      documents,coverage:[{so:c.so,candidates:[{file_id:bc,filename:documents[0].filename}],file_id:bc,basis:"按本票订舱号匹配的本轮模拟 BC"}],
      instruction_candidates:[{file_id:instruction,filename:documents[1].filename}],instruction_file_id:instruction,
      issues:ran?issues:[],reconciliation_passed:done,verification_mail_ids:(results.get(r.id)?.verification||[]).map(x=>x.id),
      customer_files:done?[{status:"verified",source_file_id:bc,file_id:so,validation:{company_review:[{label:"对客抬头",name:c.customer,reason:"按本票订舱方生成展示副本"}]}}]:[]}},business_files:files};
  }
  function page(q){
    const values=(r,k)=>[].concat(r[k]??r.fields[k]??"").map(String);
    const filters=JSON.parse(q.get("business_filters")||"{}");
    let items=orders.filter(r=>Object.entries(filters).every(([k,v])=>!v.length || (k==="etd"?Date.parse(v[0])<=r.fields.etd && r.fields.etd<Date.parse(v[1])+86400000:[].concat(v).some(x=>values(r,k).some(s=>s.includes(x))))));
    const count=(key,value)=>items.filter(r=>r[key]===value).length;
    const completed=count("process","completed"), equivalent=count("comparison","equivalent"), different=count("comparison","different");
    const durations=items.filter(r=>r.process==="completed" && r.duration_ms!=null).map(r=>r.duration_ms).sort((a,b)=>a-b);
    const mid=Math.floor(durations.length/2);
    const median=durations.length%2?durations[mid]:(durations[mid-1]+durations[mid])/2;
    const summary={orders:items.length,completed,manual_completed:completed,incomplete:items.length-completed,waiting:count("process","waiting"),compared:equivalent+different,equivalent,different,unreviewed:count("comparison","unreviewed"),median_ms:durations.length?median:null,p90_ms:durations[Math.ceil(durations.length*.9)-1]??null,duration_samples:durations.length,queued:0,running:0,failed:0,rerun:count("process","ready")};
    const status=q.get("status"), comparison=q.get("comparison");
    items=items.filter(r=>(!status||r.process===status||(status==="incomplete"&&r.process!=="completed"))&&(!comparison||r.comparison===comparison||(comparison==="compared"&&r.comparison!=="unreviewed"))&&(!q.get("sample_mode")||q.get("sample_mode")===r.sample_mode)&&(r.order_no+r.customer).includes(q.get("keyword")||""));
    const offset=Number(q.get("offset"));return {summary,total:items.length,items:items.slice(offset,offset+Number(q.get("limit")||50)),queried_at:Date.now(),coverage:"作品集演示 · 虚构订单"};
  }
  function execute(r,action){
    const started=performance.now();
    if(action==="preallocation"){
      r.attention=checks(fixtures.get(r.id)).filter(x=>x.blocking).map(x=>x.label+"待核实");
      r.process=r.attention.length?"waiting":"completed";
      r.process_label=r.attention.length?"待补充／核实":"本地预配完成";
      const issues=checks(fixtures.get(r.id)).filter(x=>x.blocking);
      results.set(r.id,{mail:issues.length?null:saveMessage(mail(r)),verification:issues.length?[saveMessage(verification(r,issues))]:[]});
      r.duration_ms=Math.max(0,performance.now()-started);
      evaluations.delete(r.id);
      r.updated_at=Date.now();r.comparison="unreviewed";r.comparison_label="尚未比较";
    }
    if(action==="evaluation" || (action==="preallocation" && r.process==="completed" && window.demoHumanMail[r.id]?.length)){
      const result=compare(r);
      if(!result)return {order_id:r.id,error:r.process==="completed"?"未找到同轮人工邮件":"请先完成本票预配"};
      evaluations.set(r.id,result);
      const same=Object.values(result.metrics.parts).every(x=>x==="equal");
      r.comparison=same?"equivalent":"different";r.comparison_label=same?"一致":"不一致";
      const labels={recipients:"收抄名单",subject:"主题",body:"正文",attachments:"附件"};
      const differences=Object.keys(labels).filter(k=>result.metrics.parts[k]!=="equal").map(k=>labels[k]);
      r.comparison_note=same?"各项一致":differences.join("、")+"有差异";
    }
    if(r.process==="waiting"){r.comparison_label="待核实后比较";r.comparison_note="尚未生成对客预配";}
    const id=crypto.randomUUID();runs.unshift({id,order_id:r.id,order_no:r.order_no,status:"succeeded",created_at:Date.now(),duration_ms:action==="preallocation"?r.duration_ms:performance.now()-started,stage:"done",kind:action,counts:{}});
    return {order_id:r.id,execution_id:id};
  }
  function route(path,q,method,body){
    if(path.endsWith("/source-preview"))return {source:{id:path.split("/")[3].replace(/-so$/,"-bc"),filename:"原始BC.pdf"},summary:"沿用本轮 BC，承运代理栏替换为本票对客抬头，其余业务字段保留原件值。"};
    if(path.endsWith("/preview"))return {pages:1};
    if(path==="/api/workbench")return page(q);
    if(path.endsWith("/filter-options"))return Object.fromEntries(Object.keys({...orders[0],...orders[0].fields}).map(k=>[k,[...new Set(orders.flatMap(r=>[].concat(r[k]??r.fields[k]??"")).filter(v=>typeof v==="string"))].map(value=>({label:value,value}))]));
    if(path.endsWith("/actions"))return body.order_ids.map(id=>execute(orders.find(r=>r.id===id),body.action));
    if(path==="/api/configuration/monitor"){monitor=body.enabled;return {};}
    if(path==="/api/configuration"){if(body.record){const record={...body.record,id:body.record.id||crypto.randomUUID()};const i=records.findIndex(x=>x.id===record.id);if(i<0)records.push(record);else records[i]=record;}return {records,monitor_enabled:monitor,credential_ready:{}};}
    const r=orders.find(r=>path.split("/")[3]===r.id);
    if(r){
      if(path.endsWith("/verification-mails"))return {items:results.get(r.id)?.verification||[]};
      if(path.endsWith("/process")){
        if(body.review){reviews.set(r.id,body.review);const c=fixtures.get(r.id);
          for(const x of body.review.corrections||[])if(["bc","instruction"].includes(x.source)&&x.field in c.labels)c.docs[x.source][x.field]=x.value;
        }
        return execute(r,"preallocation");
      }
      if(path.endsWith("/mail-evaluation")){
        if(method==="POST"){const x=execute(r,"evaluation");if(x.error)throw Error(x.error);}
        const result=evaluations.get(r.id),ai=results.get(r.id)?.mail;
        return result?{status:"completed",result}:{status:ai?"ready":"needs_ai",current_ai_mail_id:ai?.id,ai_versions:ai?[ai]:[]};
      }
      return detail(r);
    }
    if(path.endsWith("/summary"))return {orders:orders.length,executions:runs.length,calls:0,retries:0};
    if(path.endsWith("/health"))return {services:{api:"healthy",controller:"healthy",workers:[]}};
    if(path.includes("/executions/"))return {execution:runs.find(r=>path.endsWith(r.id)),events:[],files:[],calls:[]};
    if(["/api/runs","/api/executions","/api/calls"].includes(path)){const items=path.endsWith("calls")?[]:runs;return {items,total:items.length};}
    if(path.endsWith("/demo-runs")||path.endsWith("/integration-runs"))return {id:execute(orders[0],"refresh").execution_id};
    throw Error("此操作超出演示范围");
  }
  window.fetch=async(input,init={})=>{
    const url=new URL(input.url||input,location.href),method=init.method||input.method||"GET";
    try{const body=init.body?JSON.parse(init.body):method==="POST"&&input instanceof Request?await input.clone().json():{};
      return Response.json(route(url.pathname,url.searchParams,method,body));}catch(e){return Response.json({detail:e.message},{status:400});}
  };
})();
