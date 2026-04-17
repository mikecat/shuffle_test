"use strict";

function rngMath(max) {
	return Math.floor(Math.random() * max);
}

function rngCrypto(max) {
	const numDrop = 0x100000000 % max;
	for (;;) {
		const array = new Uint32Array(1);
		crypto.getRandomValues(array);
		if (array[0] < numDrop) continue;
		return array[0] % max;
	}
}

registerRngAlgorithm(rngMath, "Math.random");
registerRngAlgorithm(rngCrypto, "crypto.getRandomValues");
