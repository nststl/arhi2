// Product - базовий клас
class Bike {
    constructor() {
        this.type = '';
        this.motor = null;
        this.battery = null;
        this.frame = '';
    }
}

// Builder - інтерфейс (у JS реалізуємо як базовий клас)
class Builder {
    reset() {}
    buildFrame() {}
    buildMotor() {}
    getResult() {}
}

// ConcreteBuilder 1: Звичайний велосипед
class RegularBikeBuilder extends Builder {
    constructor() {
        super();
        this.reset();
    }
    reset() { this.bike = new Bike(); }
    buildFrame() { this.bike.frame = 'Легка алюмінієва рама'; }
    buildMotor() { this.bike.motor = 'Відсутній (педальний привід)'; }
    getResult() {
        this.bike.type = 'Regular';
        return this.bike;
    }
}

// ConcreteBuilder 2: Електровелосипед
class EBikeBuilder extends Builder {
    constructor() {
        super();
        this.reset();
    }
    reset() { this.bike = new Bike(); }
    buildFrame() { this.bike.frame = 'Посилена сталева рама'; }
    buildMotor() {
        this.bike.motor = 'Електромотор 500W';
        this.bike.battery = 'Li-ion 48V 15Ah';
    }
    getResult() {
        this.bike.type = 'Electric';
        return this.bike;
    }
}

// Director
class Director {
    // Один і той самий метод для створення замовлення!
    constructBike(builder) {
        builder.reset();
        builder.buildFrame();
        builder.buildMotor();
        return builder.getResult();
    }
}

module.exports = { Bike, Builder, RegularBikeBuilder, EBikeBuilder, Director };