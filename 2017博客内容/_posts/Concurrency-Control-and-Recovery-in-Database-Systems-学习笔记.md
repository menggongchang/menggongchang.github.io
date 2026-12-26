---
title: Concurrency Control and Recovery in Database Systems 学习笔记
date: 2017-02-28 16:49:39
tags: Concurrency Control
categories: 数据库
description: 学习笔记：Basic two phase locking
toc: true
---


### chapter3

#### 3.2 Basic two phase locking
1. 一些概念
	- 锁的直观概念
	- 锁的类型，读写锁，加解锁；
	- lock table（细节3.6）
	- lock conflict
2. basic version of 2pl
	- 2pl的rule（3条，每条的意义）
	- 示例 
		思考：1锁表的细节数据＋锁＋事务，还要dm通知的执行结果？
			 2delay的queue是怎样排序的？按照接受的顺序还是相同事务在一起；
	- 2pl的问题：死锁
		示例1 数据项交叉执行；
		示例2 锁转换，读锁升级死锁；

#### 3.3 CORRECTNESS OF BASIC TWO PHASE LOCKING
1. scheduler正确性：
	
	To prove that a scheduler is correct, we have to prove that all histories representing executions that could be produced by it are SR. 
2. 证明过程

	（1）总结2pl的histories，具有的特点；
	- proposition1
	- proposition2
	- proposition3
？scheduler的history是一个连续的，流式的；怎么可以一个个的分析呢？
	
	（2）证明具有这些特点的history一定是SR的，即SG(H)无环；
	- step1
	- step2
	- step3
3. 总结
	- lemma1
	- lemma2:意思应该是x和y分别为shared data；
	- Theorem: Every 2PL history H is serializable;

#### 3.4 DEADLOCKS (既然2pl是正确的，那么就来解决它的问题)

scheduler检测deadlock的策略：

##### TimeOut

1. 介绍
	If the scheduler finds that a trans- action has been waiting too long for a lock, then it simply guesses that there may be a deadlock involving this transaction and therefore aborts it.
2. 权衡
	The timeout period is therefore a parameter that needs to be tuned. It should be long enough so that most transactions that are aborted are actually deadlocked, but short enough that deadlocked transac- tions don’t wait too long for their deadlocks to be noticed. 

##### WFG(wait-for-graph)

1. 介绍
	The nodes of WFG are labelled with transaction names. There is an edge Ti -- Tj,from node Ti to node Tj, iff transaction Ti, is waiting for transaction Tj to release some lock.
2. WFG 与 SG的区别；
	在WFG中Ti -> Tj，也是直接的关系而不是传递的关系；
3. maintain a representation of the WFG
	For example, suppose the scheduler receives YJx], but has to delay it because Tj already owns wl,[x]. Then it adds an edge T; + Tj to the WFG. After Tj releases w~[x], the scheduler sets rl;[x], and therefore deletes the edge Ti -+ Tja
4. 检测time的权衡
5. 中断事务选择的因素－>abortion cost least
	(1)(2)(3)(4)(5)

#### 3.5 VARIATIONS OF TWO PHASE LOCKING 变体

##### Conservative 2PL 保守

1. Conservative 2PL avoids deadlocks by requiring each transaction to obtain all of its locks before any of its operations are submitted to the DM. This is done by having each transaction predeclare its readset and writeset. 
2. If, on the other hand, an)’ of the locks requested in T,‘s Start conflicts with
locks presently held by other transactions, then the scheduler does not grant any of T,‘s locks.
3. Since deadlock is the only reason that a 2PL scheduler ever rejects an operation and thereby causes the corresponding transaction to abort, Conservative 2PL never aborts a transaction. 

##### Strict 2PL

1. 介绍
almost all implementations of 2PL use a variant called Strict 2PL. This differs from the Basic 2PL scheduler described in Section 3.2 in that it requires the scheduler to release all of a transaction’s locks together, when the transaction terminates. More specifically, Tls locks are released after the DM acknowl- edges the processing of ci or aj。
2. 使用的原因
	
	- 释放锁的时间点
	- 保证严格执行 （p35 严格模式定义）
