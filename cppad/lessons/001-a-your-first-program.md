---
id: 1
title: Your first program
concept: compiling and linking, source files, main, statements, comments, headers, std::cout
minutes: 10
source: A Tour of C++
source_pages: 1-3
---
# Your first program

By the end of this ride, you'll run a C++ program and change what it prints.

## Run a greeting

```cpp
#include <iostream>

int main() {
    std::cout << "Hello, World!\n";
}
```

Tap **Open in editor**, then **▶ Run**. The terminal prints `Hello, World!`.

- `#include <iostream>` brings in the standard library's input/output **header**, a file that introduces names the compiler needs.
- `main` is a **function**, a named piece of code. Every program has one `main`, where execution starts.
- `{ }` hold the function's **body**, the instructions it runs.
- `std::cout` is the standard output stream: send it text and that text appears in the terminal.
- `<<` means “put to”: it sends the value on its right to the stream on its left.
- `"Hello, World!\n"` is a **string literal**, text written between double quotes. `\n` ends the line.
- `;` ends this **statement**, one instruction.

The `int` before `main` says the function returns a whole number. For `main`, that number reports whether the program succeeded; we'll use it in the next session.

## What Run does

C++ is a **compiled language**. You write **source code**, plain text in `main.cpp`. A **compiler** translates it to machine instructions in an **object file**. A **linker** joins object files and library code into an **executable**, the program that runs.

```text
source files → compiler → object files → linker → executable
```

Here, `clang++` handles both steps. The terminal shows its command, then your program's output. `-std=c++23` selects C++23; `-Wall -Wextra` enable warnings; `-O1` requests some optimization; `-o main` names the executable. A warning points out suspicious code; an error prevents the build.

An executable is built for a particular machine. This app targets WebAssembly inside the browser. Your source code can be compiled for other machines: that is what **portable** means.

C++ has an international standard describing its **core language** (types, functions and loops) and **standard library** (ready-made tools such as `std::cout`). It is **statically typed**: the compiler knows what kind of value each expression produces and rejects many mismatches before running anything.

## Comments and errors

```cpp
int main() {
    // A comment explains the code. The compiler ignores it.
}
```

This complete program does nothing. `//` starts a comment that lasts to the end of the line. Extra spaces and line breaks usually don't change C++ code; quoted text, comments and `#include` lines need their own spacing.

> ⚠️ If you forget a semicolon, the compiler may say `main.cpp:4:35: error: expected ';' after expression`. That means file, line and column. Tap the location to find the mistake.

## Exercise: Welcome aboard

Replace the TODO with a second output statement. Add one comment explaining a statement. Print exactly:

```expected
Hello, World!
Welcome aboard!
```

```cpp starter
#include <iostream>

int main() {
    std::cout << "Hello, World!\n";
    // TODO: print Welcome aboard! on its own line.
}
```

Tap **Run**. When the output matches, the lesson is marked done. **Reset** restores the starter. When you open a reading example, **Run** shows what it prints. **Edit exercise** returns you to your work.

```cpp solution
#include <iostream>

int main() {
    std::cout << "Hello, World!\n";
    // Greet the rider.
    std::cout << "Welcome aboard!\n";
}
```
