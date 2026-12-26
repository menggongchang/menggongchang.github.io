title: 论文阅读笔记 ： Bitcask
date: 2016-11-10 00:52:46
categories: 数据库
toc: true
tags: 论文笔记

---

- Bitcask存储模型介绍
- 功能介绍
- 应用
- 代码实现
- 参考资料

<!--more-->

------

Bitcask是一个日志型的基于哈希表结构的键值存储引擎，它仅支持追加操作（Append-only），即所有的操作只追加而不修改老的数据。

### Bitcask存储模型介绍

#### 日志型的数据文件
在Bitcask系统中，每个文件都有一定的大小限制，当文件增加到相应的大小时，就会产生一个新的文件，老的文件只读不写。
在任意时刻，只有一个文件是可写的，用于数据追加，称为活跃数据文件（active data file）；
而其他已经达到大小限制的文件，称为老数据文件（older data file）。
![](https://github.com/basho/bitcask/blob/develop/doc/bitcask_silo.png?raw=true)
`
活跃数据文件只读不写，这样可以将随机写转为顺序写，省去了磁盘寻道时间。
`

每个文件中的数据结构非常简单，是一条一条的数据写入操作，每一条数据的结构如下：
![](https://github.com/basho/bitcask/blob/develop/doc/file_entry_text.png?raw=true)
每一条记录的数据项分别为主键（key），内容（value），主键长度（ksz），value长度（value_sz)，时间戳（tstamp），以及对前面几项做的crc校验值。
Bitcask的数据文件就是这样一条条的数据组成。
![](https://github.com/basho/bitcask/blob/develop/doc/data_file.png?raw=true)

#### 索引哈希表
在Bitcask模型中，除了存储在磁盘上的数据文件，还有另外一块数据，那就是存储在内存中的hash表，hash表的作用是通过key值快速的定位到value的位置。hash表的结构大致如下图所示：
![](https://github.com/basho/bitcask/blob/develop/doc/keydir.png?raw=true)
哈希表结构中的每一项包括了三个用于定位数据value的信息，分别是：
文件id号(file_id)，value值在文件中的位置（value_pos）,value值的大小（value_sz）。
**通过读取file_id对应文件的value_pos开始的value_sz个字节，就得到了最终需要的value值。**

数据读取的过程如下所示：
![](https://github.com/basho/bitcask/blob/develop/doc/read_path.png?raw=true)
`
数据的读取非常简单，只需一次磁盘寻道即可。
在许多情况下，OS文件系统的read-ahead缓存机制会使读操作更快。
`

由于多了一个hash表的存在，当进行写操作时，会将Key-Value的记录追加到数据文件的末尾，然后更新内存哈希表。因此，每个写操作，需要进行一次顺序的磁盘写入和一次内存操作。

#### 线索文件(hint file)
Bitcask系统中的哈希索引存储在内存中，如果不做额外的工作，服务器断电重启重建哈希表需要扫描一遍数据文件。如果数据量特别大，则会导致启动很慢。Bitcask通过线索文件(hint file)来加速启动时重建哈希表的速度。
Bitcask对老数据文件进行合并操作时，会产生新的数据文件，这个过程中还会产生一个索引文件，这个索引文件记录每一条记录的哈希索引信息。
线索文件(hint file)的记录与数据文件的格式基本相同，唯一不同的是数据文件记录数据的值，而线索文件(hint file)则是记录数据的位置。
这样，在重建hash表时，就不需要再扫描所有data file文件，而仅仅需要将hint file中的数据一行行读取并重建即可。大大提高了利用数据文件重启数据库的速度。
![](https://github.com/basho/bitcask/blob/develop/doc/merge_silo.png?raw=true)


### 功能介绍
1. 如何增加记录？
   用户写入的记录直接追加到活动文件，因此活动文件会越来越大，当到达一定大小时，Bitcask会冻结活动文件，新建一个活动文件用于写入，而之前的活动文件则变为了older data file。写入记录的同时还要在索引哈希表中添加索引记录。
2. 如何删除记录？
   Bitcask不直接删除记录，而是新增一条相同key的记录，把value值设置一个删除的标记。原有记录依然存在于数据文件中，然后更新索引哈希表。
3. 如何修改记录？
   Bitcask不支持随机写入。因为对于存储系统的基本功能中的增和改，实际上都是一样的，都是直接写入活动数据文件。同时修改索引哈希表中对应记录的值。(这个时候，实际上数据文件中同一个key值对应了多条记录，根据时间戳记录来判断，以最新的数据为准。)
4. 如何读取记录?
   读取时，首先从索引哈希表中定位到记录在磁盘中位置，然后通过IO读取出对应的记录。
5. Merge: 定期合并
   Bitcask中的记录删除或者更新之后，原来的数据就成了垃圾数据。如果这些数据一直保存，文件会无限膨胀下去，为了解决这个问题，Bitcask需要定期执行Merge操作实现垃圾回收。
   Merge操作，即定期将所有older data file中的数据扫描一遍并生成新的data file（没有包括active data file 是因为它还在不停写入），这里的merge其实就是将对同一个key的多个操作以只保留最新一个的原则进行删除。每次merge后，新生成的数据文件就不再有冗余数据了。

### 应用
Bitcask模型指导下的存储系统有Riak和豆瓣的beansdb。

### 代码实现
* (1) [Link](https://www.douban.com/note/328416165/)
* (2) [Link](https://github.com/Winnerhust/Code-of-Book/blob/master/Large-Scale-Distributed-Storage-System/bitcask.py)

### 参考资料
* Paper: [Link](http://basho.com/wp-content/uploads/2015/05/bitcask-intro.pdf)
* 大规模分布式存储系统  [Link](https://book.douban.com/subject/25723658/)
* 优雅的Bitcask  [Link](http://blog.nosqlfan.com/html/955.html)
* Bitcask存储模型  [Link](http://blog.csdn.net/qq910894904/article/details/37756377)

