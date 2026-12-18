'use strict';
// Only a local owner file can open this channel. It signs a fresh challenge.
if(window.opener){
  const publicKey={"kty": "EC", "x": "LmP7IqjmPAzjY8r13QF-LJ9suCOc-zV6Nfb8nuGPQTc", "y": "dH0Po1zl88801e-oRApC9U6Bj9gCUTL_4R7Yzvb2gC0", "crv": "P-256"};
  window.addEventListener('message',async event=>{
    if(event.source!==window.opener||event.origin!=='null'||event.data!=='golriz-owner-connect'||event.ports.length!==1)return;
    const port=event.ports[0], challenge=crypto.getRandomValues(new Uint8Array(32));
    let trusted=false;
    const expiry=setTimeout(()=>port.close(),15000);
    port.onmessage=async({data})=>{
      if(!trusted){
        try{
          const key=await crypto.subtle.importKey('jwk',publicKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
          if(!(data instanceof ArrayBuffer)||!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,data,challenge)){port.close();return}
          trusted=true;clearTimeout(expiry);port.postMessage({ready:true,central:API});
        }catch{port.close()}return;
      }
      const {seq,path,body}=data||{};
      try{
        let result;
        if(path==='admin/settings'){
          if(API)result=await request(path,body);
          else{if(body)write('settings',{...read('settings',blank),...body});result=read('settings',blank)}
        }else if(path==='admin/orders'&&body===undefined)result=await orders();
        else if(/^admin\/orders\/[a-f0-9-]{36}$/.test(path)&&body){
          if(API)result=await request(path,body);
          else{const name='order.'+path.slice(13),old=read(name,null);if(!old)throw Error('سفارش پیدا نشد.');write(name,{...old,...body});result=true}
        }else throw Error('درخواست ناشناخته است.');
        port.postMessage({seq,result});
      }catch(e){port.postMessage({seq,error:errorText(e)})}
    };
    port.postMessage({challenge});
  });
}
