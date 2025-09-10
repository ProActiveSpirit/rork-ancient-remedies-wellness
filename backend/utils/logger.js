const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  formatMessage(level, message, data = {}) {
    return {
      timestamp: this.getTimestamp(),
      level: level.toUpperCase(),
      message,
      ...data
    };
  }

  writeToFile(level, message, data = {}) {
    const logFile = path.join(this.logDir, `${level}.log`);
    const formattedMessage = JSON.stringify(this.formatMessage(level, message, data)) + '\n';
    
    fs.appendFileSync(logFile, formattedMessage);
  }

  log(level, message, data = {}) {
    const formattedMessage = this.formatMessage(level, message, data);
    
    // Console output
    const consoleMessage = `[${formattedMessage.timestamp}] ${formattedMessage.level}: ${formattedMessage.message}`;
    
    switch (level) {
      case 'error':
        console.error(consoleMessage, data);
        break;
      case 'warn':
        console.warn(consoleMessage, data);
        break;
      case 'info':
        console.info(consoleMessage, data);
        break;
      case 'debug':
        console.debug(consoleMessage, data);
        break;
      default:
        console.log(consoleMessage, data);
    }

    // File output (for error and warn levels)
    if (level === 'error' || level === 'warn') {
      this.writeToFile(level, message, data);
    }
  }

  error(message, data = {}) {
    this.log('error', message, data);
  }

  warn(message, data = {}) {
    this.log('warn', message, data);
  }

  info(message, data = {}) {
    this.log('info', message, data);
  }

  debug(message, data = {}) {
    if (process.env.NODE_ENV === 'development') {
      this.log('debug', message, data);
    }
  }

  // Request logging
  logRequest(req, res, next) {
    const start = Date.now();
    
    // res.on('finish', () => {
    //   const duration = Date.now() - start;
    //   const logData = {
    //     method: req.method,
    //     url: req.url,
    //     statusCode: res.statusCode,
    //     duration: `${duration}ms`,
    //     userAgent: req.get('User-Agent'),
    //     ip: req.ip || req.connection.remoteAddress,
    //     user: req.user ? req.user.email : 'anonymous'
    //   };

    //   if (res.statusCode >= 400) {
    //     this.error(`${req.method} ${req.url} - ${res.statusCode}`, logData);
    //   } else {
    //     this.info(`${req.method} ${req.url} - ${res.statusCode}`, logData);
    //   }
    // });

    next();
  }

  // Payment logging
  logPayment(paymentData) {
    this.info('Payment processed', {
      amount: paymentData.amount,
      currency: paymentData.currency,
      customerId: paymentData.customerId,
      status: paymentData.status,
      paymentMethod: paymentData.paymentMethod
    });
  }

  // AI request logging
  logAIRequest(requestData) {
    this.info('AI request processed', {
      model: requestData.model,
      messageLength: requestData.message?.length || 0,
      responseLength: requestData.response?.length || 0,
      usage: requestData.usage,
      duration: requestData.duration
    });
  }

  // Error logging with stack trace
  logError(error, req = null) {
    const errorData = {
      message: error.message,
      stack: error.stack,
      name: error.name,
      code: error.code
    };

    if (req) {
      errorData.request = {
        method: req.method,
        url: req.url,
        body: req.body,
        user: req.user ? req.user.email : 'anonymous'
      };
    }

    this.error('Application error', errorData);
  }

  // Performance logging
  logPerformance(operation, duration, data = {}) {
    this.info(`Performance: ${operation}`, {
      duration: `${duration}ms`,
      ...data
    });
  }

  // Security logging
  logSecurity(event, data = {}) {
    this.warn(`Security: ${event}`, {
      timestamp: this.getTimestamp(),
      ...data
    });
  }

  // Database logging
  logDatabase(operation, data = {}) {
    this.debug(`Database: ${operation}`, data);
  }

  // API logging
  logAPI(endpoint, method, statusCode, duration, data = {}) {
    const logData = {
      endpoint,
      method,
      statusCode,
      duration: `${duration}ms`,
      ...data
    };

    if (statusCode >= 400) {
      this.warn(`API ${method} ${endpoint}`, logData);
    } else {
      this.info(`API ${method} ${endpoint}`, logData);
    }
  }
}

// Create singleton instance
const logger = new Logger();

module.exports = logger; 