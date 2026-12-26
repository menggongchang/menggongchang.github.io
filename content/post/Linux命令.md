---
title: "Linux命令"
date: 2019-03-05T17:36:07+08:00
draft: true
tags: ["资料"]
categories: ["Linux"]
author: "梦工厂"
---

1. Linux下查询80端口的占用情况，占用的进程，如何终止？

   - 查询端口是否被占用，被哪个进程占用有两种方式：

      ```
      1、netstat -anl | grep "80"
      2、lsof -i:80
      ```

   - 终止进程的方式：`kill pid`

