export function fit(points,x){
  if(points.length<2||points.length>300||points.some(p=>p.length!==2||!p.every(Number.isFinite))||!Number.isFinite(x))throw Error('Enter 2–300 finite x,y pairs and a prediction input.');
  const mean=i=>points.reduce((s,p)=>s+p[i],0)/points.length;
  const mx=mean(0),my=mean(1),den=points.reduce((s,[a])=>s+(a-mx)**2,0);
  if(!den)throw Error('Use at least two different x coordinates.');
  const slope=points.reduce((s,[a,b])=>s+(a-mx)*(b-my),0)/den,intercept=my-slope*mx,y=slope*x+intercept;
  if(![slope,intercept,y].every(Number.isFinite))throw Error('Use smaller values.');
  return {slope,intercept,y};
}
export function trace(values,target){
  if(!values.length||values.length>64||!Number.isSafeInteger(target)||values.some((x,i)=>!Number.isSafeInteger(x)||(i&&x<values[i-1])))throw Error('Use 1–64 sorted integers and an integer target.');
  const steps=[];let lo=0,hi=values.length-1;
  while(lo<=hi){const mid=Math.floor((lo+hi)/2),v=values[mid];
    steps.push({lo,hi,mid,text:v===target?'Found '+v+' at index '+mid+'.':v+' is '+(v<target?'smaller. Search the right interval.':'larger. Search the left interval.')});
    if(v===target)return steps;if(v<target)lo=mid+1;else hi=mid-1;
  }
  return [...steps,{lo,hi,mid:-1,text:'The interval is empty. The target is absent.'}];
}
export function mount(){
 const el=id=>document.getElementById(id),nums=s=>s.split(',').map(n=>n.trim()?Number(n):NaN);
 const f=el('fit'),b=el('binary'),ctx=el('plot').getContext('2d');let steps=[],i=0,values=[];
 f.onsubmit=e=>{e.preventDefault();ctx.clearRect(0,0,600,230);try{
  const points=f.elements.points.value.trim().split(/\n/).map(nums),x=f.elements.x.valueAsNumber,{slope,intercept,y}=fit(points,x);
  const xs=[x,...points.map(p=>p[0])],left=Math.min(...xs),right=Math.max(...xs),ys=[...points.map(p=>p[1]),slope*left+intercept,slope*right+intercept],low=Math.min(...ys),high=Math.max(...ys);
  const px=a=>18+(a-left)/(right-left)*564,py=a=>high===low?115:212-(a-low)/(high-low)*194;
  ctx.beginPath();ctx.moveTo(px(left),py(slope*left+intercept));ctx.lineTo(px(right),py(slope*right+intercept));ctx.stroke();for(const [a,v] of points){ctx.beginPath();ctx.arc(px(a),py(v),4,0,Math.PI*2);ctx.fill();}ctx.strokeRect(px(x)-5,py(y)-5,10,10);
  const fmt=v=>Number(v.toPrecision(5));el('prediction').textContent='Slope '+fmt(slope)+' · Intercept '+fmt(intercept)+' · Predicted y = '+fmt(y);
 }catch(err){el('prediction').textContent=err.message;}};
 function paint(){const s=steps[i];el('cells').replaceChildren(...values.map((v,j)=>{const n=document.createElement('span');n.textContent=v;n.className=j===s.mid?'current':j<s.lo||j>s.hi?'out':'';return n;}));el('trace').textContent=s.text;el('next').hidden=i+1>=steps.length;}
 b.onsubmit=e=>{e.preventDefault();try{values=nums(b.elements.values.value);steps=trace(values,b.elements.target.valueAsNumber);i=0;paint();}catch(err){el('cells').replaceChildren();el('next').hidden=true;el('trace').textContent=err.message;}};
 el('next').onclick=()=>{i++;paint();};f.requestSubmit();b.requestSubmit();
}
