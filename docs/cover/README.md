# InkHub cover

- `cover.png`: 1920×2560 (Manta portrait). `cover-small.png`: 480×640.
- Font: 851 Tegaki Zatsu (851手書き雑フォント) v0.883, a handwriting font also available in Supernote text boxes. From the author's site: https://pm85122.onamae.jp/851fontpage.html. Terms (https://pm85122.onamae.jp/851fontTerm.html): commercial use and use in images allowed, credit not required. The font file is not kept in this repo.
- Regenerate (Windows PowerShell):

  ```powershell
  powershell -NoProfile -File scripts/cover.ps1 -Icon assets/icon.png -FontFile <path to 851tegaki_zatsu_normal_0883.ttf> -Out docs/cover/cover.png -OutSmall docs/cover/cover-small.png
  ```
