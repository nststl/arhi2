// Product - базовий клас
class Bike {
    constructor() {
        this.type = '';
        this.motor = null;
        this.battery = null;
        this.frame = '';
        this.wheelSize = '';
        this.handlebarType = '';
        this.handlebarMaterial = '';
        this.fork = '';
        this.brakes = '';
    }
}

// Builder - інтерфейс (у JS реалізуємо як базовий клас)
class Builder {
    reset() {}
    buildFrame() {}
    buildMotor() {}
    buildExtras() {}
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

// ConcreteBuilder 3: збірка з полів конструктора (форма замовлення)
class ConfiguratorBuilder extends Builder {
    constructor(form) {
        super();
        this.form = form || {};
        this.reset();
    }

    reset() {
        this.bike = new Bike();
    }

    buildFrame() {
        this.bike.frame = this.form.frame || '';
    }

    buildMotor() {
        const isElectric = this.form.bikeType === 'electric';
        if (isElectric) {
            const power = this.form.motorPower || '';
            this.bike.motor = power ? `Електромотор ${power}` : 'Електромотор';
            this.bike.battery = this.form.battery || null;
        } else {
            this.bike.motor = 'Відсутній (педальний привід)';
            this.bike.battery = null;
        }
    }

    buildExtras() {
        this.bike.wheelSize = this.form.wheelSize || '';
        this.bike.handlebarType = this.form.handlebarType || '';
        this.bike.handlebarMaterial = this.form.handlebarMaterial || '';
        this.bike.fork = this.form.fork || '';
        this.bike.brakes = this.form.brakes || '';
    }

    getResult() {
        this.bike.type = this.form.bikeType === 'electric' ? 'Electric' : 'Regular';
        return this.bike;
    }
}

const COMMON_LABELS = {
    email: 'електронну пошту',
    bikeType: 'тип велосипеда',
    frame: 'тип рами',
    wheelSize: 'діаметр коліс',
    handlebarType: 'тип руля',
    handlebarMaterial: 'матеріал руля',
    fork: 'вилку',
    brakes: 'гальма',
};

function validateConfiguratorForm(body) {
    const requiredCommon = ['email', 'bikeType', 'frame', 'wheelSize', 'handlebarType', 'handlebarMaterial', 'fork', 'brakes'];
    for (const key of requiredCommon) {
        const v = body[key];
        if (v === undefined || v === null || String(v).trim() === '') {
            const hint = COMMON_LABELS[key] || key;
            return `Оберіть або вкажіть: ${hint}`;
        }
    }
    if (body.bikeType === 'electric') {
        if (!body.motorPower || String(body.motorPower).trim() === '') {
            return 'Для електровелосипеда оберіть потужність двигуна';
        }
        if (!body.battery || String(body.battery).trim() === '') {
            return 'Для електровелосипеда оберіть батарею';
        }
    }
    if (body.bikeType !== 'electric' && body.bikeType !== 'regular') {
        return 'Некоректний тип велосипеда';
    }
    return null;
}

// Director
class Director {
    // Один і той самий метод для створення замовлення (класичні билдери)
    constructBike(builder) {
        builder.reset();
        builder.buildFrame();
        builder.buildMotor();
        if (typeof builder.buildExtras === 'function') {
            builder.buildExtras();
        }
        return builder.getResult();
    }

    constructFromConfigurator(form) {
        const builder = new ConfiguratorBuilder(form);
        builder.reset();
        builder.buildFrame();
        builder.buildMotor();
        builder.buildExtras();
        return builder.getResult();
    }
}

module.exports = {
    Bike,
    Builder,
    RegularBikeBuilder,
    EBikeBuilder,
    ConfiguratorBuilder,
    Director,
    validateConfiguratorForm,
};