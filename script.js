// DOM Elements
const arrayContainer = document.getElementById('arrayContainer');
const generateArrayBtn = document.getElementById('generateArray');
const arraySizeSlider = document.getElementById('arraySize');
const sizeValue = document.getElementById('sizeValue');
const speedSlider = document.getElementById('speed');
const speedValue = document.getElementById('speedValue');
const startSortBtn = document.getElementById('startSort');
const pauseSortBtn = document.getElementById('pauseSort');
const resetBtn = document.getElementById('reset');
const algoButtons = document.querySelectorAll('.algo-btn');
const comparisonsEl = document.getElementById('comparisons');
const swapsEl = document.getElementById('swaps');
const timeEl = document.getElementById('time');
const algorithmInfo = document.getElementById('algorithmInfo');
const bestCaseEl = document.getElementById('bestCase');
const avgCaseEl = document.getElementById('avgCase');
const worstCaseEl = document.getElementById('worstCase');

// Global Variables
let array = [];
let arraySize = 30;
let sortingSpeed = 50;
let isSorting = false;
let isPaused = false;
let selectedAlgorithm = 'bubbleSort';
let comparisons = 0;
let swaps = 0;
let startTime = 0;
let animationId = null;
let algorithmExplanations = {
    bubbleSort: {
        name: "Bubble Sort",
        description: "Bubble Sort repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted. It's named for the way smaller elements 'bubble' to the top of the list.",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)"
    },
    selectionSort: {
        name: "Selection Sort",
        description: "Selection Sort divides the input list into two parts: a sorted sublist of items built up from left to right and a sublist of the remaining unsorted items. It repeatedly selects the smallest (or largest) element from the unsorted sublist and moves it to the sorted sublist.",
        best: "O(n²)",
        average: "O(n²)",
        worst: "O(n²)"
    },
    insertionSort: {
        name: "Insertion Sort",
        description: "Insertion Sort builds the final sorted array one item at a time. It takes each element from the input and inserts it into its correct position in the sorted part of the array. It's efficient for small data sets or nearly sorted arrays.",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)"
    },
    mergeSort: {
        name: "Merge Sort",
        description: "Merge Sort is a divide-and-conquer algorithm that divides the input array into two halves, recursively sorts each half, and then merges the sorted halves. It's efficient and stable with guaranteed O(n log n) performance.",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n log n)"
    },
    quickSort: {
        name: "Quick Sort",
        description: "Quick Sort picks a 'pivot' element and partitions the array around the pivot, placing smaller elements before it and larger elements after it. It then recursively sorts the sub-arrays. It's usually faster in practice than other O(n log n) algorithms.",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n²)"
    }
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    generateArray();
    setupEventListeners();
    updateAlgorithmInfo();
});

// Event Listeners
function setupEventListeners() {
    generateArrayBtn.addEventListener('click', generateArray);
    
    arraySizeSlider.addEventListener('input', () => {
        arraySize = parseInt(arraySizeSlider.value);
        sizeValue.textContent = arraySize;
        if (!isSorting) generateArray();
    });
    
    speedSlider.addEventListener('input', () => {
        sortingSpeed = parseInt(speedSlider.value);
        const speedText = sortingSpeed < 33 ? 'Slow' : sortingSpeed < 66 ? 'Medium' : 'Fast';
        speedValue.textContent = speedText;
    });
    
    startSortBtn.addEventListener('click', startSorting);
    pauseSortBtn.addEventListener('click', togglePause);
    resetBtn.addEventListener('click', resetVisualization);
    
    algoButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (isSorting) return;
            algoButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedAlgorithm = btn.dataset.algo;
            updateAlgorithmInfo();
        });
    });
    
    // Set first algorithm as active
    algoButtons[0].classList.add('active');
}

// Generate random array
function generateArray() {
    if (isSorting) return;
    
    array = [];
    for (let i = 0; i < arraySize; i++) {
        array.push(Math.floor(Math.random() * 350) + 20);
    }
    
    renderArray();
    resetStats();
}

