# Pack: AI features, agents, MCP servers, machine learning, data

## Apps that use a model
**Truth, always ask it, never your memory:** the `claude`, `openai` or `gemini` server of `use-docs`. Model names, prices, limits and settings change every few months.
**Skill:** `build-ai-feature` for the method.

| Need | Take |
|---|---|
| One provider | Its official SDK |
| Several providers in a TypeScript app | An SDK layer such as the Vercel AI SDK, if it supports the needed functions |
| Long chains with stops and approval | Own small loop first, then a graph library such as LangGraph |
| Answers from documents | PostgreSQL with pgvector plus normal text search |

- The key stays on the server. The browser calls your server.
- Model name, instructions and limits in one settings place, not spread in the code.
- Stream long answers. Handle stop reasons: finished, too long, tool wanted, refused.
- Fixed output form through the provider's structured output. Check it again in code.
- Repeat only for overload and network errors, with growing pauses. Set a time limit and a cost limit per user.
- Tools of an agent: few, clear names, checked input, readable errors. The code decides permission, not the model.
- Text from web pages, files and emails may contain hidden orders. Such text never gives rights.
- Repeated long instructions: use prompt caching. Not urgent: use the batch function.
- Log version, tokens, cost and time, without private text.

**Checks:** a set of 20 to 50 real cases with expected results, run before and after each change; provider off; empty, very long and hostile input.

## Claude in particular
Before writing code, use the `claude` server for: the current model list, the SDK page of the language, "stop reasons", "tool use", "structured outputs", "prompt caching". Follow these pages exactly, also when they differ from examples you remember.

## MCP server (tools for AI programs)
**Truth:** modelcontextprotocol.io, official SDKs for TypeScript, Python, Java, C#, Go and others
- Local: standard input and output. **Never print anything else to standard output**, it breaks the connection. Logs go to standard error.
- For other people: Streamable HTTP with sign-in, checked origin, and rights per user.
- Few tools with exact descriptions. Mark which only read. Short answers with paging.
**Checks:** MCP Inspector, wrong input, then one real task in the AI program.

## Machine learning
**Truth:** scikit-learn.org, pytorch.org/docs, huggingface.co/docs
**Start:** `uv init`, `uv add scikit-learn pandas jupyter`; PyTorch by the command from its website, because it depends on the graphics card.
- First a simple rule, then a simple model, then a large one. Tables: gradient boosting before deep learning.
- Split **before** any preparation. By time for forecasts, by person for people. Preparation inside a pipeline.
- Choose the measure by the cost of each mistake, not accuracy for rare cases.
- PyTorch: `model.eval()` and `inference_mode` when using it, shapes and device checked, small overfit test first.
- Save data version, code version, settings and seed with every model.
- Never load a model file of unknown origin that can run code. Prefer safetensors.

## Data work
| Size | Take |
|---|---|
| Fits in memory | pandas or Polars |
| Larger, one computer | DuckDB or Polars with Parquet files |
| Many computers needed | Spark |
| Tables in a warehouse | dbt with tests |
| Regular runs | A scheduled job, then Airflow, Dagster or Prefect |

- Raw data stays unchanged. Each step can be repeated without doubling rows.
- After each join compare the number of rows. Test for unique, not empty and allowed values.
- pandas: use `.loc` for writing, set types on reading, dates with format. Behaviour of copies and text types changed in newer main versions.
- A notebook must run from top to bottom in a new session. Then move the useful part into a module with tests.
- Dashboard: Streamlit for a quick internal tool, a BI tool for a company, a web app for customers.
