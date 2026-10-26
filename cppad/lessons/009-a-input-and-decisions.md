---
id: 20
title: Input and if/else
concept: std::cin, stream extraction, input types, EOF, if/else, else if, bool-returning functions
minutes: 12
source: A Tour of C++
source_pages: 12-14
---
# Input and if/else

A program can read an answer and choose what to do with it.

## Read a value

```cpp
#include <iostream>

int main() {
    std::cout << "How many stops? ";
    int stops {0};
    std::cin >> stops;
    std::cout << stops << " stops take about " << stops * 2 << " minutes\n";
}
```

`std::cin` is the **standard input stream**, here the terminal's input. `>>` means “get from”: it reads into the variable on its right, reversing the direction of output with `<<`.

Tap **▶ Run**, type 5 and press return. The program waits at the input statement, then prints an estimate. Your typed input appears separately from program output.

The variable type determines what is read:

| Type | Reads |
| --- | --- |
| `char` | one character |
| `int` | a whole number |
| `double` | a number, possibly fractional |
| `std::string` | one word, ending at whitespace |

Input skips leading spaces and newlines. Reading a string needs `<string>`.

Declare the variable close to where you read it. Initialize it first: if input has already ended, extraction can leave it unchanged. Tapping **EOF** sends “end of input.” An initialized `stops` then remains 0.

If you type `five` for an `int`, numeric extraction fails and subsequent reads fail too until the stream is repaired. We'll handle such errors when studying streams. Reading `yes` into a `char` takes only `y`; `es` waits for the next read.

## Choose one of two paths

An `if` runs its block when its condition is true. `else` supplies the alternative:

```cpp
#include <iostream>

bool get_off() {
    std::cout << "Is this your stop (y or n)?\n";
    char answer {0};
    std::cin >> answer;
    return answer == 'y';
}

int main() {
    if (get_off()) {
        std::cout << "Mind the gap.\n";
    } else {
        std::cout << "Enjoy the ride.\n";
    }
}
```

Exactly one block runs. A function returning `bool` can be the condition itself. `answer == 'y'` already produces a `bool`, so returning it needs no extra `if`.

For more choices, chain `else if`:

```cpp
if (riders < 40) {
    std::cout << "Plenty of seats\n";
} else if (riders < 90) {
    std::cout << "Standing room\n";
} else {
    std::cout << "Wait for the next train\n";
}
```

The first true condition wins; later ones are skipped. The final `else` catches everything remaining.

## Exercise: Get off or stay aboard

Input is supplied. Write one `if/else`: print `Mind the gap.` for `y`, or `Enjoy the ride.` otherwise.

For input exercises, **▶ Run** lets you type your own answers. **Check ✓** supplies the sample input and compares output. Typed input is not part of expected output.

```stdin
y
```

```expected
Is this your stop (y or n)?
Mind the gap.
```

```cpp starter
#include <iostream>

int main() {
    std::cout << "Is this your stop (y or n)?\n";
    char answer {0};
    std::cin >> answer;
    // TODO: if answer is 'y', print Mind the gap.
    //       otherwise print Enjoy the ride.
}
```

```cpp solution
#include <iostream>

int main() {
    std::cout << "Is this your stop (y or n)?\n";
    char answer {0};
    std::cin >> answer;
    if (answer == 'y') {
        std::cout << "Mind the gap.\n";
    } else {
        std::cout << "Enjoy the ride.\n";
    }
}
```
