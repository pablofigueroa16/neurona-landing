/**
 * Neurona Global - Main Application JavaScript
 * 
 * Este archivo contiene toda la funcionalidad principal del sitio web,
 * incluyendo el sistema de cambio de idioma español-inglés, animaciones,
 * chatbot y más.
 * 
 * @version 1.0.0
 */

const NeuronaApp = {
    /**
     * Configuración global de la aplicación
     */
    config: {
        defaultLang: 'es',
        supportedLangs: ['es', 'en'],
        currentLang: null
    },

    /**
     * Inicializa la aplicación
     */
    init: function() {
        this.initLanguageSwitcher();
        
        this.initScrollEffects();
        this.initMobileMenu();
        this.initChatbot();
        this.initParticles();
        this.initServiceButtons();
        this.initStatCounters();
        
        console.log('NeuronaApp inicializado con idioma:', this.config.currentLang);
    },

    /**
     * Detecta el idioma del navegador del usuario con soporte mejorado
     */
    detectBrowserLanguage: function() {
        const userLangs = navigator.languages || [navigator.language || navigator.userLanguage || 'en'];
        
        const langMap = {
            'es': 'es', 'es-ES': 'es', 'es-MX': 'es', 'es-AR': 'es', 'es-CO': 'es', 'es-CL': 'es',
            'es-PE': 'es', 'es-VE': 'es', 'es-EC': 'es', 'es-GT': 'es', 'es-CU': 'es', 'es-BO': 'es',
            'es-DO': 'es', 'es-HN': 'es', 'es-PY': 'es', 'es-SV': 'es', 'es-NI': 'es', 'es-CR': 'es',
            'es-PA': 'es', 'es-UY': 'es', 'es-PR': 'es',
            'en': 'en', 'en-US': 'en', 'en-GB': 'en', 'en-AU': 'en', 'en-CA': 'en', 'en-NZ': 'en',
            'en-IE': 'en', 'en-ZA': 'en', 'en-IN': 'en', 'en-SG': 'en'
        };
        
        for (let userLang of userLangs) {
            const normalizedLang = langMap[userLang] || langMap[userLang.split('-')[0]];
            if (normalizedLang && this.config.supportedLangs.includes(normalizedLang)) {
                return normalizedLang;
            }
        }
        
        return this.config.defaultLang;
    },

    /**
     * Inicializa el selector de idioma
     */
    initLanguageSwitcher: function() {
        const langToggle = document.getElementById('language-toggle');
        const langDropdown = document.getElementById('language-dropdown');
        const langOptions = document.querySelectorAll('.lang-option');
        const mobileLangOptions = document.querySelectorAll('.mobile-lang-option');

        if (!langToggle || !langDropdown || !langOptions.length) {
            console.warn('No se encontraron los elementos del selector de idioma');
            return;
        }

        const savedLang = localStorage.getItem('neuronalang');
        const defaultLang = savedLang || this.detectBrowserLanguage();
        
        this.config.currentLang = defaultLang;
        
        this.updateLanguageUI(defaultLang);
        
        langToggle.addEventListener('click', () => {
            langDropdown.classList.toggle('active');
        });
        
        document.addEventListener('click', (e) => {
            if (!langToggle.contains(e.target) && !langDropdown.contains(e.target)) {
                langDropdown.classList.remove('active');
            }
        });
        
        langOptions.forEach(option => {
            option.addEventListener('click', () => {
                const lang = option.getAttribute('data-lang');
                if (lang !== this.config.currentLang) {
                    this.changeLanguage(lang);
                }
                langDropdown.classList.remove('active');
            });
        });
        
        mobileLangOptions.forEach(option => {
            option.addEventListener('click', () => {
                const lang = option.getAttribute('data-lang');
                if (lang !== this.config.currentLang) {
                    this.changeLanguage(lang);
                    
                    const mobileMenu = document.getElementById('mobile-menu');
                    const menuToggle = document.getElementById('menu-toggle');
                    if (mobileMenu && menuToggle) {
                        mobileMenu.classList.remove('active');
                        menuToggle.classList.remove('active');
                        document.body.style.overflow = '';
                    }
                }
            });
        });
        
        // Traducir la página inicialmente
        this.translatePage(this.config.currentLang);
    },

    /**
     * Actualiza todos los elementos de UI relacionados con el idioma
     * @param {string} lang - Código del idioma (es, en)
     */
    updateLanguageUI: function(lang) {
        document.documentElement.setAttribute('data-lang', lang);
        document.documentElement.setAttribute('lang', lang);
        
        const currentLangEl = document.querySelector('.current-lang');
        if (currentLangEl) {
            currentLangEl.textContent = lang.toUpperCase();
        }
        
        document.querySelectorAll('.lang-option').forEach(option => {
            if (option.getAttribute('data-lang') === lang) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
        
        document.querySelectorAll('.mobile-lang-option').forEach(option => {
            if (option.getAttribute('data-lang') === lang) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
    },

    /**
     * Cambia el idioma de la página
     * @param {string} lang - Código del idioma (es, en)
     */
    changeLanguage: function(lang) {
        if (!this.translations[lang]) {
            console.error('Idioma no soportado:', lang);
            return;
        }
        
        this.config.currentLang = lang;
        
        localStorage.setItem('neuronalang', lang);
        
        document.documentElement.setAttribute('data-lang', lang);
        document.documentElement.setAttribute('lang', lang);
        
        this.translatePage(lang);
        
        this.updateLanguageUI(lang);
        
        if (window.codeGPTWidget && typeof window.codeGPTWidget.setLanguage === 'function') {
            window.codeGPTWidget.setLanguage(lang);
        }
        
        console.log('Idioma cambiado a:', lang);
    },

    /**
     * Traduce todos los elementos de la página
     * @param {string} lang - Código del idioma (es, en)
     */
    translatePage: function(lang) {
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = this.getTranslation(key, lang);
            
            if (translation) {
                element.textContent = translation;
            } else {
                console.warn(`No se encontró traducción para: ${key} en idioma: ${lang}`);
            }
        });
        
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            const translation = this.getTranslation(key, lang);
            
            if (translation) {
                element.placeholder = translation;
            }
        });
        
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            const translation = this.getTranslation(key, lang);
            
            if (translation) {
                element.title = translation;
            }
        });
        
        document.querySelectorAll('[data-i18n-alt]').forEach(element => {
            const key = element.getAttribute('data-i18n-alt');
            const translation = this.getTranslation(key, lang);
            
            if (translation) {
                element.alt = translation;
            }
        });
    },

    /**
     * Obtiene la traducción para una clave dada
     * @param {string} key - Clave de traducción (formato: section.key)
     * @param {string} lang - Código del idioma (es, en)
     * @returns {string|null} - Texto traducido o null si no existe
     */
    getTranslation: function(key, lang) {
        const translations = this.translations[lang];
        
        if (!translations) {
            return null;
        }
        
        const keyParts = key.split('.');
        let translation = translations;
        
        for (const part of keyParts) {
            if (translation[part] !== undefined) {
                translation = translation[part];
            } else {
                return null;
            }
        }
        
        return translation;
    },

    initScrollEffects: function() {
        const header = document.getElementById('main-header');
        
        if (header) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 50) {
                    header.classList.add('scrolled');
                } else {
                    header.classList.remove('scrolled');
                }
            });
            
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            }
        }
        
        const self = this;
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;
                
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    e.preventDefault();
                    
                    self.performSmoothTransition(targetSection);
                }
            });
        });
    },

    /**
     * Realiza una transición suave mejorada a una sección específica
     * @param {Element} targetSection - Elemento de la sección destino
     */
    performSmoothTransition: function(targetSection) {
        document.body.classList.add('transitioning');
        
        const headerHeight = document.querySelector('header')?.offsetHeight || 0;
        const targetPosition = targetSection.getBoundingClientRect().top + window.pageYOffset;
        const finalPosition = targetPosition - headerHeight - 30;
        
        const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
        
        // Configuración de la animación
        const startPosition = window.pageYOffset;
        const distance = finalPosition - startPosition;
        const duration = Math.min(1200, Math.max(600, Math.abs(distance) * 0.8)); // Duración adaptativa
        const startTime = performance.now();
        
        // Función de animación
        const animateScroll = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = easeOutCubic(progress);
            
            const currentPosition = startPosition + (distance * easedProgress);
            window.scrollTo(0, currentPosition);
            
            if (progress < 1) {
                requestAnimationFrame(animateScroll);
            } else {
                // Animación completada
                this.onTransitionComplete(targetSection);
            }
        };
        
        // Iniciar animación
        requestAnimationFrame(animateScroll);
    },

    /**
     * Se ejecuta cuando la transición de scroll se completa
     * @param {Element} targetSection - Elemento de la sección destino
     */
    onTransitionComplete: function(targetSection) {
        document.body.classList.remove('transitioning');
        
        // Efectos visuales al llegar a la sección eliminados según solicitud del usuario
        // Mantener solo la actualización del estado de navegación activa
        this.updateActiveNavigation(targetSection);
    },

    /**
     * Actualiza el estado de navegación activa
     * @param {Element} targetSection - Elemento de la sección destino
     */
    updateActiveNavigation: function(targetSection) {
        // Remover clase activa de todos los enlaces de navegación
        document.querySelectorAll('.nav-menu a, .mobile-nav a').forEach(link => {
            link.classList.remove('active');
        });
        
        // Añadir clase activa al enlace correspondiente
        const sectionId = targetSection.getAttribute('id');
        if (sectionId) {
            document.querySelectorAll(`a[href="#${sectionId}"]`).forEach(link => {
                link.classList.add('active');
            });
        }
    },

    /**
     * Inicializa el menú móvil
     */
    initMobileMenu: function() {
        const menuToggle = document.getElementById('menu-toggle');
        const mobileMenu = document.getElementById('mobile-menu');
        const closeButton = document.getElementById('close-mobile-menu');
        
        if (menuToggle && mobileMenu) {
            // Abrir menú al hacer clic en el botón hamburguesa
            menuToggle.addEventListener('click', () => {
                mobileMenu.classList.toggle('active');
                menuToggle.classList.toggle('active');
                
                // Bloquear/desbloquear scroll del body
                if (mobileMenu.classList.contains('active')) {
                    document.body.style.overflow = 'hidden';
                } else {
                    document.body.style.overflow = '';
                }
            });
            
            // Cerrar menú al hacer clic en el botón de cierre
            if (closeButton) {
                closeButton.addEventListener('click', () => {
                    mobileMenu.classList.remove('active');
                    menuToggle.classList.remove('active');
                    document.body.style.overflow = '';
                });
            }
            
            // Cerrar menú al hacer clic en un enlace
            mobileMenu.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', () => {
                    mobileMenu.classList.remove('active');
                    menuToggle.classList.remove('active');
                    document.body.style.overflow = '';
                });
            });
            
            // Cerrar menú al hacer clic fuera del modal
            document.addEventListener('click', (event) => {
                // Verificar si el menú está activo y si el clic fue fuera del menú y del botón de toggle
                if (mobileMenu.classList.contains('active') && 
                    !mobileMenu.contains(event.target) && 
                    !menuToggle.contains(event.target)) {
                    mobileMenu.classList.remove('active');
                    menuToggle.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        }
    },

    /**
     * Inicializa el chatbot
     */
    initChatbot: function() {
        const chatbotToggle = document.getElementById('chatbot-toggle');
        const chatbotContainer = document.getElementById('chatbot-container');
        const closeChat = document.getElementById('close-chat');
        
        if (chatbotToggle && chatbotContainer && closeChat) {
            // Abrir chatbot
            chatbotToggle.addEventListener('click', () => {
                chatbotContainer.classList.add('open');
                chatbotToggle.classList.add('hidden');
            });
            
            // Cerrar chatbot
            closeChat.addEventListener('click', () => {
                chatbotContainer.classList.remove('open');
                chatbotToggle.classList.remove('hidden');
            });
            
            // Gestionar envío de mensajes
            const userInput = document.getElementById('user-input');
            const sendMessage = document.getElementById('send-message');
            const chatbotMessages = document.getElementById('chatbot-messages');
            
            if (userInput && sendMessage && chatbotMessages) {
                const sendUserMessage = () => {
                    const message = userInput.value.trim();
                    if (!message) return;
                    
                    // Añadir mensaje del usuario
                    const userMessageEl = document.createElement('div');
                    userMessageEl.className = 'message user';
                    userMessageEl.innerHTML = `
                        <div class="message-content">
                            <p>${message}</p>
                        </div>
                    `;
                    chatbotMessages.appendChild(userMessageEl);
                    
                    // Limpiar input
                    userInput.value = '';
                    
                    // Scroll al final
                    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
                    
                    // Simular respuesta del bot
                    setTimeout(() => {
                        // Obtener respuesta según el idioma actual
                        let response;
                        if (this.config.currentLang === 'es') {
                            response = "Gracias por tu mensaje. Un miembro de nuestro equipo se pondrá en contacto contigo pronto.";
                        } else {
                            response = "Thank you for your message. A member of our team will get in touch with you soon.";
                        }
                        
                        // Añadir mensaje del bot
                        const botMessageEl = document.createElement('div');
                        botMessageEl.className = 'message bot';
                        botMessageEl.innerHTML = `
                            <div class="message-avatar">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2Z" stroke="#4CB5FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                    <path d="M6 12H18M6 12C6 9 7.5 6 12 6C16.5 6 18 9 18 12M6 12C6 15 7.5 18 12 18C16.5 18 18 15 18 12" stroke="#4CB5FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                </svg>
                            </div>
                            <div class="message-content">
                                <p>${response}</p>
                            </div>
                        `;
                        chatbotMessages.appendChild(botMessageEl);
                        
                        // Scroll al final
                        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
                    }, 1000);
                };
                
                // Enviar mensaje con botón
                sendMessage.addEventListener('click', sendUserMessage);
                
                // Enviar mensaje con Enter
                userInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        sendUserMessage();
                    }
                });
                
                // Manejar opciones rápidas
                const chatbotOptions = document.getElementById('chatbot-options');
                if (chatbotOptions) {
                    chatbotOptions.querySelectorAll('.option-btn').forEach(button => {
                        button.addEventListener('click', function() {
                            const option = this.getAttribute('data-option');
                            let message = '';
                            
                            // Obtener mensaje según la opción y el idioma
                            if (NeuronaApp.config.currentLang === 'es') {
                                switch (option) {
                                    case 'servicios': message = 'Me gustaría conocer más sobre sus servicios'; break;
                                    case 'cotizacion': message = 'Necesito una cotización para un proyecto'; break;
                                    case 'reunion': message = 'Quiero agendar una reunión con el equipo'; break;
                                    case 'contacto': message = 'Necesito información de contacto'; break;
                                }
                            } else {
                                switch (option) {
                                    case 'servicios': message = 'I would like to know more about your services'; break;
                                    case 'cotizacion': message = 'I need a quote for a project'; break;
                                    case 'reunion': message = 'I want to schedule a meeting with the team'; break;
                                    case 'contacto': message = 'I need contact information'; break;
                                }
                            }
                            
                            if (message) {
                                userInput.value = message;
                                sendUserMessage();
                            }
                        });
                    });
                }
            }
        }
    },

    /**
     * Inicializa el generador de partículas para efectos visuales
     */
    initParticles: function() {
        // Generar partículas para el robot
        const particlesContainer = document.querySelector('.particles');
        if (particlesContainer) {
            // Limpiar partículas existentes
            particlesContainer.innerHTML = '';
            
            // Crear nuevas partículas
            for (let i = 0; i < 10; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                particle.style.left = Math.random() * 100 + '%';
                particle.style.top = Math.random() * 100 + '%';
                particle.style.width = (Math.random() * 3 + 2) + 'px';
                particle.style.height = particle.style.width;
                particle.style.opacity = Math.random() * 0.5 + 0.3;
                particle.style.animationDuration = (Math.random() * 8 + 8) + 's';
                particle.style.animationDelay = (Math.random() * 5) + 's';
                particlesContainer.appendChild(particle);
            }
        }
        
        // Generar líneas de datos
        const dataLinesContainer = document.querySelector('.data-lines');
        if (dataLinesContainer) {
            // Limpiar líneas existentes
            dataLinesContainer.innerHTML = '';
            
            // Crear nuevas líneas
            for (let i = 0; i < 5; i++) {
                const dataLine = document.createElement('div');
                dataLine.className = 'data-line';
                dataLine.style.left = (40 + Math.random() * 20) + '%';
                dataLine.style.top = (20 + Math.random() * 40) + '%';
                dataLine.style.height = (40 + Math.random() * 40) + 'px';
                dataLine.style.animationDuration = (1 + Math.random() * 2) + 's';
                dataLine.style.animationDelay = (Math.random() * 2) + 's';
                dataLinesContainer.appendChild(dataLine);
            }
        }
    },

    /**
     * Inicializa los botones de servicios
     */
    initServiceButtons: function() {
        document.querySelectorAll('.service-chat-btn').forEach(button => {
            button.addEventListener('click', function(e) {
                e.preventDefault();
                
                const serviceType = this.getAttribute('data-service');
                let question;
                
                // Preparar pregunta según idioma
                if (NeuronaApp.config.currentLang === 'es') {
                    question = `Me gustaría saber más sobre vuestro servicio de ${serviceType}`;
                } else {
                    question = `I would like to know more about your ${serviceType} service`;
                }
                
                // Intentar abrir el chatbot
                const chatbotContainer = document.getElementById('chatbot-container');
                const chatbotToggle = document.getElementById('chatbot-toggle');
                const userInput = document.getElementById('user-input');
                const sendMessage = document.getElementById('send-message');
                
                if (chatbotContainer && chatbotToggle && userInput && sendMessage) {
                    // Mostrar chatbot
                    chatbotContainer.classList.add('open');
                    chatbotToggle.classList.add('hidden');
                    
                    // Establecer y enviar mensaje después de un breve retraso
                    setTimeout(() => {
                        userInput.value = question;
                        sendMessage.click();
                    }, 500);
                }
            });
        });
    },

    /**
     * Inicializa los contadores de estadísticas
     */
    initStatCounters: function() {
        const statNumbers = document.querySelectorAll('.stat-number');
        if (!statNumbers.length) return;
        
        let animated = false;
        
        const animateStats = () => {
            if (animated) return;
            
            statNumbers.forEach(stat => {
                const targetValue = parseInt(stat.getAttribute('data-value')) || 0;
                const duration = 1500;
                const startTime = performance.now();
                const startValue = 0;
                
                const updateCounter = (currentTime) => {
                    const elapsedTime = currentTime - startTime;
                    const progress = Math.min(elapsedTime / duration, 1);
                    
                    // Función de easing para hacer la animación más natural
                    const easeOut = t => 1 - Math.pow(1 - t, 2);
                    const easedProgress = easeOut(progress);
                    
                    const currentValue = Math.floor(startValue + (targetValue - startValue) * easedProgress);
                    
                    stat.textContent = `${currentValue}+`;
                    
                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    }
                };
                
                requestAnimationFrame(updateCounter);
            });
            
            animated = true;
        };
        
        // Usar Intersection Observer para activar animación cuando sea visible
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateStats();
                        observer.disconnect();
                    }
                });
            }, { threshold: 0.2 });
            
            // Observar contenedor de estadísticas
            const statsContainer = document.querySelector('.stats');
            if (statsContainer) {
                observer.observe(statsContainer);
            }
        } else {
            // Fallback para navegadores que no soportan IntersectionObserver
            window.addEventListener('scroll', () => {
                const statsContainer = document.querySelector('.stats');
                if (!statsContainer) return;
                
                const rect = statsContainer.getBoundingClientRect();
                if (rect.top <= window.innerHeight && rect.bottom >= 0) {
                    animateStats();
                }
            });
        }
    },

    /**
     * Diccionario de traducciones
     */
    translations: {
        es: {
            menu: {
                services: "Servicios",
                projects: "Proyectos",
                clients: "Clientes",
                about: "Nosotros",
                contact: "Contacto"
            },
            hero: {
                title1: "Soluciones Tecnológicas",
                title2: "Inteligentes",
                description: "Transformamos ideas en soluciones tecnológicas de vanguardia. Desarrollo de software, inteligencia artificial y blockchain para impulsar tu negocio.",
                cta1: "Hablar con un experto",
                cta2: "Ver servicios"
            },
            services: {
                title1: "Nuestros",
                title2: "Servicios",
                description0: "Ofrecemos soluciones tecnológicas avanzadas para impulsar la transformación digital de tu empresa",
                chatButton: "Consultar sobre este servicio",
                service1: {
                    title: "Desarrollo de Software",
                    description: "Creamos aplicaciones personalizadas que se adaptan perfectamente a las necesidades específicas de tu negocio."
                },
                service2: {
                    title: "Consultoría Estrategica",
                    description: "Asesoramos en la implementación de soluciones tecnológicas que optimizan procesos y aumentan la productividad."
                },
                service3: {
                    title: "Inteligencia Artificial",
                    description: "Implementamos soluciones basadas en IA para automatizar procesos y obtener insights valiosos de tus datos."
                },
                service4: {
                    title: "Ciberseguridad",
                    description: "Protegemos tu infraestructura digital con soluciones avanzadas contra amenazas y vulnerabilidades."
                },
                service5: {
                    title: "Transformación Digital",
                    description: "Guiamos a tu empresa en el proceso de adopción de tecnologías digitales para mejorar su competitividad."
                },
                service6: {
                    title: "Análisis de Datos",
                    description: "Convertimos tus datos en información accionable para tomar decisiones estratégicas basadas en evidencia."
                },
                service7: {
                    title: "Desarrollo de Productos Digitales",
                    description: "Creamos Productos Digitales Inteligentes que se adaptan a las necesidades específicas de tu negocio."
                }
            },
            projects: {
                title1: "Nuestros",
                title2: "Proyectos",
                description: "Conoce algunos de los proyectos más destacados que hemos desarrollado para nuestros clientes.",
                project1: {
                    category: "IA & Machine Learning",
                    title: "HOWE App",
                    description: "Entorno de aprendizaje virtual para niños, integrado con IA, para identificar emociones y detectar patrones de comportamientos conectandolos con especialistas de salud mental."
                },
                project2: {
                    category: "Metaverse",
                    title: "VITA by Visionverse",
                    description: "Red social y marketplace seguro, para emprendedores, influencers y empresarios con KYC y KYB."
                },
                project3: {
                    category: "Orbital Debris",
                    title: "KEPPLER Satellite Tracker",
                    description: "Aplicacion que detecta basura espacial en la orbita baja de la tierra por medio de computer vision."
                },
                project04: {
                    category: "Health",
                    title: "ValerIA",
                    description: "Aplicación que elabora fórmulas de elementos orgánicos con IA para laboratorios."
                }
            },
            clients: {
                title: "Ellos confiaron",
                title3: "en Neurona",
                description: "Empresas líderes que confiaron en nuestras soluciones tecnológicas para impulsar su transformación digital.",
                client10: "Coopeuch",
                client20: "Xerox",
                client30: "Liberty Seguros",
                client40: "Laboratorio Davis",
                client50: "Capitaria",
                client60: "Sura Seguros",
                testimonial1: {
                    quote: "Neurona ha transformado completamente nuestra forma de gestionar datos. Su solución de IA nos ha permitido reducir costos operativos en un 30% y mejorar la precisión de nuestras predicciones.",
                    name: "Victor Corvalán",
                    position: "CEO, Visionverse, Dubai, UAE"
                },
                testimonial2: {
                    quote: "El equipo de Neurona entendió perfectamente nuestras necesidades y desarrolló una solución a medida que superó nuestras expectativas. Su enfoque innovador y atención al detalle marcan la diferencia.",
                    name: "Jimena Pettinato",
                    position: "CTO, Howe, CABA, Argentina"
                }
            },
            about: {
                title1: "Sobre",
                title2: "Nosotros",
                description1: "Somos un equipo de ingenieros, diseñadores y estrategas apasionados por la tecnología y la innovación. Con más de 15 años de experiencia, hemos ayudado a empresas de todos los tamaños a transformar sus ideas en soluciones tecnológicas de alto impacto.",
                description2: "Nuestro enfoque combina conocimiento técnico avanzado con una profunda comprensión de los desafíos empresariales para crear soluciones que generan valor real.",
                stats: {
                    projects: "Proyectos",
                    clients: "Clientes",
                    years: "Años de experiencia"
                }
            },
            partners: {
                title1: "Nuestros",
                title2: "Partners",
                description: "Colaboramos con empresas líderes en tecnología para ofrecer soluciones innovadoras y de alta calidad a nuestros clientes."
            },
            contact: {
                title1: "Contacta con",
                title2: "Nosotros",
                description: "Estamos aquí para ayudarte. Contáctanos para discutir cómo podemos impulsar tu negocio con nuestras soluciones tecnológicas.",
                meeting: {
                    title: "Agenda una reunión",
                    description: "Programa una videollamada con nuestro equipo para discutir tus necesidades y encontrar la mejor solución para tu negocio.",
                    button: "Agendar en Google Meet",
                    email: "O contáctanos por correo"
                },
                email: {
                    title: "Email",
                    description: "Escríbenos para cualquier consulta sobre nuestros servicios o para solicitar un presupuesto personalizado."
                },
                office: {
                    title: "Ubicaciones",
                    description: "Servicios Globales con presencia en múltiples países"
                }
            },
            chat: {
                title: "Chatea con nosotros",
                description: "Conéctate con nuestro equipo en WhatsApp. Responderemos tus preguntas y te ayudaremos a encontrar la solución perfecta para tu negocio.",
                button: "Chatear Ahora"
            },
            ai: {
                title: "Habla con Christal",
                description: "Consulta sobre nuestros servicios. Puedes escribir o hablar con nuestro asistente virtual con tecnología avanzada de IA.",
                greeting: "¡Hola! Soy Christal. ¿En qué puedo ayudarte hoy?",
                status: "En línea, listo para ayudarte",
                listening: "Escuchando...",
                stop: "Detener",
                feature1: "Respuestas precisas",
                feature2: "Seguro y privado",
                feature3: "Disponible 24/7",
                input: {
                    placeholder: "Escribe tu pregunta aquí..."
                }
            },
            chatbot: {
                title: "Asistente Neurona",
                greeting: "👋 Hola, soy el asistente virtual de Neurona. ¿En qué puedo ayudarte hoy?",
                inputPlaceholder: "Escribe tu mensaje...",
                options: {
                    services: "Servicios",
                    quote: "Cotización",
                    meeting: "Agendar reunión",
                    contact: "Contactar"
                }
            },
            footer: {
                company: "Empresa",
                about: "Sobre nosotros",
                clients: "Clientes",
                careers: "Carreras", 
                blog: "Blog",
                services: "Servicios",
                development: "Desarrollo",
                ai: "IA & ML",
                blockchain: "Blockchain",
                metaverse: "Metaverso",
                legal: "Legal",
                privacy: "Privacidad",
                terms: "Términos",
                cookies: "Cookies",
                compliance: "Cumplimiento",
                copyright: "© 2025 Neurona. Todos los derechos reservados."
            }
        },
        en: {
            menu: {
                services: "Services",
                projects: "Projects",
                clients: "Clients",
                about: "About Us",
                contact: "Contact"
            },
            hero: {
                title1: "Intelligent",
                title2: "Technology Solutions",
                description: "We transform ideas into cutting-edge technological solutions. Software development, artificial intelligence, and blockchain to boost your business.",
                cta1: "Talk to an expert",
                cta2: "View services"
            },
            services: {
                title1: "Our",
                title2: "Services",
                description0: "We offer advanced technological solutions to drive the digital transformation of your company",
                chatButton: "Inquire about this service",
                service1: {
                    title: "Software Development",
                    description: "We create custom applications that perfectly adapt to the specific needs of your business."
                },
                service2: {
                    title: "Strategic Consulting",
                    description: "We advise on the implementation of technological solutions that optimize processes and increase productivity."
                },
                service3: {
                    title: "Artificial Intelligence",
                    description: "We implement AI-based solutions to automate processes and obtain valuable insights from your data."
                },
                service4: {
                    title: "Cybersecurity",
                    description: "We protect your digital infrastructure with advanced solutions against threats and vulnerabilities."
                },
                service5: {
                    title: "Digital Transformation",
                    description: "We guide your company in the process of adopting digital technologies to improve its competitiveness."
                },
                service6: {
                    title: "Data Analysis",
                    description: "We convert your data into actionable information to make evidence-based strategic decisions."
                },
                service7: {
                    title: "Digital Product Development",
                    description: "We create Intelligent Digital Products that adapt to the specific needs of your business."
                }
            },
            projects: {
                title1: "Our",
                title2: "Projects",
                description: "Discover some of the outstanding projects we have developed for our clients.",
                project1: {
                    category: "IA & Machine Learning",
                    title: "HOWE App",
                    description: "Virtual learning environment for children, integrated with AI, to identify emotions and detect behavior patterns connecting them with mental health specialists."
                },
                project2: {
                    category: "Metaverse",
                    title: "VITA by Visionverse",
                    description: "Secure social network and marketplace for entrepreneurs, influencers, and business people with KYC and KYB."
                },
                project3: {
                    category: "Orbital Debris",
                    title: "KEPPLER Satellite Tracker",
                    description: "Application that detects space debris in low Earth orbit through computer vision."
                },
                project04: {
                    category: "Health",
                    title: "ValerIA",
                    description: "Application that develops formulas for organic elements with AI for laboratories."
                }
            },
            clients: {
                title: "They trusted",
                title3: "in Neurona",
                description: "Leading companies that trusted our technological solutions to drive their digital transformation.",
                client10: "Coopeuch",
                client20: "Xerox",
                client30: "Liberty Insurance",
                client40: "Davis Laboratory",
                client50: "Capitaria",
                client60: "Sura Insurance",
                testimonial1: {
                    quote: "Neurona has completely transformed the way we manage data. Their AI solution has allowed us to reduce operating costs by 30% and improve the accuracy of our predictions.",
                    name: "Victor Corvalán",
                    position: "CEO, Visionverse, Dubai, UAE"
                },
                testimonial2: {
                    quote: "The Neurona team perfectly understood our needs and developed a tailored solution that exceeded our expectations. Their innovative approach and attention to detail make the difference.",
                    name: "Jimena Pettinato",
                    position: "CTO, Howe, CABA, Argentina"
                }
            },
            about: {
                title1: "About",
                title2: "Us",
                description1: "We are a team of engineers, designers, and strategists passionate about technology and innovation. With more than 15 years of experience, we have helped companies of all sizes transform their ideas into high-impact technological solutions.",
                description2: "Our approach combines advanced technical knowledge with a deep understanding of business challenges to create solutions that generate real value.",
                stats: {
                    projects: "Projects",
                    clients: "Clients",
                    years: "Years of experience"
                }
            },
            partners: {
                title1: "Our",
                title2: "Partners",
                description: "We collaborate with leading technology companies to offer innovative, high-quality solutions to our clients."
            },
            contact: {
                title1: "Contact",
                title2: "Us",
                description: "We're here to help you. Contact us to discuss how we can boost your business with our technological solutions.",
                meeting: {
                    title: "Schedule a meeting",
                    description: "Schedule a video call with our team to discuss your needs and find the best solution for your business.",
                    button: "Schedule on Google Meet",
                    email: "Or contact us by email"
                },
                email: {
                    title: "Email",
                    description: "Write to us for any inquiry about our services or to request a customized quote."
                },
                office: {
                    title: "Locations",
                    description: "Global Services with presence in multiple countries"
                }
            },
            chat: {
                title: "Chat with us",
                description: "Connect with our team on WhatsApp. We'll answer your questions and help you find the perfect solution for your business.",
                button: "Chat Now"
            },
            ai: {
                title: "Talk to Christal",
                description: "Ask about our services. You can type or speak with our virtual assistant powered by advanced AI technology.",
                greeting: "Hello! I'm Christal. How can I help you today?",
                status: "Online, ready to help you",
                listening: "Listening...",
                stop: "Stop",
                feature1: "Precise answers",
                feature2: "Safe and private",
                feature3: "Available 24/7",
                input: {
                    placeholder: "Type your question here..."
                }
            },
            chatbot: {
                title: "Neurona Assistant",
                greeting: "👋 Hi, I'm the Neurona virtual assistant. How can I help you today?",
                inputPlaceholder: "Type your message...",
                options: {
                    services: "Services",
                    quote: "Quote",
                    meeting: "Schedule meeting",
                    contact: "Contact"
                }
            },
            footer: {
                company: "Company",
                about: "About us",
                clients: "Clients",
                careers: "Careers", 
                blog: "Blog",
                services: "Services",
                development: "Development",
                ai: "AI & ML",
                blockchain: "Blockchain",
                metaverse: "Metaverse",
                legal: "Legal",
                privacy: "Privacy",
                terms: "Terms",
                cookies: "Cookies",
                compliance: "Compliance",
                copyright: "© 2025 Neurona. All rights reserved."
            }
        }
    }
};

// Inicializar la aplicación cuando el DOM esté cargado
// Reemplazamos la doble inicialización por una única ruta segura
(function() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      NeuronaApp.init();
    }, { once: true });
  } else {
    NeuronaApp.init();
  }
})();