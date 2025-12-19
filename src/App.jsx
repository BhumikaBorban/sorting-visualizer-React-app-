import React, { useState, useEffect, useRef } from 'react';
import './App.css';

const App = () => {
  const [array, setArray] = useState([]);
  const [history, setHistory] = useState([]);
  const [isSorting, setIsSorting] = useState(false);
  const [algo, setAlgo] = useState('bubble');
  const [speed, setSpeed] = useState(100);
  const [inputValue, setInputValue] = useState("");
  
  const shouldStop = useRef(false);

  // Initialize with a random array on load
  useEffect(() => {
    generateRandomArray(15);
  }, []);

  const generateRandomArray = (size = 15) => {
    stopSorting();
    const newArr = Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 10);
    updateState(newArr);
  };

  const handleManualInput = () => {
    const items = inputValue.split(',').map(n => parseInt(n.trim())).filter(n => !isNaN(n));
    if (items.length) {
      stopSorting();
      updateState(items);
    }
  };

  const updateState = (newArr) => {
    setHistory(prev => [...prev, [...array]]);
    setArray(newArr);
    resetBarColors();
  };

  const undo = () => {
    if (history.length > 0) {
      stopSorting();
      const prev = [...history[history.length - 1]];
      setHistory(history.slice(0, -1));
      setArray(prev);
      resetBarColors();
    }
  };

  const resetBarColors = () => {
    const bars = document.getElementsByClassName('bar');
    for (let bar of bars) bar.className = 'bar';
  };

  const stopSorting = () => {
    shouldStop.current = true;
    setIsSorting(false);
  };

  const sleep = () => {
    const val = parseInt(speed);
    const ms = val < 50 ? 1200 - (val * 20) : 220 - val;
    return new Promise(res => setTimeout(res, ms));
  };

  const updateBarVisual = (bars, idx, val, arr) => {
    if (!bars[idx]) return;
    arr[idx] = val;
    setArray([...arr]);
  };

  // --- ALGORITHMS ---

  const bubbleSort = async (bars) => {
    let arr = [...array];
    for (let i = 0; i < arr.length; i++) {
      for (let j = 0; j < arr.length - i - 1; j++) {
        if (shouldStop.current) return;
        bars[j].classList.add('bar-comparing');
        bars[j+1].classList.add('bar-comparing');
        await sleep();
        if (arr[j] > arr[j + 1]) {
          bars[j].classList.add('bar-swapping');
          let tmp = arr[j];
          updateBarVisual(bars, j, arr[j+1], arr);
          updateBarVisual(bars, j+1, tmp, arr);
          await sleep();
        }
        bars[j].className = bars[j+1].className = 'bar';
      }
      bars[arr.length - i - 1].classList.add('bar-sorted');
    }
  };

  const selectionSort = async (bars) => {
    let arr = [...array];
    for (let i = 0; i < arr.length; i++) {
      let min = i;
      bars[i].classList.add('bar-min');
      for (let j = i + 1; j < arr.length; j++) {
        if (shouldStop.current) return;
        bars[j].classList.add('bar-scanning');
        await sleep();
        if (arr[j] < arr[min]) {
          bars[min].classList.remove('bar-min');
          min = j;
          bars[min].classList.add('bar-min');
        }
        bars[j].classList.remove('bar-scanning');
      }
      let tmp = arr[i];
      updateBarVisual(bars, i, arr[min], arr);
      updateBarVisual(bars, min, tmp, arr);
      bars[min].className = 'bar';
      bars[i].className = 'bar bar-sorted';
    }
  };

  const insertionSort = async (bars) => {
    let arr = [...array];
    for (let i = 1; i < arr.length; i++) {
      let key = arr[i];
      let j = i - 1;
      bars[i].classList.add('bar-swapping');
      while (j >= 0 && arr[j] > key) {
        if (shouldStop.current) return;
        bars[j].classList.add('bar-comparing');
        await sleep();
        updateBarVisual(bars, j + 1, arr[j], arr);
        bars[j].classList.remove('bar-comparing');
        j--;
      }
      updateBarVisual(bars, j + 1, key, arr);
      await sleep();
      for(let k=0; k<=i; k++) bars[k].className = 'bar bar-sorted';
    }
  };

  const quickSort = async (bars, start, end, arr) => {
    if (shouldStop.current || start >= end) {
      if (start >= 0 && start < arr.length) bars[start].classList.add('bar-sorted');
      return;
    }
    let pivotIdx = await partition(bars, start, end, arr);
    await quickSort(bars, start, pivotIdx - 1, arr);
    await quickSort(bars, pivotIdx + 1, end, arr);
  };

  const partition = async (bars, start, end, arr) => {
    let pivot = arr[end];
    bars[end].classList.add('bar-pivot');
    let i = start;
    for (let j = start; j < end; j++) {
      if (shouldStop.current) throw "Stop";
      bars[j].classList.add('bar-scanning');
      await sleep();
      if (arr[j] < pivot) {
        [arr[i], arr[j]] = [arr[j], arr[i]];
        setArray([...arr]);
        i++;
      }
      bars[j].classList.remove('bar-scanning');
    }
    [arr[i], arr[end]] = [arr[end], arr[i]];
    setArray([...arr]);
    bars[end].classList.remove('bar-pivot');
    bars[i].classList.add('bar-sorted');
    return i;
  };

  const mergeSort = async (bars, l, r, arr) => {
    if (shouldStop.current || l >= r) return;
    const m = Math.floor((l + r) / 2);
    await mergeSort(bars, l, m, arr);
    await mergeSort(bars, m + 1, r, arr);
    await merge(bars, l, m, r, arr);
  };

  const merge = async (bars, l, m, r, arr) => {
    let leftArr = arr.slice(l, m + 1);
    let rightArr = arr.slice(m + 1, r + 1);
    let i = 0, j = 0, k = l;
    while (i < leftArr.length && j < rightArr.length) {
      if (shouldStop.current) throw "Stop";
      bars[k].classList.add('bar-comparing');
      await sleep();
      if (leftArr[i] <= rightArr[j]) arr[k] = leftArr[i++];
      else arr[k] = rightArr[j++];
      setArray([...arr]);
      bars[k-1 < 0 ? 0 : k-1].classList.remove('bar-comparing');
      k++;
    }
    while (i < leftArr.length) { arr[k++] = leftArr[i++]; setArray([...arr]); }
    while (j < rightArr.length) { arr[k++] = rightArr[j++]; setArray([...arr]); }
  };

  const heapSort = async (bars) => {
    let n = array.length;
    let arr = [...array];
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) await heapify(bars, n, i, arr);
    for (let i = n - 1; i > 0; i--) {
      if (shouldStop.current) return;
      [arr[0], arr[i]] = [arr[i], arr[0]];
      setArray([...arr]);
      bars[i].classList.add('bar-sorted');
      await heapify(bars, i, 0, arr);
    }
    bars[0].classList.add('bar-sorted');
  };

  const heapify = async (bars, n, i, arr) => {
    let largest = i, l = 2 * i + 1, r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest !== i) {
      if (shouldStop.current) throw "Stop";
      bars[i].classList.add('bar-comparing');
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      setArray([...arr]);
      await sleep();
      bars[i].classList.remove('bar-comparing');
      await heapify(bars, n, largest, arr);
    }
  };

  const handleRun = async () => {
    shouldStop.current = false;
    setIsSorting(true);
    const bars = document.getElementsByClassName('bar');
    resetBarColors();
    let arrCopy = [...array];

    try {
      if (algo === 'bubble') await bubbleSort(bars);
      if (algo === 'selection') await selectionSort(bars);
      if (algo === 'insertion') await insertionSort(bars);
      if (algo === 'quick') await quickSort(bars, 0, arrCopy.length - 1, arrCopy);
      if (algo === 'merge') await mergeSort(bars, 0, arrCopy.length - 1, arrCopy);
      if (algo === 'heap') await heapSort(bars);
      
      if (!shouldStop.current) {
        for(let b of bars) b.className = 'bar bar-sorted';
      }
    } catch (e) { console.warn("Interrupted"); }
    setIsSorting(false);
  };

  return (
    <div className="visualizer-container">
      <header className="navbar">
        <div className="nav-group">
          <input type="text" placeholder="e.g. 15, 40, 10" value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
          <button onClick={handleManualInput} disabled={isSorting}>Set Array</button>
          <button onClick={() => generateRandomArray()} disabled={isSorting}>Random</button>
          <button onClick={undo} disabled={isSorting || history.length === 0}>Undo</button>
        </div>
        <div className="nav-group">
          <select value={algo} onChange={(e) => setAlgo(e.target.value)} disabled={isSorting}>
            <option value="bubble">Bubble Sort</option>
            <option value="selection">Selection Sort</option>
            <option value="insertion">Insertion Sort</option>
            <option value="merge">Merge Sort</option>
            <option value="quick">Quick Sort</option>
            <option value="heap">Heap Sort</option>
          </select>
          <div className="slider-box">
            <span>Slow</span>
            <input type="range" min="1" max="200" value={speed} onChange={(e) => setSpeed(e.target.value)} />
            <span>Fast</span>
          </div>
          <button className="btn-run" onClick={handleRun} disabled={isSorting}>Run</button>
          <button className="btn-stop" onClick={stopSorting} disabled={!isSorting}>Stop</button>
        </div>
      </header>

      <div className="legend">
        <div className="legend-item"><span className="circle scan"></span> Scanning</div>
        <div className="legend-item"><span className="circle compare"></span> Comparing</div>
        <div className="legend-item"><span className="circle swap"></span> Swapping</div>
        <div className="legend-item"><span className="circle pivot"></span> Pivot</div>
        <div className="legend-item"><span className="circle sorted"></span> Sorted</div>
      </div>

      <main className="visual-stage">
        {array.map((val, i) => (
          <div key={i} className="bar" style={{ height: `${val * 4.5}px` }}>
            <span className="bar-label">{val}</span>
          </div>
        ))}
      </main>
    </div>
  );
};

export default App;