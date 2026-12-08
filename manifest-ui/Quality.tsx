import { useEffect,useState } from "react";
import { Button, Col, Row, Segmented, Statistic, Table, Tag } from "antd";
import sample from "./quality-sample.json";

const types = ["符合资料/等义差异", "有问题但已提醒", "正确跳过拆并单", "不通过", "证据不足"];
const labels = ["填写符合资料或等义", "实际问题已具体提醒", "正确跳过拆并单", "存在未提醒的问题", "证据不足"];
const fields: Record<string,string> = {goods_description_en:"英文品名",remarks:"备注",tare_weight:"空箱重量",vgm_weight:"VGM 重量",explanation:"说明",release_type:"放货方式",vessel_voyage:"船名航次",hs_code:"HS 编码",port_of_discharge:"卸货港",port_of_loading:"起运港",consignee:"收货人",container_information:"箱信息",original_count:"正本张数",notify_party:"通知人",destination:"目的地",package_count:"件数",shipper:"发货人",total_packages:"总件数",issue_place_date:"签发地点与日期",cell_p1_t1_r11_c1:"格式件第 1 页表格单元格",marks:"唛头",measurement:"体积",container_type:"箱型",gross_weight:"毛重",seal_no:"封号"};
const verdicts = ["通过·符合资料或等义","通过·已提醒","不通过·实际问题未提醒","证据不足"];
const names = ["符合资料或等义","问题已提醒","问题未提醒","证据不足"];
const count = (type:string) => sample.filter(o=>o.type===type).length;
const pass = types.slice(0,3).reduce((sum,type)=>sum+count(type),0);
const differences = sample.flatMap(o=>o.fields);
const percent = (n:number,total:number) => (n*100/total).toFixed(2)+"%";

