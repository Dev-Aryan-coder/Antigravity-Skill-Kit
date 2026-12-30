---
name: make-documents
description: Creates and checks Word, PowerPoint, Excel, PDF and CSV files with free libraries, for reports, slides, invoices, exports or project papers. Use when the user wants such a file, or when the app must create or read one.
---

# Make real documents

## Tools
| File | Python | Node.js |
|---|---|---|
| Word `.docx` | `python-docx` | `docx` |
| PowerPoint `.pptx` | `python-pptx` | `pptxgenjs` |
| Excel `.xlsx` | `openpyxl` | `exceljs` |
| PDF | HTML printed by Playwright; ReportLab | HTML printed by Playwright; `pdfkit` |
| Read PDF | `pypdf`, `pdfplumber` | `pdfjs-dist` |
| CSV | `csv` | `csv-parse`, `csv-stringify` |

Look at the current documentation and licence with `use-docs` before using one. For a single file write a small script. In a project, ask before adding a package.

## Before
Who reads it, on screen or paper, how long, which language, is there a template? With a template: fill it, keep its styles, do not rebuild it. **Work on a copy**, never on the only original.

## Good documents
- **Word:** real heading styles, real lists, real page numbers and contents, table heading repeated on each page.
- **Slides:** one message per slide, and the title says it. Few words, at least 18 points. Details go into the speaker notes. A real picture, chart or diagram where it helps. Same margins everywhere.
- **Excel:** calculations as formulas, inputs separate and marked, one table per sheet, fixed heading row, real dates and numbers, units in the heading. No hidden numbers inside formulas.
- **PDF:** text that can be selected, bookmarks for long ones, embedded fonts. Test names in the user's language and script.

Facts, numbers and quotes need a source. Mark invented example data clearly as an example.

## Check with your eyes
1. Open the file again with a program and read the content: missing, doubled, placeholder left?
2. Turn it into pictures (LibreOffice to PDF, then images) and look at **every** page: cut text, overlap, empty page, tiny font. If this is not possible here, tell the user which pages to look at.
3. Excel: calculate again and search for `#REF!`, `#DIV/0!`, `#NAME?`. Compare a sum by hand.

## When the app creates them
- Large files in a background job, streamed, with a limit for size.
- CSV and Excel: text beginning with `=`, `+`, `-` or `@` can run as a formula. Make it plain text.
- CSV for Excel: UTF-8 with BOM, and the separator that the country uses.
- Files from users: check type and size, unpack with limits, never run macros.
- Check permission for every download, and use addresses that nobody can guess.
