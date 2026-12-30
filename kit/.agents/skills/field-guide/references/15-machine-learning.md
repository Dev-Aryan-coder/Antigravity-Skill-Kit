# 15. Machine Learning

Machine learning (ML) means that a program learns a rule from examples instead of getting the rule from a programmer. The training itself is often only a few lines. The hard parts are choosing the right question, getting honest data, testing without fooling yourself, and keeping the model healthy after release. This chapter covers the full path, from the first idea to a large system.

## Should you use ML at all?

| Situation | Choose |
|---|---|
| The rule is clear and stable | Normal code |
| A few simple conditions reach the goal | Rules. Keep them as the baseline |
| Many examples, and a pattern people cannot write down | ML |
| Understanding or writing free text | First try an existing language model (chapter 14) |
| No data, or no way to know the right answer | Collect data first, no ML yet |
| A mistake can hurt somebody | ML only as a suggestion, with an expert deciding |

## The method

1. **Decision:** what will somebody do differently because of the prediction?
2. **Target:** what exactly is predicted, for whom, when, and how far ahead?
3. **Cost of mistakes:** what does a false alarm cost, and what does a miss cost?
4. **Baseline:** a simple rule, the average, or last week's value.
5. **Data check:** would each value really be known at the moment of prediction?
6. **Split** the data in a way that copies real use.
7. **Simple model first,** then a stronger one.
8. **Look at the mistakes,** by group and one by one.
9. **Final test once,** on data that was never touched.
10. **Release slowly,** watch, and plan how to retrain and go back.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Feature | An input value for the model | "List each feature, its source, and when it becomes known. Remove those not known at prediction time." |
| Label | The right answer to learn | "Explain how labels were made, who made them, how often two people agree, and which are doubtful." |
| Supervised learning | Learning from labelled examples | "Predict [target] from [features] and compare with the simplest baseline." |
| Unsupervised learning | Finding groups without labels | "Cluster the customers, check that the groups are stable, and describe each in plain words." |
| Regression | Predicting a number | "Predict the value with a range, not only one number." |
| Classification | Predicting a group | "Give a probability for each class and choose the threshold from the cost of mistakes." |
| Reinforcement learning | Learning by trying and getting rewards | "Explain first why supervised learning or a simple test between options is not enough." |
| Inference | Using the trained model | "State the time, memory and cost limits for one prediction on the target device." |

## Data splits and leakage

- **Training set:** the model learns from it.
- **Validation set:** you choose settings with it.
- **Test set:** used once at the end, for the honest result.

| Data | Correct split |
|---|---|
| Independent rows | Random, keeping the share of each class (stratified) |
| Several rows per person, machine or shop | By group: one person is only on one side |
| Anything with time | Train on the past, test on the future |
| Little data | Cross-validation, plus a small final test if possible |
| Pictures from one video | By video, not by picture |

**Leakage** means the model sees information it will not have in real life. The result looks wonderful, and fails after release.

| Leak | Example | Fix |
|---|---|---|
| From the future | "Number of reminder calls" predicts late payment, but calls happen afterwards | Rebuild the features as they were on that day |
| Preparation before the split | Averages calculated over all rows | Fit every preparation step on training data only, inside a pipeline |
| Same person on both sides | The model remembers faces, not illness | Split by person |
| Duplicates | The same picture twice | Find near copies before the split |
| Hidden marker | A hospital's ruler is visible only in ill cases | Look at what the model uses, test at another place |

A result that is much better than expected is a reason to search for a leak, not a reason to celebrate.

## Preparing features

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Missing values | Empty fields, sometimes with a meaning | "Show missing values by group, choose a method for each column, and add a 'was missing' flag when useful." |
| Scaling | Bringing numbers to a similar size | "Scale for linear, distance-based and neural models. Tree models usually do not need it." |
| One-hot encoding | One yes/no column per category | "Use one-hot for few categories, and handle a category never seen before." |
| Target encoding | Category replaced by its average result | "Calculate it only inside the training folds, with smoothing, to avoid leakage." |
| Interaction | Two values matter together | "Add only interactions with a reason, and show whether validation improves." |
| Feature store | One place for shared features | "Use the same feature code for training and live use, with values correct for that point in time." |

## Model families

| Family | Good for | Avoid when |
|---|---|---|
| Linear and logistic regression | Baseline, clear explanations, little data | Strong curves and interactions |
| Decision tree | Showing a simple rule | Best accuracy is needed |
| Random forest | Strong start with little tuning | Very small memory or time limits |
| Gradient boosting | Tables with mixed columns, often the best choice | Pictures, sound, long text |
| k-nearest neighbours | Small data, similarity | Many rows or many columns |
| Naive Bayes | Fast text baseline | Exact probabilities matter |
| k-means, DBSCAN | Finding groups | You need one "true" answer |
| PCA | Fewer columns, overview | Columns must stay explainable |
| Neural networks | Pictures, sound, text, very much data | Small tables |

