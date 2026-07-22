export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

export class Logger {
  private static logLevel = LogLevel.INFO;

  static setLogLevel(level: LogLevel): void {
    this.logLevel = level;
  }

  static debug(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log(`[DEBUG] ${message}`, data || '');
    }
  }

  static info(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.log(`[INFO] ${message}`, data || '');
    }
  }

  static warn(message: string, data?: any): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(`[WARN] ${message}`, data || '');
    }
  }

  static error(message: string, error?: Error | any): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(`[ERROR] ${message}`, error?.message || error || '');
    }
  }

  static step(stepNumber: number, description: string): void {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`STEP ${stepNumber}: ${description}`);
    console.log(`${'='.repeat(60)}\n`);
  }

  static section(title: string): void {
    console.log(`\n${'█'.repeat(60)}`);
    console.log(`  ${title}`);
    console.log(`${'█'.repeat(60)}\n`);
  }

  static success(message: string): void {
    console.log(`✅ ${message}`);
  }

  static failure(message: string): void {
    console.error(`❌ ${message}`);
  }

  static testStart(testName: string): void {
    this.section(`TEST: ${testName}`);
  }

  static testEnd(testName: string, passed: boolean): void {
    const status = passed ? '✅ PASSED' : '❌ FAILED';
    console.log(`\n${status}: ${testName}\n`);
  }

  private static shouldLog(level: LogLevel): boolean {
    const levels = [LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR];
    const currentIndex = levels.indexOf(this.logLevel);
    const messageIndex = levels.indexOf(level);
    return messageIndex >= currentIndex;
  }
}

export default Logger;
