
/**
 * Loads a trained logic-gate model and uses it to generate predictions.
 */
const fs = require("fs");
const path = require("path");

/**
 * Loads and validates a model saved by train.js.
 *
 * @param {string} gateName Name of the logic gate to load.
 * @returns {{gate: string, weights: number[], bias: number}} Loaded model.
 * @throws {Error} If the model file is missing or invalid.
 */
function loadModel(gateName) {
    const normalizedGateName = gateName.toUpperCase();
    const filePath = path.join(
        __dirname,
        "models",
        `${normalizedGateName.toLowerCase()}.json`
    );

    if (!fs.existsSync(filePath)) {
        throw new Error(
            `Model ${normalizedGateName} was not found at ${filePath}. Run train.js first.`
        );
    }

    let model;

    try {
        model = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (error) {
        throw new Error(
            `Could not read model ${normalizedGateName}: ${error.message}`
        );
    }

    if (
        !model ||
        model.gate !== normalizedGateName ||
        !Array.isArray(model.weights) ||
        model.weights.length === 0 ||
        typeof model.bias !== "number"
    ) {
        throw new Error(
            `Model ${normalizedGateName} contains invalid or missing parameters.`
        );
    }

    console.log(
        `[${normalizedGateName}] Loaded model from ${filePath}; ` +
        `weights=[${model.weights.join(", ")}], bias=${model.bias}`
    );

    return model;
}

/**
 * Calculates the perceptron's linear sum and converts it to a binary output.
 *
 * @param {{weights: number[], bias: number}} model Trained perceptron model.
 * @param {number[]} inputs Binary input values.
 * @returns {0 | 1} Predicted binary output.
 * @throws {Error} If the input count or input values are invalid.
 */
function predict(model, inputs) {
    if (inputs.length !== model.weights.length) {
        throw new Error(
            `Input size mismatch: received ${inputs.length} input(s), ` +
            `but model expects ${model.weights.length}.`
        );
    }

    if (!inputs.every((input) => input === 0 || input === 1)) {
        throw new Error(
            `Invalid input values: [${inputs.join(", ")}]. ` +
            "Expected only binary values 0 or 1."
        );
    }

    let sum = model.bias;

    for (let i = 0; i < inputs.length; i++) {
        sum += inputs[i] * model.weights[i];
    }

    const prediction = sum >= 0 ? 1 : 0;

    console.log(
        `Linear sum=${sum}; threshold=0; result=${prediction}`
    );

    return prediction;
}

/**
 * Runs an example prediction and verifies the result against the expected value.
 *
 * @param {string} gateName Name of the logic gate.
 * @param {number[]} inputs Binary inputs to evaluate.
 * @param {0 | 1} expectedOutput Known expected result.
 * @returns {void}
 */
function testPrediction(gateName, inputs, expectedOutput) {
    const model = loadModel(gateName);
    const actualOutput = predict(model, inputs);
    const status = actualOutput === expectedOutput ? "PASS" : "FAIL";

    console.log(
        `[${gateName}] inputs=[${inputs.join(", ")}], ` +
        `expected=${expectedOutput}, actual=${actualOutput} - ${status}`
    );
}

try {
    console.log("Starting logic-gate prediction tests");

    testPrediction("AND", [1, 1], 1);
    testPrediction("OR", [1, 0], 1);
    testPrediction("NAND", [1, 1], 0);

    console.log("Logic-gate prediction tests completed");
} catch (error) {
    console.error(`Prediction process failed: ${error.message}`);
    process.exitCode = 1;
}
