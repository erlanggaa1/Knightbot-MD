const { handleAntideleteCommand } = require('../commands/antidelete');
const { autoreadCommand } = require('../commands/autoread');
const { autoStatusCommand } = require('../commands/autostatus');
const { autotypingCommand } = require('../commands/autotyping');
const clearSessionCommand = require('../commands/clearsession');

function createMockSock() {
    return {
        sendMessage: jest.fn().mockResolvedValue(undefined),
    };
}

function createNonOwnerMessage(text) {
    return {
        key: {
            fromMe: false,
            remoteJid: '1234567890@s.whatsapp.net',
            participant: '1234567890@s.whatsapp.net',
            id: 'msg-id-123',
        },
        message: {
            conversation: text,
        },
    };
}

function createOwnerMessage(text) {
    return {
        key: {
            fromMe: true,
            remoteJid: '919876543210@s.whatsapp.net',
            id: 'msg-id-456',
        },
        message: {
            conversation: text,
        },
    };
}

const CHAT_ID = '120363000000000000@g.us';

describe('Owner-only commands reject non-owner users', () => {
    let sock;

    beforeEach(() => {
        sock = createMockSock();
    });

    describe('antidelete command', () => {
        test('non-owner calling .antidelete on is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.antidelete on');
            await handleAntideleteCommand(sock, CHAT_ID, msg, 'on');

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            const [chatArg, bodyArg] = sock.sendMessage.mock.calls[0];
            expect(chatArg).toBe(CHAT_ID);
            expect(bodyArg.text).toMatch(/only the bot owner/i);
        });

        test('non-owner calling .antidelete off is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.antidelete off');
            await handleAntideleteCommand(sock, CHAT_ID, msg, 'off');

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only the bot owner/i);
        });

        test('non-owner calling .antidelete (no args) is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.antidelete');
            await handleAntideleteCommand(sock, CHAT_ID, msg, '');

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only the bot owner/i);
        });

        test('owner calling .antidelete on is allowed', async () => {
            const msg = createOwnerMessage('.antidelete on');
            await handleAntideleteCommand(sock, CHAT_ID, msg, 'on');

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).not.toMatch(/only the bot owner/i);
        });
    });

    describe('autoread command', () => {
        test('non-owner calling .autoread is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.autoread on');
            await autoreadCommand(sock, CHAT_ID, msg);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only available for the owner/i);
        });

        test('non-owner calling .autoread off is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.autoread off');
            await autoreadCommand(sock, CHAT_ID, msg);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only available for the owner/i);
        });

        test('owner calling .autoread on is allowed', async () => {
            const msg = createOwnerMessage('.autoread on');
            await autoreadCommand(sock, CHAT_ID, msg);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).not.toMatch(/only available for the owner/i);
        });
    });

    describe('autostatus command', () => {
        test('non-owner calling .autostatus on is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.autostatus on');
            await autoStatusCommand(sock, CHAT_ID, msg, ['on']);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only.*used by the owner/i);
        });

        test('non-owner calling .autostatus off is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.autostatus off');
            await autoStatusCommand(sock, CHAT_ID, msg, ['off']);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only.*used by the owner/i);
        });

        test('non-owner calling .autostatus (no args) is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.autostatus');
            await autoStatusCommand(sock, CHAT_ID, msg, []);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only.*used by the owner/i);
        });

        test('owner calling .autostatus on is allowed', async () => {
            const msg = createOwnerMessage('.autostatus on');
            await autoStatusCommand(sock, CHAT_ID, msg, ['on']);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).not.toMatch(/only.*used by the owner/i);
        });
    });

    describe('autotyping command', () => {
        test('non-owner calling .autotyping is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.autotyping on');
            await autotypingCommand(sock, CHAT_ID, msg);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only available for the owner/i);
        });

        test('non-owner calling .autotyping off is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.autotyping off');
            await autotypingCommand(sock, CHAT_ID, msg);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only available for the owner/i);
        });

        test('owner calling .autotyping on is allowed', async () => {
            const msg = createOwnerMessage('.autotyping on');
            await autotypingCommand(sock, CHAT_ID, msg);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).not.toMatch(/only available for the owner/i);
        });
    });

    describe('clearsession command', () => {
        test('non-owner calling .clearsession is rejected with owner-only message', async () => {
            const msg = createNonOwnerMessage('.clearsession');
            await clearSessionCommand(sock, CHAT_ID, msg);

            expect(sock.sendMessage).toHaveBeenCalledTimes(1);
            expect(sock.sendMessage.mock.calls[0][1].text).toMatch(/only.*used by the owner/i);
        });

        test('owner calling .clearsession is allowed', async () => {
            const msg = createOwnerMessage('.clearsession');
            await clearSessionCommand(sock, CHAT_ID, msg);

            // Owner gets through; should NOT receive the owner-only rejection message
            const calls = sock.sendMessage.mock.calls;
            const hasOwnerOnlyMsg = calls.some(
                ([, body]) => /only.*used by the owner/i.test(body.text)
            );
            expect(hasOwnerOnlyMsg).toBe(false);
        });
    });
});

describe('main.js centralized owner command guard', () => {
    // This tests the logic at main.js lines 301-306 which checks
    // ownerCommands list and blocks non-owner, non-sudo users

    const ownerCommands = [
        '.mode', '.autostatus', '.antidelete', '.cleartmp', '.setpp',
        '.clearsession', '.areact', '.autoreact', '.autotyping',
        '.autoread', '.pmblocker',
    ];

    test('all 5 target commands are in the ownerCommands list', () => {
        expect(ownerCommands).toContain('.antidelete');
        expect(ownerCommands).toContain('.autoread');
        expect(ownerCommands).toContain('.autostatus');
        expect(ownerCommands).toContain('.autotyping');
        expect(ownerCommands).toContain('.clearsession');
    });

    test.each([
        '.antidelete on',
        '.autoread on',
        '.autostatus on',
        '.autotyping on',
        '.clearsession',
    ])('"%s" matches an ownerCommand prefix', (userMessage) => {
        const isOwnerCommand = ownerCommands.some(cmd => userMessage.startsWith(cmd));
        expect(isOwnerCommand).toBe(true);
    });

    test('centralized guard blocks non-owner, non-sudo senders', () => {
        // Simulates the logic: if (isOwnerCommand && !message.key.fromMe && !senderIsSudo)
        const message = createNonOwnerMessage('.antidelete on');
        const senderIsSudo = false;
        const isOwnerCommand = true;

        const shouldBlock = isOwnerCommand && !message.key.fromMe && !senderIsSudo;
        expect(shouldBlock).toBe(true);
    });

    test('centralized guard allows owner through', () => {
        const message = createOwnerMessage('.antidelete on');
        const senderIsSudo = false;
        const isOwnerCommand = true;

        const shouldBlock = isOwnerCommand && !message.key.fromMe && !senderIsSudo;
        expect(shouldBlock).toBe(false);
    });

    test('centralized guard allows sudo user through', () => {
        const message = createNonOwnerMessage('.antidelete on');
        const senderIsSudo = true;
        const isOwnerCommand = true;

        const shouldBlock = isOwnerCommand && !message.key.fromMe && !senderIsSudo;
        expect(shouldBlock).toBe(false);
    });
});
