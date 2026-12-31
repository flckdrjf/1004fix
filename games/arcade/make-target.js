FXA.reg("make-target",function(a){
  var level=1,nums,start,pick=null,op=null,grid,ops,cells=[];
  function can(v){if(v.length===1)return Math.abs(v[0]-24)<1e-6;for(var i=0;i<v.length;i++)for(var j=0;j<v.length;j++){if(i===j)continue;var x=v[i],y=v[j],rest=v.filter(function(_,k){return k!==i&&k!==j;});var r=[x+y,x-y,x*y];if(y)r.push(x/y);for(var k=0;k<r.length;k++)if(can(rest.concat(r[k])))return true;}return false;}
  function make(){do{start=[0,0,0,0].map(function(){return 1+a.rnd(9);});}while(!can(start));reset();}
  function reset(){nums=start.slice();pick=null;op=null;draw();}
  function fmt(v){return Math.abs(v-Math.round(v))<1e-6?String(Math.round(v)):String(Math.round(v*100)/100);}
  grid=a.grid(4);ops=a.grid(5,"pad");
  ["+","−","×","÷"].forEach(function(s){ops.appendChild(a.btn(s,function(){if(pick!==null){op=s;draw();}},"sq"));});ops.appendChild(a.btn("↺",reset,"sq"));
  a.add(a.btn("⏭",make,"btn ghost"));
  function tap(i){if(pick===null||!op){pick=i;return draw();}if(i===pick){pick=null;op=null;return draw();}var x=nums[pick],y=nums[i];if(op==="÷"&&!y)return;var r=op==="+"?x+y:op==="−"?x-y:op==="×"?x*y:x/y;nums[i]=r;nums.splice(pick,1);pick=null;op=null;draw();
    if(nums.length===1&&Math.abs(nums[0]-24)<1e-6){if(++level>5){level=5;return a.over("win",5);}a.later(make,600);}}
  function draw(){grid.textContent="";nums.forEach(function(v,i){var b=a.btn(fmt(v),function(){tap(i);},"sq");if(i===pick)b.classList.add("sel");b.style.fontSize="28px";grid.appendChild(b);});Array.from(ops.children).forEach(function(b){b.classList.toggle("sel",b.textContent===op);});a.info("= 24 · Lv."+level+" / 5");}
  make();
});
