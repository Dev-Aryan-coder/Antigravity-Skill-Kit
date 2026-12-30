---
name: understand-project
description: Learns an existing codebase and explains how it works, before changing it. Use when opening a project for the first time, when the user asks how the code works, or when returning to old code.
---

# Understand a project

1. **Outside first:** README, docs, the package or build file, folder names, recent `git log`. What is it, how is it started, how is it tested?
2. **Run it** and its tests before any change. Write down what already fails, so it is not blamed on you later.
3. **Find the entrances:** where does a request, click, command or event enter?
4. **Follow one real action** from entrance to stored data and back. This teaches more than reading every file.
5. **Map it:** main parts and their jobs, where data lives, outside services, settings, who may do what.
6. **Learn the style:** naming, error handling, tests, folder rules. New code must look like it belongs.
7. **Find the dangerous places:** no tests, very long files, many callers, money, permissions, old workarounds. Ask `git log` why strange code exists before calling it wrong.
8. **Explain:** one paragraph, a small diagram, a table of main parts with file links, how to run and test, risks, and what you do not know. Use simple words. Say what you checked and what you assume.

For a medium or large project, make the map with `project-map` before step 3. Save the useful part with `project-notes`. Change no code in this skill.
