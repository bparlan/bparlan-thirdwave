---
title: "Corel Draw Power Clip Yavaşlaması Çözüm"
date: 2014-12-12
lang: tr
section: notes
description: "Corel Draw, ister X6 ister X7 olsun, son güncellemelerinden beridir Power Clip içerisine girince, Clip dışındaki objeleri şeffaf göstermek..."
categories: [blog/bilisim/genel]
tags: ["corel", "çözüm", "draw", "hızlandırma", "power clip"]
oldNames: ["corel-draw-power-clip-yavaslamasina-cozum"]
---

Corel Draw Power Clip Yavaşlaması, ister X6 ister X7 olsun, son güncellemelerinden beridir Power Clip içerisine girince, Clip dışındaki objeleri şeffaf gösterme çabası ile muazzam bir yavaşlama yaşamaktadır. Bu şeffaflaşma registry'den iptal edilerek düzeltilebilir. Bilginiz olsun ki program içerisinde böyle bir ayar mümkün değil. Aşağıdaki çözüm anlatımı sırasında Corel X6 için 16.0, X7 için 17.0 isimli dosyayı seçmeniz yeterlidir. Kalan her şey aynıdır.

#### Corel Draw Power ClipYavaşlamasına Çözüm

-   Corel Draw'u kapat, Start > Run'dan Regedit yaz ve çalıştır. Aşağıdaki adrese git:
-   *HKEY\_CURRENT\_USER\\Software\\Corel\\CorelDRAW\\16.0\\Draw\\Application Preferences\\Powerclip*
-   *EditDisplayWithPageContext* adlı girdinin değerini “1” den “0”a çevir. Kaydet kapat.

Corel Draw'ı tekrar açabilirsin. X6'da başlayan problem, ileriki sürümlerde de aynı şekilde devam edeceği izlenimi verdiğinden dolayı, aksi bir değişiklik olmadığı sürece bu çözüm işinize her daim yarayacaktır...
