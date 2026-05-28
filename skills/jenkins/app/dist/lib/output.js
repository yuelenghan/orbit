export function sanitizeMessage(message, token) {
    if (!token) {
        return message;
    }
    return message.split(token).join('[REDACTED]');
}
export function toSuccessEnvelope(data) {
    return {
        ok: true,
        data,
    };
}
export function toErrorEnvelope(error, options) {
    return {
        ok: false,
        error: {
            code: error.code,
            message: sanitizeMessage(error.message, options?.token),
            ...(error.details ? { details: error.details } : {}),
        },
    };
}
export function printSuccess(data) {
    process.stdout.write(`${JSON.stringify(toSuccessEnvelope(data))}\n`);
}
export function printError(error, options) {
    process.stderr.write(`${JSON.stringify(toErrorEnvelope(error, options))}\n`);
}
