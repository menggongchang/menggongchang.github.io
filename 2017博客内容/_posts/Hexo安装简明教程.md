---
title: Hexo安装简明教程
date: 2016-11-08 00:38:43
categories: 博客
tags: [Hexo,博客,教程]
toc: true
---
- 博客配置记录

<!--more-->

------

[中文文档](https://hexo.io/zh-cn/docs/)
国内网络问题，请尝试使用代理或者切换至淘宝NPM镜像安装https://npm.taobao.org/
hexo在git上搭建个人博客http://www.cnblogs.com/wangguchangqing/p/5271856.html
[Maupassant主题](https://www.haomwei.com/technology/maupassant-hexo.html)

绑定个人域名
(1)域名解析设置
```
记录类型  主机记录 解析线路     记录值         MX优先级       TTL 
    A       @       默认      192.30.252.153      --          10分钟        
    A       @       默认      192.30.252.154      --          10分钟        
    CNAME   www     默认      zm-fight.github.io  --          10分钟
```
(2)添加CNAME文件
在source文件夹中创建CNAME文件，不带任何后缀，里面添加你的域名信息。
如：zhoumeng.xyz（注意前面不添加http://）
(3)运行命令`hexo d -g`查看效果。


文件：
source目录下：markdown源文件；
public目录（html文件），每次hexo generate生成的html文件；

------
### 问题
* hexo默认的端口号是4000，但是4000端口如果被其他进程占用的话，这时访问localhost:4000会得不到响应。
  解决这个问题的方法是指定其他的端口`hexo server -p 40000`，访问localhost:40000
* 
  问题描述：
  Hexo 3.0版本,在执行hexo deploy后出现报错，内容为：`error deployer not found:github`
  问题分析：
  Hexo3.0与以往版本最大的改变在于，更多的模块都从主程序中剥离了出来，其中就包括deploy的相关模块。
  解决方案：
  首先需要安装对应的deploy模块，目前Hexo支持以下服务器的一键部署：
```
git
heroku
rsync
openshift
```
安装命令：
```npm install hexo-deployer-git --save //将git替换为别的名字就可以安装对应模块```

-------
### 参考资料
* 博客多PC间同步
  [hexo 多主机同步解决方法和配置](http://flamepeak.com/2016/08/29/hexo-multi-PC-sync-config/)
  [利用git解决hexo博客多PC间同步问题](http://chitanda.me/2015/06/18/hexo-sync-in-multiple-pc/)
* [Hexo博客同时托管到github和coding](http://tengj.top/2016/03/06/hexo%E5%B9%B2%E8%B4%A7%E7%B3%BB%E5%88%97%EF%BC%9A%EF%BC%88%E5%9B%9B%EF%BC%89%E5%B0%86hexo%E5%8D%9A%E5%AE%A2%E5%90%8C%E6%97%B6%E6%89%98%E7%AE%A1%E5%88%B0github%E5%92%8Ccoding/)
* [Hexo常见问题解决方案](https://xuanwo.org/2014/08/14/hexo-usual-problem/)
* [Hexo系列教程](http://www.zipperary.com/categories/hexo/)
* [史上最详细的Hexo博客搭建图文教程](https://xuanwo.org/2015/03/26/hexo-intor/)