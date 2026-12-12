# Character rigging report
Player rig: Hips, Spine, Chest, Neck, Head, Shoulder, UpperArm, LowerArm, Hand, UpperLeg, LowerLeg, Foot, Toes (L/R) = 21 bones, one skin. Correct hierarchy, no finger bones (the hand mesh is an open palm, so punches show an open hand; fixing it needs a new hand rig in Blender, not done).
Rest pose: A-pose (arms down). UAL rest pose: T-pose (arms out). The retarget therefore matches bone **directions in world space**, plus twist, not local rotations.
Not changed: skin weights, mesh, textures.
