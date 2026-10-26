---
id: 49
title: Keep departures in order
concept: push_back, sorted insertion, invariants, short-circuit conditions
minutes: 12
source: A Tour of C++
source_pages: 38-39
---
# Keep departures in order

A timetable must keep its departures sorted if it wants to find the next train by taking the first later time. "Always sorted" is its **invariant**: the condition its public operations preserve.

Both the constructor and later callers use `add(t)`. That keeps the ordering work in one place. `push_back(t)` first creates space at the end; then we move later departures one position right until `t` fits.

For the sorted sequence `520 545 600`, adding 530 works like this:

`520 545 600 530` → `520 545 600 600` → `520 545 545 600` → `520 530 545 600`.

The variable `i` is the position where we will eventually store 530. Each copied value moves right, while `--i` moves that position left. Once the previous value is small enough, store `t` at index `i`.

> ⚠️ Test `i > 0` before reading `departures[i - 1]`. The `&&` operator skips its right side when the left side is false, preventing an out-of-range read at index -1.

For the first element, `size()` is 1 after `push_back`, so `i` starts at 0. The loop runs zero times and the final assignment stores the value where it already is. For equal departure times, the strict `>` comparison stops at the earlier equal value. Repeated times remain valid and sorted; this method does not remove duplicates.

## Exercise: Insert one departure

The constructor, `push_back` and final assignment are ready. Fill only the while-loop condition and its two body statements: while a previous time exists and is greater than `t`, copy that time one position right and decrease `i`.

The loop also sorts the constructor's initial list because every value goes through `add`. Do not write a second sorting loop in the constructor.

```expected
520 530 545 600
```

```cpp starter
#include <initializer_list>
#include <iostream>
#include <vector>
class Timetable {
public:
    Timetable(std::initializer_list<int> times) {
        for (int t : times) { add(t); }
    }
    void add(int t) {
        departures.push_back(t);
        int i{size() - 1};
        // TODO: shift later departures right while i > 0.
        departures[i] = t;
    }
    int size() const { return static_cast<int>(departures.size()); }
    void print() const {
        for (int t : departures) { std::cout << t << ' '; }
        std::cout << '\n';
    }
private:
    std::vector<int> departures;
};
int main() {
    Timetable times{545, 520, 600};
    times.add(530);
    times.print();
}
```

```cpp solution
#include <initializer_list>
#include <iostream>
#include <vector>
class Timetable {
public:
    Timetable(std::initializer_list<int> times) {
        for (int t : times) { add(t); }
    }
    void add(int t) {
        departures.push_back(t);
        int i{size() - 1};
        while (i > 0 && departures[i - 1] > t) {
            departures[i] = departures[i - 1];
            --i;
        }
        departures[i] = t;
    }
    int size() const { return static_cast<int>(departures.size()); }
    void print() const {
        for (int t : departures) { std::cout << t << ' '; }
        std::cout << '\n';
    }
private:
    std::vector<int> departures;
};
int main() {
    Timetable times{545, 520, 600};
    times.add(530);
    times.print();
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
