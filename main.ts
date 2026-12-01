import{mkdirSync as A,readdirSync as B,readFileSync as E,writeFileSync as F}from'node:fs';
const MV='0123000001230000'+'037412120b480000'+'0451212118591111'+'4765000047650000'+'15622121296a0000'+'326712123a7b1111';
const CF=[..."+,7)5I#GR%P.@=2>O;DXMF4V"].map(c=>c.charCodeAt(0)-35);
const EF=[..."(-*6&H$QC3?<ANEW:/8LUJS1"].map(c=>c.charCodeAt(0)-35);
const CC='URFUFLULBUBRDFRDLFDBLDRB',EC='URUFULUBDRDFDLDBFRFLBLBR';
const NM=m=>'URFDLB'[(m/3)|0]+['','2',"'"][m%3];
const P3=[1,3,9,27,81,243,729],FT=[1,1,2,6,24,120,720,5040];
const P2=[0,1,2,9,10,11,4,13,7,16];
const RX="edcba`_^];>A:=@9<?012345678BCDEFGHIJZWT[XU\\YVSRQPONMLK";
const RY="258147036BCDEFGHIJTUVWXYZ[\\QNKROLSPM]^_`abcde9:;<=>?@A";
let RO=[],RF=[];
let CPM,COM,EPM,EOM,INV,TW,FL,SL,C2,E2,S2,SF,ST,SC,SE,TF;
let nodes=0,BUD=0,over=false,p2p=[],G=0;
const tc=new Array(8),to=new Array(8),te=new Array(12),tn=new Array(12);
function C(n,k){if(k<0||k>n)return 0;let r=1;for(let i=0;i<k;i++)r=r*(n-i)/(i+1);return r}
function bM(){
  CPM=new Uint8Array(144);COM=new Uint8Array(144);EPM=new Uint8Array(216);EOM=new Uint8Array(216);INV=[];
  const q=[];
  for(let f=0;f<6;f++){
    const b=f*16,cy=[0,1,2,3].map(i=>parseInt(MV[b+i],12)),cd=[0,1,2,3].map(i=>+MV[b+4+i]),ey=[0,1,2,3].map(i=>parseInt(MV[b+8+i],12)),ed=[0,1,2,3].map(i=>+MV[b+12+i]);
    const cp=[0,1,2,3,4,5,6,7],co=[0,0,0,0,0,0,0,0],ep=[0,1,2,3,4,5,6,7,8,9,10,11],eo=new Array(12).fill(0);
    for(let i=0;i<4;i++){cp[cy[(i+1)&3]]=cy[i];co[cy[(i+1)&3]]=cd[i];ep[ey[(i+1)&3]]=ey[i];eo[ey[(i+1)&3]]=ed[i]}
    q.push([cp,co,ep,eo]);
  }
  const cp2=(A,B)=>{
    const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);
    for(let i=0;i<8;i++){const s=B[0][i];cp[i]=A[0][s];co[i]=(A[1][s]+B[1][i])%3}
    for(let i=0;i<12;i++){const s=B[2][i];ep[i]=A[2][s];eo[i]=(A[3][s]+B[3][i])%2}
    return [cp,co,ep,eo];
  };
  for(let f=0;f<6;f++){
    const ms=[q[f],cp2(q[f],q[f]),cp2(cp2(q[f],q[f]),q[f])];
    for(let p=0;p<3;p++){
      const m=f*3+p,M=ms[p];
      for(let i=0;i<8;i++){CPM[m*8+i]=M[0][i];COM[m*8+i]=M[1][i]}
      for(let i=0;i<12;i++){EPM[m*12+i]=M[2][i];EOM[m*12+i]=M[3][i]}
      INV[m]=f*3+(p===0?2:p===1?1:0);
    }
  }
}
function app(st,m){
  const c=st[0],o=st[1],e=st[2],n=st[3],B=m*8,D=m*12;
  for(let i=0;i<8;i++){tc[i]=c[i];to[i]=o[i]}
  for(let i=0;i<12;i++){te[i]=e[i];tn[i]=n[i]}
  for(let i=0;i<8;i++){const s=CPM[B+i];c[i]=tc[s];o[i]=(to[s]+COM[B+i])%3}
  for(let i=0;i<12;i++){const s=EPM[D+i];e[i]=te[s];n[i]=(tn[s]+EOM[D+i])%2}
}
function parse(s){
  const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);
  for(let i=0;i<8;i++){
    let r=0;while(r<3&&s[CF[i*3+r]]!=='U'&&s[CF[i*3+r]]!=='D')r++;
    const t=s[CF[i*3+r]]+s[CF[i*3+(r+1)%3]]+s[CF[i*3+(r+2)%3]];
    let j=0;while(j<8&&CC.slice(j*3,j*3+3)!==t)j++;
    cp[i]=j;co[i]=r;
  }
  for(let i=0;i<12;i++){
    const a=s[EF[i*2]],b=s[EF[i*2+1]];
    let j=0;while(j<12&&EC.slice(j*2,j*2+2)!==a+b)j++;
    if(j<12){ep[i]=j;eo[i]=0}else{j=0;while(j<12&&EC.slice(j*2,j*2+2)!==b+a)j++;ep[i]=j;eo[i]=1}
  }
  return [cp,co,ep,eo];
}
function tw(st){let t=0;for(let i=0;i<7;i++)t+=st[1][i]*P3[i];return t}
function fl(st){let f=0;for(let i=0;i<11;i++)f+=st[3][i]<<i;return f}
function sl(st){
  const p=[];for(let i=0;i<12;i++)if(st[2][i]>=8)p.push(i);
  return C(p[3],4)+C(p[2],3)+C(p[1],2)+C(p[0],1);
}
function pr(a,n){let r=0;for(let i=0;i<n-1;i++){let c=0;for(let j=i+1;j<n;j++)if(a[j]<a[i])c++;r+=c*FT[n-1-i]}return r}
function sp4(e){const a=e[8]-8,b=e[9]-8,c=e[10]-8,d=e[11]-8;return ((b<a)+(c<a)+(d<a))*6+((c<b)+(d<b))*2+(d<c)}
function un(r,n){
  const a=[],rem=[];for(let i=0;i<n;i++)rem.push(i);
  for(let i=0;i<n;i++){const f=FT[n-1-i],d=(r/f)|0;r-=d*f;a.push(rem.splice(d,1)[0])}
  return a;
}
function bC(){
  TW=new Uint16Array(2187*18);FL=new Uint16Array(2048*18);SL=new Uint16Array(495*18);
  for(let t=0;t<2187;t++){
    const co=new Array(8);let s=0;
    for(let i=0;i<7;i++){co[i]=(t/P3[i]|0)%3;s+=co[i]}
    co[7]=(3-s%3)%3;
    for(let m=0;m<18;m++){let nt=0;const B=m*8;for(let i=0;i<7;i++)nt+=((co[CPM[B+i]]+COM[B+i])%3)*P3[i];TW[t*18+m]=nt}
  }
  for(let f=0;f<2048;f++){
    const eo=new Array(12);let s=0;
    for(let i=0;i<11;i++){eo[i]=(f>>i)&1;s+=eo[i]}
    eo[11]=s%2;
    for(let m=0;m<18;m++){let nf=0;const D=m*12;for(let i=0;i<11;i++)nf+=((eo[EPM[D+i]]+EOM[D+i])%2)<<i;FL[f*18+m]=nf}
  }
  for(let s=0;s<495;s++){
    let r=s,k=4;const pos=[];
    for(let n=11;n>=0&&k>0;n--){const c=C(n,k);if(c<=r){pos.push(n);r-=c;k--}}
    pos.reverse();
    const ep=new Array(12);let u=0,v=8;
    for(let i=0;i<12;i++)ep[i]=pos.includes(i)?v++:u++;
    for(let m=0;m<18;m++){
      const D=m*12,p=[];
      for(let i=0;i<12;i++)if(ep[EPM[D+i]]>=8)p.push(i);
      SL[s*18+m]=C(p[3],4)+C(p[2],3)+C(p[1],2)+C(p[0],1);
    }
  }
  C2=new Uint16Array(40320*10);E2=new Uint16Array(40320*10);S2=new Uint8Array(24*10);
  for(let r=0;r<40320;r++){
    const cp=un(r,8),ep=un(r,8);
    for(let k=0;k<10;k++){
      const m=P2[k],B=m*8,D=m*12,nc=new Array(8),ne=new Array(8);
      for(let i=0;i<8;i++){nc[i]=cp[CPM[B+i]];ne[i]=ep[EPM[D+i]]}
      C2[r*10+k]=pr(nc,8);E2[r*10+k]=pr(ne,8);
    }
  }
  for(let r=0;r<24;r++){
    const sp=un(r,4);
    for(let k=0;k<10;k++){
      const m=P2[k],D=m*12,ep=new Array(12);
      for(let i=0;i<8;i++)ep[i]=i;
      for(let i=0;i<4;i++)ep[8+i]=8+sp[i];
      const ne=new Array(4);
      for(let i=0;i<4;i++)ne[i]=ep[EPM[D+8+i]]-8;
      S2[r*10+k]=pr(ne,4);
    }
  }
}
function bfs(Am,Bm,nB,mv,a0,b0){
  const nA=Am.length/mv,N=nA*nB,t=new Int8Array(N).fill(-1),q=new Int32Array(N);
  let h=0,tl=0;const s0=a0*nB+b0;t[s0]=0;q[tl++]=s0;
  while(h<tl){
    const s=q[h++],a=(s/nB)|0,b=s%nB,d=t[s]+1;
    for(let m=0;m<mv;m++){const ns=Am[a*mv+m]*nB+Bm[b*mv+m];if(t[ns]<0){t[ns]=d;q[tl++]=ns}}
  }
  return t;
}
function bP(){SF=bfs(SL,FL,2048,18,494,0);ST=bfs(SL,TW,2187,18,494,0);SC=bfs(S2,C2,40320,10,0,0);SE=bfs(S2,E2,40320,10,0,0)}
function bT(){
  const N=2187*2048;
  TF=new Int8Array(N).fill(-1);TF[0]=0;
  let fr=[0],d=0;
  while(fr.length){
    d++;
    const nx=[];
    for(const code of fr){
      const t=(code/2048)|0,f=code%2048;
      for(let m=0;m<18;m++){
        const nc=TW[t*18+m]*2048+FL[f*18+m];
        if(TF[nc]===-1){TF[nc]=d;nx.push(nc)}
      }
    }
    fr=nx;
  }
}
function h1(tw,fl,sl){const a=sl*2048,b=sl*2187,c=tw*2048;return Math.max(SF[a+fl],ST[b+tw],TF[c+fl])}
function p2(cp,ep,sl,lim,prev){
  nodes++;if(over||nodes>BUD){over=true;return false}
  if(cp===0&&ep===0&&sl===0)return true;
  if(lim===0)return false;
  const h=Math.max(SC[sl*40320+cp],SE[sl*40320+ep]);
  if(h>lim)return false;
  const ord=[];
  for(let k=0;k<10;k++){
    if(prev>=0){const pf=(P2[prev]/3)|0,cf=(P2[k]/3)|0;if(cf===pf||(cf===(pf+3)%6&&cf<pf))continue}
    const nc=C2[cp*10+k],ne=E2[ep*10+k],ns=S2[sl*10+k];
    ord.push(Math.max(SC[ns*40320+nc],SE[ns*40320+ne])*16+k);
  }
  ord.sort((a,b)=>a-b);
  for(const o of ord){
    const k=o&15;
    p2p.push(k);
    if(p2(C2[cp*10+k],E2[ep*10+k],S2[sl*10+k],lim-1,k))return true;
    p2p.pop();
    if(over)return false;
  }
  return false;
}
function eG(tw0,fl0,sl0,d1,maxN,cb){
  const path=new Array(d1);
  let count=0;
  const dfs=(tw,fl,sl,depth,prev)=>{
    if(count>=maxN)return true;
    const h=h1(tw,fl,sl);
    if(h>d1-depth)return false;
    if(h===0&&depth===d1){count++;return cb(path.slice(0,depth))}
    if(depth===d1)return false;
    const A=tw*18,B=fl*18,C=sl*18;
    for(let m=0;m<18;m++){
      if(prev>=0){const pf=(prev/3)|0,cf=(m/3)|0;if(cf===pf||(cf===(pf+3)%6&&cf<pf))continue}
      path[depth]=m;
      if(dfs(TW[A+m],FL[B+m],SL[C+m],depth+1,m))return true;
      if(count>=maxN)return true;
    }
    return false;
  };
  dfs(tw0,fl0,sl0,0,-1);
  return count;
}
function dV(st,bestLen,d1){
  const tw0=tw(st),fl0=fl(st),sl0=sl(st);
  if(h1(tw0,fl0,sl0)>d1||d1>=bestLen)return null;
  let best=null;
  const w=[st[0].slice(),st[1].slice(),st[2].slice(),st[3].slice()];
  eG(tw0,fl0,sl0,d1,1e9,path=>{
    for(let i=0;i<4;i++)for(let j=0;j<st[i].length;j++)w[i][j]=st[i][j];
    for(const m of path)app(w,m);
    const cp=pr(w[0],8),ep=pr(w[2],8),sp=sp4(w[2]);
    const h2=Math.max(SC[sp*40320+cp],SE[sp*40320+ep]);
    if(d1+h2>=bestLen)return false;
    for(let d2=h2;d2<bestLen-d1;d2++){
      nodes=0;over=false;BUD=50000;p2p=[];
      if(p2(cp,ep,sp,d2,-1)){
        const sol=[...path,...p2p.map(k=>P2[k])];
        if(sol.length<bestLen){best=sol;bestLen=sol.length}
        break;
      }
      if(over)break;
    }
    return bestLen<=15;
  });
  return best;
}
function d14(st,bestLen){
  const tw0=tw(st),fl0=fl(st),sl0=sl(st);
  if(h1(tw0,fl0,sl0)>14||14>=bestLen)return null;
  let best=null;
  const w=[st[0].slice(),st[1].slice(),st[2].slice(),st[3].slice()];
  const path=new Array(14);
  const dfs=(tw,fl,sl,depth,prev)=>{
    if(best)return true;
    const h=h1(tw,fl,sl);
    if(h>14-depth)return false;
    if(h===0&&depth===14){
      for(let i=0;i<4;i++)for(let j=0;j<st[i].length;j++)w[i][j]=st[i][j];
      for(const m of path)app(w,m);
      const cp=pr(w[0],8),ep=pr(w[2],8),sp=sp4(w[2]);
      const h2=Math.max(SC[sp*40320+cp],SE[sp*40320+ep]);
      if(14+h2>=bestLen)return false;
      for(let d2=h2;d2<bestLen-14;d2++){
        nodes=0;over=false;BUD=500000;p2p=[];
        if(p2(cp,ep,sp,d2,-1)){
          const sol=[...path,...p2p.map(k=>P2[k])];
          if(sol.length<bestLen){best=sol;bestLen=sol.length}
          break;
        }
        if(over)break;
      }
      return best!==null;
    }
    if(depth===14)return false;
    const A=tw*18,B=fl*18,C=sl*18;
    const O=[];
    for(let m=0;m<18;m++){
      if(prev>=0){const pf=(prev/3)|0,cf=(m/3)|0;if(cf===pf||(cf===(pf+3)%6&&cf<pf))continue}
      O.push([h1(TW[A+m],FL[B+m],SL[C+m]),m]);
    }
    O.sort((a,b)=>a[0]-b[0]);
    for(const o of O){
      const m=o[1];path[depth]=m;
      if(dfs(TW[A+m],FL[B+m],SL[C+m],depth+1,m))return true;
    }
    return false;
  };
  dfs(tw0,fl0,sl0,0,-1);
  return best;
}
function bR(){
  const dec=s=>[...s].map(c=>c.charCodeAt(0)-48);
  const X=dec(RX),Y=dec(RY);
  const comp=(A,B)=>A.map(a=>B[a]);
  const id=[...Array(54).keys()];
  RO=[id];const seen=new Set([id.join(',')]);const q=[id];
  while(q.length){const m=q.shift();for(const g of [X,Y]){const nm=comp(m,g),k=nm.join(',');if(!seen.has(k)){seen.add(k);q.push(nm);RO.push(nm)}}}
  RF=RO.map(P=>{const fm=[];for(let f=0;f<6;f++)fm.push((P[f*9+4]/9)|0);return fm});
}
function vS(s,ri){
  const P=RO[ri],fm=RF[ri],a=new Array(54);
  for(let j=0;j<54;j++)a[P[j]]='URFDLB'[fm['URFDLB'.indexOf(s[j])]];
  return a.join('');
}
function iS(st){
  const cp=new Array(8),co=new Array(8),ep=new Array(12),eo=new Array(12);
  for(let i=0;i<8;i++){cp[st[0][i]]=i;co[st[0][i]]=(3-st[1][i])%3}
  for(let i=0;i<12;i++){ep[st[2][i]]=i;eo[st[2][i]]=st[3][i]}
  return [cp,co,ep,eo];
}
function tV(st,bestLen){
  const tw0=tw(st),fl0=fl(st),sl0=sl(st);
  const h0=h1(tw0,fl0,sl0);
  let best=null;
  const w=[st[0].slice(),st[1].slice(),st[2].slice(),st[3].slice()];
  for(let d1=h0;d1<=h0+3&&d1<bestLen;d1++){
    const cand=[];
    eG(tw0,fl0,sl0,d1,250,path=>{
      for(let i=0;i<4;i++)for(let j=0;j<st[i].length;j++)w[i][j]=st[i][j];
      for(const m of path)app(w,m);
      const cp=pr(w[0],8),ep=pr(w[2],8),sp=sp4(w[2]);
      const h2=Math.max(SC[sp*40320+cp],SE[sp*40320+ep]);
      if(d1+h2<bestLen)cand.push({h2,cp,ep,sp,path:[...path]});
      return false;
    });
    cand.sort((a,b)=>a.h2-b.h2);
    for(let ci=0;ci<30&&ci<cand.length;ci++){
      const g=cand[ci];
      for(let d2=g.h2;d2<bestLen-d1;d2++){
        nodes=0;over=false;BUD=500000;p2p=[];
        if(p2(g.cp,g.ep,g.sp,d2,-1)){
          const sol=[...g.path,...p2p.map(k=>P2[k])];
          if(sol.length<bestLen){best=sol;bestLen=sol.length}
          break;
        }
        if(over)break;
      }
    }
  }
  return best;
}
function sC(s){
  let best=null,L=99;
  const vs=[];
  for(let ri=0;ri<24;ri++){
    const fm=RF[ri],iF=[0,1,2,3,4,5].map(f=>fm.indexOf(f));
    for(const inv of [false,true]){
      let st=parse(vS(s,ri));
      if(inv)st=iS(st);
      const h0=h1(tw(st),fl(st),sl(st));
      vs.push({st,h1:h0,fm,invFm:iF,inv,ri});
    }
  }
  vs.sort((a,b)=>a.h1-b.h1);
  for(const v of vs.slice(0,24)){
    const sol=tV(v.st,L);
    if(sol){
      let mv=[...sol];
      if(v.inv)mv=mv.reverse().map(m=>INV[m]);
      mv=mv.map(m=>v.invFm[(m/3)|0]*3+(m%3));
      if(mv.length<L){best=mv;L=mv.length}
    }
  }
  if(L>17){
    const ax=v=>{const a=v.fm[0];return (a===0||a===3)?0:(a===1||a===4)?1:2};
    const by=[[],[],[]];
    for(const v of vs)by[ax(v)].push(v);
    const dv=[];
    for(let a=0;a<3;a++){
      by[a].sort((x,y)=>x.h1-y.h1);
      for(let k=0;k<2&&k<by[a].length;k++)if(a===1)dv.push(by[a][k]);
    }
    for(const v of dv){
      if(L<=17)break;
      const sol=dV(v.st,L,12);
      if(sol){
        let mv=[...sol];
        if(v.inv)mv=mv.reverse().map(m=>INV[m]);
        mv=mv.map(m=>v.invFm[(m/3)|0]*3+(m%3));
        if(mv.length<L){best=mv;L=mv.length}
      }
    }
  }
  const h=L>19;
  for(const R of[4,0]){
  if(L>17){
    for(const v of vs){
      if(L<=17)break;
      if(v.ri-R||h==v.inv||!h&&(G||R))continue;
      const sol=dV(v.st,L,13);
      if(sol){
        let mv=[...sol];
        if(v.inv)mv=mv.reverse().map(m=>INV[m]);
        mv=mv.map(m=>v.invFm[(m/3)|0]*3+(m%3));
        if(mv.length<L){best=mv;L=mv.length;if(v.inv)G=1}
      }
    }
  }
  }
  if(L>18){
    for(const v of vs){
      if(L<=18)break;
      const sol=d14(v.st,L);
      if(sol){
        let mv=[...sol];
        if(v.inv)mv=mv.reverse().map(m=>INV[m]);
        mv=mv.map(m=>v.invFm[(m/3)|0]*3+(m%3));
        if(mv.length<L){best=mv;L=mv.length}
      }
    }
  }
  if(!best)best=tV(parse(s),99)||[];
  return best;
}
const I=process.env.MAKEFUN_INPUT_DIR||'/input';
const O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
bM();bC();bP();bT();bR();
for(const id of B(I).sort()){
  const s=E(I+'/'+id+'/cube.txt','utf8').trim();
  const sol=sC(s);
  A(O+'/'+id,{recursive:true});
  F(O+'/'+id+'/solution.txt',sol.map(NM).join(' ')+'\n');
}
