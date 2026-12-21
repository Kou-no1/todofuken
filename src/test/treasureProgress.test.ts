import {afterEach, expect, it, vi} from "vitest";
import {collection, earn, TREASURE_KEY} from "../utils/treasureProgress";
import {detectSavedLearning} from "../utils/learningBackup";

function storage(initial:string|null=null){
  let raw=initial;
  const store={
    length:1,key:()=>TREASURE_KEY,getItem:()=>raw,removeItem:()=>{raw=null;},
    setItem:(key:string,value:string)=>{expect(key).toBe(TREASURE_KEY);raw=value;}
  };
  vi.stubGlobal("localStorage",store);
  return store;
}
afterEach(()=>{vi.unstubAllGlobals();});
it("does not award skipped stages or duplicate a card",()=>{
  const store=storage();
  expect(collection().cards).toEqual([]);
  expect(store.getItem()).toBeNull();
  earn(null,"hokkaido");
  earn(null,"hokkaido");
  earn(5,"gunma");
  expect(collection()).toEqual({schemaVersion:1,cards:["hokkaido","gunma"],cleared:[5]});
  expect(detectSavedLearning(store)).toBe("has");
});
it("never replaces unreadable or incompatible progress",()=>{
  for(const value of ["{", '{"schemaVersion":2,"cards":[],"cleared":[]}']){
    const store=storage(value);
    expect(earn(1)).toBe(false);
    expect(store.getItem()).toBe(value);
  }
  const store=storage();
  store.setItem=()=>{throw Error("quota")};
  expect(earn(2)).toBe(false);
  expect(store.getItem()).toBeNull();
});
