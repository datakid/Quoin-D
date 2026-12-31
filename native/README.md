# Check Quoin D against Power BI

The model and its rows are inside one script, so there are no data files to load. Power BI still has to calculate the tables once after you apply it.

| File in `kit/` | What it is |
|---|---|
| `model.tmdl` | Five small tables, five relationships, three measures |
| `check.dax` | Row counts, to confirm the tables were calculated |
| `queries.dax` | 168 cases, covering every function the app recognizes, returned as one table |
| `queries-in-parts.dax` | The same cases in blocks of 20, if the single query fails |
| `questions.dax` | 23 cases where Quoin D refuses or is unsure |
| `quoin.tsv` | Quoin D's own answers |

## Power BI Desktop on Windows

1. Open a blank report.
2. Open **TMDL view**. If you do not see it, turn it on under Options, Preview features, and restart.
3. Paste all of `model.tmdl` and select **Apply**.
4. **Select Refresh now** on the bar that says calculated objects need to be refreshed (or Home, Refresh). Wait until the warning triangles next to the tables are gone.
5. Open **DAX query view** and run `check.dax`. It must show Product 4, ProductStock 4, Customer 3, Days 4, Sales 6. If it does not, stop and send the message.
6. Paste `queries.dax` and select **Run**. Copy the whole result grid into a text file named `results.tsv`.
7. In the same view, paste `questions.dax`. Highlight one `EVALUATE` block at a time and run it. Add each row to `questions.tsv`. If one fails, add its ID, a tab, then `ERROR:` and the message.

A case that fails at run time shows `ERROR`. If the whole query is rejected instead, the message names the problem: run `queries-in-parts.dax` one block at a time, skip the failing block and send me the message.

Microsoft says TMDL scripts can also be applied to a model in the Power BI service, which needs a work or school account. This kit has not been tried there.

## Compare

```
node native/compare.mjs results.tsv questions.tsv
```

A tab-separated or CSV copy works, with or without row numbers. Or send both files back in chat. Each difference shows the query, Quoin D's answer and Power BI's.

## Checked here

Microsoft's own TMDL serializer (Tabular Object Model, on Linux) reads `model.tmdl` with the intended column types and relationships and reports no validation errors. `powerbi.tsv` holds the results from Power BI Desktop on 30 December 2026. 188 of 191 match. The build version and locale were not recorded.

| Case | Difference |
|---|---|
| `X02` | Power BI shows the casing it stored first for text that differs only by case |
| `Q06` | Filtering across a one-to-one relationship is held back by the plan until approved |
| `Q10` | The case does not show which day starts a `DATEDIFF` week |

## Follow-up

`kit/followup.dax` asks 20 more questions in one query. With the model already loaded and refreshed, run it and send the grid.

Run `node native/build.mjs` after changing `spec.mjs`. CI fails if `kit/` is stale.
