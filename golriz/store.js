'use strict';
let basket=read('cart',null), currentSettings, receipt=null, sending=false;
const cart=el('cart'), body=el('cartBody'), input=el('pick');
function saveBasket(){write('cart',basket);el('badge').textContent=fa(basket?.qty||0)}
function changePick(delta){const n=Math.max(1,(integer(input.value)||1)+delta);input.value=fa(n).replaceAll('٬','')}
document.querySelector('[data-step=up]').onclick=()=>changePick(1);
document.querySelector('[data-step=down]').onclick=()=>changePick(-1);
async function openCart(){if(!cart.open)cart.showModal();render();try{currentSettings=await config();render()}catch(e){body.textContent=errorText(e)}}
el('add').onclick=()=>{const qty=integer(input.value);if(!qty||qty+(basket?.qty||0)>1000000){notify('تعداد صحیح بین ۱ و ۱٬۰۰۰٬۰۰۰ وارد کنید.');return}
  basket={qty:qty+(basket?.qty||0),id:crypto.randomUUID(),zone:basket?.zone||'local'};receipt=null;saveBasket();openCart()};
el('bag').onclick=()=>{receipt=null;openCart()};el('close').onclick=()=>cart.close();
cart.onclick=e=>{if(e.target===cart && !cart.contains(document.elementFromPoint(e.clientX,e.clientY)))cart.close()};
function render(){
  el('cartTitle').textContent=receipt?'رسید آزمایشی':'سبد خرید';
  if(receipt){body.innerHTML='<p class="alert">سفارش آزمایشی ثبت شد. وجهی پرداخت نشده است.</p><div id="receiptInfo"></div><button class="secondary full" id="done">بازگشت به فروشگاه</button>';el('receiptInfo').textContent='شناسه '+receipt.id.slice(0,8)+' · '+fa(receipt.qty)+' مثقال · '+money(receipt.qty*receipt.price);el('done').onclick=()=>cart.close();return}
  if(!basket){body.innerHTML='<p class="empty">سبد خرید شما خالی است.</p><button class="primary full" id="done">انتخاب زعفران</button>';el('done').onclick=()=>cart.close();return}
  const {qty,zone}=basket, sub=qty*UNIT;
  body.innerHTML='<div class="cartproduct"><img src="saffron.webp" alt=""><div><h3>زعفران قاینات</h3><span class="fine">هر مثقال '+money(UNIT)+'</span></div></div><div class="row"><div class="step"><button id="plus" aria-label="افزایش در سبد">+</button><input id="count" aria-label="تعداد در سبد" inputmode="numeric"><button id="minus" aria-label="کاهش در سبد">−</button></div><button class="linkbutton" id="remove">حذف از سبد</button></div><hr><label for="zone">مسیر ارسال نسبت به مبدأ</label><select id="zone"></select><div class="row"><span>جمع کالا</span><strong>'+money(sub)+'</strong></div><div class="row"><span>هزینهٔ پست</span><strong id="fee"></strong></div><div class="row"><span id="sumLabel"></span><strong id="sum"></strong></div><p class="alert" id="scope"></p><button class="primary full" id="pay">پرداخت آزمایشی</button><p class="err" role="status" id="err"></p>';
  el('scope').textContent=API?'سفارش آزمایشی در پنل مدیر ثبت می‌شود. درگاه پرداخت هنوز فعال نیست.':'این سفارش فقط در همین مرورگر ذخیره می‌شود. درگاه پرداخت هنوز فعال نیست.';
  for(const [key,val] of Object.entries(zones))el('zone').add(new Option(val,key));
  const field=el('count');field.value=String(qty).replace(/\d/g,c=>'۰۱۲۳۴۵۶۷۸۹'[+c]);
  function updateQty(n){if(!n||n>1000000){field.value=qty;notify('تعداد معتبر وارد کنید.');return}if(n!==qty){basket.qty=n;basket.id=crypto.randomUUID();saveBasket();render()}}
  field.onchange=()=>updateQty(integer(field.value));el('plus').onclick=()=>updateQty(qty+1);el('minus').disabled=qty<=1;el('minus').onclick=()=>updateQty(qty-1);
  el('zone').value=zone;el('zone').onchange=e=>{basket.zone=e.target.value;basket.id=crypto.randomUUID();saveBasket();render()};
  el('remove').onclick=()=>{basket=null;saveBasket();render()};
  const fee=currentSettings?quote(qty,zone,currentSettings):null;
  el('fee').textContent=fee===null?'نیاز به استعلام':money(fee);el('sumLabel').textContent=fee===null?'مبلغ بدون پست':'جمع با پست';el('sum').textContent=money(sub+(fee??0));
  el('pay').disabled=!currentSettings||sending;
  el('pay').onclick=async()=>{if(sending)return;sending=true;body.querySelectorAll('button,input,select').forEach(x=>x.disabled=true);el('close').disabled=true;cart.oncancel=e=>e.preventDefault();
    try{receipt=await orderSubmit(basket,currentSettings);basket=null;saveBasket();render()}catch(e){render();el('err').textContent=errorText(e)}finally{sending=false;cart.oncancel=null;el('close').disabled=false;if(el('pay'))el('pay').disabled=false}};
}
if(API)el('help').textContent='یک سفارش آزمایشی در پنل مدیر ثبت می‌شود. وجهی دریافت و بسته‌ای ارسال نمی‌شود.';
saveBasket();
