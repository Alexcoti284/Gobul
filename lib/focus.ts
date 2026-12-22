// As a ref, moves the focus to an element when it appears. It has to be the
// same function on every render, or it would run again each time.
export const focusOnMount = (element: HTMLElement | null) => element?.focus();