// Render array as bars
function renderArray(highlightIndices = [], sortedIndices = [], pivotIndex = -1) {
    arrayContainer.innerHTML = '';
    
    const maxHeight = Math.max(...array);
    const containerWidth = arrayContainer.clientWidth;
    const barWidth = Math.min(20, (containerWidth - 5 * arraySize) / arraySize);
    
    array.forEach((value, index) => {
        const bar = document.createElement('div');
        bar.classList.add('array-bar');
        bar.style.height = `${(value / maxHeight) * 300}px`;
        bar.style.width = `${barWidth}px`;
        
        if (sortedIndices.includes(index)) {
            bar.classList.add('sorted');
        } else if (index === pivotIndex) {
            bar.classList.add('pivot');
        } else if (highlightIndices.includes(index)) {
            bar.classList.add('comparing');
        }
        
        // Add value label for small arrays
        if (arraySize <= 20) {
            const label = document.createElement('div');
            label.textContent = value;
            label.style.fontSize = '10px';
            label.style.textAlign = 'center';
            label.style.marginTop = '5px';
            bar.appendChild(label);
        }
        
        arrayContainer.appendChild(bar);
    });
}

// Update algorithm information
function updateAlgorithmInfo() {
    const algo = algorithmExplanations[selectedAlgorithm];
    algorithmInfo.innerHTML = `
        <h4>${algo.name}</h4>
        <p>${algo.description}</p>
    `;
    bestCaseEl.textContent = algo.best;
    avgCaseEl.textContent = algo.average;
    worstCaseEl.textContent = algo.worst;
}

// Reset statistics
function resetStats() {
    comparisons = 0;
    swaps = 0;
    comparisonsEl.textContent = '0';
    swapsEl.textContent = '0';
    timeEl.textContent = '0';
    startTime = 0;
}

// Start sorting
function startSorting() {
    if (isSorting) return;
    
    isSorting = true;
    isPaused = false;
    startSortBtn.disabled = true;
    pauseSortBtn.disabled = false;
    generateArrayBtn.disabled = true;
    arraySizeSlider.disabled = true;
    
    // Reset stats and start timer
    resetStats();
    startTime = Date.now();
    updateTimer();
    
    // Call the selected algorithm
    switch (selectedAlgorithm) {
        case 'bubbleSort':
            bubbleSort();
            break;
        case 'selectionSort':
            selectionSort();
            break;
        case 'insertionSort':
            insertionSort();
            break;
        case 'mergeSort':
            mergeSort();
            break;
        case 'quickSort':
            quickSort();
            break;
    }
}

// Toggle pause/resume
function togglePause() {
    if (!isSorting) return;
    
    isPaused = !isPaused;
    pauseSortBtn.innerHTML = isPaused ? 
        '<i class="fas fa-play"></i> Resume' : 
        '<i class="fas fa-pause"></i> Pause';
    
    if (!isPaused) {
        // Resume sorting based on algorithm
        switch (selectedAlgorithm) {
            case 'bubbleSort':
                bubbleSort();
                break;
            case 'selectionSort':
                selectionSort();
                break;
            case 'insertionSort':
                insertionSort();
                break;
            case 'mergeSort':
                mergeSort();
                break;
            case 'quickSort':
                quickSort();
                break;
        }
    }
}

// Reset visualization
function resetVisualization() {
    isSorting = false;
    isPaused = false;
    generateArray();
    
    startSortBtn.disabled = false;
    pauseSortBtn.disabled = true;
    generateArrayBtn.disabled = false;
    arraySizeSlider.disabled = false;
    pauseSortBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
}

// Update timer
function updateTimer() {
    if (isSorting && !isPaused) {
        const elapsed = Date.now() - startTime;
        timeEl.textContent = elapsed;
        setTimeout(updateTimer, 10);
    }
}

// Sleep function for animation
function sleep(ms) {
    const speedFactor = 101 - sortingSpeed; // Invert so higher = faster
    return new Promise(resolve => setTimeout(resolve, ms * speedFactor / 50));
}

// Update statistics display
function updateStats() {
    comparisonsEl.textContent = comparisons;
    swapsEl.textContent = swaps;
}

// Bubble Sort Algorithm
async function bubbleSort() {
    const n = array.length;
    let sortedIndices = [];
    
    for (let i = 0; i < n - 1; i++) {
        for (let j = 0; j < n - i - 1; j++) {
            if (isPaused) return;
            
            comparisons++;
            renderArray([j, j + 1], sortedIndices);
            updateStats();
            await sleep(100);
            
            if (array[j] > array[j + 1]) {
                // Swap
                [array[j], array[j + 1]] = [array[j + 1], array[j]];
                swaps++;
                renderArray([j, j + 1], sortedIndices);
                updateStats();
                await sleep(100);
            }
        }
        sortedIndices.push(n - i - 1);
    }
    
    sortedIndices.push(0);
    renderArray([], sortedIndices);
    finishSorting();
}

