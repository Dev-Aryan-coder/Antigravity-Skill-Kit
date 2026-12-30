---
name: build-ai-feature
description: Designs and builds features that use AI models, such as chat, search over documents, extraction, agents, voice or images, with evaluation, safety and cost control. Use for AI native apps, LLM, RAG, agents, prompts inside a product, or choosing a model.
---

# Build an AI feature

Read `.agents/skills/check-app/references/ai-features.md` and chapter 14 of the `field-guide` skill. For training own models use `data-ml-project`.

1. **Write the task as input -> output** with 10 real examples, including 3 difficult ones. If people do not agree on the right answer, define it first.
2. **Take the lowest step that is enough:** rules or normal search -> one model call -> model call with the right documents -> fixed chain of calls -> agent that chooses its own steps. Each step up costs more, is slower and is harder to test.
3. **Measure first.** Build a small evaluation set (20 to 50 cases with expected results) and a script that counts how many are right. Do this before improving the prompt.
4. **Check the provider's current official docs** with `use-docs` (servers `claude`, `openai`, `gemini`) for models, prices, limits, data rules and the correct way to call them. Do not use memory.
5. **Build thin:** model call behind one module of your own server, fixed output structure, validation, time limit, error path without AI, record of version, tokens, time and cost without private data.
6. **Limit power.** Everything the model reads may contain hostile text. Give it the least rights, check permissions in code, and ask a person before anything that cannot be undone.
7. **Improve one thing at a time** and run the evaluation after each: instructions, examples, documents, model. Keep the numbers in a table.
8. **Design for mistakes:** show sources, allow editing, undo and "this is wrong". Do not let it sound more certain than it is.
9. **Cost:** cost of one use x uses per user x users. Set a limit per user and for the whole app.

Done means: evaluation result shown, failure cases tried with the provider switched off, hostile text tried on a test copy, cost calculated.
