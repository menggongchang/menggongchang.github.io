---
title: 图解TCP/IP：学习笔记2
toc: true
date: 2017-05-06 17:14:12
tags: 学习笔记
categories: 计算机网络
description: TCP/IP基础知识
---

#### TCP/IP具体含义

一般来说，TCP/IP是利用IP进行通信时所必须用到的协议群的统称。

![TCP/IP协议群](http://images2015.cnblogs.com/blog/983980/201612/983980-20161207185419741-1255032928.png)

#### TCP/IP分层模型 

1. TCP/IP 与 OSI参考模型

   OSI参考模型：了解协议的功能和作用；

   TCP/IP：了解协议的具体实现；

![OSI参考模型 与 TCP/IP的关系](http://images2015.cnblogs.com/blog/983980/201612/983980-20161215100826042-1641214290.png)

2. 互联网层（网络层）

   **OSI参考模型**：网络层的作用是将数据传输到目标地址，这一层主要负责寻址和路由选择；

   **TCP/IP**：互联网层和传输层的功能通常由操作系统提供，路由器需要实现通过互联网层转发分组数据包的功能；

   - **IP：**IP协议基于IP地址转发分组数据包数据；

     ​	IP协议不具有重发机制，即使分组数据包未能到达对端主机也不会重发。因此属于非可靠传输协议；

   - **ICMP: ** IP数据包发送过程中一旦发生异常导致无法到达对端目标地址时，需要给发送端一个发生异常的通知，ICMP就是为了该功能而定制；

     有时可用来诊断网络健康状况；

   - **ARP：**从分组数据包的IP地址解析出物理地址（MAC地址）的一种协议；

3. 传输层

   **OSI参考模型**：传输层起着可靠传输的作用，只在通信双方节点上进行处理，而无需在路由器上处理；

   **TCP/IP**：传输层最主要的功能是能够让应用程序之间实现通信，识别应用程序的是端口号；

   - **TCP：**面向有连接的传输层协议，可以保证通信两端主机之间的通信可达；

     可以正确的处理传输过程中丢包、传输乱序等异常情况；还能有效利用带宽，缓解网络拥堵。

   - **UDP：**面向无连接的传输层协议，不关注对端是否真的收到传送的数据；

     如需检查对端是否收到分组数据包，或对端是否连接到网络，需要在应用程序中实现。

     常用于分组数据较少或多播。广播通信及视频通信等领域。

   > 为什么会认为 UDP 和 TCP 是同层的协议？[link](https://www.zhihu.com/question/20247535)

4. 应用层（会话层以上的分层）

   TCP/IP分层中，将OSI中的会话层、表示层、应用层都集中到了应用程序中实现；

   ![客户端／服务器模型](http://images2015.cnblogs.com/blog/983980/201612/983980-20161230151030461-1917198167.png)

   - **HTTP协议：**（HyperText Transfer Protocol）

     浏览器与服务器之间通信用HTTP协议，属于OSI应用层协议；

     传输数据的主要格式是HTML协议，属于OSI表示层的协议；

   - **电子邮件协议：**SMTP（Simple Mail Transfer Protocol）

     电子邮件的格式MIME协议，属于OSI表示层的协议；

   - **文件传输协议：**FTP（File Transfer Protocol）

     传输过程中可以选择用二进制方式还是文本方式，属于OSI表示层的协议；

     传输时会建立两个TCP连接：发送传输请求时用到的控制连接和实际传输时用到的数据连接；

   - **远程登录：**TELNET与SSH

   - **网络管理协议**：SNMP（Simple Newwork Management Protocol）

#### TCP/IP通信数据包示例 

分组数据包经过以太网的数据链路时的大致流程如下图所示：

![分组数据包经过以太网的数据链路时的大致流程如下图所示](http://images2015.cnblogs.com/blog/381412/201610/381412-20161022172139701-514265966.png)

![ [TCP/IP数据包格式详解](http://blog.csdn.net/luguifang2011/article/details/40658723)](http://img.blog.csdn.net/20131219111714593?watermark/2/text/aHR0cDovL2Jsb2cuY3Nkbi5uZXQvYWxleGFuZGVyX3hmbA==/font/5a6L5L2T/fontsize/400/fill/I0JBQkFCMA==/dissolve/70/gravity/SouthEast)
