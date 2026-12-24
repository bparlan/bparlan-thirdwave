---
title: "SMART & Ubuntu Server ile Harddisk Check"
date: 2014-12-24
time: "10:38:51"
lang: tr
section: notes
description: "Elimizde 4-5 Harddisk var, bozuk mu her birisi? Ömrü ne kadar? gibi soruların cevaplarını alacağız Ubuntu Server kullanarak."
categories: [blog/bilisim/unix]
tags: ["check", "harddisk", "linux", "server", "smart", "ubuntu"]
oldNames: ["s-m-a-r-t-ubuntu-server-ile-harddisk-check-kontrol"]
---

Elimizde 4-5 Harddisk var, bozuk mu her birisi? Ömrü ne kadar? gibi soruların cevaplarını alacağız Ubuntu Server kullanarak. Zira harddiskleriniz S.M.A.R.T. adlı teknolojiyi destekliyor ise, muazzam detaylı bilgi alabiliyoruz. Bu teknoloji, harddiskin kendi kendisinin sağlığını kontrol etmesini sağlamaktadır. Aşağıda anlatılanlar için önce kontrol etmek istediğiniz harddisk'i, bilgisayarınıza takıyorsunuz, normal ubuntu server açılıyor, yani büyük ihtimal 2. harddiskiniz "sdb" oluyor

#### Harddisk Check

Harddisk'lerin listesini ve isimlerini görmek için: (anlatım boyu sdb yerine, burada görebileceğiniz harddisk ismini yazabilirsiniz)
sudo fdisk -l

S.M.A.R.T. Yüklemek için
*sudo apt-get install smartmontools*

Harddiskiniz Smart destekli mi anlamak için (sdb yerine harddiskinizin ismini yazınız)
*sudo smartctl -i /dev/sdb*

Şöyle bir sonuç görmüş olmanız gerek:
*SMART support is: Available - device has SMART capability.*
*SMART support is: Enabled*

Eğer SMART Enabled değil ise:
*sudo smartctl -s on /dev/sdb*

Farklı test yöntemleri mevcut.
1- Kısa
2- Uzun
3- Conveyance (Nakil)

Her bir test yönteminin ne kadar süreceğini görmek için:
*sudo smartctl -c /dev/sdb*

En tavsiye edileni Uzun (2) olan testtir. Başlatmak için:
*sudo smartctl -t long /dev/sdb*

Ekranda "şu saatte gel bak" diyecek size bilgisayar. O saat geçene kadar bekleyin. Sonrasında test sonucunu görmek için:
*sudo smartctl -l selftest /dev/sdb*

Detaylı SMART Sonuçları için: (IDE)
*sudo smartctl -a /dev/sdb*

Detaylı SMART Sonuçları için: (SATA)
*sudo smartctl -a -d ata /dev/sdb*
