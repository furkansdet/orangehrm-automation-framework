export class EmployeeTestDataBuilder {
  private firstName: string = `AutoTest_${Date.now()}`;
  private lastName: string = 'Engineer';
  private email: string = `automation-${Date.now()}@orangehrm.com`;
  private phoneNumber: string = '1234567890';
  private mobilePhone: string = '9876543210';
  private workPhone: string = '5555551234';
  private jobTitle: string = 'QA Automation Engineer';
  private department: string = 'Quality Assurance';
  private employmentStatus: string = 'Active';

  withFirstName(firstName: string): EmployeeTestDataBuilder {
    this.firstName = firstName;
    return this;
  }

  withLastName(lastName: string): EmployeeTestDataBuilder {
    this.lastName = lastName;
    return this;
  }

  withEmail(email: string): EmployeeTestDataBuilder {
    this.email = email;
    return this;
  }

  withPhoneNumber(phoneNumber: string): EmployeeTestDataBuilder {
    this.phoneNumber = phoneNumber;
    return this;
  }

  withMobilePhone(mobilePhone: string): EmployeeTestDataBuilder {
    this.mobilePhone = mobilePhone;
    return this;
  }

  withJobTitle(jobTitle: string): EmployeeTestDataBuilder {
    this.jobTitle = jobTitle;
    return this;
  }

  withDepartment(department: string): EmployeeTestDataBuilder {
    this.department = department;
    return this;
  }

  withEmploymentStatus(status: string): EmployeeTestDataBuilder {
    this.employmentStatus = status;
    return this;
  }

  build() {
    return {
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phoneNumber: this.phoneNumber,
      mobilePhone: this.mobilePhone,
      workPhone: this.workPhone,
      jobTitle: this.jobTitle,
      department: this.department,
      employmentStatus: this.employmentStatus,
    };
  }

  buildRandomized() {
    const timestamp = Date.now();
    return {
      firstName: `Auto_${timestamp}`,
      lastName: `Test_${Math.random().toString(36).substring(7)}`,
      email: `automation-${timestamp}@orangehrm.com`,
      phoneNumber: Math.floor(Math.random() * 9000000000 + 1000000000).toString(),
      mobilePhone: Math.floor(Math.random() * 9000000000 + 1000000000).toString(),
      workPhone: `555-${Math.floor(Math.random() * 9000) + 1000}`,
      jobTitle: this.jobTitle,
      department: this.department,
      employmentStatus: this.employmentStatus,
    };
  }

  static createDefaultEmployee() {
    return new EmployeeTestDataBuilder().build();
  }

  static createRandomEmployee() {
    return new EmployeeTestDataBuilder().buildRandomized();
  }
}

export class TestDataFactory {
  static generateUniqueEmail(prefix: string = 'test'): string {
    return `${prefix}-${Date.now()}@orangehrm.com`;
  }

  static generateUniqueName(prefix: string = 'Auto'): string {
    return `${prefix}_${Date.now()}`;
  }

  static generatePhoneNumber(): string {
    return Math.floor(Math.random() * 9000000000 + 1000000000).toString();
  }

  static generateEmployeeData() {
    const timestamp = Date.now();
    return {
      firstName: `AutoTest_${timestamp}`,
      lastName: `Engineer_${Math.floor(Math.random() * 1000)}`,
      email: `automation-${timestamp}@orangehrm.com`,
      phone: this.generatePhoneNumber(),
      mobilePhone: this.generatePhoneNumber(),
    };
  }
}
