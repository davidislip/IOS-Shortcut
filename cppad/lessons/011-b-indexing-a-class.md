---
id: 26
title: Indexing a class
concept: operator[], returning a member reference, handles, vector representation
minutes: 12
source: A Tour of C++
source_pages: 17-18
---
# Indexing a class

You already write `v[i]` for a vector. A class can provide the same notation by defining a member function named **`operator[]`**:

```cpp
int& operator[](int i) { return riders[i]; }
```

For a Cars object, `train[2]` calls `train.operator[](2)`. Returning `int&` gives a reference to the actual element, so `train[2] = 30;` changes it. Returning plain `int` would give a copy, and assigning to that expression would fail.

The reference remains valid because the array belongs to the train. Never return a reference to a function's local variable: that variable disappears when the function ends.

## A small object can manage many elements

The book's Vector replaces a separate initialization function with a constructor:

```cpp
class Vector {
public:
    Vector(int s) : elem{new double[s]}, sz{s} { }
    double& operator[](int i) { return elem[i]; }
    int size() { return sz; }
private:
    double* elem;
    int sz;
};
```

Its public operations hide the pointer and size. The small object points to elements elsewhere; the book calls that a **handle**. Its size does not grow when the number of elements grows. `std::vector` uses this general arrangement.

This teaching version is unfinished: it has no cleanup function to return the allocated memory, and no check on an index. Use `std::vector` in your own programs; later lessons explain cleanup and error reporting.

For vectors, parentheses and braces mean different things: `std::vector<int> v(6);` creates six zeroes, whereas `std::vector<int> v {6};` creates one element whose value is 6. The book uses parentheses when it wants a size.

> ⚠️ Indexing only works for existing elements. In the exercise the valid indices are 0 through 3; returning a reference does not add bounds checking.

## Exercise: Reach the riders

Write only `Cars::operator[]`, inside the class: it takes an integer index and returns an `int&` to `riders[i]`. The array starts at zero; the caller changes two elements and prints all four. The starter needs your member function before it compiles.

```expected
car 0: 12 riders
car 1: 0 riders
car 2: 35 riders
car 3: 0 riders
```

```cpp starter
#include <iostream>
class Cars {
public:
    // TODO: return the selected rider count by reference.
    int size() const { return 4; }
private:
    int riders[4] {};
};
int main() {
    Cars train;
    train[0] = 12;
    train[2] = 30;
    train[2] += 5;
    for (int i = 0; i < train.size(); ++i) {
        std::cout << "car " << i << ": " << train[i] << " riders\n";
    }
}
```

```cpp solution
#include <iostream>
class Cars {
public:
    int& operator[](int i) { return riders[i]; }
    int size() const { return 4; }
private:
    int riders[4] {};
};
int main() {
    Cars train;
    train[0] = 12;
    train[2] = 30;
    train[2] += 5;
    for (int i = 0; i < train.size(); ++i) {
        std::cout << "car " << i << ": " << train[i] << " riders\n";
    }
}
```

**Stop here:** when Check passes, this ride's lesson is complete.
