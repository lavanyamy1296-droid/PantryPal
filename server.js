const http=require("http"),fs=require("fs"),path=require("path");
const PORT=process.env.PORT||3000,DB=path.join(__dirname,"data","pantry.json"),PUB=path.join(__dirname,"public");
const load=()=>{try{return JSON.parse(fs.readFileSync(DB,"utf8"))}catch{return {items:[],shopping:[]}}};
const save=d=>fs.writeFileSync(DB,JSON.stringify(d,null,2));
const send=(r,s,b,t="application/json")=>{r.writeHead(s,{"Content-Type":t});r.end(t==="application/json"?JSON.stringify(b):b)};
const body=req=>new Promise((ok,no)=>{let x="";req.on("data",c=>x+=c);req.on("end",()=>{try{ok(JSON.parse(x||"{}"))}catch(e){no(e)}})});
http.createServer(async(req,res)=>{const u=new URL(req.url,"http://localhost"),d=load();try{
if(u.pathname==="/api/data"&&req.method==="GET")return send(res,200,d);
if(u.pathname==="/api/items"&&req.method==="POST"){const b=await body(req);if(!b.name||!b.quantity||!b.expiry)return send(res,400,{error:"Name, quantity and expiry are required"});const x={id:Date.now().toString(),name:b.name.trim(),category:b.category||"Other",quantity:b.quantity.trim(),expiry:b.expiry};d.items.unshift(x);save(d);return send(res,201,x)}
if(u.pathname.startsWith("/api/items/")&&req.method==="DELETE"){d.items=d.items.filter(x=>x.id!==u.pathname.split("/").pop());save(d);return send(res,200,{ok:true})}
if(u.pathname==="/api/shopping"&&req.method==="POST"){const b=await body(req);if(!b.name)return send(res,400,{error:"Enter an item name"});const x={id:Date.now().toString(),name:b.name.trim(),done:false};d.shopping.unshift(x);save(d);return send(res,201,x)}
if(u.pathname.startsWith("/api/shopping/")&&req.method==="PUT"){const x=d.shopping.find(x=>x.id===u.pathname.split("/").pop());if(!x)return send(res,404,{error:"Not found"});x.done=!x.done;save(d);return send(res,200,x)}
if(u.pathname.startsWith("/api/shopping/")&&req.method==="DELETE"){d.shopping=d.shopping.filter(x=>x.id!==u.pathname.split("/").pop());save(d);return send(res,200,{ok:true})}
if(u.pathname.startsWith("/api/"))return send(res,404,{error:"API route not found"});
const file=path.join(PUB,u.pathname==="/"?"index.html":decodeURIComponent(u.pathname.slice(1)));if(!file.startsWith(PUB)||!fs.existsSync(file))return send(res,404,"Not found","text/plain");
const ext=path.extname(file),types={".html":"text/html",".css":"text/css",".js":"text/javascript"};send(res,200,fs.readFileSync(file),types[ext]||"application/octet-stream");
}catch(e){send(res,500,{error:"Server error"})}}).listen(PORT,()=>console.log(`PantryPal running at http://localhost:${PORT}`));
