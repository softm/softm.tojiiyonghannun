import vm from "node:vm";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const source=readFileSync("app.js","utf8");
const body=source.slice(source.indexOf("function matchingParcels("),source.indexOf("mountHannunFilter({host:"))+
 source.slice(source.indexOf("function displayMapMatches("),source.indexOf("async function searchInMap("));
const items=["road","parcel","place"].map((type,i)=>({matchTypes:[type],latitude:37+i,longitude:127}));
const ctx={parcelMap:true,fitRevision:1,items,renderMapSearchResults:rows=>ctx.rows=rows,parcelFit:{request:points=>ctx.points=points}};
for(const [matchType,expected] of [["",3],["road",1],["parcel",1],["place",1],["",3]]){
 ctx.matchType=matchType;
 vm.runInNewContext(body+";displayMapMatches(items,1)",ctx);
 assert.equal(ctx.rows.length,expected);
 assert.deepEqual(Array.from(ctx.points,p=>p.lat),Array.from(ctx.rows,r=>r.latitude));
 if(matchType)assert.ok(ctx.rows.every(r=>r.matchTypes.includes(matchType)));
}
