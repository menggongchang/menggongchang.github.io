---
title: "B+树分裂机制"
date: 2026-11-27T18:11:23+08:00
draft: false
tags: ["B+树", "InnoDB", "索引", "页分裂"]
categories: ["数据库"]
keywords: ["B+树", "InnoDB", "索引", "页分裂"]
description: "用交互动画对比递增主键与随机主键在 InnoDB B+树索引中的页分裂过程：是尾部追加新页，还是中间对半分裂。"
summary: "在 InnoDB 的 B+ 树索引里，页分裂发生在最右侧还是中间，取决于插入的主键是递增还是随机。这个交互动画把两种插入顺序放在一起对比，实时显示叶子页数、分裂次数、填充率与搬移的旧记录数。"
author: "梦工厂"
---

<style>
.bptree-demo{margin:1.6em 0;border:1px solid rgba(27,34,32,.12);border-radius:6px;overflow:hidden;background:#eef1ee}
.bptree-demo iframe{display:block;width:100%;height:1000px;border:0}
.bptree-tip{font-size:.92em;color:#666}
@media (max-width:760px){.bptree-demo iframe{height:1500px}}
</style>

InnoDB 的聚簇索引是一棵 B+ 树，所有记录都存放在叶子页里。当一个页写满后继续插入，就会发生**页分裂**：分裂发生在哪里、要搬动多少已有数据，取决于插入的主键是递增还是随机。

下面这个交互动画把两种插入顺序放在一起——左边按 1、2、3…16 递增插入，右边按打乱后的顺序插入。点一次「插入下一条记录」，两棵树各落一条记录，同时更新叶子页数、分裂次数、平均填充率和搬移的旧记录数。

<div class="bptree-demo">
  <iframe id="bptree-demo-frame" src="demo.html?embed=1" title="B+树分裂机制动画演示" loading="lazy"></iframe>
</div>
<p class="bptree-tip">嵌入区域显示不完整时，可以<a href="demo.html" target="_blank" rel="noopener">在新窗口打开完整演示</a>。</p>

## 动画里能看到的三个差别

### 1. 递增主键：只在最右侧追加
每次插入都命中最后一片叶子页。页满时直接接上一个新页，把新记录写进去，**旧页里一条记录都不用挪**。演示中递增侧的「搬移的旧记录」始终是 0，填充率稳定在 100%。

### 2. 随机主键：中间页对半分裂
插入点散落在已有页之间。命中的页已满时，只能把「旧记录 + 新记录」排序后从中间切开，一半留在原页、一半搬进新页；父页要新增指向新页的指针，叶子链表也要重新接上。演示中随机侧的填充率明显低于递增侧（具体取决于随机顺序，常在 50%–80% 之间），「搬移的旧记录」也会不断累加。

### 3. 代价最终落到 IO 上
分裂需要分配新页、拷贝记录、更新父节点，是额外的写放大；半空的页让同样多的数据占用更多页，索引变大、缓存命中率下降，查询时的随机 IO 也随之增加。使用自增主键，或趋势递增的 ID（雪花 ID、UUID v7），能让插入集中在最右侧，是代价最低的做法。

## 模型说明
为了看清机制，演示做了简化：每页只有 4 个槽位，共插入 16 条记录，只画出一层叶子页和它们的父页。真实的 InnoDB 页是 16KB，页内还有记录头、页目录和空闲空间，分裂阈值也不是严格的「满 4 就分」。但「尾部追加」与「中间对半分裂」的差别，和真实情况一致。

<script>
(function(){
  var frame = document.getElementById('bptree-demo-frame');
  if(!frame) return;
  function fit(){
    try{
      var doc = frame.contentDocument;
      if(!doc || !doc.body) return;
      var h = Math.max(doc.body.scrollHeight, doc.documentElement.scrollHeight);
      if(h > 200) frame.style.height = h + 'px';
    }catch(e){}
  }
  frame.addEventListener('load', function(){
    fit();
    try{
      if(window.ResizeObserver) new ResizeObserver(fit).observe(frame.contentDocument.body);
    }catch(e){}
  });
  window.addEventListener('resize', fit);
})();
</script>
