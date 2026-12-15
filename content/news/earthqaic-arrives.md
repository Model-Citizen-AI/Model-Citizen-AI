---
title: Incoming Qualcomm Cloud AI 80/100 support
description: Qualcomm has contributed Earthqaic, an experimental Mesa driver for its Cloud AI accelerators, due to ship in Mesa 27.0.
date: 2026-12-15
author: Daniel Drake (BayLibre)
---

Qualcomm has contributed a new driver to Mesa!
[`earthqaic`](https://gitlab.freedesktop.org/mesa/mesa/-/blob/main/src/gallium/drivers/earthqaic/README.md)
is an experimental driver for Qualcomm's Cloud AI 80 and Cloud AI 100
accelerators, and will ship in Mesa 27.0, pairing with the
[`qaic`](https://docs.kernel.org/accel/qaic/index.html) accel driver included in
Linux 6.4. `earthqaic` is authored by Zack McKevitt (Qualcomm) and Maksym
Planeta (Qualcomm). We're very glad to have Qualcomm on board, working upstream
and in the open.

This driver demonstrates the adaptability of the open stack as it uses an
entirely different execution architecture. Unlike the other Mesa NPU drivers,
`earthqaic` does not drive a fixed-function convolution engine. Instead it runs
operations as code on the programmable Hexagon cores, using LLVM to generate and
link the code for each subgraph. The same LLVM back end lets it compile OpenCL
kernels through Rusticl, alongside running TensorFlow Lite models through
Teflon.

`earthqaic` is still in early stages of development. Its authors describe it as
an experimental proof of concept: today it implements tensor addition and
convolution, and runs a "hello world" OpenCL kernel. It doesn't run real models
yet, so we aren't listing the Cloud AI accelerators as supported NPUs until
later. We're looking forward to the upcoming work listed in the driver's
[TODO](https://gitlab.freedesktop.org/mesa/mesa/-/blob/main/src/gallium/drivers/earthqaic/TODO.md)
file, including more operations, HVX optimisations and CI.
