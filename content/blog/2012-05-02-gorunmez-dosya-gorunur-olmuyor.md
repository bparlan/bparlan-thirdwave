---
title: "Görünmez Dosya Görünür Olmuyor"
date: 2012-05-02
lang: tr
section: notes
description: "Gerek USB Flash memory içerisindeki virüslerden arta kalan dosyalar, gerekse sapıtmış Windows sonrası, \"Hidden\" kalır, bu görünmez dosyalar görünür olmuyor."
categories: [blog/bilisim/windows-notlarim]
tags: ["çözüm", "gizli", "görünmez dosya", "problem", "windows"]
---

Gerek USB Flash memory içerisindeki virüslerden arta kalan dosyalar, gerekse sapıtmış bir Windows sonrası, "Hidden" / Görünmez folderlar kalır, bu görünmez dosyalar görünür olmuyor. Özellikle "Flash memory'nin içinde hiç bir dosya yok ama yarısına kadar dolu gösteriyor" ve benzeri problemler yaşıyorsanız, merak etmeyin, o usb'nin içi gerçekten dolu... Yapılması gereken öncelikle windowsun "görünmez dosyaları göster" ve "sistem dosyalarını göster" olaylarını halletmek \[Araçlar > Klasör Seçenekleri\] \[Tools > Folder Options\], sonrasında görseniz ve kopyalasanız bile değiştiremeyeceğiniz "görünmez" ve "sistem" ve "salt okunur arşiv" dosyası özelliklerini ancak şu şekilde değiştirebilirsiniz:

#### Çözüm

```
Run > CMD
```

```
attrib -r -s -h "C:\DosyaAdi"
```

Yani command penceresini açıp, tipik dos komutları ile o folderların adlarını sırası ile yazmak... Dilerim çözümde yardımcı olur...
