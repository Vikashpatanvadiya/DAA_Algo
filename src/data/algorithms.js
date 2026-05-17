export const algorithms = [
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
