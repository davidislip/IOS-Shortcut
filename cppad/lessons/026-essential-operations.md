---
id: 64
title: Stop unintended constructor conversions
concept: converting constructors, explicit, direct initialization, argument checking
minutes: 12
source: A Tour of C++
source_pages: 52-54
---
# Stop unintended constructor conversions

A constructor accepting one argument can silently convert from the argument's type to the class type. For a number-like class that may be useful: a complex number can naturally be made from a real number.

For a container, a number may instead mean its size. If `Vector(int size)` permits implicit conversion, `print(12)` could construct a twelve-element Vector just to pass it to `print(const Vector&)`. That is surprising and potentially expensive.

## Require the type at the call site

Mark such a constructor **explicit** to forbid implicit conversion through it. Then `Platform p{3};` still works because it directly initializes a Platform. Passing a plain `3` to a function expecting Platform does not.

The caller can deliberately construct the value with `announce(Platform{3}, Minutes{5});`. The type names explain which number is the platform and which is the wait.

The technical initialization distinction matters here. `Platform p = 3;` is **copy initialization**, which does not use an explicit converting constructor. `Platform p{3};` is **direct initialization**, which can. Passing an argument or returning a different type also cannot silently use that explicit constructor.

For a size-taking container with an initializer-list constructor, keep using parentheses to request a size: `Vector(12)`. Adding `explicit` does not change the separate rule that braces prefer a usable initializer-list constructor.

> ⚠️ If both Platform and Minutes implicitly convert from int, swapping two integer arguments still compiles. Separate wrapper types only catch this error when callers must construct the intended types deliberately.

The useful default is to mark single-argument constructors explicit unless the conversion really makes sense for that class. A cents-based Money constructor is a design choice: implicit conversion is convenient, but a bare 50 may not reveal which units the caller intended.

## Exercise: Name the two units

Make both supplied constructors explicit. Then repair the calls in `main` by naming Platform and Minutes. The Yonge call has its arguments swapped: use `yonge_platform` to construct Platform and `yonge_wait` to construct Minutes. The final `usual` variable already has type Minutes, so it needs no wrapper.

The starter compiles but produces the wrong Yonge announcement. After adding explicit, the calls fail to compile until you finish the typed arguments; those errors identify the conversions you are removing.

```expected
Train on platform 1 in 3 min
Train on platform 2 in 12 min
Train on platform 4 in 5 min
```

```cpp starter
#include <iostream>

class Platform {
public:
    Platform(int n) : num{n} { }
    int number() const { return num; }
private:
    int num;
};

class Minutes {
public:
    Minutes(int m) : mins{m} { }
    int count() const { return mins; }
private:
    int mins;
};

void announce(Platform p, Minutes m) {
    std::cout << "Train on platform " << p.number() << " in " << m.count() << " min\n";
}

int main() {

    announce(1, 3);

    int yonge_platform {2};
    int yonge_wait {12};
    announce(yonge_wait, yonge_platform);

    Minutes usual {5};
    announce(4, usual);
}
```

```cpp solution
#include <iostream>

class Platform {
public:
    explicit Platform(int n) : num{n} { }
    int number() const { return num; }
private:
    int num;
};

class Minutes {
public:
    explicit Minutes(int m) : mins{m} { }
    int count() const { return mins; }
private:
    int mins;
};

void announce(Platform p, Minutes m) {
    std::cout << "Train on platform " << p.number() << " in " << m.count() << " min\n";
}

int main() {
    announce(Platform{1}, Minutes{3});

    int yonge_platform {2};
    int yonge_wait {12};
    announce(Platform{yonge_platform}, Minutes{yonge_wait});

    Minutes usual {5};
    announce(Platform{4}, usual);
}
```

Stop here when **Check** passes. The next ride starts a fresh exercise.
