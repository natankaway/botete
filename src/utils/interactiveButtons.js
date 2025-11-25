const logger = require('./logger');

class InteractiveButtons {
    /**
     * Cria botões simples (até 3 botões)
     */
    static createButtons(bodyText, buttons, footerText = '') {
        try {
            const buttonObjects = buttons.map((btn, index) => ({
                name: "quick_reply",
                buttonParamsJson: JSON.stringify({
                    display_text: btn.text,
                    id: btn.id || `btn_${index}`
                })
            }));

            return {
                text: bodyText,
                footer: footerText,
                buttons: buttonObjects
            };
        } catch (error) {
            logger.error('Erro ao criar botões:', error);
            return null;
        }
    }

    /**
     * Cria lista interativa (para mais de 3 opções)
     */
    static createList(bodyText, buttonText, sections, headerText = '', footerText = '') {
        try {
            return {
                text: bodyText,
                footer: footerText,
                title: headerText,
                buttonText: buttonText,
                sections: sections
            };
        } catch (error) {
            logger.error('Erro ao criar lista:', error);
            return null;
        }
    }

    /**
     * Envia mensagem com botões
     */
    static async sendButtonMessage(sock, to, bodyText, buttons, footerText = '') {
        try {
            const message = {
                text: bodyText,
                footer: { text: footerText },
                nativeFlowMessage: {
                    buttons: buttons.map((btn, index) => ({
                        name: "quick_reply",
                        buttonParamsJson: JSON.stringify({
                            display_text: btn.text,
                            id: btn.id || `btn_${index}`
                        })
                    }))
                }
            };

            await sock.sendMessage(to, { viewOnceMessage: { message: { interactiveMessage: message } } });
            return true;
        } catch (error) {
            logger.error('Erro ao enviar mensagem com botões:', error);
            // Fallback: enviar mensagem de texto simples
            await sock.sendMessage(to, { text: bodyText + '\n\n' + footerText });
            return false;
        }
    }

    /**
     * Envia mensagem com lista
     */
    static async sendListMessage(sock, to, bodyText, buttonText, sections, headerText = '', footerText = '') {
        try {
            const message = {
                body: { text: bodyText },
                footer: { text: footerText },
                header: headerText ? { title: headerText, hasMediaAttachment: false } : undefined,
                nativeFlowMessage: {
                    buttons: [{
                        name: "single_select",
                        buttonParamsJson: JSON.stringify({
                            title: buttonText,
                            sections: sections
                        })
                    }]
                }
            };

            await sock.sendMessage(to, { viewOnceMessage: { message: { interactiveMessage: message } } });
            return true;
        } catch (error) {
            logger.error('Erro ao enviar mensagem com lista:', error);
            // Fallback: enviar mensagem de texto simples
            let fallbackText = bodyText + '\n\n';
            sections.forEach(section => {
                if (section.title) fallbackText += `\n*${section.title}*\n`;
                section.rows.forEach((row, index) => {
                    fallbackText += `${index + 1} - ${row.title}\n`;
                });
            });
            fallbackText += `\n${footerText}`;
            await sock.sendMessage(to, { text: fallbackText });
            return false;
        }
    }

    /**
     * Parse de resposta de botão
     */
    static parseButtonResponse(message) {
        try {
            // Resposta de botão rápido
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

            // Resposta de mensagem interativa nativa (Baileys atualizado)
            if (message.message?.interactiveResponseMessage) {
                const response = message.message.interactiveResponseMessage;
                
                if (response.nativeFlowResponseMessage) {
                    const params = JSON.parse(response.nativeFlowResponseMessage.paramsJson || '{}');
                    return {
                        type: 'interactive',
                        id: params.id || response.nativeFlowResponseMessage.name,
                        text: params.display_text || params.id
                    };
                }
            }

            return null;
        } catch (error) {
            logger.error('Erro ao parsear resposta de botão:', error);
            return null;
        }
    }

