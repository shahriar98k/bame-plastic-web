# Combat animation audit (12 Dec 2026)
**Why the old punch and kick looked bad:** the player GLB (`player-man-v1.glb`) has a good 21-bone humanoid skeleton but only 17 locomotion clips (idle, walk, run, jump, sit, enter...). It had **no combat clips**. The old punch and kick were bone rotations added by script on top of idle. That cannot look like real fighting.
**Pedestrians:** a smaller 17-bone rig, no baked clips; `ped2.js` has its own punch/kick/flail clips (not changed).
**Fix:** real CC0 motion capture clips (Quaternius UAL Standard) retargeted to the player rig. See the other reports.
