---
title: "Windows cannot access the specified path file or device"
date: 2014-12-24
time: "10:11:37"
lang: tr
section: notes
description: "Hata: \"Windows cannot access the specified path file or device\""
categories: [blog/bilisim/windows-notlarim]
tags: ["çözüm", "güncelleme", "windows"]
---

Hata: "Windows cannot access the specified path file or device"

Evet, gayet ciddi miktarda "güvenlik" üzerine uğraştığım ev bilgisayarım, bu hata mesajı ile sapıttı. Çıldırmamak elde değil, böyle saçma bir kilitlenme - çıkışsız problem görmemiştim hayatımda. Resim - müzik - yazı - internet - program - control panel'de bir düğme, Command Line, her ne açmaya çalışırsam çalışayım, bu hatayı verdi. Eğer bilgisayarınızda bu hata "her yerde" var ise, bu yazıyı başka bir bilgisayardan okuyorsunuzdur. Belirtmeliyim ki, spesifik olarak bir programdan geliyorsa bu arıza, çözümü çok basit bir şekilde "Properties" kısmından "Ownership" ayarlarında. Benim yaşadığım, bilgisayardaki her dökümanın bu arızayı vermesi. Bu çıldırtan durumun çözümünü anlatacağım.

Öncelikle problemin nereden kaynaklandığını ifade edelim: ZoneAlarm veya Emsisoft Online Armor Firewall gibi alternatif firewall programı kullanan bilgisayarlarda, Windows Update açık ise, windowsun User Account Center'i (UAC) ve kendi güvenlik sistemi, bu yazılımlarla kardeş kardeş oynamıyor, aksine çakışıyor. Bir gün bilgisayarınız kapanırken "updating" yazıyorsa, tekrar açtığınızda bilgisayarınızı darmadağın ve hiç bir şey yapamaz halde bulabiliyorsunuz. Bu yüzden Windows Update her daim disable olmalı! Kim ne derse desin, faydasından çok zararını gördük bu olayın. Benim bilgisayarımda nasıl enable oldu bilmiyorum, ayrı konu, ama olmuş, indirmiş, ve update etti, ve açıldığında hiç bir dosya - döküman - yazılıma erişemiyordum.

#### Çözüm

Özette, önce 2. bir bilgisayardan şu yazılımı indiriyorsunuz:
[http://www.tweaking.com/content/page/windows\_repair\_all\_in\_one.html](http://www.tweaking.com/content/page/windows_repair_all_in_one.html)

Bu yazılımı usb'ye atıp, bilgisayarı SafeMode'da açıyoruz. Dikkat, Safe Mode with Networking gibi alternatiflerle değil, salt SafeMode ile, zira networking olduğu anda güvenlik sistemi devreye giriyor ve yine kullanım dışı kalıyorsunuz.

SafeMode'da aşamaları takip edip, bittiğinde Add/Remove Programs'dan güvenlik programınızı kaldırma hakkı elde etmiş oluyorsunuz. O sıkıntı çıkaran hangi firewall ise onu kaldırınca da normal şekilde bilgisayarınızı açma hakkı elde ediyorsunuz... Artık böyle böyle, elinizden alınmış özgürlüğünüze tekrar kavuşabiliyorsunuz.

#### Detay

Derin plan'da olan ise, bilgisayarın bütün dökümanlarının "Ownership"lerinin değişmesi. Ve sizin Owner olmamanız. Bunların toplu çözümü o yazılımda. Normal açılan windows'a tekrar aynı firewall'ı yüklemek problem yaratmıyor.
