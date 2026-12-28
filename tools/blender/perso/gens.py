"""gens.py — QUI : les cinq maires de Valley Town (couleurs et statures de `MAYOR_LOOKS`, maireBureau.js). Un visage, un corps, une coupe, un costume chacun (2026-12-28)."""
from corps import VISAGE, MACRO
QUI={
"lantier":dict(visage=VISAGE,macro=MACRO,stature=1.74,peau=dict(),poils=dict(couleur=(98,88,78),gris=.16),habit={},teintes=dict(veste=(70,71,76),gilet=(58,59,65),chemise=(236,233,224),cravate=(112,38,40))),
# Odile Vasseur : la terre, les fossés, les betteraves de son père. Pommettes hautes, joues pleines, peau hâlée, pattes d'oie ; elle regarde les mains avant le visage
"vasseur":dict(visage={"head-round":.35,"head-oval":.25,"*-cheek-bones-incr":.75,"*-cheek-volume-incr":.45,"chin-width-decr":.25,"chin-triangle":.2,"nose-volume-incr":.55,"nose-point-width-incr":.7,"nose-width1-incr":.3,"nose-width3-incr":.35,"nose-greek-decr":.3,"mouth-upperlip-volume-incr":.35,"mouth-lowerlip-volume-incr":.4,"eyebrows-angle-up":.2,"nose-scale-vert-decr":.2,"mouth-scale-horiz-incr":.35,"mouth-angles-up":.35,"mouth-laugh-lines-in":.35,"*-eye-scale-incr":.5,"*-eye-corner2-up":.35,"*-eye-height2-incr":.25,"*-eye-eyefold-angle-up":.3,"*-ear-scale-decr":.1,"neck-double-incr":.15},
  macro=dict(gender=.0,age=.77,muscle=.52,weight=.66,height=.45,proportions=.45,cupsize=.45,firmness=.5),stature=1.66,bille=.90,plus=dict(doux=7),bille_z=-.0075,peau=dict(teint=(212,160,120),ombre=0.,cerne=.10,levres=(.6,(178,84,76))),
  poils=dict(couleur=(142,137,128),gris=.22,coupe_="chignon",moustache=False,ep_sourcil=.50,cou_sourcil=.50),habit=dict(gilet=False,cravate=False,foulard=True,ferme=False,pochette=False),teintes=dict(veste=(74,83,64),gilet=(54,61,47),chemise=(238,231,212),cravate=(150,66,48)),neutre={"eyeWide":.22,"mouthSmile":.35,"cheekSquint":.2}),
}
