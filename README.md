# 定跡の自動研究
百花棋譚の定跡データ（ken.json）を、毎晩、将棋エンジンで掘り進めるための枝です。
- `dig.js` 掘る／見直す、`mkk.js` アプリ用にまとめる、`chk.js` 公開前の点検、`dig.jsonl.xz` 研究の控え
- `focus.js` 力の配分。プロの直近90日とアマ有段者の採用率（main の trend.json、毎月更新）から決める
- `engine/` やねうら王（GPLv3。元のコミットと改変、ソース一式は main の `ph-source.txt` と `ph-src.tar.xz`）と、つようら王11mini（MIT）
- 止めるとき: GitHub の Actions →「定跡の自動研究」→ Disable workflow
