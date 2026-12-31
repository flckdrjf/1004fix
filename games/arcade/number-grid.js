FXA.reg("number-grid",function(a){
  /* 9x9 숫자 논리 퍼즐. 답이 하나뿐인 문제를 매번 새로 만듭니다. */
  function ok(v,i,n){var r=i/9|0,c=i%9;for(var k=0;k<9;k++){if(v[r*9+k]===n||v[k*9+c]===n)return false;if(v[((r/3|0)*3+(k/3|0))*9+(c/3|0)*3+k%3]===n)return false;}return true;}
  function solve(v,limit,random){var bi=-1,bc=null;for(var i=0;i<81;i++){if(v[i])continue;var c=[];for(var n=1;n<=9;n++)if(ok(v,i,n))c.push(n);if(!bc||c.length<bc.length){bi=i;bc=c;if(c.length<2)break;}}
    if(bi<0)return 1;var found=0;if(random)a.shuffle(bc);
    for(var j=0;j<bc.length;j++){v[bi]=bc[j];found+=solve(v,limit-found,random);if(found>=limit){if(!random)v[bi]=0;return found;}}
    v[bi]=0;return found;}
  var full=[];for(var i=0;i<81;i++)full.push(0);solve(full,1,true);
  var q=full.slice(),order=[],holes=0;for(i=0;i<81;i++)order.push(i);a.shuffle(order);
  for(i=0;i<81&&holes<44;i++){var k=order[i],keep=q[k];q[k]=0;if(solve(q.slice(),2,false)===1)holes++;else q[k]=keep;}
  var grid=a.grid(9,"tight nine"),cells=[],val=q.slice(),sel=-1,t0=Date.now();
  function paint(){for(var i=0;i<81;i++){var c=cells[i],v=val[i];c.textContent=v||"";
      var bad=false;if(v&&!q[i]){var t=val.slice();t[i]=0;bad=!ok(t,i,v);}
      c.classList.toggle("sel",i===sel);c.classList.toggle("given",!!q[i]);c.classList.toggle("bad",bad);}}
  function put(n){if(sel<0||q[sel])return;val[sel]=n;paint();
    if(val.every(function(v,i){return v===full[i];}))a.over("win",Math.round((Date.now()-t0)/1000));}
  for(i=0;i<81;i++)(function(i){var b=a.el("button","sq");b.type="button";if(i%9===2||i%9===5)b.classList.add("br");if((i/9|0)===2||(i/9|0)===5)b.classList.add("bb");
    b.addEventListener("click",function(){sel=i;paint();});cells.push(b);grid.appendChild(b);})(i);
  var pad=a.grid(5,"pad");for(var n=1;n<=9;n++)(function(n){pad.appendChild(a.btn(String(n),function(){put(n);},"sq"));})(n);pad.appendChild(a.btn("⌫",function(){put(0);},"sq"));
  a.keys(function(k){if(k>="1"&&k<="9")put(+k);if(k==="Backspace"||k==="0")put(0);var d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-9,ArrowDown:9}[k];if(d){sel=(sel<0?0:sel+d+81)%81;paint();}});
  function tick(){a.info(Math.floor((Date.now()-t0)/1000)+" "+a.T("sec"));}
  tick();a.every(tick,500);paint();
});
