'use strict';
let basket=read('cart',null);
const cart=el('cart'), body=el('cartBody'), input=el('pick');
function saveBasket(){write('cart',basket);el('badge').textContent=fa(basket?.qty||0)}
function changePick(delta){const n=Math.max(1,(integer(input.value)||1)+delta);input.value=fa(n).replaceAll('٬','')}
document.querySelector('[data-step=up]').onclick=()=>changePick(1);
document.querySelector('[data-step=down]').onclick=()=>changePick(-1);
function openCart(){if(!cart.open)cart.showModal();render()}
el('add').onclick=()=>{const qty=integer(input.value);if(!qty||qty+(basket?.qty||0)>1000000){notify('تعداد صحیح بین ۱ و ۱٬۰۰۰٬۰۰۰ وارد کنید.');return}
  basket={qty:qty+(basket?.qty||0),id:crypto.randomUUID(),};saveBasket();openCart()};
el('bag').onclick=()=>{openCart()};el('close').onclick=()=>cart.close();
cart.onclick=e=>{if(e.target===cart && !cart.contains(document.elementFromPoint(e.clientX,e.clientY)))cart.close()};
function render(){
  el('cartTitle').textContent='سبد خرید';
  if(!basket){body.innerHTML='<p class="empty">سبد خرید شما خالی است.</p><button class="primary full" id="done">انتخاب زعفران</button>';el('done').onclick=()=>cart.close();return}
  const {qty}=basket, sub=qty*UNIT;
  body.innerHTML='<div class="cartproduct"><img src="saffron.webp" alt=""><div><h3>زعفران قاینات</h3><span class="fine">هر مثقال '+money(UNIT)+'</span></div></div><div class="row"><div class="step"><button id="plus" aria-label="افزایش در سبد">+</button><input id="count" aria-label="تعداد در سبد" inputmode="numeric"><button id="minus" aria-label="کاهش در سبد">−</button></div><button class="linkbutton" id="remove">حذف از سبد</button></div><hr><div class="row"><span>جمع کالا</span><strong>'+money(sub)+'</strong></div><p class="fine">هزینهٔ ارسال پس از تکمیل نشانی مشخص می‌شود.</p><button class="primary full" id="next">ادامه و ثبت نشانی</button>';
  const field=el('count');field.value=String(qty).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[+c]);
  function updateQty(n){if(!n||n>1000000){field.value=qty;notify('تعداد معتبر وارد کنید.');return}if(n!==qty){basket.qty=n;basket.id=crypto.randomUUID();saveBasket();render()}}
  field.onchange=()=>updateQty(integer(field.value));el('plus').onclick=()=>updateQty(qty+1);el('minus').disabled=qty<=1;el('minus').onclick=()=>updateQty(qty-1);
  el('remove').onclick=()=>{basket=null;saveBasket();render()};
  el('next').onclick=()=>location.assign('checkout.html');
}
saveBasket();
if(location.hash==='#cart')openCart();
window.addEventListener('pageshow',()=>{basket=read('cart',null);el('badge').textContent=fa(basket?.qty||0);if(cart.open)render()});
