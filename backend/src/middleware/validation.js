/**
 * middleware/validation.js
 *
 * Input validation middleware for ticket routes.
 */

const MAX_MESSAGE_LENGTH = 5000;
const MIN_MESSAGE_LENGTH = 5;

/**
 * Validates the POST /tickets/analyze request body.
 * Expects { message: string }
 */
function validateAnalyzeRequest(req, res, next) {
  const { message } = req.body;

  if (message === undefined || message === null) {
    return res.status(400).json({
      error: 'Validation Error',
      message: '"message" field is required.',
    });
  }

  if (typeof message !== 'string') {
    return res.status(400).json({
      error: 'Validation Error',
      message: '"message" must be a string.',
    });
  }

  const trimmed = message.trim();

  if (trimmed.length < MIN_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: 'Validation Error',
      message: `"message" must be at least ${MIN_MESSAGE_LENGTH} characters long.`,
    });
  }

  if (trimmed.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      error: 'Validation Error',
      message: `"message" must not exceed ${MAX_MESSAGE_LENGTH} characters.`,
    });
  }

  // Sanitize: replace on body so downstream gets clean input
  req.body.message = trimmed;
  next();
}

module.exports = { validateAnalyzeRequest };
