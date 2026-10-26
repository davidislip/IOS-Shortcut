---
id: 19
title: Walking through C-style text
concept: C-style strings, null terminator, const char pointers, while loops, early return
minutes: 12
source: A Tour of C++
source_pages: 11-12
---
# Walking through C-style text

C++ string literals use an older representation inherited from C: characters followed by a zero character.

```text
"King": | K | i | n | g | \0 |
```

The **null terminator**, `'\0'`, has numeric code 0 and marks the end. It is different from `'0'`, the printed digit. Four letters need five characters of storage.

A **C-style string** is such a sequence, usually accessed through a pointer to its first character.

## A pointer to read-only characters

```cpp
#include <iostream>

int main() {
    const char* stop {"Bloor-Yonge"};
    std::cout << stop << '\n';      // Bloor-Yonge
    std::cout << *stop << '\n';     // B
    std::cout << stop + 6 << '\n';  // Yonge
}
```

Literal characters cannot be changed, so the pointer type is `const char*`. The pointer itself may move; the characters are read-only through it.

This is also the type deduced by `auto stop = "Union";`. And it explains why `"Stops: " + 2` selects text starting two characters later instead of appending the number 2.

`std::cout` treats character pointers specially: it prints characters until the zero. A character array without that terminator is not a C-style string. Printing it as one reads past its end. Never pass a null character pointer to this text-printing operation either.

## Repeat while a condition is true

A **while loop** checks its condition before each repetition:

```cpp
#include <iostream>

void spell(const char* p) {
    if (p == nullptr) {
        return;
    }
    while (*p != '\0') {
        std::cout << *p << '.';
        ++p;
    }
    std::cout << '\n';
}

int main() {
    spell("TTC");     // T.T.C.
    spell(nullptr);   // nothing
}
```

`return;` exits a `void` function without producing a value. For a real string, the loop prints a character and moves to the next one.

`while (*p)` means the same as `while (*p != '\0')` because the zero character converts to false. Forget `++p` and the condition never changes: tap **■ Stop** if your program keeps running.

A `for` can express the same loop: `for (; *p != 0; ++p)`. Its initializer is omitted because `p` already has its starting value; both semicolons remain.

> ⚠️ Check the pointer once, then loop on its character. Moving through a string never turns its pointer into `nullptr`. The book's first-edition `count_x` examples mistakenly loop on `p`; that can run past the terminator. Use `*p` in the loop test.

The book also uses `char*` for literal text. Modern C++ requires `const char*` for that read-only data.

Prefer `std::string` for ordinary text. Raw pointers are useful when “no object” is meaningful or when understanding low-level code; references are simpler when an object must exist.

## Exercise: Count one character

`length` is complete. Finish only `count_char`: return 0 for null, otherwise walk to the terminator and count characters equal to `x`.

```expected
length of "Bloor-Yonge": 11
'o' in "Bloor-Yonge": 3
length of nothing: 0
'o' in nothing: 0
```

```cpp starter
#include <iostream>

int length(const char* p) {
    if (p == nullptr) {
        return 0;
    }
    int n {0};
    while (*p != 0) {
        ++n;
        ++p;
    }
    return n;
}

int count_char(const char* p, char x) {
    // TODO: handle nullptr, then count matches while walking the string.
    return 0;
}

int main() {
    const char* stop {"Bloor-Yonge"};
    const char* nothing {nullptr};
    std::cout << "length of \"" << stop << "\": " << length(stop) << '\n';
    std::cout << "'o' in \"" << stop << "\": " << count_char(stop, 'o') << '\n';
    std::cout << "length of nothing: " << length(nothing) << '\n';
    std::cout << "'o' in nothing: " << count_char(nothing, 'o') << '\n';
}
```

```cpp solution
#include <iostream>

// Number of chars before the terminating zero (0 for nullptr).
int length(const char* p) {
    if (p == nullptr) {
        return 0;
    }
    int n {0};
    while (*p != 0) {
        ++n;
        ++p;
    }
    return n;
}

// How many chars equal x (0 for nullptr).
int count_char(const char* p, char x) {
    if (!p) {                // same test as p == nullptr
        return 0;
    }
    int count {0};
    while (*p) {             // same test as *p != 0
        if (*p == x) {
            ++count;
        }
        ++p;
    }
    return count;
}

int main() {
    const char* stop {"Bloor-Yonge"};
    const char* nothing {nullptr};

    std::cout << "length of \"" << stop << "\": " << length(stop) << '\n';
    std::cout << "'o' in \"" << stop << "\": " << count_char(stop, 'o') << '\n';
    std::cout << "length of nothing: " << length(nothing) << '\n';
    std::cout << "'o' in nothing: " << count_char(nothing, 'o') << '\n';
}
```
