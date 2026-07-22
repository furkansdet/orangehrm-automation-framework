import config from '../config/config';

export class RetryHelper {
  static async executeWithRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number = config.retry.maxRetries,
    delay: number = config.retry.retryDelay,
    operationName: string = 'Operation'
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`[${operationName}] Attempt ${attempt}/${maxRetries}`);
        return await fn();
      } catch (error) {
        lastError = error as Error;
        console.error(`[${operationName}] Attempt ${attempt} failed: ${lastError.message}`);

        if (attempt < maxRetries) {
          console.log(`[${operationName}] Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    throw new Error(
      `${operationName} failed after ${maxRetries} attempts. Last error: ${lastError?.message}`
    );
  }

  static async waitUntilTrue(
    condition: () => Promise<boolean>,
    timeout: number = config.timeouts.explicit,
    interval: number = 500,
    operationName: string = 'Condition check'
  ): Promise<void> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      try {
        if (await condition()) {
          console.log(`[${operationName}] Condition met`);
          return;
        }
      } catch (error) {
        console.error(`[${operationName}] Error checking condition: ${error}`);
      }

      await new Promise(resolve => setTimeout(resolve, interval));
    }

    throw new Error(`${operationName} timed out after ${timeout}ms`);
  }

  static async pollUntil<T>(
    fn: () => Promise<T>,
    validator: (result: T) => boolean,
    timeout: number = config.timeouts.explicit,
    interval: number = 500,
    operationName: string = 'Poll operation'
  ): Promise<T> {
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      try {
        const result = await fn();
        if (validator(result)) {
          console.log(`[${operationName}] Validation passed`);
          return result;
        }
      } catch (error) {
        console.error(`[${operationName}] Error during poll: ${error}`);
      }

      await new Promise(resolve => setTimeout(resolve, interval));
    }

    throw new Error(`${operationName} polling timed out after ${timeout}ms`);
  }
}