export function ArchiveLedger(){
 return <section><h2>历史订单台账</h2><p>上海 · 2026 年 11 月 · 全部订单 {sample.length} 票</p><Table rowKey="id" size="small" dataSource={sample} pagination={{pageSize:12,showSizeChanger:false}} columns={[{title:"匿名订单",render:(_,o)=>"SH-"+String(o.id).padStart(3,"0")},{title:"核查范围",render:(_,o)=>o.type===types[2]?"拆并单跳过":"已比较格式件"},{title:"整票结论",render:(_,o)=>labels[types.indexOf(o.type)]}]}/></section>;
}
type DemoRow={order_number:string;review:null|{todos:string[];closed:boolean;result:string;reason:string;mail:string}};
export function DemoQuality(){
 const read=()=>(window as unknown as {readManifestQuality:()=>DemoRow[]}).readManifestQuality();
 const [rows,setRows]=useState(read);
 useEffect(()=>{const timer=setInterval(()=>setRows(read()),1000);return ()=>clearInterval(timer)},[]);
 const reviewed=rows.filter(r=>r.review);
 const pending=reviewed.filter(r=>r.review!.todos.length>0);
 const closed=pending.filter(r=>r.review!.closed);
 return <section className="portfolio-quality"><h2>整票业务质量</h2>
 <p>本批 {rows.length} 票，已评价 {reviewed.length} 票。按原始资料、填报结果和当轮邮件逐票核查。</p>
 <Row gutter={[16,16]}>{[["无需核对",reviewed.length-pending.length],["数据或业务要求需核对",pending.length],["需核对中 · 已提醒闭环",closed.length],["需核对中 · 提醒不完整",pending.length-closed.length]].map(([label,n])=><Col key={label} xs={12} md={6}><Statistic title={label} value={n} suffix="票"/></Col>)}</Row>
 <p>已提醒闭环指邮件具体交代了问题和下一步，由单证内部处理或礼貌请客户补充。客户回复与实际办结另行跟进。</p>
 {rows.map(r=><article key={r.order_number} style={{borderTop:"1px solid #dce3df",padding:"16px 0"}}><strong>{r.order_number}</strong>　<Tag color={r.review?.closed?"green":"orange"}>{r.review?(r.review.closed?"已提醒闭环":"提醒不完整"):"待本轮完成"}</Tag>
 {r.review&&<><p>{r.review.reason}</p><details><summary>查看本轮邮件正文</summary><div className="mail-body" style={{whiteSpace:"pre-wrap"}}>{r.review.mail}</div></details></>}</article>)}
 </section>;
}
export function Quality(){
 const [type,setType]=useState("全部"), [tab,setTab]=useState("整票核查");
 const visible=sample.filter(o=>type==="全部"||o.type===type);
 const rows=Object.entries(fields).map(([key,name])=>{
   const items=differences.filter(d=>d[0]===key);
   return {key,name,total:items.length,counts:verdicts.map(v=>items.filter(d=>d[1]===v).length)};
 }).sort((a,b)=>b.counts[2]-a.counts[2]||b.total-a.total);
 return <section className="portfolio-quality">
 <div className="page-heading"><div><h1>上海截单质量核查</h1><p>2026 年 11 月 · 固定历史批次，每票取最新已完成运行。</p></div></div>
 <Row gutter={[16,16]} style={{background:"white",padding:20,borderTop:"3px solid #12695f"}}>
 {[[ "整票业务通过率",percent(pass,sample.length),pass+" / "+sample.length+" 票" ],["填报符合资料",count(types[0])+" 票","122 票进入格式件对比"],["存在未提醒的问题",count("不通过")+" 票","同票多项问题按一票计"],["证据不足",count("证据不足")+" 票","保留在总分母中"]].map(([label,value,detail])=><Col key={label} xs={12} md={6}><Statistic title={label} value={value}/><small>{detail}</small></Col>)}
 </Row>
 <p>通过的 {pass} 票包括填写符合资料或等义的 27 票、同轮正文已指出具体问题的 19 票，以及正确跳过拆并单的 7 票。</p>
 <Segmented options={["整票核查","字段差异"]} value={tab} onChange={v=>setTab(String(v))}/>
 {tab==="整票核查"?<>
 <h3>整票判定</h3><div style={{display:"flex",gap:6,flexWrap:"wrap",marginBottom:12}}>{["全部",...types].map((t,i)=><Button key={t} size="small" type={type===t?"primary":"default"} onClick={()=>setType(t)}>{i?labels[i-1]:"全部"} {i?count(t):sample.length}</Button>)}</div>
 <Table key={type} size="small" rowKey="id" dataSource={visible} pagination={{pageSize:8,showSizeChanger:false}} expandable={{expandedRowRender:o=><div>{o.fields.length?o.fields.map(([f,v],i)=><p key={i}>{fields[f]||f}　<Tag>{names[verdicts.indexOf(v)]}</Tag></p>):<p>{o.type===types[2]?"按拆并单规则跳过填报。":"本票无内容差异条目；整票分类还考虑原资料及补充核查。"}</p>}</div>}} columns={[{title:"匿名样本",render:(_,o)=>"SH-"+String(o.id).padStart(3,"0")},{title:"整票结论",render:(_,o)=>labels[types.indexOf(o.type)]},{title:"内容差异",render:(_,o)=>o.fields.length+" 项"}]}/>
 </>:<><h3>字段差异裁决 · {differences.length} 项</h3><p>{verdicts.map((v,i)=>names[i]+" "+differences.filter(d=>d[1]===v).length+" 项").join("　·　")}。另有 16 处待核对区域单列。</p>
 <Table size="small" rowKey="key" dataSource={rows} pagination={{pageSize:8,showSizeChanger:false}} scroll={{x:620}} columns={[{title:"字段",dataIndex:"name"},{title:"差异项",dataIndex:"total"},...names.map((name,i)=>({title:name,render:(_:unknown,r:typeof rows[number])=>r.counts[i],sorter:(a:typeof rows[number],b:typeof rows[number])=>a.counts[i]-b.counts[i]}))]}/>
 </>}
 <details><summary>核查依据与计算口径</summary><p>整票业务通过率 = 确认通过票数 ÷ 全部核查票数。按实际填写是否符合当轮资料单独统计，进入比较的 122 票中有 27 票确认符合，占 {percent(27,122)}。具体提醒须能对应到当票的问题。</p><p>逐项核对 AI 测试单、人工格式件、客户有效资料、保存结果及同轮邮件正文。字段表仅统计被标出的内容差异，完整字段准确率还需要全部适用字段实例的核查结果。</p></details>
 </section>;
}
