const main = document.querySelector('#main');
const dialog = document.querySelector('#detail');
const orders = [
  {id:'DEMO-001',carrier:'EMC',from:'上海',to:'曼萨尼约',state:'未运行',self:false,today:true},
  {id:'DEMO-002',carrier:'CMA CGM',from:'上海',to:'桑托斯',state:'填报完成',self:true},
  {id:'DEMO-003',carrier:'EMC',from:'深圳',to:'曼萨尼约',state:'待资料',missing:true,today:true},
  {id:'DEMO-004',carrier:'EMC',from:'上海',to:'桑托斯',state:'处理异常',conflict:true}
];
const selected = new Set();
const history = orders.map(o => [o.state]);
let quick = '全部订单', filters = {}, current = 0, settingsTab = '取单范围';
const groups = ['全部订单','处理异常','今日截单','待资料'];
const fields = [['id','订单号'],['carrier','承运人'],['from','起运港'],['to','目的港']];
const settingRows = {
 '取单范围':[['上海 EMC','上海 · EMC · 南美'],['上海 CMA CGM LIBERTY','上海 · 指定船名']],
 '资料邮箱':[['上海资料公邮','客户补料 / 截单资料'],['华南资料公邮','SI 资料']],
 '业务规则':[['通用默认填写规则','保存前核对字段'],['深圳 EMC 专项填写规则','按原单条件匹配']],
 '连接与操作权限':[['订单与邮件','本地虚构样本'],['目标保存','仅更新演示状态'],['结果通知','外发关闭']]
};
function matches(o, group) {
 if(group==='全部订单') return true;
 return group==='今日截单' ? o.today : o.state===group;
}
function table(headers, rows) {
 return '<div class="scroll"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function button(text, action, cls='') {
 return '<button class="'+cls+'" data-action="'+action+'">'+text+'</button>';
}
function render() {
 const routes=['工作台','质量评价','系统设置'];
 const hash=decodeURIComponent(location.hash.slice(1));
 const route=routes.includes(hash)?hash:routes[0];
 document.querySelector('#title').textContent=route;
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',decodeURIComponent(a.hash.slice(1))===route));
 if(route==='系统设置'){
  main.innerHTML='<section class="panel"><header><h2>系统设置</h2></header><div class="tabs pad">'+Object.keys(settingRows).map(k=>button(k,'settings:'+k,k===settingsTab?'on':'')).join('')+'</div>'+table(['名称','配置内容'],settingRows[settingsTab])+'</section>';return;
 }
 if(route==='质量评价'){
  const rows=orders.flatMap((o,i)=>o.state==='填报完成'?[[o.id,'M 单','1 项',button(o.review||'查看比较结果','compare:'+i,'link')]]:[]);
  main.innerHTML='<section class="panel"><header><h2>测试单与人工正式单对比</h2></header>'+table(['测试订单','单证','内容差异','操作'],rows)+'</section>';return;
 }
 const done=orders.filter(o=>o.state==='填报完成');
 const summary=groups.map(g=>'<button class="summary-card summary-metric" aria-pressed="'+(g===quick)+'" data-action="quick:'+g+'"><span>'+g+'</span><strong>'+orders.filter(o=>matches(o,g)).length+'</strong></button>').join('');
 const filing='<section class="summary-card summary-filing"><span>填报情况</span><div class="summary-filing-row"><strong>M 单</strong><span>完成 '+done.length+'</span><span>未完成 '+(orders.length-done.length)+'</span></div><div class="summary-filing-row"><strong>VGM</strong><span>完成 '+done.filter(o=>!o.self).length+'</span><span>未完成 '+(orders.length-done.length)+'</span><span>自行申报 '+done.filter(o=>o.self).length+'</span></div></section>';
 const inputs=fields.map(([key,label])=>'<label>'+label+'<input name="'+key+'" placeholder="输入'+label+'"></label>').join('');
 const rows=orders.flatMap((o,i)=>{
  if(!matches(o,quick)||!fields.every(([k])=>o[k].toLowerCase().includes((filters[k]||'').toLowerCase()))) return [];
  return [['<input type="checkbox" aria-label="选择 '+o.id+'" data-select="'+i+'" '+(selected.has(i)?'checked':'')+'>',button(o.id,'open:'+i,'link')+'<small>'+o.from+' → '+o.to+' · '+o.carrier+'</small>',o.state+'<small>'+(o.state==='填报完成'?'M 单已保存 · VGM '+(o.self?'自行申报':'已保存'):'固定测试单')+'</small>',button(o.state==='处理中'?'继续处理':'运行','single:'+i,'primary')+' '+button('查看详情','open:'+i,'link'),o.state==='填报完成'?button('查看比较结果','compare:'+i,'link'):'待比较']];
 });
 main.innerHTML='<div class="workbench-summary">'+summary+filing+'</div><form class="panel" id="search"><header><h2>检索系统订单</h2></header><div class="filters pad">'+inputs+'</div><div class="actions">'+button('清空条件','clear')+' <button class="primary">检索系统订单</button></div></form><section class="panel"><header><h2>订单台账</h2><span class="badge">固定测试单</span></header><p class="notice">演示样本 · 测试结果保存在当前页面，邮件外发已关闭。</p><div class="toolbar"><button class="primary" data-action="run" '+(selected.size?'':'disabled')+'>运行所选（'+selected.size+'）</button></div>'+table(['选择','订单标识','截单处理进度','邮件与记录','测试对比'],rows)+(rows.length?'':'<p class="pad">没有符合条件的订单</p>')+'</section>';
 fields.forEach(([k])=>main.querySelector('[name="'+k+'"]').value=filters[k]||'');
}
function sheet(o) {
 const rows=[['目的港',o.to,'M 单附件 · 目的港'],['件数',o.conflict?'120':'100','M 单附件 · 件数'],['正本张数','3','M 单附件 · 正本份数']];
 if(!o.self) rows.push(['VGM','12,400 KG','VGM 附件 · 核实总重']);
 return rows;
}
function finish(i){
 const o=orders[i];
 o.stage=3;
 o.review='';
 o.state=o.missing?'待资料':o.conflict?'处理异常':'填报完成';
 history[i].push(o.state);
}
function processView(i){
 const o=orders[i],stage=o.stage??(o.state==='未运行'?0:3);
 const attachments=(o.missing?[]:['M 单']).concat(o.self?[]:['VGM']).map(name=>
  '<details><summary>'+name+'附件.xlsx</summary>'+table(['字段','附件原值'],sheet(o).filter(row=>name==='VGM'?row[0]==='VGM':row[0]!=='VGM').map(row=>row.slice(0,2)))+'</details>').join('');
 const source='<h3>客户原始邮件</h3><article><strong>主题：'+o.id+' 截单资料</strong><br>'+ (o.missing?'随附 VGM 附件，提单资料稍后补发。':o.self?'请按附件制作提单，本票 VGM 我司自行申报。':'请按随附 M 单制作提单，VGM 请按附件代办。')+'</article>'+attachments;
 const failed=o.missing||o.conflict;
 const check=o.missing?'缺少 M 单附件，等待客户补料。':o.conflict?'件数冲突：M 单附件为 120，订单记录为 100。请单证确认。':'本票资料齐全，目的港及件数与订单一致。VGM '+(o.self?'由客户自行申报。':'由我方办理。');
 if(stage===0)return source+button('提取字段并预检','advance','primary');
 if(stage===1)return '<h3>字段预检</h3>'+table(['字段','提取值','来源'],sheet(o).filter(row=>!o.missing||row[0]==='VGM'))+'<article>'+check+'</article>'+button(failed?'生成待办':'查看待填测试单','advance','primary');
 if(stage===2)return '<h3>待保存测试单 · TEST-'+o.id.slice(-3)+'</h3>'+table(['填报字段','采用值'],sheet(o).map(row=>row.slice(0,2)))+'<article>VGM 办理方式：'+(o.self?'客户自行申报':'我方代办')+'</article>'+button('保存并回读测试单','advance','primary');
 return '<h3>'+o.state+'</h3><article>'+(failed?check:'测试单保存回执：M 单已保存。VGM '+(o.self?'由客户自行申报。':'已保存。')+' 回读字段与本轮填写一致。')+'</article>'+button(failed?'查看待办正文':'核对人工正式单',failed?'tab:邮件正文':'tab:测试对比','primary')+' '+button('重新演示','restart');
}
function show(i,tab='邮件正文'){
 current=i;
 const o=orders[i], done=o.state==='填报完成';
 const message=o.missing?'来信中仅有 VGM 附件，请补充本票 M 单附件。':o.conflict?'附件件数为 120 箱，订单记录为 100 箱，请确认本次提单应显示的件数。':o.self?'M 单已保存。根据客户来信，VGM 由客户自行申报。':'M 单和 VGM 已保存至测试单。请核对本轮填报结果。';
 const tabs=['单票处理','邮件正文','测试对比','历史与更新'];
 document.querySelector('#detail-title').textContent=o.id+' · 订单详情';
 let content;
 if(tab==='单票处理'){content=processView(i);}else if(tab==='邮件正文'){
  content='<h3>本轮资料</h3><p>'+o.carrier+' · '+o.from+' → '+o.to+'</p><p>客户来件附件：'+(o.missing?'VGM.xlsx':o.self?'M单.xlsx':'M单.xlsx、VGM.xlsx')+'</p><h3>结果邮件正文预览</h3><article>'+(['未运行','处理中'].includes(o.state)?'本轮正文尚未生成。':message)+'</article>';
 }else if(tab==='测试对比'){
  const rows=sheet(o).map(([name,value,source])=>[name,source,value,name==='正本张数'?'<mark>THREE</mark>':value,name==='正本张数'?'内容差异':'一致']);
  content=done?'<h3>测试单与人工正式单</h3><p>内容差异 1 项 · '+(o.review||'待人工复核')+'</p>'+table(['字段','来源','AI 测试单','人工正式单','比较结果'],rows)+'<details><summary>查看差异原文与位置</summary><article>M 单附件 · 正本份数：3<br>测试单 · 正本张数：3 ORIGINALS<br>人工正式单 · 正本张数：THREE ORIGINALS</article></details><div class="toolbar">'+button('确认差异可接受','accept')+button('标记需修改','revise')+button('下载比较报告','download')+'</div>':'<p>本轮尚无已保存的格式件。</p>';
 }else content='<ol>'+history[i].map(s=>'<li>'+s+'</li>').join('')+'</ol>';
 document.querySelector('#detail-body').innerHTML='<div class="pad"><span class="badge">演示样本</span><p>'+o.state+'</p><div class="tabs">'+tabs.map(k=>button(k,'tab:'+k,k===tab?'on':'')).join('')+'</div>'+content+'</div>';
 if(!dialog.open) dialog.showModal();
}
document.addEventListener('submit',e=>{
 if(e.target.id!=='search')return;
 e.preventDefault();filters=Object.fromEntries(new FormData(e.target));render();
});
document.addEventListener('change',e=>{
 if(!e.target.hasAttribute('data-select'))return;
 const i=Number(e.target.dataset.select);
 if(e.target.checked)selected.add(i);else selected.delete(i);
 const run=main.querySelector('[data-action="run"]');
 run.disabled=!selected.size;run.textContent='运行所选（'+selected.size+'）';
});
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-action]');if(!target)return;
 e.preventDefault();
 const [action,arg]=target.dataset.action.split(':');
 if(action==='single'||action==='restart'){
  const i=action==='restart'?current:Number(arg),o=orders[i];
  if(o.batch)return;
  if(action==='restart'||o.stage===undefined||o.stage===3){o.stage=0;o.review='';o.state='处理中';history[i].push('启动单票演示');}
  render();show(i,'单票处理');return;
 }
 if(action==='advance'){
  const o=orders[current];
  if(o.stage===undefined){o.stage=0;o.state='处理中';}
  if(o.stage===2||(o.stage===1&&(o.conflict||o.missing)))finish(current);
  else {o.stage++;history[current].push(o.stage===1?'提取字段并完成预检':'生成待填测试单');}
  render();show(current,'单票处理');return;
 }
 if(action==='accept'||action==='revise'){
  const o=orders[current];o.review=action==='accept'?'复核通过':'需修改';history[current].push(o.review+' · 正本张数');render();show(current,'测试对比');return;
 }
 if(action==='download'){
  const o=orders[current],lines=sheet(o).map(([name,val,src])=>[name,src,val,name==='正本张数'?'THREE':val].join(' | '));
  const url=URL.createObjectURL(new Blob([[o.id,'字段 | 来源 | AI 测试单 | 人工正式单',...lines,o.review||'待人工复核'].join('\n')],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=o.id+'-比较报告.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return;
 }
 if(action==='open'||action==='compare'){show(Number(arg),action==='compare'?'测试对比':'邮件正文');return;}
 if(action==='tab'){show(current,arg);return;}
 if(action==='settings')settingsTab=arg;
 if(action==='quick')quick=arg;
 if(action==='clear'){filters={};quick='全部订单';}
 if(action==='run'){
  const batch=[...selected].filter(i=>orders[i].state!=='处理中');
  if(batch.length===1){selected.clear();const i=batch[0];orders[i].stage=0;orders[i].review='';orders[i].state='处理中';history[i].push('启动单票演示');render();show(i,'单票处理');return;}
  selected.clear();
  batch.forEach(i=>{orders[i].batch=true;orders[i].state='处理中';history[i].push('开始处理 · 读取本轮资料');});
  setTimeout(()=>{
   batch.forEach(i=>{orders[i].batch=false;finish(i);});
   render();if(dialog.open)show(current);
  },900);
 }
 render();
});
document.querySelector('#close').onclick=()=>dialog.close();
window.addEventListener('hashchange',render);
render();
