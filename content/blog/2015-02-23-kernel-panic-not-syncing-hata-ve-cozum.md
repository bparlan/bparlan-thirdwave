---
title: "Kernel Panic Not Syncing - Hata ve Çözüm"
date: 2015-02-23
lang: tr
section: notes
description: "Ubuntu Server son update - upgrade aktivitesinden sonra Kernel sürümü yükseltince Kernel Panic - Not Syncing diyebileceğimiz hata çözümünü yazacağım"
categories: [blog/bilisim/unix]
tags: ["çözüm", "initramfs", "kernel", "noy syncing", "panic"]
oldNames: ["kernel-panic-noy-syncing-hata-ve-cozum"]
---

Ubuntu Server son update - upgrade aktivitesinden sonra Kernel sürümünü 3.16 dan 3.18 e yükseltince Kernel Panic - Not Syncing diyebileceğimiz hata çözümünü yazacağım. Hata şöyle:

Kernel panic - not syncing : VFS : Unable to mount the root fs on unknown-block(0,0)

Bu hata, kernel update ettikten sonra initramfs modülünün yanlış yeri (genelde /bin/true lokasyonunu) işaret etmesi, root'u göstermemesi sonucu yaşanan bir sıkıntı, ve root'un bulunamaması, ubuntu serverin açılmamasını sağlıyor. Hiç bir tty açılmadığı gibi, komut girmek de mümkün olmuyor. Çözümü ise teorik olarak önce eski bir Kernel sürümü ile bilgisayarı açıp, en son güncellenen kernel'in initramfs'sini baştan yüklemek...

#### Çözüm

Öncelikle bilgisayarı baştan başlattığımızda Grub Loader ekranında Ubuntu değil, "Advanced Ubuntu" seçiyoruz, ve çalışan bir Kernel versiyonu bulana kadar sırası ile eski Kernel versiyonları ile bilgisayarı açmaya çalışıyoruz.

Eski ama çalışan bir kernel versiyonu bulup bilgisayarı açınca, öncelikle en güncel Kernel versiyonumuzun tam ismini öğrenmek için şu komutu giriyoruz:

`cat /proc/version`

Bu komut, çalışan değil, yüklü olan en son versiyonu gösterecektir. Akabinde aşağıdaki komutu yazıyoruz, ancak -k'dan sonra en güncel versiyon ismini de giriyoruz:

`sudo update-initramfs -u -k 3.18.0-13-generic`

Esasen -k 'nın yanına cat /proc komutu ile öğrendiğimiz versiyonu yazmamız gerekse de, açıkçası ben bütün initramfs'lerin güncellenmesinde bir sakınca görmediğimden, eğer bu versiyon ismi konusunda sıkıntı yaşarsanız, şu komutu da kullanarak bütün güncellemeleri yapabilirsiniz:

`sudo update-initramfs -u -k all`

Son olarak, bozuk olan paketlerin veya bayraklı (arızalı) olarak işaretli paketlerin tekrar ayarlanması için aşağıdaki komutu giriyoruz:

`sudo dpkg –reconfigure`

Artık serverinize bir restart atarak sıkıntının çözülmüş olduğunu test edebilirsiniz.
