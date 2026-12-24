---
title: "Linux Sisteminiz 32bit mi 64bit mi?"
date: 2014-12-25
time: "16:37:03"
lang: tr
section: notes
description: "Linux sisteminizin hangi işlemci mimarisini desteklediğini öğrenmek bazen çok kritik olabiliyor."
categories: [blog/bilisim/unix]
tags: ["linux", "sorgu", "ubuntu"]
---

Evet, bazen çok saçma ve basit gelebilir, bir insanın kullandığı linux sisteminin 32bit mi 64bit mi olduğunu öğrenmesi gerekliliği, ancak deneyim göstermiştir ki, bazen çok gereklidir. (:

Aşağıdaki kod, kernel ismini, network host ismini, sürüm, versiyon, makine ismi ve işlemci türünü, işletim sistemini göstermektedir, bu bilgiler ışığında 32bit - 64bit farkını da elde etmiş olursunuz:

`uname -a`

i686 ve i386'lar 32bit demektir.
x86\_64'ler ise 64bit.
