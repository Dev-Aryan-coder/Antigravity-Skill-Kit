# 17. Data Structures and Algorithms

A data structure is a way to keep data, and an algorithm is a way to work with it. In daily work you mostly use the ready ones from your language. You still need to know them, because the right choice can turn a job from hours into seconds, and because many interviews test it. This chapter teaches how to **recognise** the right tool. All code is Python and was run before it was written here, but the ideas are the same in every language.

## How fast is it? Big O

Big O says how the work grows when the input grows. It ignores small constant costs.

| Name | Example | Steps for 1,000,000 items (rough) |
|---|---|---|
| O(1) constant | Look up a key in a hash map (average) | 1 |
| O(log n) | Binary search | 20 |
| O(n) linear | Read the list once | 1 million |
| O(n log n) | Good sorting | 20 million |
| O(n²) | Compare each with each | 1,000,000 million, too slow |
| O(2ⁿ) | Try all subsets | Impossible, already hard for n = 40 |

Read the limits of a task from the size: n up to about 20 allows trying everything, some thousands allow O(n²), and hundreds of thousands need O(n log n) or O(n). This is a rough guide, and depends on language and time limit.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Time complexity | How the work grows | "Give time and memory in Big O for average and worst case, and say what n means." |
| Space complexity | Extra memory | "Count the recursion stack and helper structures as memory too." |
| Amortised | Cheap on average over many steps | "Explain why adding to a dynamic array is O(1) amortised although it sometimes copies everything." |
| Trade-off | Win here, lose there | "Compare two solutions by speed, memory and how easy they are to maintain for n = [size]." |
| Benchmark | A real measurement | "Measure with 1,000, 10,000 and 100,000 items and check that the growth fits the theory." |

## Choosing a structure

| You need | Use | Cost to know |
|---|---|---|
| Items by position | Array or list | Position O(1), insert in the middle O(n) |
| Find by key, count, remove duplicates | Hash map or set | O(1) average, no useful order |
| Last in, first out: undo, brackets | Stack | O(1) at the top |
| First in, first out: jobs, BFS | Queue or deque | O(1) at both ends |
| Always the smallest or largest next | Heap | Add and remove O(log n), look O(1) |
| Sorted data with ranges | Balanced tree or B-tree | O(log n) |
| Words by their beginning | Trie | O(length of the word) |
| Things and connections | Graph | BFS and DFS O(nodes + edges) |
| "Are these two connected?" while links are added | Union-find | Nearly O(1) per step |
| Move items when you already hold the node | Doubly linked list | O(1) there, searching O(n) |
| "Maybe inside" with little memory | Bloom filter | Can wrongly say yes, never wrongly no |

### Where they are in real software

| Structure | Real use |
|---|---|
| Hash map | Caches, sessions, joins, counting |
| B-tree | Database indexes |
| Heap | Task schedulers, "top 10", shortest routes |
| Queue | Background jobs, messages, printing |
| Tree | HTML pages, folders, comments, menus |
| Graph | Maps, social networks, package dependencies |
| Trie | Autocomplete, address routing |
| Hash map + linked list | LRU cache |
| Bloom filter | Skipping useless disk reads in some databases |

## Recognise the pattern

| Words in the task | Try first |
|---|---|
| Sorted array, find a pair | Two pointers |
| Longest or shortest **continuous** part with a rule | Sliding window |
| Sorted, or "smallest value that still works" | Binary search |
| Seen before, count, pair in an unsorted list | Hash map |
| Sum of many ranges | Prefix sums |
| Fewest steps, every step costs the same | BFS |
| All connected things, islands, paths | DFS or BFS |
| Order with "must come before" | Topological sort |
| Cheapest way with positive costs | Dijkstra |
| Costs can be negative | Bellman-Ford |
| All combinations or arrangements | Backtracking |
| Count ways, best value, choices that repeat | Dynamic programming |
| Best choice now is provably safe | Greedy |
| Overlapping times | Sort intervals |
| k largest, next smallest, streams | Heap |
| Next greater element | Monotonic stack |
| Groups that join over time | Union-find |

## The patterns with code

### Hash map: a pair with a given sum
Remember what you have seen. One pass, O(n) time and memory.

```python
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return seen[target - x], i
        seen[x] = i
    return None
```

### Two pointers
In a **sorted** list, move the left side for a bigger sum, and the right side for a smaller one. O(n) time, O(1) memory.

```python
def pair_in_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return left, right
        if total < target:
            left += 1
        else:
            right -= 1
    return None
```

### Sliding window
Grow on the right. When the rule breaks, move the left side. Each letter enters once, so it is O(n).

```python
def longest_unique(text):
    last, start, best = {}, 0, 0
    for i, ch in enumerate(text):
        if ch in last and last[ch] >= start:
            start = last[ch] + 1
        last[ch] = i
        best = max(best, i - start + 1)
    return best
```

For sums, this pattern needs numbers that are not negative. With negative numbers, use prefix sums and a hash map.

