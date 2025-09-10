/**
 * Standardized API response utilities
 */

/**
 * Create a success response
 * @param {any} data - The response data
 * @param {string} message - Success message
 * @param {number} statusCode - HTTP status code (default: 200)
 * @returns {object} Standardized success response
 */
const successResponse = (data, message = 'Success', statusCode = 200) => ({
  success: true,
  data,
  message,
  statusCode,
  timestamp: new Date().toISOString()
});

/**
 * Create an error response
 * @param {string} error - Error message
 * @param {number} statusCode - HTTP status code (default: 500)
 * @param {any} details - Additional error details (optional)
 * @returns {object} Standardized error response
 */
const errorResponse = (error, statusCode = 500, details = null) => ({
  success: false,
  error,
  statusCode,
  ...(details && { details }),
  timestamp: new Date().toISOString()
});

/**
 * Create a paginated response
 * @param {array} data - The response data array
 * @param {object} pagination - Pagination info
 * @param {string} message - Success message
 * @returns {object} Standardized paginated response
 */
const paginatedResponse = (data, pagination, message = 'Success') => ({
  success: true,
  data,
  pagination: {
    page: pagination.page || 1,
    limit: pagination.limit || 20,
    total: pagination.total || data.length,
    totalPages: pagination.totalPages || Math.ceil((pagination.total || data.length) / (pagination.limit || 20)),
    hasMore: pagination.hasMore || false
  },
  message,
  statusCode: 200,
  timestamp: new Date().toISOString()
});

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse
};
