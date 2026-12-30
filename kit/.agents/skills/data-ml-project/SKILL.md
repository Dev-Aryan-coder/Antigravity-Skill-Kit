---
name: data-ml-project
description: Runs data analysis, data science, dashboards, data pipelines and machine learning projects correctly, from the question to a result that can be trusted. Use for datasets, CSV or Excel analysis, statistics, predictions, model training, KPIs or A/B tests.
---

# Data or machine learning project

Read `.agents/skills/check-app/references/data-and-automation.md`, and chapter 16 (analysis), 15 (machine learning) or 17 (algorithms) of the `field-guide` skill.

1. **The decision first.** What will somebody do differently because of the result? Write the question, the measure and what counts as success.
2. **May we use this data?** Source, permission, private fields, age, who is missing in it.
3. **Look at it** before calculating: rows, types, empty values, duplicates, strange values, time range. Keep the original unchanged.
4. **Write down every cleaning rule** and how many rows it changed.
5. **Simple answer first:** a count, a median, a chart, a rule. For machine learning this is the result to beat.
6. **Analysis:** compare fair groups, show the size of the effect and the uncertainty, look for other explanations. Together does not mean because of.
7. **Machine learning:** split by time or person before preparing, choose the measure by the harm of mistakes, look at the errors by hand and by group, touch the final test data once.
8. **Check like an enemy:** recalculate one number another way, check totals against the source, ask what would make this wrong.
9. **Hand over:** answer in one sentence, evidence, limits, next step. Code runs again from the beginning with one command. A model also needs an owner, monitoring and a way to switch it off.

Do not present a guess as a finding. "The data cannot answer this" is a valid result.
