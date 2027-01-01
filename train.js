
/**
 * Trains a single-layer perceptron for the supported two-input logic gates
 * and saves each learned model as a JSON file.
 */
const fs = require("fs");
const path = require("path");

// Keep all generated model files in a dedicated directory beside this script.
const modelDir = path.join(__dirname, "models");

if (!fs.existsSync(modelDir)) {
    fs.mkdirSync(modelDir, { recursive: true });
    console.log(`Created model directory: ${modelDir}`);
}

// Each example is represented by a pair of binary inputs and a binary target.
const gates = {
    AND: [
        { inputs: [0, 0], target: 0 },
        { inputs: [0, 1], target: 0 },
        { inputs: [1, 0], target: 0 },
        { inputs: [1, 1], target: 1 }
    ],

    OR: [
        { inputs: [0, 0], target: 0 },
        { inputs: [0, 1], target: 1 },
        { inputs: [1, 0], target: 1 },
        { inputs: [1, 1], target: 1 }
    ],

    NAND: [
        { inputs: [0, 0], target: 1 },
        { inputs: [0, 1], target: 1 },
        { inputs: [1, 0], target: 1 },
        { inputs: [1, 1], target: 0 }
    ]
};

class Perceptron {
    /**
     * Initializes the perceptron with random weights and a neutral bias.
     *
     * @param {number} inputSize Number of inputs used by the perceptron.
     * @param {number} learningRate Step size used to apply training updates.
     */
    constructor(inputSize, learningRate = 0.1) {
        this.weights = Array.from(
            { length: inputSize },
            () => Math.random() * 2 - 1
        );

        this.bias = 0;
        this.learningRate = learningRate;
    }

    /**
     * Produces a binary prediction using a step threshold at zero.
     *
     * @param {number[]} inputs Binary input values.
     * @returns {0 | 1} Predicted logic output.
     */
    predict(inputs) {
        let sum = this.bias;

        for (let i = 0; i < inputs.length; i++) {
            sum += inputs[i] * this.weights[i];
        }

        return sum >= 0 ? 1 : 0;
    }

    /**
     * Updates weights and bias once according to the perceptron learning rule.
     *
     * @param {number[]} inputs Binary input values.
     * @param {number} target Expected binary output.
     * @returns {number} Prediction error used to update the model.
     */
    train(inputs, target) {
        const prediction = this.predict(inputs);

        const error = target - prediction;

        for (let i = 0; i < this.weights.length; i++) {
            this.weights[i] +=
                this.learningRate * error * inputs[i];
        }

        this.bias += this.learningRate * error;

        return error;
    }
}

/**
 * Trains one gate until every example is classified correctly or the epoch
 * limit is reached.
 *
 * @param {string} gateName Name of the logic gate being trained.
 * @param {Array<{inputs: number[], target: number}>} trainingData Dataset for the gate.
 * @returns {void}
 */
function trainGate(gateName, trainingData) {
    console.log(`Starting training for ${gateName} gate`);

    const model = new Perceptron(2, 0.1);

    const maxEpochs = 1000;
    let trained = false;

    for (let epoch = 0; epoch < maxEpochs; epoch++) {
        const epochNumber = epoch + 1;
        let errors = 0;

        for (const data of trainingData) {
            const weightsBeforeUpdate = [...model.weights];
            const biasBeforeUpdate = model.bias;
            const error = model.train(
                data.inputs,
                data.target
            );

            if (error !== 0) {
                errors++;
            }

            console.log(
                `[${gateName}] Epoch ${epochNumber}, ` +
                `inputs=[${data.inputs.join(", ")}], target=${data.target}, ` +
                `error=${error}, ` +
                `weights: [${weightsBeforeUpdate.join(", ")}] -> [${model.weights.join(", ")}], ` +
                `bias: ${biasBeforeUpdate} -> ${model.bias}`
            );
        }

        if (errors === 0) {
            trained = true;
            console.log(
                `[${gateName}] Epoch ${epochNumber} completed with zero errors; ` +
                `training stopped at epoch ${epochNumber}.`
            );
            console.log(
                `[${gateName}] Final values at stop: ` +
                `weights=[${model.weights.join(", ")}], bias=${model.bias}`
            );
            break;
        }
    }

    if (!trained) {
        const message = `${gateName} failed to converge after ${maxEpochs} epochs`;
        console.error(message);
        throw new Error(message);
    }

    // Store only the learned parameters needed by the prediction script.
    const modelData = {
        gate: gateName,
        weights: model.weights,
        bias: model.bias
    };

    const filePath = path.join(
        modelDir,
        `${gateName.toLowerCase()}.json`
    );

    fs.writeFileSync(
        filePath,
        JSON.stringify(modelData, null, 2)
    );

    console.log(`${gateName} model saved to ${filePath}`);
    console.log(`${gateName} model parameters:`, modelData);
}

// Train and persist each gate independently so a failure is isolated by name.
for (const [gateName, data] of Object.entries(gates)) {
    try {
        trainGate(gateName, data);
    } catch (error) {
        console.error(`Unable to complete training for ${gateName}:`, error.message);
        process.exitCode = 1;
    }
}
