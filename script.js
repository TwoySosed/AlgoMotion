(() => {
  "use strict";

  const algorithms = {
    bubble: {
      name: "Сортировка пузырьком",
      time: "O(n²)",
      space: "O(1)",
      stable: "Да",
      description: "Сортировка пузырьком сравнивает соседние элементы и меняет их местами, если они стоят не по порядку."
    },
    selection: {
      name: "Сортировка выбором",
      time: "O(n²)",
      space: "O(1)",
      stable: "Нет",
      description: "Сортировка выбором ищет наименьший элемент в неотсортированной части и ставит его на следующую позицию."
    },
    insertion: {
      name: "Сортировка вставками",
      time: "O(n²)",
      space: "O(1)",
      stable: "Да",
      description: "Сортировка вставками постепенно расширяет упорядоченную часть массива, сдвигая большие элементы."
    },
    quick: {
      name: "Быстрая сортировка",
      time: "O(n log n)",
      space: "O(log n)",
      stable: "Нет",
      description: "Быстрая сортировка делит массив относительно опорного элемента, а затем рекурсивно сортирует части."
    }
  };

  const elements = {
    algorithmSelect: document.querySelector("#algorithmSelect"),
    sizeSlider: document.querySelector("#sizeSlider"),
    sizeValue: document.querySelector("#sizeValue"),
    speedSlider: document.querySelector("#speedSlider"),
    speedValue: document.querySelector("#speedValue"),
    shuffleButton: document.querySelector("#shuffleButton"),
    startButton: document.querySelector("#startButton"),
    pauseButton: document.querySelector("#pauseButton"),
    stepButton: document.querySelector("#stepButton"),
    resetButton: document.querySelector("#resetButton"),
    raceToggle: document.querySelector("#raceToggle"),
    raceSelectors: document.querySelector("#raceSelectors"),
    raceAlgorithmA: document.querySelector("#raceAlgorithmA"),
    raceAlgorithmB: document.querySelector("#raceAlgorithmB"),
    activeAlgorithmName: document.querySelector("#activeAlgorithmName"),
    chartCard: document.querySelector("#chartCard"),
    raceChartCard: document.querySelector("#raceChartCard"),
    chartTitleA: document.querySelector("#chartTitleA"),
    chartTitleB: document.querySelector("#chartTitleB"),
    trackLabelA: document.querySelector("#trackLabelA"),
    chartStateA: document.querySelector("#chartStateA"),
    chartStateB: document.querySelector("#chartStateB"),
    barsA: document.querySelector("#barsA"),
    barsB: document.querySelector("#barsB"),
    chartCountA: document.querySelector("#chartCountA"),
    chartCountB: document.querySelector("#chartCountB"),
    comparisonsA: document.querySelector("#comparisonsA"),
    comparisonsB: document.querySelector("#comparisonsB"),
    movesA: document.querySelector("#movesA"),
    movesB: document.querySelector("#movesB"),
    statusPill: document.querySelector("#statusPill"),
    statusText: document.querySelector("#statusText"),
    progressLabel: document.querySelector("#progressLabel"),
    progressBar: document.querySelector("#progressBar"),
    algorithmDescription: document.querySelector("#algorithmDescription"),
    timeComplexity: document.querySelector("#timeComplexity"),
    spaceComplexity: document.querySelector("#spaceComplexity"),
    stabilityValue: document.querySelector("#stabilityValue"),
    visualizerGrid: document.querySelector("#visualizerGrid")
  };

  const panelElements = [
    { bars: elements.barsA, comparisons: elements.comparisonsA, moves: elements.movesA, title: elements.chartTitleA, state: elements.chartStateA, count: elements.chartCountA },
    { bars: elements.barsB, comparisons: elements.comparisonsB, moves: elements.movesB, title: elements.chartTitleB, state: elements.chartStateB, count: elements.chartCountB }
  ];

  let sourceArray = [];
  let panels = [];
  let raceMode = false;
  let running = false;
  let timerId = null;
  let status = "ready";

  function makeRandomArray(size) {
    return Array.from({ length: size }, () => Math.floor(Math.random() * 92) + 8);
  }

  function russianPlural(value, forms) {
    const category = new Intl.PluralRules("ru").select(value);
    return forms[category];
  }

  function createSteps(values, algorithm) {
    const array = [...values];
    const steps = [];
    const markSorted = (index) => steps.push({ type: "sorted", index });

    if (algorithm === "bubble") {
      for (let end = array.length - 1; end > 0; end -= 1) {
        let changed = false;
        for (let i = 0; i < end; i += 1) {
          steps.push({ type: "compare", indices: [i, i + 1] });
          if (array[i] > array[i + 1]) {
            [array[i], array[i + 1]] = [array[i + 1], array[i]];
            steps.push({ type: "swap", indices: [i, i + 1] });
            changed = true;
          }
        }
        markSorted(end);
        if (!changed) break;
      }
      markSorted(0);
    } else if (algorithm === "selection") {
      for (let start = 0; start < array.length - 1; start += 1) {
        let minIndex = start;
        for (let i = start + 1; i < array.length; i += 1) {
          steps.push({ type: "compare", indices: [minIndex, i] });
          if (array[i] < array[minIndex]) minIndex = i;
        }
        if (minIndex !== start) {
          [array[start], array[minIndex]] = [array[minIndex], array[start]];
          steps.push({ type: "swap", indices: [start, minIndex] });
        }
        markSorted(start);
      }
      markSorted(array.length - 1);
    } else if (algorithm === "insertion") {
      for (let i = 1; i < array.length; i += 1) {
        let current = i;
        while (current > 0) {
          steps.push({ type: "compare", indices: [current - 1, current] });
          if (array[current - 1] <= array[current]) break;
          [array[current - 1], array[current]] = [array[current], array[current - 1]];
          steps.push({ type: "swap", indices: [current - 1, current] });
          current -= 1;
        }
      }
      for (let i = 0; i < array.length; i += 1) markSorted(i);
    } else {
      const partition = (low, high) => {
        const pivot = array[high];
        let boundary = low;
        for (let i = low; i < high; i += 1) {
          steps.push({ type: "compare", indices: [i, high], pivotIndex: high });
          if (array[i] < pivot) {
            if (boundary !== i) {
              [array[boundary], array[i]] = [array[i], array[boundary]];
              steps.push({ type: "swap", indices: [boundary, i] });
            }
            boundary += 1;
          }
        }
        if (boundary !== high) {
          [array[boundary], array[high]] = [array[high], array[boundary]];
          steps.push({ type: "swap", indices: [boundary, high] });
        }
        markSorted(boundary);
        return boundary;
      };
      const sort = (low, high) => {
        if (low >= high) {
          if (low === high) markSorted(low);
          return;
        }
        const pivotIndex = partition(low, high);
        sort(low, pivotIndex - 1);
        sort(pivotIndex + 1, high);
      };
      sort(0, array.length - 1);
    }

    return steps;
  }

  function createPanel(values, algorithm) {
    return {
      array: [...values],
      steps: createSteps(values, algorithm),
      stepIndex: 0,
      comparisons: 0,
      moves: 0,
      sorted: new Set(),
      highlights: { compare: [], moving: [], pivot: null },
      algorithm,
      done: false
    };
  }

  function setStatus(nextStatus) {
    status = nextStatus;
    const labels = { ready: "Готово", running: "Выполняется", paused: "Пауза", complete: "Завершено" };
    elements.statusText.textContent = labels[nextStatus];
    elements.statusPill.dataset.status = nextStatus;
    elements.startButton.disabled = running || nextStatus === "complete";
    elements.pauseButton.disabled = !running;
    elements.stepButton.disabled = running || nextStatus === "complete";
  }

  function setRunning(nextRunning) {
    running = nextRunning;
    if (!running && timerId !== null) {
      window.clearTimeout(timerId);
      timerId = null;
    }
    if (running) setStatus("running");
    else if (status === "running") setStatus("paused");
    else setStatus(status);
  }

  function updateAlgorithmDetails(algorithm) {
    const info = algorithms[algorithm];
    elements.algorithmDescription.textContent = info.description;
    elements.timeComplexity.textContent = info.time;
    elements.spaceComplexity.textContent = info.space;
    elements.stabilityValue.textContent = info.stable;
    elements.activeAlgorithmName.textContent = raceMode ? "Сравнение алгоритмов" : info.name;
  }

  function configurePanels() {
    const algorithmsToRun = raceMode
      ? [elements.raceAlgorithmA.value, elements.raceAlgorithmB.value]
      : [elements.algorithmSelect.value];
    panels = algorithmsToRun.map((algorithm) => createPanel(sourceArray, algorithm));

    elements.raceSelectors.hidden = !raceMode;
    elements.raceChartCard.hidden = !raceMode;
    elements.chartCard.classList.toggle("race-chart", raceMode);
    elements.visualizerGrid.classList.toggle("race-active", raceMode);
    elements.trackLabelA.textContent = raceMode ? "АЛГОРИТМ А" : "МАССИВ";
    elements.trackLabelA.classList.remove("track-label-b");
    elements.chartTitleA.textContent = algorithms[algorithmsToRun[0]].name;
    elements.chartTitleB.textContent = algorithms[algorithmsToRun[1] || "bubble"].name;
    panelElements.forEach((element, index) => {
      element.count.textContent = `${sourceArray.length.toLocaleString("ru-RU")} ${russianPlural(sourceArray.length, {
        one: "значение",
        few: "значения",
        many: "значений"
      })}`;
      element.state.textContent = "Ожидает запуска";
    });
    updateAlgorithmDetails(algorithmsToRun[0]);
    renderAll();
    updateProgress();
    setStatus("ready");
  }

  function renderPanel(panel, elementsForPanel) {
    const maxValue = Math.max(...panel.array);
    const fragment = document.createDocumentFragment();
    panel.array.forEach((value, index) => {
      const bar = document.createElement("div");
      bar.className = "bar";
      if (panel.sorted.has(index)) bar.classList.add("sorted");
      if (panel.highlights.compare.includes(index)) bar.classList.add("compare");
      if (panel.highlights.moving.includes(index)) bar.classList.add("moving");
      if (panel.highlights.pivot === index) bar.classList.add("pivot");
      if (panel.array.length <= 20) bar.classList.add("value-visible");
      bar.style.height = `${Math.max(5, (value / maxValue) * 100)}%`;
      bar.dataset.value = String(value);
      bar.title = `Индекс ${index}: ${value}`;
      bar.setAttribute("aria-label", `Индекс ${index}, значение ${value}`);
      fragment.append(bar);
    });
    elementsForPanel.bars.replaceChildren(fragment);
    elementsForPanel.bars.setAttribute("aria-label", panel.done ? "Отсортированный массив" : "Неотсортированный массив");
    elementsForPanel.comparisons.textContent = panel.comparisons.toLocaleString("ru-RU");
    elementsForPanel.moves.textContent = panel.moves.toLocaleString("ru-RU");
    elementsForPanel.state.textContent = panel.done ? "Отсортирован" : panel.stepIndex > 0 ? "Сортируется" : "Ожидает запуска";
  }

  function renderAll() {
    panels.forEach((panel, index) => renderPanel(panel, panelElements[index]));
  }

  function updateProgress() {
    const total = panels.reduce((sum, panel) => sum + panel.steps.length, 0);
    const completed = panels.reduce((sum, panel) => sum + panel.stepIndex, 0);
    const percent = total === 0 ? 0 : (completed / total) * 100;
    elements.progressBar.style.width = `${percent}%`;
    elements.progressLabel.textContent = `${completed.toLocaleString("ru-RU")} из ${total.toLocaleString("ru-RU")} ${russianPlural(total, {
      one: "операция",
      few: "операции",
      many: "операций"
    })}`;
  }

  function applyNextStep(panel) {
    if (panel.done) return false;
    if (panel.stepIndex >= panel.steps.length) {
      panel.done = true;
      panel.array.forEach((_, index) => panel.sorted.add(index));
      return false;
    }

    panel.highlights = { compare: [], moving: [], pivot: null };
    const step = panel.steps[panel.stepIndex];
    panel.stepIndex += 1;

    if (step.type === "compare") {
      panel.comparisons += 1;
      panel.highlights.compare = step.indices;
      panel.highlights.pivot = step.pivotIndex ?? null;
    } else if (step.type === "swap") {
      const [left, right] = step.indices;
      [panel.array[left], panel.array[right]] = [panel.array[right], panel.array[left]];
      panel.moves += 1;
      panel.highlights.moving = step.indices;
    } else if (step.type === "write") {
      panel.array[step.index] = step.value;
      panel.moves += 1;
      panel.highlights.moving = [step.index];
    } else if (step.type === "sorted") {
      panel.sorted.add(step.index);
    }

    if (panel.stepIndex >= panel.steps.length) {
      panel.done = true;
      panel.array.forEach((_, index) => panel.sorted.add(index));
    }
    return true;
  }

  function advance() {
    const progressed = panels.map((panel) => applyNextStep(panel));
    renderAll();
    updateProgress();
    if (panels.every((panel) => panel.done)) {
      setRunning(false);
      setStatus("complete");
      return false;
    }
    return progressed.some(Boolean);
  }

  function tick() {
    if (!running) return;
    advance();
    if (running) timerId = window.setTimeout(tick, getAnimationDelay());
  }

  function getAnimationDelay() {
    const speed = Number(elements.speedSlider.value);
    const multiplier = 0.25 + (speed / 100) * 3.75;
    return Math.round(100 / multiplier);
  }

  function resetToSource() {
    setRunning(false);
    configurePanels();
  }

  elements.startButton.addEventListener("click", () => {
    if (status === "complete") return;
    if (panels.every((panel) => panel.done)) resetToSource();
    setRunning(true);
    timerId = window.setTimeout(tick, 0);
  });

  elements.pauseButton.addEventListener("click", () => {
    setRunning(false);
    setStatus("paused");
  });

  elements.stepButton.addEventListener("click", () => {
    if (status === "complete") return;
    advance();
  });

  elements.resetButton.addEventListener("click", resetToSource);

  elements.shuffleButton.addEventListener("click", () => {
    setRunning(false);
    sourceArray = makeRandomArray(Number(elements.sizeSlider.value));
    configurePanels();
  });

  elements.sizeSlider.addEventListener("input", () => {
    elements.sizeValue.value = elements.sizeSlider.value;
    elements.sizeValue.textContent = elements.sizeSlider.value;
    const percent = ((Number(elements.sizeSlider.value) - Number(elements.sizeSlider.min)) /
      (Number(elements.sizeSlider.max) - Number(elements.sizeSlider.min))) * 100;
    elements.sizeSlider.style.setProperty("--range-progress", `${percent}%`);
    setRunning(false);
    sourceArray = makeRandomArray(Number(elements.sizeSlider.value));
    configurePanels();
  });

  elements.algorithmSelect.addEventListener("change", resetToSource);
  elements.raceAlgorithmA.addEventListener("change", resetToSource);
  elements.raceAlgorithmB.addEventListener("change", resetToSource);

  elements.raceToggle.addEventListener("click", () => {
    setRunning(false);
    raceMode = !raceMode;
    elements.raceToggle.setAttribute("aria-pressed", String(raceMode));
    configurePanels();
  });

  elements.speedSlider.addEventListener("input", () => {
    const value = Number(elements.speedSlider.value);
    elements.speedValue.value = `${(0.25 + (value / 100) * 3.75).toFixed(1).replace(/\.0$/, "")}×`;
    elements.speedValue.textContent = elements.speedValue.value;
    const percent = ((value - Number(elements.speedSlider.min)) /
      (Number(elements.speedSlider.max) - Number(elements.speedSlider.min))) * 100;
    elements.speedSlider.style.setProperty("--range-progress", `${percent}%`);
  });

  sourceArray = makeRandomArray(Number(elements.sizeSlider.value));
  elements.sizeValue.value = elements.sizeSlider.value;
  elements.sizeValue.textContent = elements.sizeSlider.value;
  elements.sizeSlider.dispatchEvent(new Event("input"));
  elements.speedSlider.dispatchEvent(new Event("input"));
  configurePanels();
})();
