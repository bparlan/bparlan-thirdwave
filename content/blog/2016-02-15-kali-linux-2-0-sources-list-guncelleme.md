---
title: "Kali Linux 2.0 sources.list güncelleme"
date: 2016-02-15
lang: tr
section: notes
description: "Kali Linux 2.0 yüklemesi sırasında eğer herhangi bir network mirror seçmezseniz, büyük ihtimalle \"basic\" dediğimiz temel sources.list kaynakları..."
categories: [blog/bilisim, blog/bilisim/unix]
tags: ["error", "kali", "linux", "package", "sources.list"]
---

Kali Linux 2.0 yüklemesi sırasında eğer herhangi bir network mirror seçmezseniz, büyük ihtimalle "basic" dediğimiz temel sources.list kaynakları ile kurulmuş bir sisteminiz olur. Bu liste, "apt" komutu ile yüklemeye çalıştığınız aplikasyon / program paketlerinin temelini oluşturur. Eğer verimli - düzgün bir kaynak listeniz olmaz ise, örnek olarak "htop" adlı programı veya "software-center" adlı programı yüklemekte sıkıntı yaşarsınız. En basit örnek ile: *E: Package 'software-center' has no installation candidate* şeklinde bir hata ile karşılaşırsınız. Şimdi Kali Linux kurulumunda hangi sources.lst dökümanını kullanmayı seçtiğinize bakmaksızın, düzgün bir kaynak kullanımı için yapılması gerekenlere bir bakalım.

Öncelikle mevcut list dökümanımızın bir yedeğini alıyoruz, herhangi bir sıkıntı anında tekrar yerine koyabilmek için bu önemli bir nokta:

```
mv /etc/apt/sources.list /etc/apt/sources.list-backup
```

Şimdi mevcut list dökümanını aşağıdaki komut ile güncellemek için açalım:

```
sudo pico /etc/apt/sources.list
```

Ve aşağıdaki satırları sources.list'in içindekilerin yerine yerleştirelim. Ancak unutmayınız, listedeki yazılı olanların altına "ekleme" yapmak Yanlıştır. Sisteminizin kesinlikle stabilitesini bozar. Yapmanız gereken, listeyi silip, aşağıdakileri yazmaktır:

```
deb http://http.kali.org/kali kali-rolling main contrib non-free
deb-src http://http.kali.org/kali kali-rolling main contrib non-free
```

Dökümanı kaydedip kapattıktan sonra update çekerek mevcut liste üzerinden güncelleme yapınız:

```
apt-get update
```

Artık *E: Package 'software-center' has no installation candidate* hatasını görmemeniz gerekir. Bu noktada şu konudan bahsetmek gerekir, Linux kurulumu sırasında "Use a Network Mirror" sorusu çıkar karşımıza, o soruya Yes veya No şeklinde cevap verip geçebilmekteyiz. No denildiği taktirde "basic" dediğimiz kaynak listesi üzerinden kurulum gerçekleşir. Ama eğer Yes dersek, karşımıza seçmemiz için linux kütüphane listesi çıkar. O listeden uygun olanını (artık 32bit 64bit konuları ile ilgili olarak) seçip yüklemeye devam edebilirsiniz. Network Mirror ile ilgili daha fazla bilgi için [Official Kali Linux Mirrors](http://docs.kali.org/community/kali-linux-mirrors) sayfası uygundur. ThoughtlessKvothe'nin sorusu üzerine bu konuya dair bilgi paylaşımı yaptım. Böyle bir hatayı ben yaşamadığım için anlatımımı araştırma temelli ifade ettim, eğer bir problem sıkıntı oluşursa lütfen belirtiniz, gözden geçiririm.