### Binary search on the answer
Works when the answers look like: no, no, no, **yes, yes, yes**. Example: the smallest ship size that carries all packages, in order, within some days. A size of the largest package is the least possible, and the total always works.

```python
def smallest_capacity(weights, days):
    def possible(size):
        used, load = 1, 0
        for w in weights:
            if load + w > size:
                used, load = used + 1, 0
            load += w
        return used <= days

    low, high = max(weights), sum(weights)
    while low < high:
        mid = (low + high) // 2
        if possible(mid):
            high = mid
        else:
            low = mid + 1
    return low
```

### BFS: fewest steps
Visit in rings around the start. Mark when you **add** to the queue, not later, or the same place is added many times.

```python
from collections import deque

def fewest_steps(graph, start, goal):
    queue, seen = deque([(start, 0)]), {start}
    while queue:
        node, steps = queue.popleft()
        if node == goal:
            return steps
        for other in graph.get(node, []):
            if other not in seen:
                seen.add(other)
                queue.append((other, steps + 1))
    return -1
```

### DFS: count islands
Follow one way to the end, then go back. A stack avoids the recursion limit on large inputs.

```python
def count_islands(grid):
    land = {(r, c) for r, row in enumerate(grid)
            for c, v in enumerate(row) if v == 1}
    islands = 0
    while land:
        islands += 1
        stack = [land.pop()]
        while stack:
            r, c = stack.pop()
            for spot in ((r+1, c), (r-1, c), (r, c+1), (r, c-1)):
                if spot in land:
                    land.remove(spot)
                    stack.append(spot)
    return islands
```

### Topological sort
Begin with everything that waits for nothing. If some items are never free, there is a circle.

```python
from collections import deque

def build_order(needs):
    items = set(needs) | {d for ds in needs.values() for d in ds}
    waiting = {i: len(set(needs.get(i, []))) for i in items}
    users = {i: [] for i in items}
    for item, ds in needs.items():
        for d in set(ds):
            users[d].append(item)
    ready = deque(sorted(i for i in items if waiting[i] == 0))
    order = []
    while ready:
        item = ready.popleft()
        order.append(item)
        for user in users[item]:
            waiting[user] -= 1
            if waiting[user] == 0:
                ready.append(user)
    return order if len(order) == len(items) else None
```

### Dijkstra: cheapest way
Always continue from the cheapest known place. Costs must not be negative.

```python
import heapq

def cheapest(graph, start):
    cost = {start: 0}
    heap = [(0, start)]
    while heap:
        so_far, node = heapq.heappop(heap)
        if so_far > cost[node]:
            continue                      # old, worse entry
        for other, price in graph.get(node, []):
            new = so_far + price
            if new < cost.get(other, float("inf")):
                cost[other] = new
                heapq.heappush(heap, (new, other))
    return cost
```

### Dynamic programming
Use it when a big answer is built from smaller answers that are needed again and again. Write down four things: the meaning of one cell, the start, the rule, and the order.

Example: fewest coins. `best[a]` is the fewest coins for the amount `a`.

```python
def fewest_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                best[a] = min(best[a], best[a - c] + 1)
    return best[amount] if best[amount] != float("inf") else -1
```

**Greedy is wrong here:** for coins 1, 3, 4 and amount 6, taking the largest first gives 4+1+1, three coins. The best is 3+3, two coins.

### Greedy
Always take the best next step, but only with a reason why it never hurts. To fit the most meetings in one room, take the one that **ends** first.

```python
def most_meetings(meetings):
    count, free_at = 0, float("-inf")
    for start, end in sorted(meetings, key=lambda m: m[1]):
        if start >= free_at:
            count, free_at = count + 1, end
    return count
```

### Intervals
Sort by start. Then each one either touches the last result or starts a new one.

```python
def merge(intervals):
    result = []
    for start, end in sorted(intervals):
        if result and start <= result[-1][1]:
            result[-1][1] = max(result[-1][1], end)
        else:
            result.append([start, end])
    return result
```

### Backtracking
Choose, go deeper, undo. Stop early when a path cannot work.

```python
def subsets_with_sum(nums, target):      # positive numbers
    nums, found, chosen = sorted(nums), [], []
    def go(i, left):
        if left == 0:
            found.append(chosen[:])      # copy!
            return
        for j in range(i, len(nums)):
            if nums[j] > left:
                break
            if j > i and nums[j] == nums[j - 1]:
                continue                 # no repeated answers
            chosen.append(nums[j])
            go(j + 1, left - nums[j])
            chosen.pop()
    go(0, target)
    return found
```

### Union-find

```python
class Groups:
    def __init__(self, n):
        self.parent, self.size = list(range(n)), [1] * n
    def find(self, x):
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x
    def join(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b:
            return False                 # already connected
        if self.size[a] < self.size[b]:
            a, b = b, a
        self.parent[b] = a
        self.size[a] += self.size[b]
        return True
```

