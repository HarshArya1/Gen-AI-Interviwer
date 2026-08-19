// services/judge0Service.js

const JUDGE0_API_URL = 'https://ce.judge0.com';

const LANGUAGE_MAPPING = {
  javascript: 93, // Node.js 18.15.0
  python: 92,     // Python 3.11.2
  cpp: 105,       // C++ (GCC 14.1.0)
  java: 91,       // Java (JDK 17.0.6)
};

// Base64 Codec Helpers
const encodeBase64 = (str) => {
  return Buffer.from(str || '').toString('base64');
};

const decodeBase64 = (str) => {
  return Buffer.from(str || '', 'base64').toString('utf8');
};

/**
 * Submits multiple test cases in a single batch to Judge0 and polls for the results.
 * @param {string} sourceCode - The raw user submitted code.
 * @param {string} language - The programming language string (javascript, python, cpp, java).
 * @param {Array} testCases - Array of test case objects [{ input, expectedOutput }].
 * @returns {Promise<Array>} List of test case execution result reports.
 */
exports.executeBatchSubmissions = async (sourceCode, language, testCases) => {
  const languageId = LANGUAGE_MAPPING[language];
  if (!languageId) {
    throw new Error(`Unsupported programming language: ${language}`);
  }

  const base64Code = encodeBase64(sourceCode);

  // 1. Prepare the submissions payload array
  const submissions = testCases.map((tc) => ({
    language_id: languageId,
    source_code: base64Code,
    stdin: encodeBase64(tc.input),
    expected_output: encodeBase64(tc.expectedOutput),
  }));

  // 2. Submit the batch POST request
  const submitRes = await fetch(`${JUDGE0_API_URL}/submissions/batch?base64_encoded=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ submissions }),
  });

  if (!submitRes.ok) {
    const errorBody = await submitRes.text();
    throw new Error(`Judge0 Batch Submission Failed: ${submitRes.statusText}. Details: ${errorBody}`);
  }

  const submissionTokens = await submitRes.json();
  const tokens = submissionTokens.map((item) => item.token);
  const tokensQuery = tokens.join(',');

  // 3. Poll for batch results
  let attempts = 0;
  const maxAttempts = 10;
  const pollIntervalMs = 1000;

  while (attempts < maxAttempts) {
    // Wait for compilation and execution
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
    attempts++;

    const getRes = await fetch(
      `${JUDGE0_API_URL}/submissions/batch?tokens=${tokensQuery}&base64_encoded=true&fields=stdout,stderr,status_id,status,time,memory,compile_output`,
      { method: 'GET' }
    );

    if (!getRes.ok) {
      throw new Error(`Failed to poll Judge0 batch results: ${getRes.statusText}`);
    }

    const data = await getRes.json();
    const results = data.submissions || [];

    // Check if ALL submissions have finished processing (status_id > 2)
    // status_id 1 = In Queue, 2 = Processing
    const allFinished = results.every(
      (sub) => sub.status_id !== 1 && sub.status_id !== 2
    );

    if (allFinished) {
      // Decode base64 responses and format report details
      return results.map((sub, index) => {
        const decodedStdout = sub.stdout ? decodeBase64(sub.stdout) : '';
        const decodedStderr = sub.stderr ? decodeBase64(sub.stderr) : '';
        const decodedCompileOutput = sub.compile_output ? decodeBase64(sub.compile_output) : '';

        // Status descriptions: id 3 is "Accepted", others are errors (Wrong Answer, Time Limit, etc.)
        const isPassed = sub.status_id === 3;

        return {
          testCaseIndex: index,
          passed: isPassed,
          status: sub.status.description,
          statusId: sub.status_id,
          executionTimeMs: sub.time ? Math.round(parseFloat(sub.time) * 1000) : 0,
          memoryUsedKb: sub.memory || 0,
          stdout: decodedStdout,
          stderr: decodedStderr,
          compileOutput: decodedCompileOutput,
        };
      });
    }
  }

  throw new Error('Judge0 code execution timed out.');
};
