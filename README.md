# Two-Input Logic Gate Perceptron

This project demonstrates how a simple, single-layer perceptron can learn the
AND, OR, and NAND logic gates with JavaScript and Node.js. The perceptron is
trained with the perceptron learning rule, and the learned weights and bias
for each gate are saved as JSON files.

The project has no third-party dependencies.

## Table of Contents

- [Concept Overview](#concept-overview)
- [Supported Gates](#supported-gates)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [Getting Started](#getting-started)
- [How Training Works](#how-training-works)
- [Perceptron Learning Rule](#perceptron-learning-rule)
- [Training Datasets](#training-datasets)
- [Model File Format](#model-file-format)
- [How Prediction Works](#how-prediction-works)
- [Understanding the Logs](#understanding-the-logs)
- [Example Execution](#example-execution)
- [Limitations](#limitations)
- [Troubleshooting](#troubleshooting)

## Concept Overview

A perceptron is the simplest type of artificial neuron. It receives numeric
inputs, multiplies each input by a learned weight, adds a learned bias, and
passes the result through a binary threshold:

```text
linear sum = bias + (input[0] * weight[0]) + (input[1] * weight[1])
output     = 1 if linear sum >= 0
             0 if linear sum < 0
```

For this project, both inputs are binary:

```text
input = 0 or 1
target = 0 or 1
```

The initial weights are random, while the initial bias is `0`. During training,
the algorithm adjusts only the values that correspond to the current inputs.
After the perceptron correctly reproduces every row in a gate's truth table,
its learned parameters are saved for later use.

## Supported Gates

### AND

The output is `1` only when both inputs are `1`.

| Input A | Input B | Output |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 0 | 0 |
| 1 | 1 | 1 |

### OR

The output is `1` when at least one input is `1`.

| Input A | Input B | Output |
| --- | --- | --- |
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 1 |

### NAND

NAND is the opposite of AND. The output is `0` only when both inputs are `1`.

| Input A | Input B | Output |
| --- | --- | --- |
| 0 | 0 | 1 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

AND, OR, and NAND are linearly separable. This means each gate can be divided
into two output groups by a straight line in two-dimensional input space.

## Project Structure

```text
logic-gates-perceptron/
├── train.js        # Creates, trains, and saves perceptron models
├── predict.js      # Loads models and verifies example predictions
├── README.md       # Detailed project documentation
└── models/
    ├── and.json    # Learned AND weights and bias
    ├── or.json     # Learned OR weights and bias
    └── nand.json   # Learned NAND weights and bias
```

## Requirements

- Node.js
- No package installation or third-party dependencies

Verify Node.js is available:

```bash
node --version
```

## Getting Started

1. Open a terminal in the project directory.
2. Train all three perceptrons:

   ```bash
   node train.js
   ```

3. Run the example prediction tests:

   ```bash
   node predict.js
   ```

Training must be performed first because `predict.js` loads the JSON model
files from the `models/` directory.

## How Training Works

Each gate is trained independently through the following process:

1. A new perceptron is created with two inputs and a learning rate of `0.1`.
2. Both weights are initialized to random values between `-1` and `1`.
3. The bias begins at `0`.
4. Each input and target pair is passed to the perceptron.
5. The perceptron calculates a prediction.
6. The prediction error is calculated:

   ```text
   error = target - prediction
   ```

7. The weights and bias are updated according to the perceptron learning rule.
8. The process repeats for the same dataset in epochs.
9. A complete epoch is successful when every example has an error of `0`.
10. At success, training stops and the learned parameters are written to JSON.

The maximum number of epochs is `1000`. If a gate does not converge within that
limit, training reports an error and exits with a failure status.

## Perceptron Learning Rule

For every weight:

```text
new weight[i] = old weight[i] + learning rate * error * input[i]
```

For the bias:

```text
new bias = old bias + learning rate * error
```

The values change as follows:

| Error | Meaning | Result |
| --- | --- | --- |
| `0` | Prediction is correct | No parameter change |
| `1` | Perceptron predicted `0`, target was `1` | Increase relevant weights and bias |
| `-1` | Perceptron predicted `1`, target was `0` | Decrease relevant weights and bias |

The learning rate controls the size of each update. Here it is `0.1`.

For example, if `input = [1, 0]`, `error = 1`, and
`weights = [0.2, -0.1]`:

```text
weight[0] = 0.2 + 0.1 * 1 * 1 = 0.300
weight[1] = -0.1 + 0.1 * 1 * 0 = -0.100
bias      = bias + 0.1 * 1
```

This is why inputs with a value of `0` do not change their corresponding
weight during that update.

## Training Datasets

The complete datasets are stored in the `gates` object in `train.js`. Each
dataset contains four examples because both binary inputs have two possible
values.

The training loop uses the examples in the following order:

```text
[0, 0]
[0, 1]
[1, 0]
[1, 1]
```

An example count of:

- `0` errors means the complete truth table passed
- Greater than `0` means training continues in the next epoch

## Model File Format

Each model is saved in the `models/` directory using this structure:

```json
{
  "gate": "AND",
  "weights": [
    0.34403842045309285,
    0.2581717038780448
  ],
  "bias": -0.4
}
```

The fields have the following meanings:

| Field | Meaning |
| --- | --- |
| `gate` | Gate name, such as `AND`, `OR`, or `NAND` |
| `weights` | One learned weight for each input |
| `bias` | Learned offset applied before thresholding |

The model files are ordinary JSON, so their parameters can also be inspected
without Node.js.

## How Prediction Works

`predict.js` loads a model, validates it, and calculates the linear sum:

```javascript
let sum = model.bias;

for (let i = 0; i < inputs.length; i++) {
    sum += inputs[i] * model.weights[i];
}
```

It then applies the threshold:

```javascript
const prediction = sum >= 0 ? 1 : 0;
```

The prediction script currently verifies these examples:

| Gate | Inputs | Expected | Result |
| --- | --- | --- | --- |
| AND | `[1, 1]` | `1` | PASS |
| OR | `[1, 0]` | `1` | PASS |
| NAND | `[1, 1]` | `0` | PASS |

Before prediction, the script validates that:

- The model file exists
- The model JSON is readable
- The gate name matches the model parameters
- The weight array contains values
- The bias is numeric
- The input count matches the weight count
- Every input is exactly `0` or `1`



## Example Execution

Train the models:

```bash
$ node train.js
Starting training for AND gate
[AND] Epoch 1, inputs=[0, 0], target=0, error=-1, ...
...
[AND] Epoch 10 completed with zero errors; training stopped at epoch 10.
AND model saved to .../models/and.json
```

Run predictions:

```bash
$ node predict.js
Starting logic-gate prediction tests
[AND] Loaded model from .../models/and.json; weights=[...], bias=...
Linear sum=...; threshold=0; result=1
[AND] inputs=[1, 1], expected=1, actual=1 - PASS
...
Logic-gate prediction tests completed
```

## Limitations

- A single-layer perceptron cannot learn XOR.
- Only AND, OR, and NAND are implemented.
- The script accepts only exactly two inputs.
- Training is deterministic for a fixed set of random initial weights, but
  fresh random weights are used on every `node train.js` run.
- The perceptron uses a step threshold rather than a sigmoid or another
  probabilistic activation function.
- The supported targets must be binary: `0` or `1`.