    /**
     * Menu principal com botões
     */
    static getMainMenu() {
        return {
            title: '⚽ CT LK FUTEVÔLEI ⚡',
            text: 'Bem-vindo! Escolha uma opção:',
            buttonText: '📋 Ver Menu',
            footer: 'Digite MENU a qualquer momento para voltar',
            sections: [
                {
                    title: '📍 Informações',
                    rows: [
                        { id: 'opt_1', title: '📍 Unidades', description: 'Veja nossas unidades' },
                        { id: 'opt_2', title: '⏰ Horários', description: 'Horários das aulas' },
                        { id: 'opt_3', title: '💰 Valores', description: 'Preços e planos' }
                    ]
                },
                {
                    title: '🏐 Agendar',
                    rows: [
                        { id: 'opt_4', title: '🎯 Aula Experimental', description: 'Agende sua aula GRÁTIS' }
                    ]
                },
                {
                    title: '❓ Ajuda',
                    rows: [
                        { id: 'opt_5', title: '📱 Plataformas', description: 'Apps de check-in' },
                        { id: 'opt_6', title: '📍 Localização', description: 'Como chegar' },
                        { id: 'opt_7', title: '🎓 Níveis', description: 'Sobre as turmas' },
                        { id: 'opt_8', title: '❓ FAQ', description: 'Dúvidas frequentes' },
                        { id: 'opt_9', title: '👤 Atendente', description: 'Falar com humano' }
                    ]
                }
            ]
        };
    }

    /**
     * Botões de seleção de unidade
     */
    static getUnitSelectionButtons() {
        return {
            text: '🏐 *AGENDAR AULA EXPERIMENTAL* ⚽\n\nÓtimo! Vamos agendar sua aula experimental! 🎯\n\nEscolha a unidade:',
            buttons: [
                { id: 'unit_recreio', text: '🏖️ RECREIO' },
                { id: 'unit_bangu', text: '🏢 BANGU' }
            ],
            footer: 'Aula 100% gratuita!'
        };
    }

    /**
     * Botões SIM/NÃO
     */
    static getYesNoButtons(questionText, yesId = 'yes', noId = 'no') {
        return {
            text: questionText,
            buttons: [
                { id: yesId, text: '✅ SIM' },
                { id: noId, text: '❌ NÃO' }
            ]
        };
    }

    /**
     * Lista de horários disponíveis
     */
    static getTimeSelectionList(availableTimes, unit) {
        const rows = availableTimes.map((time, index) => ({
            id: `time_${index}`,
            title: time.label,
            description: unit === 'RECREIO' ? 'Clique para selecionar' : time.original.split(' ').slice(1).join(' ')
        }));

        return {
            title: '⏰ HORÁRIOS',
            text: '⏰ *Data selecionada!* ✅\n\nEscolha o horário disponível:',
            buttonText: '🕐 Ver Horários',
            footer: 'Selecione o melhor horário para você',
            sections: [{
                title: 'Horários Disponíveis',
                rows: rows
            }]
        };
    }

    /**
     * Lista de datas disponíveis
     */
    static getDateSelectionList(availableDates) {
        const daysOfWeek = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
        
        const rows = availableDates.map((date, index) => {
            const day = date.getDate().toString().padStart(2, '0');
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            return {
                id: `date_${index}`,
                title: `${daysOfWeek[date.getDay()]}`,
                description: `${day}/${month}`
            };
        });

        return {
            title: '📅 ESCOLHA O DIA',
            text: '📅 *Unidade selecionada!* ✅\n\nEscolha o dia da sua aula:',
            buttonText: '📆 Ver Datas',
            footer: 'Próximos dias disponíveis',
            sections: [{
                title: 'Datas Disponíveis',
                rows: rows
            }]
        };
    }

    /**
     * FAQ com lista
     */
    static getFAQList(faqItems) {
        const rows = faqItems.map((item, index) => ({
            id: `faq_${index}`,
            title: item.pergunta.substring(0, 24),
            description: item.pergunta.substring(0, 72)
        }));

        return {
            title: '❓ PERGUNTAS FREQUENTES',
            text: 'Selecione sua dúvida:',
            buttonText: '❓ Ver Perguntas',
            footer: 'Tire suas dúvidas rapidamente',
            sections: [{
                title: 'Dúvidas Comuns',
                rows: rows
            }]
        };
    }

    /**
     * Botão de confirmação de agendamento
     */
    static getBookingConfirmationButtons(summary) {
        return {
            text: summary,
            buttons: [
                { id: 'confirm_yes', text: '✅ CONFIRMAR' },
                { id: 'confirm_no', text: '❌ ALTERAR' }
            ],
            footer: 'Confira os dados antes de confirmar'
        };
    }

    /**
     * Botão voltar ao menu
     */
    static getBackButton(messageText) {
        return {
            text: messageText,
            buttons: [
                { id: 'back_menu', text: '🔙 VOLTAR AO MENU' }
            ]
        };
    }
}

module.exports = InteractiveButtons;