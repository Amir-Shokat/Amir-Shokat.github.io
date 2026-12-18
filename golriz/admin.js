'use strict';
let settings,all=[],visible=[],editing;
el('mode').textContent=API?'پنل خصوصی · سفارش‌های آزمایشی همهٔ دستگاه‌ها در این سرور ثبت می‌شوند.':'پنل نمایشی · فقط سفارش‌های همین مرورگر را می‌بینید. ارقام واقعی کسب‌وکار را در دستگاه مشترک وارد نکنید.';
for(const [k,v] of Object.entries(zones))el('bandZone').add(new Option(v,k));
const dateFa=s=>new Date(s).toLocaleDateString('fa-IR');
const fmt=n=>n===null?'نامشخص':fa(n);
const sum=(list,fn)=>list.reduce((a,b)=>a+fn(b),0);
const net=o=>[o.cost,o.pack,o.shipping,o.post].some(x=>x==null)?null:o.qty*(o.price-o.cost)+o.shipping-o.pack-o.post;
const status=o=>o.status==='cancelled'?'لغوشده':'در انتظار پرداخت';
function cell(row,val){row.insertCell().textContent=val}
function button(row,title,handler){const b=document.createElement('button');b.textContent=title;b.className='linkbutton';b.onclick=()=>run(handler);row.insertCell().append(b)}
async function run(action){try{el('pageError').textContent='';await action()}catch(e){el('pageError').textContent=errorText(e);notify(errorText(e))}}
function value(id){const raw=el(id).value.trim();if(raw==='')return null;const n=integer(raw);if(n===null||n>1000000000)throw Error('مبلغ یا وزن باید یک عدد صحیح معتبر باشد.');return n}
function showReport(){
  const days=Number(el('period').value);visible=all.filter(o=>!days||Date.now()-Date.parse(o.date)<days*86400000);
  const active=visible.filter(o=>o.status!=='cancelled'), known=active.filter(o=>net(o)!=null);
  const totals=[['سفارش باز',fa(active.length)],['ارزش کالای سفارش‌ها',money(sum(active,o=>o.qty*o.price))],['سود برآوردی',active.length&&!known.length?'تکمیل هزینه‌ها':money(sum(known,net))],['دریافتی واقعی',money(0)]];
  const cards=el('metrics');cards.replaceChildren();totals.forEach(([label,v],i)=>{const box=document.createElement('div');box.className='card';box.textContent=label;const b=document.createElement('b');b.textContent=v;box.append(b);if(i===2){const s=document.createElement('small');s.textContent='هزینهٔ کامل '+fa(known.length)+' از '+fa(active.length)+' سفارش';box.append(s)}cards.append(box)});
  const rows=el('rows');rows.replaceChildren();for(const o of visible){const r=rows.insertRow();[o.id.slice(0,8),dateFa(o.date),fa(o.qty),fa(o.qty*o.price),fmt(o.shipping),fmt(net(o)),status(o)].forEach(v=>cell(r,v));button(r,'ویرایش',()=>openDetail(o))}
  el('empty').hidden=visible.length>0;
}
function showSettings(){for(const k of ['cost','pack','tare'])el(k).value=settings[k]??'';const bands=el('bands');bands.replaceChildren();
  settings.rates.forEach((v,i)=>{const r=bands.insertRow();[zones[v.zone],fa(v.max),fa(v.fee)].forEach(t=>cell(r,t));button(r,'حذف',()=>save({rates:settings.rates.filter((_,idx)=>idx!==i)}))})}
async function load(){[settings,all]=await Promise.all([config(true),orders()]);showSettings();showReport()}
async function save(patch){if(API)await request('admin/settings',patch);else write('settings',{...read('settings',blank),...patch});await load();notify('ذخیره شد.')}
function bindForm(id,fn){el(id).onsubmit=e=>{e.preventDefault();run(fn)}}
bindForm('costForm',()=>save({cost:value('cost'),pack:value('pack')}));
bindForm('tareForm',()=>save({tare:value('tare')}));
bindForm('bandForm',async()=>{const max=value('max'),fee=value('fee'),zone=el('bandZone').value;if(!max||fee===null)throw Error('سقف وزن و مبلغ تعرفه را وارد کنید.');const rates=settings.rates.filter(r=>r.zone!==zone||r.max!==max);rates.push({max,fee,zone});await save({rates});el('max').value=el('fee').value=''});
function openDetail(o){editing=o;el('orderInfo').textContent='رسید '+o.id.slice(0,8)+' · '+zones[o.zone]+' · '+fa(o.qty)+' مثقال';for(const k of ['cost','pack','post','shipping','status'])el('o'+k).value=o[k]??'';el('detail').showModal()}
bindForm('editOrder',async()=>{const changes={status:el('ostatus').value};for(const k of ['cost','pack','post','shipping'])changes[k]=value('o'+k);if(API)await request('admin/orders/'+editing.id,changes);else write('order.'+editing.id,{...editing,...changes});el('detail').close();await load();notify('سفارش به‌روز شد.')});
el('close').onclick=()=>el('detail').close();el('period').onchange=showReport;el('refresh').onclick=()=>run(load);
el('csv').onclick=()=>{const data=[['شناسه','تاریخ','وضعیت','مسیر','تعداد مثقال','فروش واحد','ارزش کالا','خرید واحد','بسته‌بندی','پست مشتری','پست واقعی','سود برآوردی','دریافتی واقعی'],...visible.map(o=>[o.id,o.date,status(o),zones[o.zone],o.qty,o.price,o.qty*o.price,o.cost,o.pack,o.shipping,o.post,o.status==='cancelled'?null:net(o),0])];const encode=v=>'"'+String(v??'').replaceAll('"','""')+'"';const url=URL.createObjectURL(new Blob(['\uFEFF'+data.map(r=>r.map(encode).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='golriz-orders.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)};
run(load);
