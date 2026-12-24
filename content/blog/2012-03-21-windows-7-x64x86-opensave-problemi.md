---
title: "Windows 7 x64/x86 Open/Save Problemi"
date: 2012-03-21
lang: tr
section: notes
description: "Eğer Windows'unuz Open/Save Dialog kutuları açılması gereken yerlerde \"Not Responding\" hatası veriyor ve hiç bir tepki vermeden takılıyor ise, tavsiyem..."
categories: [blog/bilisim/windows-notlarim]
tags: ["çözüm", "open save", "problem", "takılıyor", "windows 7"]
---

Eğer Windows'unuz **Open/Save** Dialog kutuları açılması gereken yerlerde **"Not Responding"** hatası veriyor ve hiç bir tepki vermeden takılıyor ise, benden tavsiye:

Control Panel > Administrative Tools > Services > **Themes** başlığına sağ tık -> Properties, Automatic - Apply - "Start" - Apply.  Ve aynı şekilde **Windows Search**'in de disable'ını kaldırın, Restart atıp tekrar deneyin.

Özellikle MS Office programları yani Word, Excel, *Autodesk AutoCad 2007, 2011 için çözüm olacaktır.*
