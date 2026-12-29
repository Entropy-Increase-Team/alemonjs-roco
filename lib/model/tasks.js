// src/model/tasks.ts
function serialQueue() {
	let tail = Promise.resolve();
	return (job) => {
		const result = tail.then(job);
		tail = result.then(() => {}, () => {});
		return result;
	};
}
function singleFlight(job) {
	let active;
	return () => active ??= Promise.resolve().then(job).finally(() => {
		active = void 0;
	});
}

export { serialQueue, singleFlight };