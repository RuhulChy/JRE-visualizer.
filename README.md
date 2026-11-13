# JVM Memory Visualiser

**Don't just write Java. See what happens inside the JVM.**

JVM Memory Visualiser is a small interactive web application built to help understand how Java programs work behind the scenes.

It provides a code editor where you can write and execute simple Java programs, create classes, instantiate objects, call methods, and see how these operations affect different areas of JVM memory.

Alongside the editor, the application visualises the Stack, Heap, and Metaspace, while a console displays program output. It also simulates garbage collection, allowing you to see what happens to objects when they are no longer reachable.

The idea is simple: instead of just reading about JVM memory management, you can experiment with Java code and actually see the concepts in action.

## Features

- **Code Editor:** Write and execute simple Java programs directly in the application.
- **Metaspace:** Visualise how class information is loaded and represented in memory.
- **Stack:** Observe method calls, stack frames, local variables, and their lifecycles.
- **Heap:** See objects being created, stored, and referenced in memory.
- **Garbage Collection:** Understand how unreachable objects are identified and removed.
- **Console:** View program output through `System.out.println()`.

## Concepts Explored

- JVM Architecture
- Class Loading and Metaspace
- Stack Memory and Stack Frames
- Heap Memory and Object Allocation
- Object References
- Method Invocation
- Garbage Collection
- Object Lifecycle

## Tech Stack

<p align="left">
  <img src="https://skillicons.dev/icons?i=html,css,js" />
</p>

### Development Tools

- IDE: Google Antigravity
- AI Coding Assistant: Claude Code

## Getting Started

Clone the repository:

```bash
git clone https://github.com/RuhulChy/jvm-visualiser.git
```

Navigate to the project directory:

```bash
cd jvm-visualiser
```

Follow the setup instructions for the respective components to get the application running locally.

## A Note on Accuracy

This is an educational project, not a complete JVM implementation.

The memory visualisations are simplified representations intended to demonstrate fundamental JVM concepts. Actual JVM behaviour involves additional mechanisms, optimisations, and implementation details that are beyond the scope of this project.

## What's Next?

There is plenty of room to expand the project. Some ideas include supporting more Java language features, adding step-by-step execution, improving object reference visualisation, and exploring different garbage collection mechanisms.

## Feedback and Contributions

This project was built primarily as a learning tool, and I'm always open to suggestions, improvements, and constructive feedback.

Feel free to open an issue or submit a pull request.

---

Built out of curiosity to understand what happens behind the scenes when Java code runs.
