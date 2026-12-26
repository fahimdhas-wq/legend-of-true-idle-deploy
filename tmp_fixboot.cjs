const fs=require("fs");
let p="trueidle-ts/src/ui/screens/BootLoginScreen.ts";
let s=fs.readFileSync(p,"utf8");
s=s.replace("}  ${dragonSlayerSplashBackdropHTML({width:1280,height:720})}","}");
const imp="import { dragonSlayerSplashBackdropHTML } from \"../components/DragonSlayerSplashBackdrop\";";
const i=s.indexOf(imp);
const j=s.indexOf(imp,i+1);
if(j!==-1){ s=s.slice(0,j)+s.slice(j+imp.length+1); }
fs.writeFileSync(p,s);
console.log("done");
