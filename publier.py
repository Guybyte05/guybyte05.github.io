import subprocess
import os, re, json
from datetime import datetime

TPL = """<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{titre} · GuyByte05</title>
  <style>
    body {{ font-family:system-ui,sans-serif; background:#0b0f19; color:#f1f5f9; line-height:1.75; margin:0; }}
    .wrap {{ max-width:780px; margin:0 auto; padding:32px 20px; }}
    a.back {{ color:#00b4ff; text-decoration:none; font-weight:600; display:inline-block; margin-bottom:24px; }}
    .badge {{ color:#00e676; font-size:0.85rem; font-weight:700; text-transform:uppercase; }}
    h1 {{ font-size:2rem; margin:10px 0 12px; }}
    .date {{ color:#94a3b8; font-size:0.9rem; margin-bottom:28px; border-bottom:1px solid #1e293b; padding-bottom:14px; }}
    .content p {{ margin-bottom:16px; color:#e2e8f0; font-size:1.05rem; }}
    footer {{ border-top:1px solid #1e293b; padding:24px 0; text-align:center; color:#94a3b8; font-size:0.9rem; margin-top:48px; }}
  </style>
</head>
<body><div class="wrap">
  <a class="back" href="../index.html">← Retour à l'accueil GuyByte05</a>
  <div class="badge">{icone} {categorie}</div><h1>{titre}</h1>
  <div class="date">Publié le {date} · Par Guy Bertrand AKIMANA (GuyByte05)</div>
  <div class="content">{paras}</div>
  <footer>© 2026 GuyByte05 · Technologie & Innovation</footer>
</div></body></html>"""

def slugify(t):
    t = re.sub(r'[^a-z0-9]+', '-', t.lower().strip()).strip('-')
    return t or "article"

def creer_article(titre, cat, icone, resume, texte):
    os.makedirs("articles", exist_ok=True)
    d = datetime.now().strftime("%d/%m/%Y")
    slug = slugify(titre)
    fn = f"{slug}.html"
    paras = "\n".join(f"<p>{p.strip()}</p>" for p in texte.strip().split("\n") if p.strip())
    open(os.path.join("articles", fn), "w", encoding="utf-8").write(TPL.format(titre=titre, categorie=cat, icone=icone, date=d, paras=paras))

    db = json.load(open("articles.json", encoding="utf-8")) if os.path.exists("articles.json") else []
    db = [a for a in db if a["slug"] != slug]
    db.insert(0, {"slug": slug, "titre": titre, "categorie": cat, "icone": icone, "date": d, "resume": resume, "url": f"articles/{fn}"})
    json.dump(db, open("articles.json", "w", encoding="utf-8"), indent=2, ensure_ascii=False)

    cartes = [f'<article class="card"><div><div class="icon">{a["icone"]}</div><div class="meta">{a["categorie"]} · {a["date"]}</div><h3>{a["titre"]}</h3><p>{a["resume"]}</p></div><a class="read-more" href="{a["url"]}">Lire l\'article →</a></article>' for a in db]
    idx = open("index.html", encoding="utf-8").read()
    bloc = "<!-- DEBUT_ARTICLES -->\n      " + "\n      ".join(cartes) + "\n      <!-- FIN_ARTICLES -->"
    idx = re.sub(r"<!-- DEBUT_ARTICLES -->[\s\S]*?<!-- FIN_ARTICLES -->", bloc, idx, count=1)
    open("index.html", "w", encoding="utf-8").write(idx)
    print(f"[SUCCES] Article publie localement : articles/{fn}")`n    if input("Publier sur GitHub maintenant ? (O/N) : ").strip().upper() == "O":`n        subprocess.run(["git", "add", "."], check=False)`n        subprocess.run(["git", "commit", "-m", f"Publication article: {titre}"], check=False)`n        subprocess.run(["git", "push", "-u", "origin", "main"], check=False)`n        print("[EN LIGNE] Site mis a jour sur https://github.io !")

if __name__ == "__main__":
    print("=== PUBLICATION D'ARTICLE GUYBYTE05 ===")
    t = input("Titre : ").strip()
    c = input("Categorie : ").strip() or "Technologie"
    i = input("Icone (emoji) : ").strip() or "📝"
    r = input("Resume court : ").strip()
    print("Contenu (tape FIN sur une ligne pour terminer) :")
    ls = []
    while True:
        l = input()
        if l.strip() == "FIN": break
        ls.append(l)
    creer_article(t, c, i, r, "\n".join(ls))