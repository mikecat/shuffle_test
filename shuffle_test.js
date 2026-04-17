"use strict";

/*
registerShuffleAlgorithm(シャッフル関数, アルゴリズム名)
シャッフル関数を登録する。
シャッフル関数は、第1引数にシャッフルする配列、第2引数に乱数生成器関数をとり、
指定された配列を直接シャッフルする。返り値は無視される。

registerRngAlgorithm(乱数生成器関数, 乱数生成器名)
乱数生成器関数を登録する。
乱数生成器関数は、第1引数に乱数の範囲を表す整数をとり、
0以上その整数未満のランダムな整数を返す。
*/

let algorithmSelectElement = null;
let rngSelectElement = null;
const shuffleAlgorithms = [];
const rngAlgorithms = [];

function registerShuffleAlgorithm(func, name) {
	const idx = shuffleAlgorithms.length;
	shuffleAlgorithms.push({ func, name });
	if (algorithmSelectElement) {
		const optionElement = document.createElement("option");
		optionElement.setAttribute("value", String(idx));
		optionElement.appendChild(document.createTextNode(name));
		algorithmSelectElement.appendChild(optionElement);
	}
}

function registerRngAlgorithm(func, name) {
	const idx = rngAlgorithms.length;
	rngAlgorithms.push({ func, name });
	if (rngSelectElement) {
		const optionElement = document.createElement("option");
		optionElement.setAttribute("value", String(idx));
		optionElement.appendChild(document.createTextNode(name));
		rngSelectElement.appendChild(optionElement);
	}
}

window.addEventListener("DOMContentLoaded", () => {
	const e = Object.freeze((() => {
		const elems = {};
		document.querySelectorAll("[id]").forEach((elem) => elems[elem.id] = elem);
		return elems;
	})());

	if (algorithmSelectElement === null) {
		shuffleAlgorithms.forEach((alg, idx) => {
			const optionElement = document.createElement("option");
			optionElement.setAttribute("value", String(idx));
			optionElement.appendChild(document.createTextNode(alg.name));
			e.algorithmSelect.appendChild(optionElement);
		});
		algorithmSelectElement = e.algorithmSelect;
	}
	if (rngSelectElement === null) {
		rngAlgorithms.forEach((alg, idx) => {
			const optionElement = document.createElement("option");
			optionElement.setAttribute("value", String(idx));
			optionElement.appendChild(document.createTextNode(alg.name));
			e.rngSelect.appendChild(optionElement);
		});
		rngSelectElement = e.rngSelect;
	}

	let lastResult = null;

	e.runButton.addEventListener("click", () => {
		const numElements = parseInt(e.numElementsInput.value, 10);
		const numRun = parseInt(e.numRunInput.value, 10);
		if (isNaN(numElements) || numElements < 1 || isNaN(numRun) || numRun < 1) {
			alert("要素数または試行回数が不正です。");
			return;
		}
		const shuffleIdx = parseInt(e.algorithmSelect.value, 10);
		const rngIdx = parseInt(e.rngSelect.value, 10);
		const shuffleFunction = shuffleAlgorithms[shuffleIdx]?.func;
		const rngFunction = rngAlgorithms[rngIdx]?.func;
		if (!shuffleFunction || !rngFunction) {
			alert("アルゴリズムまたは乱数生成器が不正です。");
			return;
		}
		const result = [];
		for (let i = 0; i < numElements; i++) {
			result.push(new Array(numElements).fill(0));
		}
		const startTime = performance.now();
		for (let runCount = 0; runCount < numRun; runCount++) {
			const targetArray = new Array(numElements).fill(0).map((_, idx) => idx);
			shuffleFunction(targetArray, rngFunction);
			targetArray.forEach((value, idx) => result[value][idx]++);
		}
		const endTime = performance.now();
		const maxValue = result.map((e) => e.reduce((acc, cur) => Math.max(acc, cur)))
			.reduce((acc, cur) => Math.max(acc, cur));
		const minValue = result.map((e) => e.reduce((acc, cur) => Math.min(acc, cur)))
			.reduce((acc, cur) => Math.min(acc, cur));
		const averageValue = result.map((e) => e.reduce((acc, cur) => acc + cur))
			.reduce((acc, cur) => acc + cur) / (numElements * numElements);
		const stddevValue = Math.sqrt(
			result.map((e) => e.reduce((acc, cur) => acc + (cur - averageValue) * (cur - averageValue), 0))
				.reduce((acc, cur) => Math.min(acc + cur)) / (numElements * numElements)
		);
		e.resultStddevArea.textContent = String(stddevValue);
		e.resultMaxArea.textContent = String(maxValue);
		e.resultMinArea.textContent = String(minValue);
		e.resultTimeArea.textContent = `${(endTime - startTime) / 1000} 秒`;
		e.rawResultArea.value = result.map((e) => e.map((elem) => String(elem)).join(",")).join("\n") + "\n";
		lastResult = result;
		drawHeatMap();
	});

	/* 0以上1以下の実数から色を得る */
	function getHeatMapColor(value) {
		return `hsl(${(1 - value) * 2 / 3}turn 100% 50%)`;
	}

	function drawHeatMap() {
		if (!lastResult) return;
		const cellSize = parseInt(e.heatMapCellSizeArea.value, 10);
		if (isNaN(cellSize) || cellSize < 1) return;
		const canvas = e.heatMapCanvas;
		canvas.width = cellSize * lastResult.length;
		canvas.height = cellSize * lastResult.length;
		const ctx = canvas.getContext("2d", { alpha: false });
		const maxValue = lastResult.map((e) => e.reduce((acc, cur) => Math.max(acc, cur)))
			.reduce((acc, cur) => Math.max(acc, cur));
		const minValue = lastResult.map((e) => e.reduce((acc, cur) => Math.min(acc, cur)))
			.reduce((acc, cur) => Math.min(acc, cur));
		for (let y = 0; y < lastResult.length; y++) {
			for (let x = 0; x < lastResult.length; x++) {
				ctx.fillStyle = getHeatMapColor((lastResult[y][x] - minValue) / (maxValue - minValue));
				ctx.fillRect(cellSize * x, cellSize * y, cellSize, cellSize);
			}
		}
	}

	e.heatMapCellSizeArea.addEventListener("input", drawHeatMap);
});
