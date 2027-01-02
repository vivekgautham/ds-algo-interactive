export type DataStructureId =
  | "doubly-linked-list"
  | "heap"
  | "queue"
  | "singly-linked-list"
  | "stack";

export interface ComplexityInfo {
  peek: string;
  insert: string;
  remove: string;
  search: string;
  space: string;
}

export interface RealWorldUseCase {
  title: string;
  description: string;
}

export interface DataStructureMeta {
  id: DataStructureId;
  name: string;
  shortTag: string;
  route: string;
  summary: string;
  definition: string;
  keyProperties: string[];
  commonUses: string[];
  realWorldUses: RealWorldUseCase[];
  complexity: ComplexityInfo;
}

export const DATA_STRUCTURES: DataStructureMeta[] = [
  {
    id: "doubly-linked-list",
    name: "Doubly Linked List",
    shortTag: "Bidirectional Nodes",
    route: "/ds/doubly-linked-list",
    summary:
      "A linear chain of nodes where each node holds a value plus pointers to both the previous and next nodes.",
    definition:
      "A doubly linked list is a linear data structure made of nodes stored non-contiguously in memory, where each node contains data along with two references: one to the next node (next) and one to the previous node (prev). This allows efficient traversal and modification in both forward and backward directions.",
    keyProperties: [
      "Supports both forward (head → tail) and backward (tail → head) traversal.",
      "Insertion and deletion at both head and tail take O(1) time when pointers are maintained.",
      "Deleting a known node takes O(1) time without needing to traverse from the head to find its predecessor.",
      "Uses slightly more memory per node than a singly linked list due to the extra prev pointer.",
    ],
    commonUses: [
      "LRU (Least Recently Used) caches",
      "Browser back / forward navigation history",
      "Undo / redo stacks and media playlists",
      "Deque (double-ended queue) implementations",
    ],
    realWorldUses: [
      {
        title: "LRU Cache",
        description:
          "Paired with a hash map in databases, CDNs, and OS page caches to move accessed items to the front and evict the oldest tail entry in O(1) time.",
      },
      {
        title: "Browser History Navigation",
        description:
          "Back and forward buttons step cleanly through visited pages via prev and next references.",
      },
      {
        title: "Media Playlists",
        description:
          "Music and video players support next-track, previous-track, and in-place removal without shifting an array.",
      },
    ],
    complexity: {
      peek: "O(1)",
      insert: "O(1)",
      remove: "O(1)",
      search: "O(n)",
      space: "O(n)",
    },
  },
  {
    id: "heap",
    name: "Heap",
    shortTag: "Min / Max Tree",
    route: "/ds/heap",
    summary:
      "A complete binary tree stored in an array where every parent satisfies the min-heap or max-heap ordering property.",
    definition:
      "A heap is a specialized complete binary tree that satisfies the heap property: in a min-heap, every parent node's value is less than or equal to its children's values (smallest element at the root); in a max-heap, every parent node's value is greater than or equal to its children's values (largest element at the root). Because it is a complete tree, it can be stored compactly in a flat array without explicit pointers.",
    keyProperties: [
      "Complete binary tree: every level is fully filled except possibly the last, which fills left to right.",
      "Array mapping for index i: parent = ⌊(i − 1) / 2⌋, left child = 2i + 1, right child = 2i + 2.",
      "Provides O(1) access to the minimum (min-heap) or maximum (max-heap) element at the root.",
      "Insertions and root extractions restore order via sift-up / sift-down in O(log n) time.",
    ],
    commonUses: [
      "Priority queues",
      "Dijkstra's shortest path algorithm",
      "Heap sort",
      "Top-K elements & task scheduling",
    ],
    realWorldUses: [
      {
        title: "Order Book (Matching Engine)",
        description:
          "Financial exchanges pair a max-heap of buy bids with a min-heap of sell asks to inspect the best price in O(1) time and update orders in O(log n).",
      },
      {
        title: "Hospital ER Triage",
        description:
          "Patients are queued by severity score so the most critical case is always treated next regardless of arrival time.",
      },
      {
        title: "Streaming Top-K & Leaderboards",
        description:
          "Analytics pipelines and gaming leaderboards use bounded heaps to track top-K items and running medians without sorting the full stream.",
      },
    ],
    complexity: {
      peek: "O(1)",
      insert: "O(log n)",
      remove: "O(log n)",
      search: "O(n)",
      space: "O(n)",
    },
  },
  {
    id: "queue",
    name: "Queue",
    shortTag: "FIFO",
    route: "/ds/queue",
    summary:
      "A linear First-In, First-Out collection where elements are added at the rear and removed from the front.",
    definition:
      "A queue is a linear data structure that follows the First-In, First-Out (FIFO) principle: the first element inserted is the first element removed. New elements are added at one end called the rear (enqueue), and existing elements are removed from the opposite end called the front (dequeue).",
    keyProperties: [
      "Strict FIFO ordering: oldest element is always processed first.",
      "Insertions occur exclusively at the rear (enqueue) in O(1) time.",
      "Removals occur exclusively at the front (dequeue) in O(1) time.",
      "Commonly implemented with a linked list, circular buffer, or dynamic array.",
    ],
    commonUses: [
      "Breadth-First Search (BFS)",
      "Task & job scheduling",
      "Print spoolers & I/O buffers",
      "Rate limiting & message brokers",
    ],
    realWorldUses: [
      {
        title: "Message Brokers & Event Pipelines",
        description:
          "Systems like Kafka, RabbitMQ, and SQS buffer producer events and deliver them to consumers in arrival order.",
      },
      {
        title: "Web Server Request Buffers",
        description:
          "Incoming HTTP requests and background jobs wait in FIFO queues to smooth traffic spikes and process work fairly.",
      },
      {
        title: "Print Spoolers & Call Queues",
        description:
          "Shared printers and customer support routing serve earlier submissions first to prevent starvation.",
      },
    ],
    complexity: {
      peek: "O(1)",
      insert: "O(1)",
      remove: "O(1)",
      search: "O(n)",
      space: "O(n)",
    },
  },
  {
    id: "singly-linked-list",
    name: "Singly Linked List",
    shortTag: "Forward Nodes",
    route: "/ds/singly-linked-list",
    summary:
      "A linear chain of nodes where each node holds a value and a pointer to the next node in sequence.",
    definition:
      "A singly linked list is a linear data structure consisting of a sequence of nodes, where each node stores data and a single reference (next) pointing to the following node. The list starts at a head pointer and ends at a node whose next reference is null, allowing dynamic sizing without contiguous memory.",
    keyProperties: [
      "Dynamic size: grows and shrinks in memory without reallocating a contiguous block.",
      "Forward-only traversal starting from the head pointer in O(n) time.",
      "Inserting or removing at the head takes O(1) time; arbitrary-position operations take O(n) to locate the predecessor.",
      "Lower memory overhead per node than a doubly linked list because only one pointer (next) is stored.",
    ],
    commonUses: [
      "Implementing stacks, queues, and adjacency lists",
      "Hash table chaining for collision resolution",
      "Dynamic memory free lists",
      "Simple sequential insertion-heavy collections",
    ],
    realWorldUses: [
      {
        title: "Hash Table Collision Chaining",
        description:
          "Buckets store colliding key-value pairs as lightweight forward-linked chains with minimal pointer overhead.",
      },
      {
        title: "OS Memory Free Lists",
        description:
          "Memory allocators link unallocated heap blocks together in a single-pointer chain to track available space.",
      },
      {
        title: "Blockchain & Version Chains",
        description:
          "Blocks and commit chains reference their predecessor with a single pointer to form an append-friendly history.",
      },
    ],
    complexity: {
      peek: "O(1)",
      insert: "O(1)",
      remove: "O(1)",
      search: "O(n)",
      space: "O(n)",
    },
  },
  {
    id: "stack",
    name: "Stack",
    shortTag: "LIFO",
    route: "/ds/stack",
    summary:
      "A linear Last-In, First-Out collection where elements are pushed onto and popped from the top.",
    definition:
      "A stack is a linear data structure that follows the Last-In, First-Out (LIFO) principle: the most recently added element is the first one to be removed. Both insertions (push) and removals (pop) happen at a single end called the top.",
    keyProperties: [
      "Strict LIFO ordering: newest element is always processed first.",
      "Push, pop, and peek all operate only on the top element in O(1) time.",
      "Can overflow when bounded capacity is reached, or underflow when popping from an empty stack.",
      "Commonly implemented using a dynamic array or singly linked list.",
    ],
    commonUses: [
      "Function call stack & recursion",
      "Undo / redo history",
      "Depth-First Search (DFS)",
      "Expression parsing & balanced parentheses",
    ],
    realWorldUses: [
      {
        title: "CPU Call Stack",
        description:
          "Runtimes push a frame on every function call and pop it on return to preserve local variables and execution order.",
      },
      {
        title: "Text Editor Undo / Redo",
        description:
          "Actions are pushed onto an undo stack so Ctrl+Z always reverses the most recent edit first.",
      },
      {
        title: "Compilers & Syntax Checkers",
        description:
          "Parsers verify balanced brackets, nested HTML/XML tags, and evaluate postfix expressions using a stack.",
      },
    ],
    complexity: {
      peek: "O(1)",
      insert: "O(1)",
      remove: "O(1)",
      search: "O(n)",
      space: "O(n)",
    },
  },
];

export function getDataStructureById(
  id: string,
): DataStructureMeta | undefined {
  return DATA_STRUCTURES.find((item) => item.id === id);
}
