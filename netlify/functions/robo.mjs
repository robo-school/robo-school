export default async function (request){
 const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
 try{
 const url=process.env.ROBO_URL,key=process.env.ROBO_KEY;
 if(!key||!url?.startsWith('https://script.google.com/macros/s/'))throw Error();
 const post=request.method==='POST';
 if(!post&&request.method!=='GET')return reply({ok:false},405);
 let data;
 if(post){
 if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('content-type')!=='application/json')return reply({ok:false},403);
 const raw=await request.text();if(raw.length>16000)return reply({ok:false},413);
 data=JSON.parse(raw);if(data.trap)return reply({ok:false},400);
 }
 const r=await fetch(url,{method:'POST',body:JSON.stringify({key,action:post?'save':'list',data}),signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error();
 const o=await r.json();return reply(o,o.ok?200:400);
 }catch{return reply({ok:false},503)}
}
