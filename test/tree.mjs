import test from "node:test";
import {strict as check} from "node:assert";
import {existsSync} from "node:fs";
import {getPlatformProxy} from "wrangler";
import worker from "../src/worker.ts";
import {tiers, onBranch} from "../src/branches.ts";
import {kinds} from "../src/christmas.ts";

test("Each ornament has artwork and a unique, balanced position", () => {
  check.equal(kinds.length,24);
  for (const key of kinds) check(existsSync("public/" + key + ".webp"));
  for (let n=0;n<=300;n++) {
    const rows=tiers(n);
    const pins=new Set();
    let i=0;
    for (const row of rows) {
      check.equal(row.start,i);
      check(row.count>0);
      for (let j=0;j<row.count;j++) {
        const p = onBranch(j,row.count);
        const q = onBranch(row.count-j-1,row.count);
        check(Math.abs(parseFloat(p["--bx"])+parseFloat(q["--bx"])-100)<0.001);
        check(Math.abs(parseFloat(p["--by"])-parseFloat(q["--by"]))<0.001);
        pins.add(row.style["--y"] + "," + p["--bx"]);
        i++;
      }
    }
    check.equal(i,n);
    check.equal(pins.size,n);
  }
});

test("Fresh D1, locked reading, two writers, ownership, replay and validation", async t=>{
  const runtime=await getPlatformProxy({persist:false, remoteBindings:false, configPath:"wrangler.jsonc"});
  t.after(()=>runtime.dispose());
  const home="https://winter.example";
  async function visit(method="GET",cookie="",value=undefined,extra={},status=200) {
    const headers={Cookie:cookie,Origin:home,"Sec-Fetch-Site":"same-origin",...extra};
    if(value) Object.assign(headers,{"Content-Type":"application/json","X-Christmas-Tree":"wish"});
    const res=await worker.fetch(new Request(home+"/api/wishes",{
      method,headers,body: value?JSON.stringify(value):undefined
    }), runtime.env);
    const data=await res.json();
    check.equal(res.status,status,method + " expected " + status + ", received " + res.status);
    check(res.headers.get("Cache-Control").includes("no-store"));
    return {data,cookie:res.headers.get("Set-Cookie")?.split(";")[0]};
  }
  const a=await visit(), b=await visit();
  check.notEqual(a.cookie,b.cookie);
  check.deepEqual(a.data,{mine:null,items:[]});
  const draft={name:"A",message:"祝你平安！",ornament:"bunny"};
  const second={name:"B",message:"Merry Christmas!",ornament:"star"};
  await visit("POST","",draft,{},401);
  await visit("POST",a.cookie,{...draft,name:"  "},{},400);
  await visit("POST",a.cookie,{...draft,ornament:"invalid"},{},400);
  await visit("POST",a.cookie,{...draft,message:"a".repeat(241)},{},400);
  await visit("POST",a.cookie,{...draft,message:"a".repeat(9000)},{},400);
  await visit("POST",a.cookie,draft,{Origin:"https://other.example"},403);
  const first=(await visit("POST",a.cookie,draft)).data;
  check.equal(first.items.length,1);
  check.equal(first.mine,first.items[0].id);
  check.deepEqual((await visit("POST",a.cookie,draft)).data,first);
  check.deepEqual((await visit("GET",b.cookie)).data,{mine:null,items:[{id:first.mine,ornament:"bunny"}]});
  await visit("PATCH",b.cookie,second,{},403);
  const both=(await visit("POST",b.cookie,second)).data;
  check.notEqual(both.mine,first.mine);
  check.deepEqual(both.items,[{id:first.mine,...draft},{id:both.mine,...second}]);
  const updated=(await visit("PATCH",a.cookie,{...draft,id:both.mine,ornament:"cloud"})).data;
  check.deepEqual(updated.items,[{id:first.mine,...draft,ornament:"cloud"},{id:both.mine,...second}]);
  check.deepEqual((await visit("GET",b.cookie)).data.items,updated.items);
  check.deepEqual((await visit()).data,{mine:null,items:[{id:first.mine,ornament:"cloud"},{id:both.mine,ornament:"star"}]});
});
