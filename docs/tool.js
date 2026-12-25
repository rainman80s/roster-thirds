const $=s=>document.getElementById(s),c=$('screen'),g=c.getContext('2d'),pick=$('who'),msg=$('status')
let rows=[],busy=false
function refresh(){
let old=pick.selectedIndex
rows=$('names').value.split(/\r?\n/).map(l=>l.split(/[|\t]/).map(s=>s.trim())).filter(r=>r[0])
pick.replaceChildren(...rows.map(([n],i)=>new Option((i+1)+' · '+n,i)))
pick.selectedIndex=Math.min(Math.max(old,0),rows.length-1)
draw()
}
function draw(i=pick.selectedIndex){
let k=Number($('scale')?.value||1),right=$('side')?.selectedIndex===1
c.width=1920*k;c.height=1080*k;g.scale(k,k)
$('one').disabled=$('batch').disabled=busy||!rows.length
if(!rows[i]){msg.textContent='Add a speaker to start.';return}
let [name,role='']=rows[i],a=$('accent').value,p=$('ink').value,t=$('styleBox').selectedIndex
function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function font(size,bold,family){g.font=bold+' '+size+'px '+family}
let family=t===2?'Georgia,serif':'Arial,sans-serif'
font(70,700,family);let nw=g.measureText(name).width
font(36,400,'Arial');let rw=g.measureText(role).width
let w=Math.min(1640,Math.max(510,nw+120,rw+120))
g.translate(right?1820-w:100,role?792:842)
let h=role?182:128,x=54,y=86,z=139
switch(t){
default:box(0,0,w,h,p);box(0,0,13,h,a)
}
function line(str,size,weight,f,baseline,color){
font(size,weight,f);g.fillStyle=color;g.fillText(str,x,baseline,w-x-40)
}
line(name,70,700,family,y,'white');if(role)line(role,36,400,'Arial',z,t===3?p:'white')
msg.textContent=rows.length+' speakers · '+c.width+' × '+c.height+' · Transparent PNG'
}
function file(i){return String(i+1).padStart(3,'0')+'-'+rows[i][0].replace(/[^\p{L}\p{N}]+/gu,'-').slice(0,65)+'.png'}
function save(blob,n){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function run(all){
if(busy||!rows.length)return
if(all&&rows.length>100){msg.textContent='Split the list into groups of 100 or fewer.';return}
busy=true;let controls=document.querySelectorAll('button,input,select,textarea');controls.forEach(e=>e.disabled=true)
let result
try{
let zip=new JSZip()
for(let i of all?rows.keys():[pick.selectedIndex]){
draw(i);msg.textContent='Rendering '+(i+1)+' / '+rows.length
let blob=await new Promise(r=>c.toBlob(r));if(!blob)throw Error()
if(all)zip.file(file(i),await blob.arrayBuffer());else save(blob,file(i))
}
if(all)save(await zip.generateAsync({type:'blob'}),'Roster-Thirds.zip')
result='Export ready · Check your downloads.'
}catch{result='Export failed. Try a smaller group in Chrome.'}
finally{busy=false;controls.forEach(e=>e.disabled=false);draw();msg.textContent=result}
}
$('one').onclick=()=>run(false);$('batch').onclick=()=>run(true)
$('names').oninput=refresh
for(let e of document.querySelectorAll('select,input'))e.oninput=()=>draw()
for(let [id,d] of [['prev',-1],['next',1]])$(id).onclick=()=>{if(rows.length){pick.selectedIndex=(pick.selectedIndex+d+rows.length)%rows.length;draw()}}
refresh()