3. 其他

	- read lock/write lock 的释放时间
	- 严格模式好处多多，2PL implementations usually take the form of Strict 2PL schedulers, rather than the seemingly more flexible Basic 2PL schedulers.
	(比如Basic 2PL：w1(x)->c1(x)scheduler收到通知，wu1(x),dm之行；w2(x),这时事务1出错需要abort;但是它的值已经被改写了，怎么恢复呢？不能保证严格模式)

#### 3.6 IMPLEMENTATION ISSUES

1. 模型的变化（TM+LM+DM）

	The scheduler abstraction is usually implemented by a combination of a lock manager (LM) and a TM. The LM services the Lock and Unlock opera- tions. When the TM receives a Read or Write from a transaction, it sends the appropriate Lock operation to the LM. When the LM acknowledges that the lock is set, the TM sends the Read or Write to the DM. Thus, the TM subsumes the scheduler function of ensuring that a lock is set before the corre- sponding operation is performed.
2. The Lock Manager

	The LM maintains a table of locks, and supports the operations Lock(trans- action-id, data-item, mode) and Unlock(transaction-id, data-item).

	To process a Lock operation, the LM tries to set the specified lock by adding an entry to the lock table. If another transaction owns a conflicting lock, then the LM adds the lock request to a queue of waiting requests for that data item.5 Unlock releases the specified lock, and grants any waiting lock requests that are no longer blocked.

	通过表项来实现“锁”数据，而不是真有个锁在那；

	锁表的具体实现：
	The lock table is usually implemented as a hash table with the data item identifier as key；
	An entry in the table for data item x contains a queue header, which points to a list of locks on x that have been set and a list of lock requests that are waiting. 
	Since a very large number of data items can potentially be locked, the LM limits the size of the lock table by only allocating entries for those data items that actually are locked. When it releases the last lock for a data item X, it deallocates the entry for X.

	优化加锁解锁：Lock and Unlock operations are invoked very frequently。
	To make these operations fast, a common practice is to link together in the lock table all of the read lock entries and all of the write lock entries of each transac- tion. 
	release write and read locks after the Commit. 

	The lock table should be protected. 

3. Blocking and Aborting Transactions

	- 等待queue中分配lock的策略：1 first-in-first-out 2 wait time 
	- Blocking的实现：依赖具体系统
	- Aborting的实现：依赖具体系统
	question： 谁来负责检测死锁？

4. Atomicity of Reads and Writes

	- lock table 访问的同步控制；
	- 磁盘的访问控制；

#### 3.7 THE PHANTOM PROBLEM
1. 关于幻读的问题；
2. index locking；

```
q: 什么时候是scan，什么时候只是单个读，粒度是怎么来确定的？
q：了解一下index的具体实现；
```

#### 3.8 LOCKING ADDlTlONAL OPERATiONS (扩充操作类型)
1. 背景hot spots
	Since Increment and Decrement commute, they can set weaker locks than Write operations, which do not commute. 
2. conflict的本质：是否commute
	Decrement(x, vale)] produces exactly the same result as the sequence [Decrement(x, valD), Increment(x, vail)]. That is, each operation returns the same result (i.e., nothing) and the two operations leave x in the same final state, independent of the order in which they execute. 
3. 操作的原子性
	This technique requires that Increment(x) and Decrement(x) be imple- mented atomically. 
	Thus, while an Increment or Decrement is operating on a data item, the data item is effectively locked (against any other oper- ations on that data item). This lock is only held for the duration of the Increment or Decrement operation. Once the operation is completed, this lock can be released. However, the increment or decrement lock must be held until the transaction commits to satisfy the two phase rule and strictness.
4. 保证generalized form of 2PL works correctly正确性：
	So, we can easily add new operation types by following these simple rules:
	1. Ensure that the implementation of each new operation type is atomic with respect to all other operation types.
	2. Define a lock type for each new operation type.
	3. Define a compatibility matrix for the lock types (for both the old and new operations) so that two lock types conflict iff the corresponding operation types on the same data item do not commute. 