// Selection Sort Algorithm
async function selectionSort() {
    const n = array.length;
    let sortedIndices = [];
    
    for (let i = 0; i < n - 1; i++) {
        let minIndex = i;
        
        for (let j = i + 1; j < n; j++) {
            if (isPaused) return;
            
            comparisons++;
            renderArray([j, minIndex], sortedIndices);
            updateStats();
            await sleep(100);
            
            if (array[j] < array[minIndex]) {
                minIndex = j;
            }
        }
        
        if (minIndex !== i) {
            // Swap
            [array[i], array[minIndex]] = [array[minIndex], array[i]];
            swaps++;
        }
        
        sortedIndices.push(i);
        renderArray([], sortedIndices);
        await sleep(100);
    }
    
    sortedIndices.push(n - 1);
    renderArray([], sortedIndices);
    finishSorting();
}

// Insertion Sort Algorithm
async function insertionSort() {
    const n = array.length;
    let sortedIndices = [0]; // First element is always sorted
    
    for (let i = 1; i < n; i++) {
        let key = array[i];
        let j = i - 1;
        
        while (j >= 0 && array[j] > key) {
            if (isPaused) return;
            
            comparisons++;
            array[j + 1] = array[j];
            swaps++;
            
            renderArray([j, j + 1], sortedIndices);
            updateStats();
            await sleep(100);
            
            j--;
        }
        
        array[j + 1] = key;
        sortedIndices.push(i);
        renderArray([], sortedIndices);
        await sleep(100);
    }
    
    renderArray([], Array.from({length: n}, (_, i) => i));
    finishSorting();
}

// Merge Sort Algorithm
async function mergeSort() {
    await mergeSortHelper(0, array.length - 1);
    renderArray([], Array.from({length: array.length}, (_, i) => i));
    finishSorting();
}

async function mergeSortHelper(left, right) {
    if (left >= right || isPaused) return;
    
    const mid = Math.floor((left + right) / 2);
    
    await mergeSortHelper(left, mid);
    if (isPaused) return;
    
    await mergeSortHelper(mid + 1, right);
    if (isPaused) return;
    
    await merge(left, mid, right);
}

async function merge(left, mid, right) {
    const leftArray = array.slice(left, mid + 1);
    const rightArray = array.slice(mid + 1, right + 1);
    
    let i = 0, j = 0, k = left;
    
    while (i < leftArray.length && j < rightArray.length) {
        if (isPaused) return;
        
        comparisons++;
        renderArray([k], []);
        updateStats();
        await sleep(100);
        
        if (leftArray[i] <= rightArray[j]) {
            array[k] = leftArray[i];
            i++;
        } else {
            array[k] = rightArray[j];
            j++;
            swaps++;
        }
        k++;
    }
    
    while (i < leftArray.length) {
        if (isPaused) return;
        array[k] = leftArray[i];
        i++;
        k++;
        await sleep(50);
    }
    
    while (j < rightArray.length) {
        if (isPaused) return;
        array[k] = rightArray[j];
        j++;
        k++;
        await sleep(50);
    }
}

// Quick Sort Algorithm
async function quickSort() {
    await quickSortHelper(0, array.length - 1);
    renderArray([], Array.from({length: array.length}, (_, i) => i));
    finishSorting();
}

async function quickSortHelper(low, high) {
    if (low < high && !isPaused) {
        const pi = await partition(low, high);
        
        if (isPaused) return;
        await quickSortHelper(low, pi - 1);
        
        if (isPaused) return;
        await quickSortHelper(pi + 1, high);
    }
}

async function partition(low, high) {
    const pivot = array[high];
    let i = low - 1;
    
    for (let j = low; j < high; j++) {
        if (isPaused) return -1;
        
        comparisons++;
        renderArray([j, high], [], high);
        updateStats();
        await sleep(100);
        
        if (array[j] < pivot) {
            i++;
            [array[i], array[j]] = [array[j], array[i]];
            swaps++;
            renderArray([i, j], [], high);
            updateStats();
            await sleep(100);
        }
    }
    
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    swaps++;
    renderArray([i + 1, high], [], high);
    updateStats();
    await sleep(100);
    
    return i + 1;
}

// Finish sorting
function finishSorting() {
    isSorting = false;
    isPaused = false;
    
    startSortBtn.disabled = false;
    pauseSortBtn.disabled = true;
    generateArrayBtn.disabled = false;
    arraySizeSlider.disabled = false;
    pauseSortBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    
    // Add celebration effect
    arrayContainer.classList.add('pulse');
    setTimeout(() => arrayContainer.classList.remove('pulse'), 1000);
}