---
id: 50
title: Read departures until input ends
concept: input streams, std::istream&, read conditions, EOF, growing containers
minutes: 12
source: A Tour of C++
source_pages: 38-39
---
# Read departures until input ends

A list in the program has a known set of values. Input may contain any number, so a container grows one value at a time with `push_back`. Our `Timetable::add` also keeps each new time in order.

The useful reading pattern is:

`for (int m; std::cin >> m;) { t.add(m); }`

The initializer declares `m`. The condition attempts a read; it is true only if an integer arrived. There is no separate step expression. Each successful read runs the body once, and a failed read ends the loop. This stops at the end of input or at text that isn't an integer.

Although `m` has no initializer, the body only uses it after a successful read has stored a value. A `while (std::cin >> m)` loop works too, but its `m` must be declared outside the loop.

The type of `std::cin` is `std::istream`, an input stream. A helper can take `std::istream& input` and read from `input` with the same pattern. Use a non-const reference: reading changes the stream, and streams cannot be copied.

> ⚠️ Test the read itself, not `while (std::cin)` followed by a read inside. The latter can enter the body once more after the last valid value.

A function can safely return a `std::vector` by value: the library handles its copying and moving. Our earlier raw-pointer containers need their own copy and move operations before we return them this way.

## Exercise: Finish the timetable input

All class methods are ready, including sorted insertion. Fill only the loop in `main`: read integers into `m` until input ends and call `t.add(m)` each time.

The numbers are minutes after midnight: 530 means 08:50. **Check** supplies the sample input. On **Run**, type it, press return, then tap **EOF** to finish.

```stdin
530 615
```

```expected
5 departures: 08:40 08:50 09:05 10:00 10:15
next after 08:45: 08:50
next after 10:30: none
```

```cpp starter
#include <initializer_list>
#include <iostream>
#include <optional>
#include <vector>

// Prints minutes after midnight as hh:mm, e.g. 545 as 09:05.
void print_time(int minutes) {
    int h {minutes / 60};
    int m {minutes % 60};
    std::cout << h / 10 << h % 10 << ':' << m / 10 << m % 10;
}

class Timetable {
public:
    Timetable(std::initializer_list<int> times) {
        for (int t : times) {
            add(t);
        }
    }

    void add(int t) {
        departures.push_back(t);
        int i {size() - 1};
        while (i > 0 && departures[i - 1] > t) {
            departures[i] = departures[i - 1];
            --i;
        }
        departures[i] = t;
    }

    int size() const { return static_cast<int>(departures.size()); }

    void print() const {
        std::cout << size() << " departures:";
        for (int t : departures) {
            std::cout << ' ';
            print_time(t);
        }
        std::cout << '\n';
    }

    std::optional<int> next_after(int now) const {
        for (int t : departures) {
            if (t > now) {
                return t;
            }
        }
        return std::nullopt;
    }

private:
    std::vector<int> departures;
};

void print_next(const Timetable& t, int now) {
    std::cout << "next after ";
    print_time(now);
    std::cout << ": ";
    std::optional<int> next {t.next_after(now)};
    if (next) {
        print_time(*next);
    } else {
        std::cout << "none";
    }
    std::cout << '\n';
}

int main() {
    Timetable t {545, 520, 600};
    // TODO: read each integer m and add it to t until input ends.
    t.print();
    print_next(t, 8 * 60 + 45);
    print_next(t, 10 * 60 + 30);
}
```

```cpp solution
#include <initializer_list>
#include <iostream>
#include <optional>
#include <vector>

// Prints minutes after midnight as hh:mm, e.g. 545 as 09:05.
void print_time(int minutes) {
    int h {minutes / 60};
    int m {minutes % 60};
    std::cout << h / 10 << h % 10 << ':' << m / 10 << m % 10;
}

class Timetable {
public:
    Timetable(std::initializer_list<int> times) {
        for (int t : times) {
            add(t);
        }
    }

    void add(int t) {
        departures.push_back(t);
        int i {size() - 1};
        while (i > 0 && departures[i - 1] > t) {
            departures[i] = departures[i - 1];
            --i;
        }
        departures[i] = t;
    }

    int size() const { return static_cast<int>(departures.size()); }

    void print() const {
        std::cout << size() << " departures:";
        for (int t : departures) {
            std::cout << ' ';
            print_time(t);
        }
        std::cout << '\n';
    }

    std::optional<int> next_after(int now) const {
        for (int t : departures) {
            if (t > now) {
                return t;
            }
        }
        return std::nullopt;
    }

private:
    std::vector<int> departures;
};

void print_next(const Timetable& t, int now) {
    std::cout << "next after ";
    print_time(now);
    std::cout << ": ";
    std::optional<int> next {t.next_after(now)};
    if (next) {
        print_time(*next);
    } else {
        std::cout << "none";
    }
    std::cout << '\n';
}

int main() {
    Timetable t {545, 520, 600};
    for (int m; std::cin >> m;) {
        t.add(m);
    }
    t.print();
    print_next(t, 8 * 60 + 45);
    print_next(t, 10 * 60 + 30);
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
