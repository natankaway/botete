const CONFIG = require('../config');
const logger = require('../utils/logger');
const BookingHandler = require('./booking');
const MenuHandler = require('./menu');
const SessionManager = require('../utils/sessionManager');
const pauseManager = require('../utils/pauseManager');
const InteractiveButtons = require('../utils/interactiveButtons');

class MessageHandler {
    constructor() {
        this.bookingHandler = new BookingHandler();
        this.menuHandler = new MenuHandler();
        this.sessionManager = new SessionManager();
    }

    async handlePrivateMessage(sock, from, text, message) {
        const lowerText = text.toLowerCase().trim();
        let session = this.sessionManager.getSession(from);

        // Verificar se é resposta de botão/lista
        const buttonResponse = message ? InteractiveButtons.parseButtonResponse(message) : null;
        if (buttonResponse) {
            await this.handleButtonResponse(sock, from, buttonResponse, session);
            return;
        }

        // Verificar se está pausado
        if (pauseManager.isPaused(from)) {
            if (text.toLowerCase().trim() === 'menu') {
                pauseManager.resumeBot(from);
                // Continuar para mostrar menu
            } else {
                return; // Ignorar mensagem se pausado
            }
        }

        // Comando para voltar ao menu
        if (lowerText === 'menu') {
            session.state = 'menu';
            await sock.sendMessage(from, { text: CONFIG.menuPrincipal });
            this.sessionManager.updateSession(from, session);
            return;
        }

        // Processar baseado no estado atual
        switch (session.state) {
            case 'menu':
                await this.menuHandler.handleMenuOption(sock, from, lowerText, session);
                break;
            case 'units':
                await this.menuHandler.handleUnitsOption(sock, from, lowerText, session);
                break;
            case 'prices':
                await this.menuHandler.handlePricesOption(sock, from, lowerText, session);
                break;
            case 'faq':
                await this.menuHandler.handleFAQOption(sock, from, lowerText, session);
                break;
            // Estados do agendamento experimental
            case 'experimental_unit':
            case 'experimental_date':
            case 'experimental_time':
            case 'experimental_name':
            case 'experimental_companion':
            case 'experimental_companion_name':
            case 'experimental_confirm':
                await this.bookingHandler.handleBookingFlow(sock, from, text, session, message);
                break;
            case 'waiting_message':
                logger.info(`Mensagem do usuário ${from}: ${text}`);
                break;
            default:
                await this.sendMainMenuWithButtons(sock, from);
                session.state = 'menu';
        }

        this.sessionManager.updateSession(from, session);
    }

    async sendMainMenuWithButtons(sock, from) {
        try {
            const menuMessage = InteractiveButtons.getMainMenu();
            await sock.sendMessage(from, {
                interactiveMessage: {
                    body: { text: menuMessage.text },
                    footer: { text: menuMessage.footer },
                    header: {
                        title: menuMessage.title,
                        hasMediaAttachment: false
                    },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: 'single_select',
                                buttonParamsJson: JSON.stringify({
                                    title: menuMessage.buttonText,
                                    sections: menuMessage.sections
                                })
                            }
                        ]
                    }
                }
            }, { quoted: null });
        } catch (error) {
            logger.error('Erro ao enviar menu com botões:', error);
            // Fallback para menu texto se botões não funcionarem
            await sock.sendMessage(from, { text: CONFIG.menuPrincipal });
        }
    }

    async handleButtonResponse(sock, from, response, session) {
        logger.info(`Botão clicado: ${response.id} por ${from}`);

        // Respostas do Menu Principal
        if (response.id.startsWith('menu_')) {
            const menuOption = response.id.replace('menu_', '');
            await this.menuHandler.handleMenuOption(sock, from, menuOption, session);
            return;
        }

        // Respostas de Preços
        if (response.id.startsWith('price_')) {
            session.state = 'prices';
            const priceOption = response.id.replace('price_', '');
            
            if (priceOption === 'recreio') {
                await this.menuHandler.sendUnitPrices(sock, from, 0);
            } else if (priceOption === 'bangu') {
                await this.menuHandler.sendUnitPrices(sock, from, 1);
            } else if (priceOption === 'all') {
                await this.menuHandler.sendAllPrices(sock, from);
            }
            session.state = 'menu';
            return;
        }

        // Respostas de Unidades
        if (response.id.startsWith('unit_info_')) {
            const unit = response.id.replace('unit_info_', '');
            const unitIndex = unit === 'recreio' ? 0 : 1;
            await this.menuHandler.sendUnitDetails(sock, from, unitIndex);
            session.state = 'menu';
            return;
        }

        // Seleção de Unidade para Agendamento
        if (response.id.startsWith('unit_')) {
            const unit = response.id === 'unit_recreio' ? '1' : '2';
            session.state = 'experimental_unit';
            await this.bookingHandler.handleExperimentalUnit(sock, from, unit, session);
            return;
        }

        // FAQ
        if (response.id.startsWith('faq_')) {
            const faqIndex = response.id.replace('faq_', '');
            await this.menuHandler.handleFAQOption(sock, from, String(parseInt(faqIndex) + 1), session);
            return;
        }

        // Confirmação de Agendamento
        if (response.id === 'confirm_yes') {
            await this.bookingHandler.handleExperimentalConfirm(sock, from, '1', session);
            return;
        }
        if (response.id === 'confirm_no') {
            await this.bookingHandler.handleExperimentalConfirm(sock, from, '2', session);
            return;
        }

        // Acompanhante
        if (response.id === 'companion_yes') {
            await this.bookingHandler.handleExperimentalCompanion(sock, from, '1', session);
            return;
        }
        if (response.id === 'companion_no') {
            await this.bookingHandler.handleExperimentalCompanion(sock, from, '2', session);
            return;
        }

        // Voltar ao Menu
        if (response.id === 'back_menu') {
            session.state = 'menu';
            await this.sendMainMenuWithButtons(sock, from);
            return;
        }
    }
}

module.exports = MessageHandler;