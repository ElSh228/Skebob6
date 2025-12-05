// Конструктор калькулятора
function ServiceCalculator() {
    // Данные о услугах
    this.services = {
        basic: {
            name: "Базовая услуга",
            basePrice: 500,
            hasOptions: false,
            hasProperties: false
        },
        standard: {
            name: "Стандартная услуга",
            basePrice: 800,
            hasOptions: true,
            hasProperties: false,
            options: [
                { id: "option1", name: "Базовый пакет", price: 0 },
                { id: "option2", name: "Расширенный пакет", price: 200 },
                { id: "option3", name: "Максимальный пакет", price: 400 }
            ]
        },
        premium: {
            name: "Премиум услуга",
            basePrice: 1200,
            hasOptions: false,
            hasProperties: true,
            properties: [
                { id: "property1", name: "Приоритетное обслуживание", price: 100 }
            ]
        }
    };
    
    // DOM элементы
    this.quantityInput = null;
    this.serviceTypeGroup = null;
    this.optionsContainer = null;
    this.optionsSelect = null;
    this.propertyContainer = null;
    this.checkboxGroup = null;
    this.totalPriceElement = null;
    this.priceDetailsElement = null;
    
    // Текущий выбранный тип услуги
    this.selectedService = 'basic';
    
    // Инициализация калькулятора
    this.init = function() {
        this.cacheDOM();
        this.bindEvents();
        this.createServiceTypeRadios();
        this.updateInterface();
        this.calculatePrice();
    };
    
    // Кэширование DOM элементов
    this.cacheDOM = function() {
        this.quantityInput = document.getElementById('quantity');
        this.serviceTypeGroup = document.getElementById('service-type-group');
        this.optionsContainer = document.getElementById('options-container');
        this.optionsSelect = document.getElementById('options');
        this.propertyContainer = document.getElementById('property-container');
        this.checkboxGroup = document.getElementById('checkbox-group');
        this.totalPriceElement = document.getElementById('total-price');
        this.priceDetailsElement = document.getElementById('price-details');
    };
    
    // Создание радиокнопок для выбора типа услуги
    this.createServiceTypeRadios = function() {
        this.serviceTypeGroup.innerHTML = '';
        
        for (const serviceKey in this.services) {
            const service = this.services[serviceKey];
            
            const radioOption = document.createElement('div');
            radioOption.className = 'radio-option';
            
            const radioInput = document.createElement('input');
            radioInput.type = 'radio';
            radioInput.id = serviceKey;
            radioInput.name = 'serviceType';
            radioInput.value = serviceKey;
            radioInput.checked = (serviceKey === this.selectedService);
            
            const radioLabel = document.createElement('label');
            radioLabel.htmlFor = serviceKey;
            radioLabel.className = 'radio-label';
            radioLabel.textContent = `${service.name} (${service.basePrice} руб.)`;
            
            radioOption.appendChild(radioInput);
            radioOption.appendChild(radioLabel);
            this.serviceTypeGroup.appendChild(radioOption);
        }
    };
    
    // Создание опций для выпадающего списка
    this.createOptions = function() {
        this.optionsSelect.innerHTML = '';
        
        const service = this.services[this.selectedService];
        
        if (service.hasOptions) {
            service.options.forEach(option => {
                const optionElement = document.createElement('option');
                optionElement.value = option.id;
                optionElement.textContent = `${option.name} ${option.price > 0 ? `(+${option.price} руб.)` : ''}`;
                optionElement.dataset.price = option.price;
                this.optionsSelect.appendChild(optionElement);
            });
        }
    };
    
    // Создание чекбоксов для свойств
    this.createProperties = function() {
        this.checkboxGroup.innerHTML = '';
        
        const service = this.services[this.selectedService];
        
        if (service.hasProperties) {
            service.properties.forEach(property => {
                const checkboxOption = document.createElement('div');
                checkboxOption.className = 'checkbox-option';
                
                const checkboxInput = document.createElement('input');
                checkboxInput.type = 'checkbox';
                checkboxInput.id = property.id;
                checkboxInput.name = property.id;
                checkboxInput.value = property.price;
                
                const checkboxLabel = document.createElement('label');
                checkboxLabel.htmlFor = property.id;
                checkboxLabel.className = 'checkbox-label';
                checkboxLabel.textContent = `${property.name} (+${property.price} руб.)`;
                
                checkboxOption.appendChild(checkboxInput);
                checkboxOption.appendChild(checkboxLabel);
                this.checkboxGroup.appendChild(checkboxOption);
            });
        }
    };
    
    // Обновление интерфейса в зависимости от выбранного типа услуги
    this.updateInterface = function() {
        const service = this.services[this.selectedService];
        
        // Показываем/скрываем контейнер опций
        if (service.hasOptions) {
            this.optionsContainer.classList.remove('hidden');
            this.createOptions();
        } else {
            this.optionsContainer.classList.add('hidden');
        }
        
        // Показываем/скрываем контейнер свойств
        if (service.hasProperties) {
            this.propertyContainer.classList.remove('hidden');
            this.createProperties();
        } else {
            this.propertyContainer.classList.add('hidden');
        }
    };
    
    // Получение количества
    this.getQuantity = function() {
        const quantity = parseInt(this.quantityInput.value);
        return isNaN(quantity) || quantity < 1 ? 1 : quantity;
    };
    
    // Получение стоимости опции
    this.getOptionPrice = function() {
        if (this.optionsContainer.classList.contains('hidden')) {
            return 0;
        }
        
        const selectedOption = this.optionsSelect.options[this.optionsSelect.selectedIndex];
        return parseInt(selectedOption.dataset.price) || 0;
    };
    
    // Получение стоимости свойств
    this.getPropertyPrice = function() {
        if (this.propertyContainer.classList.contains('hidden')) {
            return 0;
        }
        
        let totalPropertyPrice = 0;
        const checkboxes = this.checkboxGroup.querySelectorAll('input[type="checkbox"]');
        
        checkboxes.forEach(checkbox => {
            if (checkbox.checked) {
                totalPropertyPrice += parseInt(checkbox.value) || 0;
            }
        });
        
        return totalPropertyPrice;
    };
    
    // Расчет стоимости
    this.calculatePrice = function() {
        const service = this.services[this.selectedService];
        const quantity = this.getQuantity();
        const basePrice = service.basePrice;
        const optionPrice = this.getOptionPrice();
        const propertyPrice = this.getPropertyPrice();
        
        // Общая стоимость
        const totalPrice = (basePrice + optionPrice + propertyPrice) * quantity;
        
        // Формирование деталей расчета
        let details = `${quantity} × ${basePrice} руб.`;
        
        if (optionPrice > 0) {
            details += ` + ${optionPrice} руб. (опция)`;
        }
        
        if (propertyPrice > 0) {
            details += ` + ${propertyPrice} руб. (свойство)`;
        }
        
        if (quantity > 1) {
            details += ` = ${totalPrice} руб.`;
        }
        
        // Обновление отображения
        this.totalPriceElement.textContent = `${totalPrice} руб.`;
        this.priceDetailsElement.textContent = details;
    };
    
    // Привязка событий
    this.bindEvents = function() {
        // Событие изменения количества
        this.quantityInput.addEventListener('input', () => {
            if (parseInt(this.quantityInput.value) < 1) {
                this.quantityInput.value = 1;
            }
            this.calculatePrice();
        });
        
        // Событие изменения типа услуги (делегирование)
        this.serviceTypeGroup.addEventListener('change', (e) => {
            if (e.target.type === 'radio') {
                this.selectedService = e.target.value;
                this.updateInterface();
                this.calculatePrice();
            }
        });
        
        // Событие изменения опции
        this.optionsSelect.addEventListener('change', () => {
            this.calculatePrice();
        });
        
        // Событие изменения свойств (делегирование)
        this.propertyContainer.addEventListener('change', (e) => {
            if (e.target.type === 'checkbox') {
                this.calculatePrice();
            }
        });
    };
}

// Инициализация калькулятора при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    const calculator = new ServiceCalculator();
    calculator.init();
});