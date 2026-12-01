---
title: "{{ replace .File.ContentBaseName "-" " " | title }}"
description:
date: {{ .Date | time.Format "2006-01-02" }}
# One name, or a list: [Name One, Name Two]
author:
---
