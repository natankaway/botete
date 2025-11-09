const logger = require('./logger');

class InteractiveButtons {
    
    /**
     * Criar botões de resposta rápida (máximo 3 botões)
     */
    static createButtons(bodyText, buttons, footerText = '') {
        if (buttons.length > 3) {
            logger.warn('Máximo de 3 botões permitidos. Usando apenas os 3 primeiros.');
            buttons = buttons.slice(0, 3);
        }

        return {
            text: bodyText,
            footer: footerText,
            buttons: buttons.map((btn, index) => ({
                buttonId: btn.id || `btn_${index + 1}`,
                buttonText: { displayText: btn.text },
                type: 1
            })),
            headerType: 1
        };
    }

    /**
     * Criar lista interativa (até 10 itens por seção)
     */
    static createList(bodyText, buttonText, sections, title = '', footerText = '') {
        return {
            text: bodyText,
            footer: footerText,
            title: title,
            buttonText: buttonText,
            sections: sections
        };
    }

    /**
     * Menu Principal com Lista Interativa
     */
    static getMainMenu() {
        return this.createList(
            '⚽ *CT LK FUTEVÔLEI* ⚡\n\nBem-vindo! Como posso te ajudar hoje?',
            '📋 Ver Menu',
            [
                {
                    title: '📍 Informações',
                    rows: [
                        { 
                            rowId: 'menu_1', 
                            title: '🏢 Nossas Unidades', 
                            description: 'Recreio e Califórnia' 
                        },
                        { 
                            rowId: 'menu_2', 
                            title: '⏰ Horários das Aulas', 
                            description: 'Veja todos os horários' 
                        },
                        { 
                            rowId: 'menu_6', 
                            title: '📍 Localização', 
                            description: 'Como chegar nas quadras' 
                        },
                        { 
                            rowId: 'menu_7', 
                            title: '🏐 Níveis das Turmas', 
                            description: 'Iniciante, Intermediário, Avançado' 
                        }
                    ]
                },
                {
                    title: '💰 Valores e Agendamento',
                    rows: [
                        { 
                            rowId: 'menu_3', 
                            title: '💳 Valores e Planos', 
                            description: 'Mensalidades e aulas avulsas' 
                        },
                        { 
                            rowId: 'menu_4', 
                            title: '🎯 Aula Experimental', 
                            description: 'Agende sua aula GRÁTIS' 
                        },
                        { 
                            rowId: 'menu_5', 
                            title: '📱 Plataformas', 
                            description: 'Wellhub, TotalPass, GuruPass' 
                        }
                    ]
                },
                {
                    title: '❓ Suporte',
                    rows: [
                        { 
                            rowId: 'menu_8', 
                            title: '❓ Dúvidas Frequentes', 
                            description: 'Perguntas mais comuns' 
                        },
                        { 
                            rowId: 'menu_9', 
                            title: '💬 Falar com Atendente', 
                            description: 'Atendimento humano' 
                        }
                    ]
                }
            ],
            '🏐 CT LK Futevôlei',
            'Digite MENU a qualquer momento'
        );
    }

    /**
     * Seleção de Unidade com Botões
     */
    static getUnitSelection() {
        return this.createButtons(
            '🏐 *AGENDAR AULA EXPERIMENTAL* ⚽\n\nÓtimo! Vamos agendar sua aula experimental! 🎯\n\nEscolha a unidade:',
            [
                { id: 'unit_recreio', text: '🏖️ RECREIO' },
                { id: 'unit_bangu', text: '🏢 BANGU' }
            ],
            'Aula 100% gratuita!'
        );
    }

    /**
     * Menu de Preços com Botões
     */
    static getPricesMenu() {
        return this.createList(
            '💰 *VALORES E PLANOS* 💰\n\nEscolha a unidade para ver os valores:',
            '💳 Ver Valores',
            [
                {
                    title: '📍 Unidades',
                    rows: [
                        { 
                            rowId: 'price_recreio', 
                            title: '🏖️ Recreio', 
                            description: 'Ver valores da unidade Recreio' 
                        },
                        { 
                            rowId: 'price_bangu', 
                            title: '🏢 Califórnia (Bangu)', 
                            description: 'Ver valores da unidade Bangu' 
                        },
                        { 
                            rowId: 'price_all', 
                            title: '📊 Todos os Valores', 
                            description: 'Comparar todas as unidades' 
                        }
                    ]
                }
            ],
            '💰 Valores CT LK',
            'Primeira aula experimental GRÁTIS'
        );
    }

    /**
     * Menu de Unidades
     */
    static getUnitsMenu() {
        return this.createButtons(
            '⚽ *NOSSAS UNIDADES* 🏐\n\nTemos 2 unidades incríveis para você:',
            [
                { id: 'unit_info_recreio', text: '🏖️ Recreio' },
                { id: 'unit_info_bangu', text: '🏢 Bangu' }
            ],
            'Escolha para ver detalhes'
        );
    }

    /**
     * Confirmação Sim/Não com Botões
     */
    static getYesNoButtons(message) {
        return this.createButtons(
            message,
            [
                { id: 'yes', text: '✅ SIM' },
                { id: 'no', text: '❌ NÃO' }
            ]
        );
    }

    /**
     * FAQ com Lista
     */
    static getFAQList(faqItems) {
        const rows = faqItems.map((item, index) => ({
            rowId: `faq_${index}`,
            title: `❓ Pergunta ${index + 1}`,
            description: item.pergunta.substring(0, 72) // máx 72 caracteres
        }));

        return this.createList(
            '❓ *PERGUNTAS FREQUENTES* ❓\n\nSelecione sua dúvida:',
            '❓ Ver Perguntas',
            [
                {
                    title: 'Dúvidas Comuns',
                    rows: rows
                }
            ],
            '💡 FAQ',
            'Digite MENU para voltar'
        );
    }

    /**
     * Botão de Voltar ao Menu
     */
    static getBackToMenuButton(message) {
        return this.createButtons(
            message,
            [
                { id: 'back_menu', text: '🔙 MENU' }
            ]
        );
    }

    /**
     * Confirmação de Agendamento
     */
    static getBookingConfirmation() {
        return this.createButtons(
            '📋 Confirma os dados do agendamento?',
            [
                { id: 'confirm_yes', text: '✅ CONFIRMAR' },
                { id: 'confirm_no', text: '❌ ALTERAR' }
            ],
            'Verifique os dados acima'
        );
    }

    /**
     * Acompanhante Sim/Não
     */
    static getCompanionButtons() {
        return this.createButtons(
            'Você vai trazer alguém para fazer a aula junto?',
            [
                { id: 'companion_yes', text: '👥 SIM' },
                { id: 'companion_no', text: '👤 SÓ EU' }
            ],
            'Máximo 2 pessoas por horário no Recreio'
        );
    }

    /**
     * Processar resposta de botão/lista
     */
    static parseButtonResponse(message) {
        // Resposta de botão
        if (message.message?.buttonsResponseMessage) {
            return {
                type: 'button',
                id: message.message.buttonsResponseMessage.selectedButtonId,
                text: message.message.buttonsResponseMessage.selectedDisplayText
            };
        }

        // Resposta de lista
        if (message.message?.listResponseMessage) {
            return {
                type: 'list',
                id: message.message.listResponseMessage.singleSelectReply.selectedRowId,
                text: message.message.listResponseMessage.title
            };
        }

        return null;
    }
}

module.exports = InteractiveButtons;