"use strict";

function randomSelect(array, rng) {
	if (array.length <= 0) return;
	for (let i = 0; i < array.length; i++) {
		const pos = rng(array.length - i);
		const temp = array[i];
		array[i] = array[i + pos];
		array[i + pos] = temp;
	}
}

function randomSwapLinear(array, rng) {
	if (array.length <= 1) return;
	for (let i = 0; i < array.length; i++) {
		const pos1 = rng(array.length);
		const pos2raw = rng(array.length - 1);
		const pos2 = pos2raw + (pos2raw >= pos1 ? 1 : 0);
		const temp = array[pos1];
		array[pos1] = array[pos2];
		array[pos2] = temp;
	}
}

function randomSwapSquare(array, rng) {
	if (array.length <= 1) return;
	for (let i = 0; i < array.length; i++) {
		for (let j = 0; j < array.length; j++) {
			const pos1 = rng(array.length);
			const pos2raw = rng(array.length - 1);
			const pos2 = pos2raw + (pos2raw >= pos1 ? 1 : 0);
			const temp = array[pos1];
			array[pos1] = array[pos2];
			array[pos2] = temp;
		}
	}
}

function randomCompareSort(array, rng) {
	array.sort(() => rng(2) * 2 - 1);
}

function randomScoreSort(array, rng) {
	const arrayToSort = array.map((element) => ({ element, score: rng(0x100000000) }));
	arrayToSort.sort((a, b) => a.score - b.score);
	arrayToSort.forEach((elem, idx) => array[idx] = elem.element);
}

registerShuffleAlgorithm(randomSelect, "ランダム選択");
registerShuffleAlgorithm(randomSwapLinear, "ランダム交換 (要素数回)");
registerShuffleAlgorithm(randomSwapSquare, "ランダム交換 (要素数の2乗回)");
registerShuffleAlgorithm(randomCompareSort, "ランダム比較ソート");
registerShuffleAlgorithm(randomScoreSort, "ランダムスコアソート");
