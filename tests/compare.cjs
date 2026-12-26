const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const ids=new Map();
class Element{
 constructor(){this.style={};this.validity={valid:true};this.children=[];this.value=''}
 get valueAsNumber(){return Number(this.value)}
 add(x){this.children.push(x)} addEventListener(){} replaceChildren(){this.children=[]} append(x){this.children.push(x)} click(){}
 set innerHTML(str){if(this===ids.get('bids')){for(const k of ids.keys())if(/^(v\d|price|status|who)/.test(k))ids.delete(k);for(let m of str.matchAll(/id="(\w+)"/g))ids.set(m[1],new Element())}}
}
for(const id of fs.readFileSync('ids.txt','utf8').split(' '))ids.set(id,new Element())
function Option(){}
const document={getElementById(id){assert(ids.has(id),id);return ids.get(id)},querySelectorAll(){return [...ids.keys()].filter(k=>['qty','days','base'].includes(k)||/^v\d/.test(k)).map(x=>this.getElementById(x))},createElement(){return new Element()}};
const ctx={document,Option,assert,console,structuredClone,TextDecoder,Blob,DecompressionStream,URL,setTimeout,fixture:fs.readFileSync('fixture.zip'),source:fs.readFileSync('fixture.csv','utf8')};
vm.runInNewContext(fs.readFileSync('scripts.js','utf8')+`
;(async()=>{
 assert.equal(summary(results).saved,14638000);
 assert.equal(summary(results).potential,12255200);
 assert.equal(results[0].gain,8385000);
 assert.equal(results[1].gain,4891200);
 assert.equal(results[2].gain,1361800);
 assert.equal(results[0].bids[0].assigned,300);
 console.log('Demo',summary(results));
 $('qty').value=900;render();assert.equal(summary(results).open,280);assert.equal(summary(results).full,2);assert.equal(exportPortfolio()[1][5],'');
 $('reset').onclick();assert.equal(summary(results).full,3);
 const full=interpret(await readXlsx(fixture));
 assert.equal(full.length,500);
 assert.equal(JSON.stringify(full),JSON.stringify(interpret(parseCSV(source))));
 replaceData(full,'Test');
 assert.equal(summary(results).saved,4192500000);
 assert.equal(exportPortfolio().length,501);
 console.log('Batch',summary(results));
 assert.equal(JSON.stringify(interpret(parseCSV(csv(asInputs(rows))))),JSON.stringify(rows));
 const t=asInputs(demo);assert.throws(()=>interpret([...t,t[1]]),/Doppeltes/);
 t[2][1]=555;assert.throws(()=>interpret(t),/Abweichender/);
 t[2][1]=480;t[2][7]='';assert.throws(()=>interpret(t),/Maut/);
 t[2][7]=160;t[2][4]='=x';assert.throws(()=>interpret(t),/Anbieter/);
 t[2][4]='A; B, "C"';replaceData(interpret(parseCSV(csv(t))),'Test');assert.equal(names[1],t[2][4]);
 $('days').value=7;render();assert.equal(results[0].gain,20630400);
 $('days').value=4;render();assert.equal(results[0].left,480);
 $('query').value='köln';listRoutes();assert.equal($('items').children.length,1);
 const experiment=full.slice(0,12);experiment[3][4][0][0]=4900;
 replaceData(experiment,'Test');assert.equal(results.filter(x=>x.flag).length,1);assert.equal(results[3].flag,true);
 $('filter').value='flag';listRoutes();assert.equal($('items').children.length,1);
 const multi=Array.from({length:20},(_,i)=>['A',480,6,2650,'X'+i,2100,10,140,6,25]);
 replaceData(interpret([headers,...multi]),'Test');assert.equal(results[0].bids.length,20);
 assert.equal(results[0].total,117600000);
 // Exhaustively compare the allocator to all feasible splits on small lanes.
 for(let n=1;n<40;n++)for(let d=1;d<=4;d++){
  const offers=[[10,5,2,3,7],[20,5,1,1,10],[15,10,1,2,9]];
  const choice=allocate(n,d,offers), alternatives=[];
  for(let a=0;a<=(d>=3?7:0);a++)
   for(let b=0;b<=10;b++)
    for(let c=0;c<=(d>=2?9:0);c++)
     if(a+b+c<=n)alternatives.push([n-a-b-c,a*1250+b*2200+c*1750]);
  alternatives.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);
  assert.deepEqual([choice.left,choice.total],alternatives[0]);
 }
 console.log('PASS')
})()`,ctx).catch(e=>{console.error(e);process.exitCode=1})
