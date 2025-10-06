class CustomError {
    constructor(error, statusCode = 500){
        this.error = error;
        this.statusCode = statusCode;
    }
}

class AlreadyExistsError extends CustomError {
    constructor(data='') {
        super(`Уже существует: ${data}`);
    }
}

class NotExistsError extends CustomError {
    constructor(data='') {
        super(`Не существует: ${data}`);
    }
}

class UnauthorizedError extends CustomError {
    constructor() {
        super('Требуется аутентификация!', 401);
    }
}

class ForbiddenError extends CustomError {
    constructor() {
        super('Ограничение доступа!', 403);
    }
}

class WrongPasswordError extends CustomError {
    constructor() {
        super('Неверный пароль!');
    }
}

module.exports = {
    AlreadyExistsError,
    NotExistsError,
    UnauthorizedError,
    WrongPasswordError,
    ForbiddenError
}