**Overfitting** means learning the examples by heart: good in training, bad in validation. Use more data, a simpler model, regularisation or earlier stopping. **Underfitting** means bad in both: use better features, a stronger model or longer training.

## Deep learning

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Epoch, batch | One pass over all data, and a small group of it | "Show training and validation loss per epoch, and keep the best checkpoint, not the last." |
| Learning rate | Size of each learning step | "Tune the learning rate first and use a schedule with a warm-up where suitable." |
| CNN | Network that finds patterns in pictures | "Use a pretrained CNN as a baseline before building our own network." |
| Transformer | Network that connects all parts of the input, base of modern language models | "Start from a pretrained transformer that fits our language, licence and size limit." |
| Transfer learning | Continuing from a trained model | "Freeze the base and train the last layers first, then unfreeze carefully with a small learning rate." |
| Augmentation | Changed copies of training data | "Use only changes that can really happen and do not change the label. Never augment the test set." |
| Dropout, weight decay | Protection against learning by heart | "Compare with and without, using the same split and several seeds." |
| Quantisation, distillation | Making a model smaller | "Reduce the model for [device] and report accuracy, speed and size before and after." |

**When training does not work:** first try to overfit 10 examples. If this fails, the code or the labels are wrong. Then look at the real input after preparation, the loss function, the learning rate, and whether training and evaluation mode are set correctly.

## Measuring

For yes/no predictions:

```
                  really yes       really no
 predicted yes    TP (hit)         FP (false alarm)
 predicted no     FN (miss)        TN (correct no)

 precision = TP / (TP + FP)    recall = TP / (TP + FN)
 F1 = 2 * precision * recall / (precision + recall)
```

| Goal | Measure |
|---|---|
| False alarms are expensive | Precision at a fixed recall |
| Misses are dangerous | Recall at an acceptable number of alarms |
| Rare cases | Precision-recall curve, not accuracy |
| Ranking a list | Precision@k, NDCG |
| Predicting numbers | MAE (easy to explain), RMSE (punishes big errors) |
| Probabilities must be true | Calibration curve, Brier score, log loss |
| Business | Money or time saved, compared with the baseline |

Worked example: 10,000 payments, 100 are fraud. A model that always says "no fraud" has 99% accuracy and finds nothing. A model that raises 200 alarms and finds 80 frauds has precision 40% and recall 80%. Whether that is good depends on how many alarms the team can check.

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Threshold | The border between yes and no | "Choose the threshold on validation data from these costs: false alarm [x], miss [y]." |
| Class imbalance | One class is rare | "Keep the test set at the real share. Try class weights and threshold changes before creating artificial examples." |
| Calibration | 70% should be right 7 of 10 times | "Check calibration for each important group and correct it on separate data." |
| Confidence interval | Uncertainty of the result | "Report the metric with an interval from bootstrapping or repeated folds, not one number." |
| Hyperparameter tuning | Finding good settings | "Use random or Bayesian search with a fixed budget, and never tune on the test set." |
| Ablation | Removing one part to see its value | "Remove one feature group at a time and report the change." |

## Explaining and fairness

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Permutation importance | Mix one column, see how much worse it gets | "Calculate it on validation data and warn about features that contain the same information." |
| SHAP | Shares the prediction between features | "Explain single predictions with SHAP, and state that this shows what the model uses, not the real cause." |
| Fairness | Different groups are treated properly | "Compare error rates, not only accuracy, for these groups: [groups]. Show sample sizes." |
| Proxy | A harmless column that reveals a private one | "Check whether postcode, name or school works as a stand-in for a protected attribute." |
| Model card | A fact sheet for a model | "Write purpose, data, results by group, limits, forbidden uses and owner." |

Different meanings of fairness can conflict mathematically. People with responsibility must choose, not the algorithm. Decisions about credit, work, health or law are regulated in many places. Ask a specialist and check the current rules.

## Common problem types

### Time series
Compare with "same as last week" first. Test with a rolling window: train to March, predict April, train to April, predict May. Holidays, price changes and sold-out days change the meaning of the data. Give ranges, not only one line.

### Recommender systems
Begin with popular items and simple similarity. At scale use two steps: find some hundred candidates quickly, then rank them carefully. Plan for new users and items (cold start), for variety, and for the feedback loop: people click what you show, so the data confirms your old choices. Offline results are only a hint. A test with real users decides.

### Computer vision
Choose the right task: whole picture (classification), boxes (detection), exact shape (segmentation), text (OCR). Collect pictures from the real camera, light, angle and dirt. Measure detection with IoU and mAP, and look at small objects separately.