### Trie

```python
class Trie:
    def __init__(self):
        self.root = {}
    def add(self, word):
        node = self.root
        for ch in word:
            node = node.setdefault(ch, {})
        node["end"] = True               # safe: other keys are one letter
    def starts_with(self, prefix):
        node = self.root
        for ch in prefix:
            if ch not in node:
                return False
            node = node[ch]
        return True
```

### Linked list and heap in short
Reverse a linked list with three names: previous, current, next. Find a circle with a slow and a fast pointer. For the k largest of a long stream, keep a **small** heap of size k and remove its smallest: O(n log k), and the stream does not need to fit in memory.

## Asking for the right thing

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Brute force | Try everything | "First write the simple slow version. We use it to check the fast one." |
| Invariant | Something true in every round | "Name the invariant of the loop and show why it stays true." |
| Property test | Many random inputs, one rule | "Compare the fast and slow version on 1,000 small random inputs." |
| Memoisation | Remembering answers | "Add memoisation, name the state, and give the number of different states." |
| Edge cases | Border situations | "Test empty, one item, duplicates, already sorted, negative numbers and the largest size." |
| Stable sort | Equal items keep their order | "Use a stable sort, because names with the same score must keep their order." |
| Streaming | Data does not fit in memory | "Process it in one pass with fixed memory, and say if the answer is exact or approximate." |

## Large systems

| Case | Idea |
|---|---|
| Sort a file larger than memory | Sort parts, write them, merge with a heap |
| Top 100 searches over many servers | Keep each search word on one server, take the top there, merge |
| Count different visitors cheaply | HyperLogLog: small memory, small error |
| Share keys between servers | Consistent hashing: few keys move when a server is added |
| Nearby drivers | Grid or tree for places, not distance to everybody |
| Rate limit | Sliding window or token bucket in shared storage |
| Deep comments or folders | Limit the depth, load parts, avoid recursion limits |
| Attack on a hash map or pattern | Limit input size, check the worst case |

On real computers, memory layout matters. A simple array often beats a linked list, because the processor reads neighbours quickly. For small n, the simple solution often wins. Measure, and prefer the tested library version.

## How to practise for interviews

**For each task, about 30 to 40 minutes:**
1. Say the task in your own words. Ask about size, empty input, duplicates and negative numbers.
2. Do one example by hand.
3. Say the simple solution and its Big O.
4. Ask what is repeated or wasted. Look at the pattern table.
5. Explain the plan before coding.
6. Write clean code with good names.
7. Walk through one normal and one border case.
8. Give time and memory, and one possible improvement.

**Plan:** learn one pattern at a time. Solve 5 easy and medium tasks for it, then mix patterns, because recognising is the real skill. Write a list of your mistakes. Solve failed tasks again after 1, 3, 7 and 21 days, without looking. Speak aloud. Add mock interviews in the last weeks.

**Ask an AI to teach, not only to solve.** If you read a solution at once, you feel that you understand it, but you can't repeat it. Ask for small hints, explain your idea first, and let it look for the mistake in your thinking.

## Typical failure cases

| Case | Cause | Fix |
|---|---|---|
| Fast with 100 users, stops with 50,000 | `x in list` inside a loop, O(n²) | Use a set |
| Endless loop in binary search | The range does not get smaller | Use one fixed form and test 0, 1 and 2 items |
| Crash with deep data | Recursion limit | Own stack |
| Wrong route | Dijkstra with negative costs | Bellman-Ford |
| All saved results are equal | The same list was stored, not a copy | Copy when saving |
| Greedy works in the examples only | No proof | Compare with brute force |

## Common mistakes

- Learning solutions by heart, not patterns.
- Writing code before the input rules are clear.
- Forgetting that slicing, joining text or `insert(0, x)` in a loop costs O(n) each time.
- Removing from a list while going through it.
- Building your own sorting or hash map in a real product.
- Making code complicated for a list of 50 items.
- Trusting the Big O that an AI writes, without checking it.

## Ready prompts

**Learn with hints**
```text
Be my algorithm teacher. Task: [task]. Do not show the solution. Ask me what I notice, then give one small hint at a time and wait for my answer. If I am wrong, show an input that breaks my idea. Show the full solution only when I write "show it".
```
**Check my solution**
```text
Here is the task: [task] and my code: [code]. First say if the idea is correct. Then find inputs that break it, give the real time and memory, and tell me the pattern. Explain one improvement, but let me write it.
```
**Improve real code**
```text
This function is slow for [size] items: [code]. Measure it first with three sizes. Find what grows badly, suggest the simplest better structure, keep the behaviour the same, and compare old and new on random inputs. Prefer the standard library.
```
**Practice plan**
```text
Make a [number]-week plan for [company type] interviews. I have [hours] per day, I use [language], and my weak topics are [topics]. Each week: patterns, tasks from easy to hard, repetition days and one mock interview. Test me first with 3 short questions.
```
