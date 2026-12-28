"""couds.py — coud le costume d'un dosage et le garde (2026-12-28)"""
import os, sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import maire as M, scene as N, corps as K, habits as V, gens as G, pickle
qui,d=sys.argv[-2:]; N.propre(); c=M.nait(qui); c.style(M.dosage(qui,d),G.QUI[qui].get("neutre")); K.assis(c); pickle.dump(V.costume(c,G.QUI[qui]["habit"],True),open(M.S+f"habit-{qui}-{d}.pkl","wb")); print("FAIT",qui,d)