### Text (NLP)
Try a simple baseline with word counts, then embeddings plus a small classifier, then a language model. Check each language, spelling mistakes, mixed languages and irony. For labels, write rules with examples and measure agreement between two people.

### Finding unusual cases
Real anomalies are rare and new. Define what an alarm triggers and how many per day the team can handle. Let the team mark false alarms, and use this as data.

## From notebook to live system (MLOps)

```
 data -> checks -> training -> evaluation gate -> model registry
                                                      |
 monitoring <- live predictions <- slow release  <----+
      |
      +--> alarm, retrain or go back
```

| Term | In simple words | Say this in your prompt |
|---|---|---|
| Reproducibility | The same steps give the same result | "Save data version, code commit, settings, library versions and seed for each run. Explain remaining differences." |
| Experiment tracking | A diary of all tries | "Log settings, metrics and files for every run and show a comparison table." |
| Model registry | A shelf for approved models | "Store the model with its data version, test report, owner and status: test, live or retired." |
| Batch prediction | Calculating in advance | "Predict once a night and store the results, because the answer is not needed instantly." |
| Online prediction | Calculating on request | "Serve predictions with a time limit, input checks and a fallback rule." |
| Training-serving skew | Live inputs differ from training | "Use one shared feature code and compare live values with training values each day." |
| Data drift | Inputs change | "Watch the distribution of important features and alert on changes that matter for the result." |
| Concept drift | The link between input and result changes | "Track real quality when labels arrive, and define the limit for retraining." |
| Shadow mode | The new model runs without effect | "Run both models on live traffic, use only the old answer, and compare them for [period]." |
| Champion and challenger | Old and new compete | "Release only if the new model is better overall and not worse for any important group." |

### Choose how to serve

| Choose | When |
|---|---|
| Batch | Daily lists, reports, scores that may be some hours old |
| Online API | The answer depends on what the user does now |
| Streaming | Reaction to events within seconds, such as fraud |
| On the device | No internet, privacy, very short delay |

### Large systems
- **Labels arrive late.** Loan results need months. Watch inputs and early signs, and say clearly that quality is not yet known.
- **Many models depend on each other.** Record who uses which output. A better model can break the next one, because its scores mean something different.
- **Automatic retraining** needs a gate. Without it, one bad data day becomes a bad model.
- **Several countries or customers:** one shared model, one for each, or a shared one with small changes? Decide with data size and results for each.
- **Training on many machines:** save checkpoints, handle a lost machine, and prove that it is faster per amount of money.
- **Privacy:** can a person's data be removed? Know which models were trained with it.
- **Security:** poisoned training data, stolen models, model files that run code when opened. Load only files from trusted sources, in a safe format.

## Typical failure cases

| Case | Cause | Fix |
|---|---|---|
| 98% in the test, useless live | The same customers on both sides | Split by customer and by time |
| Demand forecast is too low | Sold-out days were counted as "no demand" | Mark these days and correct the target |
| The model is worse after a website change | A field got a new meaning | Data contract, checks for each field |
| Good average, bad for new users | Only the average was reported | Results by group |
| Nobody uses the predictions | No decision was linked to them | Start from the decision, test with the team |

## Common mistakes

- Starting with a neural network for a small table.
- No baseline, so nobody knows if the model is useful.
- Using the test set many times until the number looks good.
- Changing the share of rare cases in the test set.
- Dropping all rows with missing values without looking at who disappears.
- Calling a feature "the cause", because the model finds it important.
- Comparing two models with one random seed.
- No plan for going back to the old model.

## Ready prompts

**Frame the problem**
```text
I want to predict [target] for [users or things] so that [person] can [decision]. Before any model: define the target exactly, the moment of prediction, the cost of a false alarm and a miss, the simplest baseline, the data we need, and reasons not to use ML. Ask me at most 5 questions.
```
**Find leakage**
```text
Act as a strict reviewer of [notebook or code]. For each feature, say when it is known in real life. Check duplicates, groups, time order, and every preparation step before the split. Show me proof for each leak, repair the split, and report the honest result.
```
**Train a table model**
```text
Use [data] to predict [target]. Split by [time, person or random] and explain why. Compare a simple rule, a linear model and gradient boosting in one pipeline. Report [metric] with uncertainty, results for these groups: [groups], and the 20 worst mistakes. Touch the test set only once at the end.
```
**Go live**
```text
Prepare this model for production: [model]. Choose batch, online or device with reasons. Add input checks, a fallback, versioning, shadow mode, slow release, monitoring for inputs and quality, a retraining rule with a gate, and steps for going back. Write a model card.
```
