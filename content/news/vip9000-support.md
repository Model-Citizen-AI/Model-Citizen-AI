---
title: VeriSilicon VIP9000 support arrives
description: The VIP9000 NPU in the Allwinner T527 is now supported, and will ship in Linux 7.5 and Mesa 27.0.
date: 2026-12-09
author: Daniel Drake (BayLibre)
---

The VeriSilicon (Vivante) VIP9000 NPU is now supported! The upcoming Linux 7.5
and Mesa 27.0 releases will include fully open inference support for VIP9000
like other supported NPUs. This can be tested today by using the Linux and Mesa
development branches.

The VIP9000 is the V8 generation of VeriSilicon's NPU design, and is found in
SoCs such as the Allwinner T527. V8 support is
[not new](https://blog.tomeuvizoso.net/2024/07/etnaviv-npu-update-20-fast-object.html),
we have already supported the V8 VIPNano-SI+ found in the NXP i.MX 8M Plus SoC
since Mesa 25.0, so we had to take special care when handling differences
between these two V8 NPUs. And actually, the VIP9000 work contributed here ended
up bringing performance improvements and improved model compatibility for the
VIPNano-SI+ too.

Development was done by Phong Le (BayLibre) on the Orange Pi 4A. Basic models
are working already, and further model support is in active development &
review.
