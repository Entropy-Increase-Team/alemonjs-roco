export function serialQueue() {
  let tail = Promise.resolve();

  return <T>(job: () => Promise<T>) => {
    const result = tail.then(job);

    tail = result.then(
      () => {},
      () => {}
    );

    return result;
  };
}
export function singleFlight(job: () => Promise<void>) {
  let active: Promise<void> | undefined;

  return () =>
    (active ??= Promise.resolve()
      .then(job)
      .finally(() => {
        active = undefined;
      }));
}
