---
title: "Ubuntu Yükleme: configuring bcmwl-kernel-source"
date: 2014-12-14
lang: tr
section: notes
description: "Ubuntu Linux 14.10 Desktop - AMD 64 veya benzeri bir başka Ubuntu işletim sistemini bilgisayarınıza yüklerken configuring bcmwl-kernel-source aşamasında..."
categories: [blog/bilisim/unix]
tags: ["bcmwl", "kernel", "ubuntu", "yükleme"]
oldNames: ["ubuntu-yukleme-configuring-bcmwl-kernel-source-takilma"]
---

Ubuntu Linux 14.10 Desktop - AMD 64 veya benzeri bir başka Ubuntu işletim sistemini bilgisayarınıza yüklerken **configuring bcmwl-kernel-source** aşamasında takılıp kalıyorsa eğer, kapatmayın, iptal etmeyin, çözümü hemen orada, o aşamada saklı:

*Ctrl + Alt + F2*'ye basıyorsunuz
**pkill -9 modprobe**
yazıp *Enter*'a basıyorsunuz.
*Ctrl + Alt + F7* ile yükleme ekranına geri dönüyorsunuz.

Yükleme problemsiz biçimde devam ediyor.

Aynı hata Ubuntu 12 ve 13'de de mevcut, anladığım kadarı ile 64bit AMD versiyonu "3rd party" yükleme seçeneği işaretli olduğunda oluyor. Eğer işaretlemezseniz de bu sefer driver filan uğraşmak zorunda kalıyorsunuz. En güzeli, işaretleyip, burada takılıp, çözümde anlatılanı yapıp, öyle devam etmek...

Ayrıca, hayatımda hiç bir Windows "yükleme takılması" probleminde böyle "o an işe yarayacak" bir çözüm görmemiş olmanın yarattığı saflık ile bu çözüm ayrıca bir içimi gülümsetmiştir ilk duyduğumda & uyguladığımda...
