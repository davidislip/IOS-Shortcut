---
id: 35
title: Detecting an error before access
concept: run-time errors, error strategy, exceptions, throw, try, catch, unwinding, noexcept, vector::at
minutes: 12
source: A Tour of C++
source_pages: 27-28
---
# Detecting an error before access

An invalid vector index is a **run-time error**: it may only become known while the program runs. The function detecting it may not know whether its caller should ask again, show a message or stop. An **error-handling strategy** establishes how the parts communicate failure.

## How to read the book's exceptions

The book's Vector checks its index and reports failure with an **exception**, an object describing an error. Its relevant statement is:

```text
throw std::out_of_range{"Vector::operator[]"};
```

This is reading material: exceptions are disabled in this app. The throw stops the current operation and searches its callers for a matching handler. A **try-block** marks code whose errors may be handled; a following **catch-clause**, such as `catch (const std::out_of_range& e)`, handles that type. The exception's `e.what()` supplies its message.

The chain of active calls is the **call stack**. Returning through it to a handler, while cleaning up local objects, is **stack unwinding**. The rest of the try-block is skipped. Execution continues after the handler, never back at the failed statement. Catching by const reference avoids copying the exception.

An uncaught exception ends the program. A function marked `noexcept` promises no exception will escape it; breaking that promise calls `std::terminate()` and stops. Most functions need no local catch: they can let an exception reach a caller that knows how to respond.

## What works here

The app uses `-fno-exceptions`: throw, try and catch do not compile. Library operations that would throw abort instead. `delays.at(i)` checks the index, but an invalid index therefore stops this program. Unchecked `delays[i]` with an invalid index is undefined behaviour, not a usable alternative.

To recover here, test before access and report a result. A bool can answer a yes/no question. Next you'll return a value or its absence with optional.

> ⚠️ A valid index is at least zero and strictly less than the size. The size itself is already one past the last element. `std::ssize` gives a signed size, avoiding a signed/unsigned comparison with int.

## Exercise: Guard three accesses

Complete only `valid_index` with the two bounds joined by `&&`. The caller is supplied and accesses the vector only when your check succeeds. It tries one valid position, a negative position and exactly the size.

```expected
train 1: 4 min late
train -1: no such train
train 3: no such train
```

```cpp starter
#include <iostream>
#include <vector>
bool valid_index(const std::vector<int>& delays, int i) {
    // TODO: test both bounds.
    return false;
}
void show(const std::vector<int>& delays, int i) {
    if (valid_index(delays, i)) {
        std::cout << "train " << i << ": " << delays[i] << " min late\n";
    } else {
        std::cout << "train " << i << ": no such train\n";
    }
}
int main() {
    std::vector<int> delays {0, 4, 2};
    show(delays, 1);
    show(delays, -1);
    show(delays, 3);
}
```

```cpp solution
#include <iostream>
#include <vector>
bool valid_index(const std::vector<int>& delays, int i) {
    return i >= 0 && i < std::ssize(delays);
}
void show(const std::vector<int>& delays, int i) {
    if (valid_index(delays, i)) {
        std::cout << "train " << i << ": " << delays[i] << " min late\n";
    } else {
        std::cout << "train " << i << ": no such train\n";
    }
}
int main() {
    std::vector<int> delays {0, 4, 2};
    show(delays, 1);
    show(delays, -1);
    show(delays, 3);
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
