'use strict';
const basket=read('cart',null);
const draftKey=localKey+'address.'+(basket?.id||'');
const ids=['province','county','city','postal','street'];
let locations,settings,address,submitting=false;
function values(){return Object.fromEntries(ids.map(k=>[k,el(k).value.trim()]))}
function saveDraft(){sessionStorage.setItem(draftKey,JSON.stringify(values()))}
function choices(id,items,selected=''){
  const field=el(id);field.replaceChildren(new Option('انتخاب '+({province:'استان',county:'شهرستان',city:'شهر'}[id]),''));
  for(const name of [...items].sort((a,b)=>a.localeCompare(b,'fa')))field.add(new Option(name,name));
  field.disabled=!items.length;field.value=items.includes(selected)?selected:'';
}
function counties(selected=''){choices('county',Object.keys(locations[el('province').value]||{}),selected)}
function cities(selected=''){choices('city',locations[el('province').value]?.[el('county').value]||[],selected)}
function normalizedPostal(s){return s.replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632))}
function showAddress(){el('addressForm').hidden=false;el('reviewPanel').hidden=true;el('heading').textContent='نشانی ارسال';el('stage').textContent='سبد خرید / نشانی ارسال';el('shipping').textContent='—';el('shipNote').textContent='پس از تکمیل نشانی بررسی می‌شود.'}
async function init(){
 if(!basket?.qty){location.replace('./#cart');return}
 el('quantity').textContent=fa(basket.qty)+' مثقال';el('subtotal').textContent=money(basket.qty*UNIT);
 try{
  el('retry').hidden=true;el('formError').textContent='';
  [locations,settings]=await Promise.all([fetch('./locations.json').then(r=>{if(!r.ok)throw Error();return r.json()}),config()]);
  const draft=JSON.parse(sessionStorage.getItem(draftKey)||'{}');
  choices('province',Object.keys(locations),draft.province);counties(draft.county);cities(draft.city);
  el('postal').value=draft.postal||'';el('street').value=draft.street||'';el('review').disabled=false;
  if(API)el('testNote').textContent='برای تست، نشانی نمونه وارد کنید. اطلاعات این سفارش در بخش خصوصی فروشگاه ثبت می‌شود.';
 }catch{el('formError').textContent='بارگذاری فهرست نشانی انجام نشد. اتصال را بررسی کنید.';el('retry').hidden=false}
}
el('retry').onclick=init;
el('province').onchange=()=>{counties();cities();saveDraft()};el('county').onchange=()=>{cities();saveDraft()};el('city').onchange=saveDraft;
for(const k of ['postal','street'])el(k).oninput=()=>{el(k).setCustomValidity('');saveDraft()};
el('addressForm').onsubmit=e=>{
 e.preventDefault();address=values();address.postal=normalizedPostal(address.postal);
 if(!locations[address.province]?.[address.county]?.includes(address.city))return;
 el('postal').setCustomValidity(/^\d{10}$/.test(address.postal)?'':'کد پستی ۱۰ رقمی وارد کنید.');
 el('street').setCustomValidity(address.street.length>=5?'':'نشانی دقیق شامل خیابان و پلاک را وارد کنید.');
 if(!el('addressForm').reportValidity())return;
 saveDraft();el('addressForm').hidden=true;el('reviewPanel').hidden=false;el('heading').textContent='بررسی سفارش';el('stage').textContent='سبد خرید / نشانی ارسال / بررسی سفارش';
 el('addressSummary').textContent=[address.province,address.county,address.city].join('، ')+'\n'+address.street;el('postalSummary').textContent='کد پستی '+address.postal;
 const fee=quote(basket.qty,deliveryZone(address,settings.origin),settings);
 el('shipping').textContent=fee===null?'—':money(fee);el('shipNote').textContent=fee===null?'تعرفهٔ این مقصد هنوز تکمیل نشده است.':'جمع با ارسال: '+money(fee+basket.qty*UNIT);
 window.scrollTo(0,0);el('edit').focus();
};
el('edit').onclick=()=>{showAddress();el('province').focus()};
el('submitOrder').onclick=async()=>{
 if(submitting)return;
 submitting=true;el('submitOrder').disabled=el('edit').disabled=true;
 try{
  const current=read('cart',null);if(current?.id!==basket.id){location.replace('./#cart');return}
  const receipt=await orderSubmit(basket,address,settings);
  if(read('cart',null)?.id===basket.id)write('cart',null);
  sessionStorage.removeItem(draftKey);el('checkoutLayout').hidden=true;el('receiptPanel').hidden=false;
  el('heading').textContent='رسید آزمایشی';el('stage').textContent='سفارش ثبت شد';
  el('receiptText').textContent='شناسهٔ '+receipt.id.slice(0,8)+' · '+fa(receipt.qty)+' مثقال · '+money(receipt.qty*receipt.price)+' بابت کالا. وجهی پرداخت نشده است.';
  address=null;el('addressForm').reset();el('addressSummary').textContent=el('postalSummary').textContent='';window.scrollTo(0,0);
 }catch(e){el('formError').textContent=errorText(e)}finally{submitting=false;el('submitOrder').disabled=el('edit').disabled=false}
};
init();