#### 3.9 MULTIGRANULARITY LQCKlNG
1. 介绍granularity
	The granularity of a data item refers to that item’s relative size. 
	The granularity of data items is unimportant as far as correctness is concerned. The granularity is important, however, when it comes to perfor- mance. 
	Selecting a granularity for locks requires striking a balance between lock- ing overhead and amount of concurrency. 
2. MGL
	1. 介绍
	We can do even better than choosing a uniform “optimal” granule size for all data items by means of multigrandarit~ locking (MGL). 
	MGL allows each transaction to use granule sizes most appropriate to its mode of operation. 
		```
		q：一个事务一个粒度还是一个操作一个粒度？
			一个事务；
		```
	2. 实现
	MGL requires an LM that prevents two transactions from setting conflicting locks on two granules that overlap. 
	一个问题：
	An unsatisfactory solution would be to require that the long transaction look at each record of the file to find out whether it may lock the file. This would defeat the very purpose of locking at coarse granularity - namely, to reduce locking overhead.
	解决方法：
	A better solution is possible by exploiting the natural hierarchical relation ship between locks of different granularity. 
	lock type graph
	lock instance graph
	A set of data items that is structured according to a lock type graph is called a lock instance graph (see Fig. 3-4). The graph represents an abstract structure that is used only by the scheduler to manage locks of different granularities. It need not correspond to the physical structure of the data items themselves.
	```
	q：那么实际上是怎么组织的？ 还是不是前边说的hash表和queue？
	```
	（1）Then a lock on a coarse granule x explicitly locks x and implicitly locks all of x’s proper descendants, which are finer granules “contained in” x. 
	```
	q：为什么要给后代加锁？
	```
	（2）It is also necessary to propagate the effects of fine granule locking activity to the coarse granules that “contain” them. To do this, each lock type has an associated intention lock type. 
	```
	目的：细琐向上传递，当我想加一个大锁的时候，可以知道下边已经有小锁了，而不用去一个个查询；
	```

	3. MGL规则：
	For a given lock instance graph G that is a tree, the scheduler sets and releases locks for each transaction T, according to the following MGL pro- tocol:
	1. If x is not the root of G, then to set rl,[x] or irl,[x], T, must have an ir or iw lock on x’s parent.
	2. If x is not the root of G, then to set wl,[x] or iwl,[x], T, must have an iw lock on x’s parent.
	3. To read (or write) x, T, must own an r or w (or w) lock on some ances- tor of x. A lock on x itself is an explicit lock for x; a lock on a proper ancestor of x is an implicit lock for x.
	4. A transaction may not release an intention lock on a data item X, if it is currently holding a lock on any child of x.
	This implicit locking relieves a transaction from having to set explicit locks on x’s descendants, which is the main reason for MGL. 
	一个🌰；

3. MGL的正确性
	The goal of the MGL protocol is to ensure that transactions never hold conflicting (explicit or implicit) locks on the same data item;
	Theorem 3.7: Suppose all transactions obey the MGL protocol with respect to a given lock instance data graph, G, that is a tree. If a transac- tion owns an explicit or implicit lock on a node of G, then no other trans- action owns a conflicting explicit or implicit lock on that node.
4. Implementation Issues
	1. 2PL+MGL
	One way of framing the relationship between these two techniques is to say that 2PL gives rules for when to lock and unlock data items. 
	2. LM
	The LM need not know about the lock type graph, the lock instance graph, the MGL protocol, or implicit locks. Its only new feature is that it handIes more lock types (namely, intention locks) using the expanded compatibility matrix.
	```
	Q: TM会传递所有需要加锁的数据，x锁，父亲锁？
	   还是tm传递x锁，tm自动给父亲加锁？ 好像是第一种；
	```
	3. 锁转换
	- 锁的强度
	To simplify this lock conversion activ- ity, it is helpful to define the strength of lock types: lock type p is stronger than lock type 4 if for every lock type o, oli[x] conflicts with ql,[x] implies that ol,[x] conflicts with p&[x]. 
	- 锁转换(lock conversion table)
	If a transaction owns p&[x] and requests ql,[x], then the LM should convert pl,[x] into a lock type that is at least as strong as both p and q, 
