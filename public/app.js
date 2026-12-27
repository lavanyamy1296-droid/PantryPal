const $=id=>document.getElementById(id),icons={Grains:"🌾",Vegetables:"🥬",Fruits:"🍎",Dairy:"🥛",Spices:"🌶️",Snacks:"🍪",Other:"📦"};let state={items:[],shopping:[]};const today=new Date();today.setHours(0,0,0,0);
const days=d=>Math.ceil((new Date(d+"T00:00:00")-today)/86400000);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(url,method="GET",data){const r=await fetch(url,{method,headers:{"Content-Type":"application/json"},body:data?JSON.stringify(data):undefined}),v=await r.json();if(!r.ok)throw Error(v.error||"Request failed");return v}
async function refresh(){state=await api("/api/data");render()}
function render(){const soon=state.items.filter(x=>days(x.expiry)>=0&&days(x.expiry)<=3).length;$("total").textContent=state.items.length;$("expiring").textContent=soon;$("remaining").textContent=state.shopping.filter(x=>!x.done).length;
const q=$("search").value.toLowerCase(),cat=$("categoryFilter").value,items=state.items.filter(x=>x.name.toLowerCase().includes(q)&&(!cat||x.category===cat));
$("pantryList").innerHTML=items.length?items.map(x=>{let n=days(x.expiry),label=n<0?`Expired ${-n}d ago`:n===0?"Expires today":`Expires in ${n}d`;return `<div class="item"><div class="icon">${icons[x.category]||"📦"}</div><div class="info"><b>${esc(x.name)}</b><small>${esc(x.quantity)} · ${esc(x.category)}</small></div><span class="badge ${n<=3?"soon":""}">${label}</span><button class="delete" data-item="${x.id}">×</button></div>`}).join(""):'<div class="empty">Nothing here yet. Add your first pantry item!</div>';
$("shoppingList").innerHTML=state.shopping.length?state.shopping.map(x=>`<div class="shop ${x.done?"done":""}"><input type="checkbox" data-toggle="${x.id}" ${x.done?"checked":""}><span>${esc(x.name)}</span><button class="delete" data-shop="${x.id}">×</button></div>`).join(""):'<div class="empty">Your shopping list is empty.</div>'}
$("openAdd").onclick=()=>$("modal").classList.add("show");$("closeModal").onclick=()=>$("modal").classList.remove("show");$("modal").onclick=e=>{if(e.target===$("modal"))$("modal").classList.remove("show")};
$("itemForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/items","POST",{name:$("itemName").value,category:$("itemCategory").value,quantity:$("itemQuantity").value,expiry:$("itemExpiry").value});e.target.reset();$("modal").classList.remove("show");refresh()}catch(x){alert(x.message)}};
$("shoppingForm").onsubmit=async e=>{e.preventDefault();try{await api("/api/shopping","POST",{name:$("shoppingName").value});$("shoppingName").value="";refresh()}catch(x){alert(x.message)}};
$("search").oninput=render;$("categoryFilter").onchange=render;
document.addEventListener("click",e=>{if(e.target.dataset.item)api("/api/items/"+e.target.dataset.item,"DELETE").then(refresh);if(e.target.dataset.shop)api("/api/shopping/"+e.target.dataset.shop,"DELETE").then(refresh)});
document.addEventListener("change",e=>{if(e.target.dataset.toggle)api("/api/shopping/"+e.target.dataset.toggle,"PUT",{}).then(refresh)});
$("itemExpiry").min=new Date().toISOString().slice(0,10);refresh().catch(e=>alert(e.message));
