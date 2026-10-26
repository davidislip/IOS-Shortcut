---
id: 47
title: Own memory with RAII
concept: containers, resource handles, RAII, new[], delete[], garbage collection
minutes: 12
source: A Tour of C++
source_pages: 36-38
---
# Own memory with RAII

A **container** holds other objects: a vector holds its elements. If those elements live in an array created with `new[]`, someone must eventually call `delete[]` exactly once.

The `Seat_map` below is a **resource handle**: a small object that owns a larger array through a pointer. Its constructor gets the array. Its destructor gives it back. This is the **handle-to-data model**: the handle can be local even though its data lives on the free store.

The general pattern is **RAII**, short for *Resource Acquisition Is Initialization*: acquiring a resource is part of initializing its owner. A **resource** is something you acquire and later release, including memory, files and network connections. The useful payoff is automatic cleanup when the owner dies, including on an early return.

A garbage collector reclaims unused memory later. C++ doesn't promise one, and resources often need releasing at a particular time. RAII ties that time to an object's lifetime.

A `new` or `delete` scattered through ordinary code is often called *naked*: every exit path must remember cleanup. Put ownership in a handle instead. `std::vector` and `std::string` already do this; classes made from them usually need no hand-written destructor.

> ⚠️ Match `new[]` with `delete[]`, including the brackets. Do not copy this raw-pointer class yet: its generated copy shares the array, so two destructors would delete it. Pass it by reference until the copying lessons provide independent arrays.

## Exercise: Release the seat map

The constructor and seat operations are ready. Finish only `~Seat_map()`: release `taken` with `delete[]`, then print `car <car_number>: seats freed` and a newline.

Car 2 leaves its inner block first, car 3 leaves `check_car` next, and car 1 leaves `main` last. No changes are needed in those functions.

```expected
car 1: 4 seats ready
car 2: 4 seats ready
car 2: 3 free
car 2: seats freed
car 3: 2 seats ready
car 3: 1 free
car 3: seats freed
car 1: 2 free
car 1: seats freed
```

```cpp starter
#include <iostream>

class Seat_map {
public:
    Seat_map(int car, int seats)
        : car_number{car}, seat_count{seats}, taken{new bool[seats]{}} {
        std::cout << "car " << car_number << ": " << seat_count << " seats ready\n";
    }

    ~Seat_map() {
        // TODO: release taken, then print this car's cleanup message.
    }

    void take(int seat) { taken[seat] = true; }

    int free_count() const {
        int count {0};
        for (int i = 0; i < seat_count; ++i) {
            if (!taken[i]) {
                ++count;
            }
        }
        return count;
    }

private:
    int car_number;
    int seat_count;
    bool* taken;
};

void check_car() {
    Seat_map spare {3, 2};
    spare.take(0);
    std::cout << "car 3: " << spare.free_count() << " free\n";
}

int main() {
    Seat_map first {1, 4};
    first.take(0);
    first.take(3);
    {
        Seat_map second {2, 4};
        second.take(1);
        std::cout << "car 2: " << second.free_count() << " free\n";
    }
    check_car();
    std::cout << "car 1: " << first.free_count() << " free\n";
}
```

```cpp solution
#include <iostream>

class Seat_map {
public:
    Seat_map(int car, int seats)
        : car_number{car}, seat_count{seats}, taken{new bool[seats]{}} {
        std::cout << "car " << car_number << ": " << seat_count << " seats ready\n";
    }

    ~Seat_map() {
        delete[] taken;
        std::cout << "car " << car_number << ": seats freed\n";
    }

    void take(int seat) { taken[seat] = true; }

    int free_count() const {
        int count {0};
        for (int i = 0; i < seat_count; ++i) {
            if (!taken[i]) {
                ++count;
            }
        }
        return count;
    }

private:
    int car_number;
    int seat_count;
    bool* taken;
};

void check_car() {
    Seat_map spare {3, 2};
    spare.take(0);
    std::cout << "car 3: " << spare.free_count() << " free\n";
}

int main() {
    Seat_map first {1, 4};
    first.take(0);
    first.take(3);
    {
        Seat_map second {2, 4};
        second.take(1);
        std::cout << "car 2: " << second.free_count() << " free\n";
    }
    check_car();
    std::cout << "car 1: " << first.free_count() << " free\n";
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
