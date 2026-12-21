/* Wraps overlapping loads (show and fail are both required): a result or error is passed on unless a later-started
   load has already passed one on.
   Older results arriving late are dropped, and a busy stream never blocks every result. */
export const newestOnly = () => {
    let started = 0;
    let shown = 0;

    return (promise, show, fail) => {
        const id = ++started;

        return promise.then(
            (value) => {
                if (id > shown) {
                    shown = id;
                    show(value);
                }
            },
            (error) => {
                if (id > shown) {
                    shown = id;
                    fail(error);
                }
            }
        );
    };
};
