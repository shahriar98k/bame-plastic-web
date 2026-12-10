/* gta.js - GTA-style upgrade layer (stage 1: on-foot is NOT a vehicle). Hooks only; no edits to vehicle physics. */
(function(){'use strict';
const foot=()=>window.BPCHAR&&window.BPCHAR.mode!=='veh';
/* traffic-car contact uses the player's vehicle box + S.vf; on foot it must not run */
if(typeof window.npcContact==='function'){const _nc=window.npcContact;window.npcContact=function(v){if(foot())return;return _nc.apply(this,arguments)}}
window.BPGTA={foot,v:1};
})();
