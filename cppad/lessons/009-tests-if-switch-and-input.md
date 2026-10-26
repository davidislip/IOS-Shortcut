---
id: 21
title: Choosing commands with switch
concept: switch, case, default, break, stacked cases, fall-through, range-for over strings
minutes: 12
source: A Tour of C++
source_pages: 12-14
---
# Choosing commands with switch

When several decisions compare one value with different constants, `switch` groups the choices.

```cpp
#include <iostream>

void line_name(int line) {
    switch (line) {
    case 1:
        std::cout << "Yonge-University\n";
        break;
    case 2:
        std::cout << "Bloor-Danforth\n";
        break;
    default:
        std::cout << "Unknown line\n";
    }
    std::cout << "--\n";
}

int main() {
    line_name(2);
    line_name(3);
}
```

The switch jumps to the matching **case label** and executes from there.

- `break` leaves the switch and continues after its closing brace.
- `return` instead leaves the whole function.
- `default` handles values without a matching label. Without it, an unmatched value does nothing.
- The last case doesn't need `break` if it ends at the switch's closing brace.

Case labels must be distinct constant expressions. A `constexpr` value works; an ordinary variable doesn't. The switched value must have an integer type such as `int` or `char`, or an enumeration (covered later). A `double` or `std::string` cannot be switched on directly.

## Several labels can share an action

```cpp
switch (ch) {
case 'n':
case 'u':
    ++y;
    break;
case 's':
case 'd':
    --y;
    break;
default:
    std::cout << "I freeze!\n";
}
```

Both `n` and `u` reach `++y`. Empty labels make aliases for one command.

> ⚠️ Execution continues into the next case unless you leave it. Forget the first `break` above and a northward move also runs `--y`, cancelling itself. This is **fall-through**.

Clang's normal flags don't warn for this mistake; its `-Wimplicit-fallthrough` flag can. If fall-through after executed statements is deliberate, write `[[fallthrough]];`. That **attribute** tells readers and the compiler that continuing is intentional.

## Read a sequence of commands

A range-for visits a string's characters:

```cpp
std::string moves {"nne"};
for (char ch : moves) {
    // ch is 'n', then 'n', then 'e'
}
```

`auto ch` works too. Put a switch inside the loop and each letter can move a position. The book's `action()` example does this in a repeating game loop. This exercise reads one word, handles it and ends.

## Exercise: Complete the map controls

The starter already reads input, handles the yes/no choice, and supplies north/south movement. Add the east and west cases plus the default:

- `e` or `r`: add 1 to `x`.
- `w` or `l`: subtract 1 from `x`.
- Anything else: print `I freeze!`.

End each movement action with `break`. **Check ✓** supplies this input:

```stdin
y
nneexw
```

```expected
Ride the subway (y or n)?
enter moves:
I freeze!
position: 1 2
```

The two `n` moves give `y = 2`. Two `e` moves followed by `w` give `x = 1`. The unknown command `x` prints the message.

```cpp starter
#include <iostream>
#include <string>

bool accept() {
    std::cout << "Ride the subway (y or n)?\n";
    char answer {0};
    std::cin >> answer;
    switch (answer) {
    case 'y': return true;
    case 'n': return false;
    default:
        std::cout << "I'll take that for a no.\n";
        return false;
    }
}

int main() {
    if (accept()) {
        std::cout << "enter moves:\n";
        std::string moves;
        std::cin >> moves;
        int x {0};
        int y {0};
        for (char ch : moves) {
            switch (ch) {
            case 'n':
            case 'u':
                ++y;
                break;
            case 's':
            case 'd':
                --y;
                break;
            // TODO: east/right, west/left, and default.
            }
        }
        std::cout << "position: " << x << ' ' << y << '\n';
    } else {
        std::cout << "Maybe tomorrow.\n";
    }
}
```

```cpp solution
#include <iostream>
#include <string>

bool accept() {
    std::cout << "Ride the subway (y or n)?\n";
    char answer {0};
    std::cin >> answer;
    switch (answer) {
    case 'y':
        return true;
    case 'n':
        return false;
    default:
        std::cout << "I'll take that for a no.\n";
        return false;
    }
}

int main() {
    if (accept()) {
        std::cout << "enter moves:\n";
        std::string moves;    // starts empty
        std::cin >> moves;

        int x {0};
        int y {0};
        for (char ch : moves) {
            switch (ch) {
            case 'n':    // north
            case 'u':    // up
                ++y;
                break;
            case 's':    // south
            case 'd':    // down
                --y;
                break;
            case 'e':    // east
            case 'r':    // right
                ++x;
                break;
            case 'w':    // west
            case 'l':    // left
                --x;
                break;
            default:
                std::cout << "I freeze!\n";
            }
        }
        std::cout << "position: " << x << ' ' << y << '\n';
    } else {
        std::cout << "Maybe tomorrow.\n";
    }
}
```
