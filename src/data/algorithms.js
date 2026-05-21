export const algorithms = [
  {
    slug: 'kruskals-algorithm',
    name: "Kruskal's Algorithm",
    category: 'graph',
    description: 'Sorts all edges by weight and adds the smallest edge that does not form a cycle, using union-find to detect cycles. Produces a Minimum Spanning Tree.',
    timeComplexity: { best: 'O(E log E)', average: 'O(E log E)', worst: 'O(E log E)' },
    spaceComplexity: 'O(V + E)',
    stable: null,
    inPlace: false,
    cCode: `#include <stdio.h>
#include <stdlib.h>

typedef struct { int u, v, w; } Edge;

int cmp(const void *a, const void *b) {
  return ((Edge*)a)->w - ((Edge*)b)->w;
}

int find(int parent[], int i) {
  if (parent[i] != i)
    parent[i] = find(parent, parent[i]);
  return parent[i];
}

void unionSet(int parent[], int rank[], int x, int y) {
  int rx = find(parent, x), ry = find(parent, y);
  if (rank[rx] < rank[ry]) parent[rx] = ry;
  else if (rank[rx] > rank[ry]) parent[ry] = rx;
  else { parent[ry] = rx; rank[rx]++; }
}

void kruskalMST(Edge edges[], int V, int E) {
  qsort(edges, E, sizeof(Edge), cmp);
  int parent[V], rank[V];
  for (int i = 0; i < V; i++) parent[i] = i, rank[i] = 0;

  printf("Edge \\tWeight\\n");
  for (int i = 0, e = 0; i < E && e < V - 1; i++) {
    int ru = find(parent, edges[i].u);
    int rv = find(parent, edges[i].v);
    if (ru != rv) {
      printf("%d-%d \\t%d\\n", edges[i].u, edges[i].v, edges[i].w);
      unionSet(parent, rank, ru, rv);
      e++;
    }
  }
}`,
    testCases: [
      {
        input: 'A-B-4, A-H-8, B-C-8, B-H-11, C-D-7, C-F-4, C-I-2, D-E-9, D-F-14, E-F-10, F-G-2, G-H-1, G-I-6, H-I-7',
        expectedOutput: 'MST weight = 37',
        description: 'Classic weighted graph with nine vertices',
      },
      {
        input: 'A-B-2, A-C-3, B-C-1, B-D-4, C-D-5',
        expectedOutput: 'MST weight = 7',
        description: 'Small connected graph',
      },
    ],
    order: 9,
  },
  {
    slug: 'dijkstras-algorithm',
    name: "Dijkstra's Algorithm",
    category: 'graph',
    description: 'Finds the shortest paths from a source vertex to all other vertices by greedily selecting the closest unvisited vertex and relaxing its neighbors.',
    timeComplexity: { best: 'O(V²)', average: 'O(V²)', worst: 'O(V²)' },
    spaceComplexity: 'O(V)',
    stable: null,
    inPlace: false,
    cCode: `#include <stdio.h>
#include <limits.h>
#define V 9

int minDist(int dist[], int visited[]) {
  int min = INT_MAX, idx;
  for (int v = 0; v < V; v++)
    if (!visited[v] && dist[v] <= min)
      min = dist[idx = v];
  return idx;
}

void dijkstra(int graph[V][V], int src) {
  int dist[V], visited[V] = {0};
  for (int i = 0; i < V; i++) dist[i] = INT_MAX;
  dist[src] = 0;

  for (int c = 0; c < V - 1; c++) {
    int u = minDist(dist, visited);
    visited[u] = 1;
    for (int v = 0; v < V; v++)
      if (!visited[v] && graph[u][v] && dist[u] != INT_MAX
          && dist[u] + graph[u][v] < dist[v])
        dist[v] = dist[u] + graph[u][v];
  }

  printf("Vertex \\tDistance\\n");
  for (int i = 0; i < V; i++)
    printf("%d \\t%d\\n", i, dist[i]);
}`,
    testCases: [
      {
        input: 'A-B-4, A-H-8, B-C-8, B-H-11, C-D-7, C-F-4, C-I-2, D-E-9, D-F-14, E-F-10, F-G-2, G-H-1, G-I-6, H-I-7',
        startVertex: 'A',
        expectedOutput: 'Shortest distances from A',
        description: 'Nine-vertex graph starting from A',
      },
      {
        input: 'A-B-2, A-C-3, B-C-1, B-D-4, C-D-5',
        startVertex: 'A',
        expectedOutput: 'A=0, B=2, C=3, D=6',
        description: 'Small graph starting from A',
      },
    ],
    order: 10,
  },
  {
    slug: 'prims-algorithm',
    name: "Prim's Algorithm",
    category: 'graph',
    description: 'Builds a Minimum Spanning Tree by starting from one vertex and repeatedly choosing the lightest edge that connects a new vertex to the growing tree.',
    timeComplexity: { best: 'O(V²)', average: 'O(V²)', worst: 'O(V²)' },
    spaceComplexity: 'O(V)',
    stable: null,
    inPlace: false,
    cCode: `#include <stdio.h>
#include <limits.h>

#define V 5

void primMST(int graph[V][V]) {
  int parent[V];
  int key[V];
  int inMST[V];

  for (int i = 0; i < V; i++) {
    key[i] = INT_MAX;
    inMST[i] = 0;
  }

  key[0] = 0;
  parent[0] = -1;

  for (int count = 0; count < V - 1; count++) {
    int min = INT_MAX;
    int u = -1;

    for (int v = 0; v < V; v++) {
      if (!inMST[v] && key[v] < min) {
        min = key[v];
        u = v;
      }
    }

    inMST[u] = 1;

    for (int v = 0; v < V; v++) {
      if (graph[u][v] && !inMST[v] && graph[u][v] < key[v]) {
        parent[v] = u;
        key[v] = graph[u][v];
      }
    }
  }

  printf("Edge \\tWeight\\n");
  for (int i = 1; i < V; i++) {
    printf("%d - %d \\t%d\\n", parent[i], i, graph[i][parent[i]]);
  }
}`,
    testCases: [
      {
        input: 'A-B-4, A-H-8, B-C-8, B-H-11, C-D-7, C-F-4, C-I-2, D-E-9, D-F-14, E-F-10, F-G-2, G-H-1, G-I-6, H-I-7',
        startVertex: 'A',
        expectedOutput: 'MST weight = 37',
        description: 'Classic weighted graph with nine vertices',
      },
      {
        input: 'A-B-2, A-C-3, B-C-1, B-D-4, C-D-5',
        startVertex: 'A',
        expectedOutput: 'MST weight = 7',
        description: 'Small connected graph',
      },
      {
        input: 'P-Q-5, P-R-9, Q-R-3, Q-S-8, R-S-2',
        startVertex: 'P',
        expectedOutput: 'MST weight = 10',
        description: 'Four-vertex graph with different labels',
      },
    ],
    order: 8,
  },
  {
    slug: 'b-tree',
    name: 'B-Tree',
    category: 'data-structures',
    description: 'A self-balancing tree data structure maintaining sorted data with logarithmic time operations. Each node can hold multiple keys (order 3 by default), ideal for disk-based storage. Unlike 2-3 Tree, allows more than 2 keys per node before splitting.',
    timeComplexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' },
    spaceComplexity: 'O(n)',
    stable: null,
    inPlace: false,
    cCode: `#include <stdio.h>
#include <stdlib.h>

#define ORDER 3

typedef struct BTreeNode {
  int keys[ORDER - 1];
  struct BTreeNode *children[ORDER];
  int numKeys;
  int isLeaf;
} BTreeNode;

BTreeNode *createNode(int isLeaf) {
  BTreeNode *node = malloc(sizeof(BTreeNode));
  node->isLeaf = isLeaf;
  node->numKeys = 0;
  return node;
}

void splitChild(BTreeNode *parent, int i) {
  BTreeNode *child = parent->children[i];
  BTreeNode *newNode = createNode(child->isLeaf);
  int mid = (ORDER - 1) / 2;

  newNode->numKeys = ORDER / 2 - 1;
  for (int j = 0; j < ORDER / 2 - 1; j++)
    newNode->keys[j] = child->keys[j + mid + 1];

  if (!child->isLeaf) {
    for (int j = 0; j < ORDER / 2; j++)
      newNode->children[j] = child->children[j + mid + 1];
  }

  child->numKeys = mid;

  for (int j = parent->numKeys; j >= i + 1; j--)
    parent->children[j + 1] = parent->children[j];
  parent->children[i + 1] = newNode;

  for (int j = parent->numKeys - 1; j >= i; j--)
    parent->keys[j + 1] = parent->keys[j];
  parent->keys[i] = child->keys[mid];
  parent->numKeys++;
}`,
    testCases: [
      {
        input: 'ins:10, ins:20, ins:5, ins:6, ins:12, ins:30, ins:7, ins:17, ins:25',
        expectedOutput: 'B-tree with order 3',
        description: 'Insert 9 keys with splits',
      },
      {
        input: 'ins:10, ins:20, ins:5, ins:6, ins:12, ins:30, ins:7, del:6',
        expectedOutput: 'B-tree after deletion',
        description: 'Insert then delete with borrow',
      },
    ],
    order: 11,
  },
  {
    slug: '2-3-tree',
    name: '2–3 Tree',
    category: 'data-structures',
    description: 'A balanced search tree where each node contains 1 or 2 keys only (2-node or 3-node). All leaves remain at the same depth. A special case of B-Tree (t=2) with stricter constraints—never allows 3 keys without splitting.',
    timeComplexity: { best: 'O(log n)', average: 'O(log n)', worst: 'O(log n)' },
    spaceComplexity: 'O(n)',
    stable: null,
    inPlace: false,
    cCode: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
  int keys[2];
  struct Node *children[3];
  int numKeys;
  int isLeaf;
} Node;

Node *createNode(int isLeaf) {
  Node *node = malloc(sizeof(Node));
  node->isLeaf = isLeaf;
  node->numKeys = 0;
  return node;
}

void insert(Node **root, int key) {
  if ((*root)->numKeys == 2) {
    Node *newRoot = createNode(0);
    newRoot->children[0] = *root;
    split(newRoot, 0);
    *root = newRoot;
  }
  insertNonFull(*root, key);
}

void split(Node *parent, int i) {
  Node *child = parent->children[i];
  Node *newNode = createNode(child->isLeaf);
  
  newNode->keys[0] = child->keys[1];
  child->keys[1] = 0;
  child->numKeys = 1;
  
  parent->keys[i] = child->keys[0];
  parent->children[i + 1] = newNode;
  parent->numKeys++;
}`,
    testCases: [
      {
        input: 'ins:10, ins:20, ins:5, ins:6, ins:12, ins:30, ins:7, ins:17',
        expectedOutput: 'Balanced 2-3 Tree',
        description: 'Insert 8 keys with splits',
      },
      {
        input: 'ins:10, ins:20, ins:5, ins:6, ins:12, ins:30, ins:7, ins:17, del:6',
        expectedOutput: '2-3 Tree after deletion',
        description: 'Insert then delete with merge',
      },
    ],
    order: 11,
  },
  {
    slug: 'linear-search',
    name: 'Linear Search',
    category: 'searching',
    description: 'Checks each element one by one from left to right until the target value is found or the array ends. It works on both sorted and unsorted arrays.',
    timeComplexity: { best: 'O(1)', average: 'O(n)', worst: 'O(n)' },
    spaceComplexity: 'O(1)',
    stable: null,
    inPlace: true,
    cCode: `int linearSearch(int arr[], int n, int target) {
  for (int i = 0; i < n; i++) {
    if (arr[i] == target) {
      return i;
    }
  }
  return -1;
}`,
    testCases: [
      { input: [7, 3, 9, 1, 5], target: 1, expectedOutput: 3, description: 'Target found near the middle' },
      { input: [12, 8, 4, 6], target: 12, expectedOutput: 0, description: 'Target found at the first index' },
      { input: [10, 20, 30], target: 25, expectedOutput: -1, description: 'Target not present' },
    ],
    order: 6,
  },
  {
    slug: 'binary-search',
    name: 'Binary Search',
    category: 'searching',
    description: 'Searches a sorted array by repeatedly checking the middle element and discarding half of the remaining search space.',
    timeComplexity: { best: 'O(1)', average: 'O(log n)', worst: 'O(log n)' },
    spaceComplexity: 'O(1)',
    stable: null,
    inPlace: true,
    cCode: `int binarySearch(int arr[], int n, int target) {
  int left = 0, right = n - 1;
  while (left <= right) {
    int mid = left + (right - left) / 2;
    if (arr[mid] == target) return mid;
    if (arr[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
    testCases: [
      { input: [2, 4, 6, 8, 10, 12, 14], target: 10, expectedOutput: 4, description: 'Target found after narrowing the range' },
      { input: [1, 3, 5, 7, 9], target: 1, expectedOutput: 0, description: 'Target found at the left edge' },
      { input: [5, 10, 15, 20], target: 13, expectedOutput: -1, description: 'Target not present in sorted array' },
    ],
    order: 7,
  },
  {
    slug: 'selection-sort',
    name: 'Selection Sort',
    category: 'sorting',
    description: 'Repeatedly select the smallest (or largest) element from the unsorted portion and move it to the sorted portion. The algorithm maintains two subarrays: one that is sorted and one that is unsorted.',
    timeComplexity: { best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    stable: false,
    inPlace: true,
    cCode: `void selectionSort(int arr[], int n) {
  int i, j, minIdx;
  for (i = 0; i < n - 1; i++) {
    minIdx = i;
    for (j = i + 1; j < n; j++) {
      if (arr[j] < arr[minIdx])
        minIdx = j;
    }
    if (minIdx != i) {
      int temp = arr[i];
      arr[i] = arr[minIdx];
      arr[minIdx] = temp;
    }
  }
}`,
    testCases: [
      { input: [64, 25, 12, 22, 11], expectedOutput: [11, 12, 22, 25, 64], description: 'Basic unsorted array' },
      { input: [1, 2, 3, 4, 5], expectedOutput: [1, 2, 3, 4, 5], description: 'Already sorted' },
      { input: [5, 4, 3, 2, 1], expectedOutput: [1, 2, 3, 4, 5], description: 'Reverse sorted' },
      { input: [3], expectedOutput: [3], description: 'Single element' },
    ],
    order: 1,
  },
  {
    slug: 'bubble-sort',
    name: 'Bubble Sort',
    category: 'sorting',
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted.',
    timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    stable: true,
    inPlace: true,
    cCode: `void bubbleSort(int arr[], int n) {
  int i, j;
  for (i = 0; i < n - 1; i++) {
    for (j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        int temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
}`,
    testCases: [
      { input: [64, 34, 25, 12, 22, 11, 90], expectedOutput: [11, 12, 22, 25, 34, 64, 90], description: 'Basic unsorted array' },
      { input: [1, 2, 3], expectedOutput: [1, 2, 3], description: 'Already sorted' },
    ],
    order: 2,
  },
  {
    slug: 'insertion-sort',
    name: 'Insertion Sort',
    category: 'sorting',
    description: 'Builds the final sorted array one item at a time. It takes each element and inserts it into its correct position in the already-sorted portion.',
    timeComplexity: { best: 'O(n)', average: 'O(n²)', worst: 'O(n²)' },
    spaceComplexity: 'O(1)',
    stable: true,
    inPlace: true,
    cCode: `void insertionSort(int arr[], int n) {
  int i, key, j;
  for (i = 1; i < n; i++) {
    key = arr[i];
    j = i - 1;
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j];
      j--;
    }
    arr[j + 1] = key;
  }
}`,
    testCases: [
      { input: [12, 11, 13, 5, 6], expectedOutput: [5, 6, 11, 12, 13], description: 'Basic unsorted array' },
    ],
    order: 3,
  },
  {
    slug: 'merge-sort',
    name: 'Merge Sort',
    category: 'sorting',
    description: 'A divide-and-conquer algorithm that recursively splits the array in half, sorts each half, then merges the sorted halves back together. Guarantees O(n log n) performance in all cases.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)' },
    spaceComplexity: 'O(n)',
    stable: true,
    inPlace: false,
    cCode: `void merge(int arr[], int left, int mid, int right) {
  int n1 = mid - left + 1;
  int n2 = right - mid;
  int L[n1], R[n2];
  for (int i = 0; i < n1; i++) L[i] = arr[left + i];
  for (int j = 0; j < n2; j++) R[j] = arr[mid + 1 + j];
  int i = 0, j = 0, k = left;
  while (i < n1 && j < n2) {
    if (L[i] <= R[j]) arr[k++] = L[i++];
    else arr[k++] = R[j++];
  }
  while (i < n1) arr[k++] = L[i++];
  while (j < n2) arr[k++] = R[j++];
}

void mergeSort(int arr[], int left, int right) {
  if (left < right) {
    int mid = left + (right - left) / 2;
    mergeSort(arr, left, mid);
    mergeSort(arr, mid + 1, right);
    merge(arr, left, mid, right);
  }
}`,
    testCases: [
      { input: [38, 27, 43, 3, 9, 82, 10], expectedOutput: [3, 9, 10, 27, 38, 43, 82], description: 'Basic unsorted array' },
      { input: [1, 2, 3, 4, 5], expectedOutput: [1, 2, 3, 4, 5], description: 'Already sorted' },
      { input: [5, 4, 3, 2, 1], expectedOutput: [1, 2, 3, 4, 5], description: 'Reverse sorted' },
      { input: [3], expectedOutput: [3], description: 'Single element' },
    ],
    order: 4,
  },
  {
    slug: 'quick-sort',
    name: 'Quick Sort',
    category: 'sorting',
    description: 'A divide-and-conquer algorithm that picks a pivot element, partitions the array into elements less than the pivot and elements greater or equal, then recursively sorts each partition.',
    timeComplexity: { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)' },
    spaceComplexity: 'O(log n)',
    stable: false,
    inPlace: true,
    cCode: `int partition(int arr[], int low, int high) {
  int pivot = arr[high];
  int i = low - 1;
  for (int j = low; j < high; j++) {
    if (arr[j] < pivot) {
      i++;
      int temp = arr[i];
      arr[i] = arr[j];
      arr[j] = temp;
    }
  }
  int temp = arr[i + 1];
  arr[i + 1] = arr[high];
  arr[high] = temp;
  return i + 1;
}

void quickSort(int arr[], int low, int high) {
  if (low < high) {
    int pi = partition(arr, low, high);
    quickSort(arr, low, pi - 1);
    quickSort(arr, pi + 1, high);
  }
}`,
    testCases: [
      { input: [20, 2, 9, 7, 12, 15, 1, 6, 8], expectedOutput: [1, 2, 6, 7, 8, 9, 12, 15, 20], description: 'Basic unsorted array' },
      { input: [5, 3, 8, 1, 9, 2], expectedOutput: [1, 2, 3, 5, 8, 9], description: 'Mixed array' },
      { input: [1, 2, 3, 4, 5], expectedOutput: [1, 2, 3, 4, 5], description: 'Already sorted' },
      { input: [5, 4, 3, 2, 1], expectedOutput: [1, 2, 3, 4, 5], description: 'Reverse sorted' },
    ],
    order: 5,
  },
];

export function getAlgorithms(category) {
  const filtered = category
    ? algorithms.filter((a) => a.category === category)
    : algorithms;
  return [...filtered].sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
}

export function getAlgorithmBySlug(slug) {
  return algorithms.find((a) => a.slug === slug) ?? null;
}
