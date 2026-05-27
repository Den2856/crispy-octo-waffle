export const platformServiceSeeds = [
    {
        slug: "premium-daily-rental",
        category: "rental",
        sortOrder: 1,
        isPublished: true,
        isFeatured: true,
        title: {
            ru: "Премиальная аренда на день",
            en: "Premium daily rental",
        },
        excerpt: {
            ru: "Автомобиль бизнес-, luxury- или performance-класса для короткой поездки, встречи или выходного дня.",
            en: "Business, luxury, or performance class vehicles for a short trip, meeting, or weekend.",
        },
        description: [
            {
                ru: "Подберите автомобиль под задачу: спокойный представительский седан, премиальный кроссовер или эмоциональную спортивную модель.",
                en: "Choose a vehicle for the scenario: an executive sedan, premium SUV, or emotional sports model.",
            },
            {
                ru: "Команда Luxerra подготовит автомобиль, согласует место подачи и заранее проверит доступность по календарю.",
                en: "The Luxerra team prepares the vehicle, confirms the delivery location, and checks calendar availability in advance.",
            },
        ],
        image: "/hero.png",
        imageAlt: {
            ru: "Премиальный автомобиль Luxerra",
            en: "Luxerra premium vehicle",
        },
        iconKey: "car",
        benefits: [
            {
                ru: "Подача по Москве и ближайшей области",
                en: "Delivery across Moscow and the nearest region",
            },
            {
                ru: "Прозрачная стоимость по датам аренды",
                en: "Transparent pricing by rental dates",
            },
            {
                ru: "Проверка доступности перед подтверждением",
                en: "Availability check before confirmation",
            },
        ],
        priceFromUsd: 290,
        leadTimeHours: 2,
        relatedVehicleSlugs: ["bmw-i7-edrive50", "bmw-840i-gran-coupe", "bmw-x5-xdrive50e"],
        ctaLabel: {
            ru: "Выбрать автомобиль",
            en: "Choose a vehicle",
        },
    },
    {
        slug: "private-chauffeur",
        category: "chauffeur",
        sortOrder: 2,
        isPublished: true,
        isFeatured: true,
        title: {
            ru: "Персональный водитель",
            en: "Private chauffeur",
        },
        excerpt: {
            ru: "Водитель Luxerra для трансферов, деловых маршрутов и поездок по городу без лишней нагрузки.",
            en: "A Luxerra driver for transfers, business routes, and city trips without extra friction.",
        },
        description: [
            {
                ru: "Услуга подходит для деловых дней, мероприятий и гостей города, когда важны пунктуальность, спокойствие и статус.",
                en: "The service suits business days, events, and city guests when punctuality, calm, and status matter.",
            },
            {
                ru: "Маршрут можно согласовать заранее или корректировать по ходу поездки через менеджера.",
                en: "The route can be agreed in advance or adjusted during the trip through a manager.",
            },
        ],
        image: "/benefits/4.png",
        imageAlt: {
            ru: "Персональный водитель Luxerra",
            en: "Luxerra private chauffeur",
        },
        iconKey: "user-round",
        benefits: [
            {
                ru: "Минимальный заказ от 4 часов",
                en: "Minimum booking from 4 hours",
            },
            {
                ru: "Возможность нескольких остановок",
                en: "Multiple stops available",
            },
            {
                ru: "Подходит для VIP-гостей и делегаций",
                en: "Suitable for VIP guests and delegations",
            },
        ],
        priceFromUsd: 210,
        leadTimeHours: 4,
        relatedVehicleSlugs: ["bmw-i7-edrive50", "bmw-m850i-xdrive-gran-coupe"],
        ctaLabel: {
            ru: "Заказать водителя",
            en: "Book chauffeur",
        },
    },
    {
        slug: "airport-transfer",
        category: "transfer",
        sortOrder: 3,
        isPublished: true,
        isFeatured: true,
        title: {
            ru: "Трансфер из аэропорта",
            en: "Airport transfer",
        },
        excerpt: {
            ru: "Встреча в аэропорту, передача автомобиля или поездка с водителем от терминала до нужной точки.",
            en: "Airport meet and greet, vehicle handoff, or chauffeur ride from the terminal to the destination.",
        },
        description: [
            {
                ru: "Менеджер отслеживает рейс, согласует точку встречи и помогает начать поездку без ожидания на парковке.",
                en: "A manager tracks the flight, confirms the meeting point, and helps start the trip without parking delays.",
            },
            {
                ru: "Для бизнес-авиации доступна подача к Внуково-3 с расширенным временным коридором.",
                en: "For business aviation, Vnukovo-3 delivery is available with an extended time window.",
            },
        ],
        image: "/benefits/3.png",
        imageAlt: {
            ru: "Аэропортовый трансфер Luxerra",
            en: "Luxerra airport transfer",
        },
        iconKey: "plane",
        benefits: [
            {
                ru: "Встреча в зоне прилёта",
                en: "Arrivals hall meeting",
            },
            {
                ru: "Поддержка при задержке рейса",
                en: "Support if the flight is delayed",
            },
            {
                ru: "Доступно для Внуково-3",
                en: "Available for Vnukovo-3",
            },
        ],
        priceFromUsd: 160,
        leadTimeHours: 3,
        relatedVehicleSlugs: ["bmw-i7-edrive50", "bmw-x5-xdrive50e"],
        ctaLabel: {
            ru: "Запланировать трансфер",
            en: "Plan transfer",
        },
    },
    {
        slug: "wedding-and-event-cars",
        category: "event",
        sortOrder: 4,
        isPublished: true,
        isFeatured: false,
        title: {
            ru: "Автомобили для свадеб и событий",
            en: "Wedding and event cars",
        },
        excerpt: {
            ru: "Премиальные автомобили для свадеб, фотосессий, презентаций и частных мероприятий.",
            en: "Premium vehicles for weddings, photoshoots, launches, and private events.",
        },
        description: [
            {
                ru: "Мы заранее согласуем тайминг, точки подачи, допустимый декор и формат сопровождения.",
                en: "We align timing, delivery points, approved decor, and support format in advance.",
            },
            {
                ru: "Для сложных событий можно собрать несколько автомобилей в едином стиле.",
                en: "For complex events, several vehicles can be arranged in one visual style.",
            },
        ],
        image: "/ctaSection.png",
        imageAlt: {
            ru: "Автомобиль Luxerra для события",
            en: "Luxerra event vehicle",
        },
        iconKey: "calendar-heart",
        benefits: [
            {
                ru: "Согласование свадебного декора",
                en: "Wedding decor coordination",
            },
            {
                ru: "Подача по расписанию мероприятия",
                en: "Delivery by event schedule",
            },
            {
                ru: "Подбор пары или колонны автомобилей",
                en: "Pair or convoy vehicle selection",
            },
        ],
        priceFromUsd: 390,
        leadTimeHours: 24,
        relatedVehicleSlugs: ["bmw-z4-m40i", "bmw-m850i-xdrive-gran-coupe"],
        ctaLabel: {
            ru: "Подобрать авто для события",
            en: "Choose event car",
        },
    },
    {
        slug: "corporate-fleet-access",
        category: "corporate",
        sortOrder: 5,
        isPublished: true,
        isFeatured: false,
        title: {
            ru: "Корпоративный доступ к автопарку",
            en: "Corporate fleet access",
        },
        excerpt: {
            ru: "Единый процесс аренды для компании: сотрудники, гости, партнёры, встречи и регулярные поездки.",
            en: "One rental process for a company: employees, guests, partners, meetings, and recurring trips.",
        },
        description: [
            {
                ru: "Корпоративный формат помогает контролировать заявки, классы автомобилей, бюджеты и историю поездок.",
                en: "The corporate format helps control requests, vehicle classes, budgets, and trip history.",
            },
            {
                ru: "На стороне платформы это хорошо ложится в отдельную страницу с условиями, преимуществами и формой заявки.",
                en: "On the platform side, this fits a dedicated page with terms, benefits, and a request form.",
            },
        ],
        image: "/howToRent.png",
        imageAlt: {
            ru: "Корпоративная аренда Luxerra",
            en: "Luxerra corporate rental",
        },
        iconKey: "briefcase",
        benefits: [
            {
                ru: "Единый контакт для заявок",
                en: "Single request contact",
            },
            {
                ru: "Отчётность по поездкам",
                en: "Trip reporting",
            },
            {
                ru: "Приоритетная подготовка авто",
                en: "Priority vehicle preparation",
            },
        ],
        priceFromUsd: 0,
        leadTimeHours: 24,
        relatedVehicleSlugs: ["bmw-i7-edrive50", "bmw-xm-label"],
        ctaLabel: {
            ru: "Обсудить корпоративные условия",
            en: "Discuss corporate terms",
        },
    },
];
