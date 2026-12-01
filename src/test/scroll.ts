/**
 * Lets an element keep the scrollTop assigned to it: jsdom has no layout, so
 * its elements never scroll and always report 0
 * @param element The element
 */
export const fakeScrollTop = (element: HTMLElement) => {
  let top = 0;
  Object.defineProperty(element, "scrollTop", {
    configurable: true,
    get: () => top,
    set: (value: number) => {
      top = value;
    },
  });
};
