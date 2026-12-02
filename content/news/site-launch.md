---
title: Model Citizen launches
description: A new community home for the Open Inference Stack, with guides for running models on NPUs using upstream Linux and Mesa.
date: 2026-12-01
author: Daniel Drake (BayLibre)
---

Welcome to Model Citizen! This is a [community initiative](/contribute/) aimed
at providing awareness and documentation around the Open Inference Stack,
starting with the NPU drivers that live in the Linux kernel and Mesa.

This site may be new, but the stack has already been under development for
years. It's already well integrated with
[TensorFlow Lite (LiteRT)](/getting-started/teflon/) and
[PyTorch](/getting-started/torx/), and supports NPUs from 3 different vendors.
Every layer is open source, from the kernel driver up to the framework.

And there is plenty of exciting stuff in the pipe! More NPU support is coming
soon, including
[VeriSilicon (Vivante) VIP9000](https://gitlab.freedesktop.org/mesa/mesa/-/merge_requests/45078),
[Rockchip RK3568](https://gitlab.freedesktop.org/mesa/mesa/-/merge_requests/42134),
[Rockchip RK3576](https://gitlab.freedesktop.org/mesa/mesa/-/merge_requests/43804),
and we'll soon be able to celebrate a 4th vendor joining the ranks, with
[Texas Instruments C7x DSP support currently in review](https://lore.kernel.org/all/20261023-thames-v3-0-3ab40aa17157@tomeuvizoso.net/).
There's a steady flow of model compatibility improvements flowing through Mesa,
more extensive automated testing, and ongoing experiments towards integrating
the stack with IREE.

Stay tuned!
