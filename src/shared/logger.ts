export class Logger {
  static log(message: string, data?: any): void {
    if (data) {
      console.log(message, data);
    } else {
      console.log(message);
    }
  }

  static error(message: string, data?: any): void {
    if (data) {
      console.error(message, data);
    } else {
      console.error(message);
    }
  }

  static info(message: string, data?: any): void {
    if (data) {
      console.log(message, data);
    } else {
      console.log(message);
    }
  }
}