5. Lock Escalation
	问题：
	A system that employs MGL must decide the level of granularity at which a given transaction should be locking data items. 
	解决：Escalation
	In this case, transactions start locking items of fine granularity (e.g., records). If a transaction obtains more than a certain number of locks of a given granularity, then the scheduler starts requesting locks at the next higher level of granularity (e.g., files), that is, it escalates the granularity of the locks it requests. The scheduler may escalate the granularity of a trans- action’s lock requests more than once.
	死锁的问题依然会存在：
	In some applications, lock escalations have a high probability of leading to lock conversions that cause deadlocks. 
	应对：
	Instead, if a transaction gets too many fine granularity locks, it should be aborted and restarted, setting coarser granularity locks in its second incarnation. 
6. Generalized Locking Graph：dag Directed Acyclic Graph有向无环图
	原来的lock type graph是tree的类型；
	如果使用index，可以推广为Directed Acyclic Graph；
	For a given lock instance graph G that is a dag, the scheduler sets and releases locks for each transaction Ti as follows:
	1. If x is not the root of G, then to set rl;[x] or irli[x], Ti must have an ir or iw lock on some parent of X.
	2. If x is not the root of G, then to set w&[x] or iwli[x], Ti must have an iw lock on all of x’s parents.
	3. To read x, Ti must own an r or w lock on some ancestor of x. To write x, Ti must own, for every path from the root of Gto x, aw lock for some ancestor of x along that path (i.e., it may own different locks for different paths). A lock on x itself is an explicit lock for X; locks on proper ancestors of x are implicit locks for X.
	4. A transaction may not release an intention lock on a data item x if it is currently holding a lock on any child of x.
	```
	应该读一本数据库内核方面的书，了解具体的实现，现在只是概念上的了解，有些困惑需要实际的实现来解决；
	``` 	


#### 3.10 DlSTRlBUTED TWO PHASE LOCKlNG
1. 分布式事务流程：
	A transaction submits its operations to a TM. The TM then delivers each Read(x) or Write(x) operation of that transaction to the scheduler that manages 3~.When (and if) a scheduler decides to process the Read(x) or Write(x), it sends the operation to its local DM, which can accessx and return its value (for a Read) or update it (for a Write). The Commit or Abort opera- tion is sent to all sites where the transaction accessed data items.
2. 目标：
	The schedulers at all sites, taken together, constitute a distributed sched- uler. The task of the distributed scheduler is to process the operations submit- ted by the TMs in a (globally) serializable and recoverable manner.
3. 基于2pl的分布式调度器：
	1. 小问题：
		To enforce the two phase rule, a scheduler cannot release a transaction Tl’s lock until it knows that T, wiI1 not submit any more operations to it OY any other scheduler. 
	2. 解决：Strict 2PL
	3. 关键问题：
		关于原子性提交问题：chapter7

#### 3.11 DISTRMJTED DEADLOCK
1. 分布式死锁的示例 🌰

2. 解决方法：
	1. global deadlock detection
		- 原理：
			A simple way to do this is for each scheduler to send changes to its WFG, to a special process, the global deadlock detector. The global deadlock detector keeps the latest copy of the local WFG that it has received from each scheduler. It periodically takes the union of these local WFGs to produce a global WFG, and checks it for cycles.
		- 问题：周期性检测，分布式下delay会严重；
		- 牺牲者的选择需要额外的信息：piggybacking减少消息开销
			Since communication cost is generally a function of the number of messages exchanged (as well as the amount of information), reducing the number of messages in this way can significantly reduce communication cost.
			`q: 消息开销与消息个数，消息长度的关系？`

	2. Path pushing 
		`不太明`
	3. imestamp-based Deadlock Prevention

3. Comparing Deadlock Management Techniques

	Each approach to deadIock management has its proponents. Many centralized DBSs, such as IBM’s DB2 and RTI’s INGRES, use WFG cycle detection. Each of the distributed techniques we have described is implemented in a commer- cial product, and each putatively works well: Tandem uses timeout; Distrib- uted INGRES uses centralized deadlock detection; IBM’s System R* prototype uses path pushing; and GE’s MADMAN uses timestamp-based prevention.

#### 3.12 LOCKING PERFORMANCE
`没细看`

#### 3.13 TREE LOCKING
`没细看`

