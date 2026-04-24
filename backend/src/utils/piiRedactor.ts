export class PiiRedactor {
    static redact(input: string): string {
        let scrubbed = input;
        // Basic Regex guard layer for PII (SSN, Phone, Email)
        const ssnRegex = /\b\d{3}-\d{2}-\d{4}\b/g;
        const phoneRegex = /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g;
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;

        scrubbed = scrubbed.replace(ssnRegex, '[REDACTED_SSN]');
        scrubbed = scrubbed.replace(phoneRegex, '[REDACTED_PHONE]');
        scrubbed = scrubbed.replace(emailRegex, '[REDACTED_EMAIL]');

        return scrubbed;
    }
}
