import { shallowRef } from "vue";

// Lets the screen read a railway without Vue watching every train, car and
// queue in it, which would slow a large railway to a crawl. Whatever reads it is
// worked out again at each refresh.
export function live<T extends object>(plain: T) {
  const turn = shallowRef(0);
  const refresh = () => void turn.value++;
  const view = new Proxy(plain, {
    get(target, name) {
      void turn.value;
      return Reflect.get(target, name);
    },
    set(target, name, value) {
      Reflect.set(target, name, value);
      refresh();
      return true;
    },
  });
  return { view, plain, refresh, read: () => void turn.value };
}

// The same functions for use with the view. Each works on the plain railway, as
// reading through the view takes longer, and those named refresh the screen.
export function through<T extends object, S extends object>(
  all: T,
  { view, plain, refresh, read }: ReturnType<typeof live<S>>,
  orders: readonly (keyof T)[],
) {
  const copy = { ...all };
  for (const name in all) {
    const act = all[name];
    if (typeof act !== "function") continue;
    const changes = orders.includes(name);
    copy[name] = ((first: unknown, ...rest: unknown[]) => {
      if (first !== view) return act(first, ...rest);
      // An order must not make what gives it depend on the railway.
      if (!changes) read();
      const result = act(plain, ...rest);
      if (changes) refresh();
      return result;
    }) as T[typeof name];
  }
  return copy;
}
