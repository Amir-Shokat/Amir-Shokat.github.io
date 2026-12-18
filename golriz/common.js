'use strict';
const API = !!document.querySelector('meta[name="central-orders"]');
const UNIT = 1540000;
const zones = {local:'درون‌شهری', province:'درون‌استانی', near:'استان همجوار', far:'استان غیرهمجوار'};
const blank = {cost:null, pack:null, tare:null, rates:[]};
const nf = new Intl.NumberFormat('fa-IR');
const fa = n => nf.format(n);
const money = n => n == null ? 'نامشخص' : fa(n)+' تومان';
const el = id => document.getElementById(id);
function integer(s) {
  const clean=String(s).trim().replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632);
  return /^\d+$/.test(clean) && Number.isSafeInteger(Number(clean)) ? Number(clean) : null;
}
const localKey='golriz.demo.v1.';
function read(key, fallback){const val=localStorage.getItem(localKey+key);return val===null?fallback:JSON.parse(val)}
function write(key,value){localStorage.setItem(localKey+key,JSON.stringify(value))}
async function request(path,data){
  const res=await fetch('./api/'+path,data===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store'});
  if(!res.ok) throw Error(res.status===401?'ورود مدیر لازم است.':'ارتباط با سرور برقرار نشد. دوباره تلاش کنید.');
  return res.json();
}
async function config(admin=false){return API?request(admin?'admin/settings':'catalog'):read('settings',blank)}
function quote(q,z,s){
  if(s.tare==null)return null;
  const weight=s.tare+q*4.6083;
  const band=s.rates.filter(r=>r.zone===z && weight<=r.max).sort((a,b)=>a.max-b.max)[0];
  return band?band.fee:null;
}
async function orderSubmit(basket,s){
  const {id,qty,zone}=basket;
  if(API)return request('orders',{id,qty,zone});
  const found=read('order.'+id,null);
  if(found)return found;
  const order={id,qty,zone,date:new Date().toISOString(),price:UNIT,shipping:quote(qty,zone,s),cost:s.cost,pack:s.pack,post:null,status:'pending'};
  write('order.'+id,order);return order;
}
async function orders(){if(API)return request('admin/orders');return Object.keys(localStorage).filter(k=>k.startsWith(localKey+'order.')).map(k=>JSON.parse(localStorage.getItem(k))).sort((a,b)=>b.date.localeCompare(a.date))}
function notify(msg){const box=el('toast');box.textContent=msg;clearTimeout(notify.timer);notify.timer=setTimeout(()=>box.textContent='',3600)}
const errorText=e=>e.message||'عملیات انجام نشد. دوباره تلاش کنید.';
