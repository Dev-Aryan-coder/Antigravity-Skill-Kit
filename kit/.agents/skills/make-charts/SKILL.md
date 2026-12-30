---
name: make-charts
description: Designs clear and honest charts and dashboards for apps, reports and slides, with the right chart form, colours, labels and accessibility. Use for any chart, graph, statistic tile or dashboard, in any library.
---

# Make charts people understand

## 1. One question per chart
Write the question first: "Did sales grow?" The title gives the answer: "Sales grew 12% since May". Without a question there is no chart. One single number is a large number, not a chart.

## 2. Form
| Question | Form |
|---|---|
| Change over time | Line, columns for few points |
| Compare things | Horizontal bars, sorted |
| Parts of a whole | One stacked bar. A ring only for two or three parts |
| Relation of two measures | Points |
| Spread | Histogram or box plot |
| Two directions of categories | Heat map |
| Steps where people leave | Bars per step with percent |
| Exact values | Table |

Avoid 3D, two different y axes, and more than about six colours. Many lines: grey ones, one highlighted, or small charts side by side.

## 3. Honest
Bars start at zero. Equal time steps. Unit, period, source and number of cases are visible. Missing data is a gap, not zero. An unfinished month is marked. Percent of what?

## 4. Easy to read
- Names at the lines instead of a legend when there is room. Quiet grid lines. Numbers with separators and the right rounding.
- Colour has a meaning and keeps it on every chart. Categories: clearly different. Amounts: light to dark. Above and below: two colours with a neutral middle.
- Never colour alone: also name, shape or pattern. Check with a colour blindness view, in dark mode, and 3:1 contrast for marks and 4.5:1 for text.
- Text summary or table for screen readers. Pointer details also reachable by keyboard and touch.

## 5. Dashboard
Most important number at the top left with comparison and date of the data. Then the reason, then details. One filter row that works for all. States: loading, empty, error, old data. Five good charts beat twenty.

## 6. Check
Calculate two values by hand from the raw data. Try no data, one point, 10,000 points, negative values, very large values, long names and 375 px width. Look at the real picture. For the library, use the one in the project, and read its documentation with `use-docs`.
