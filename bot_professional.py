import os
import json
import logging
import base64
import asyncio
from typing import Optional

from aiogram import Bot, Dispatcher
from aiogram.types import Message
from aiogram.filters import Command, CommandStart
from aiogram.fsm.storage.memory import MemoryStorage
from aiogram.fsm.state import State, StatesGroup
from aiogram.fsm.context import FSMContext
from aiogram.client.bot import DefaultBotProperties

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Token resolution: prefer env var, else fall back to existing bot.py TOKEN if available
BOT_TOKEN = os.environ.get('BOT_TOKEN')
if not BOT_TOKEN:
    try:
        # import existing token from bot.py if present in workspace
        from bot import TOKEN as BOT_TOKEN  # type: ignore
    except Exception:
        BOT_TOKEN = None

if not BOT_TOKEN:
    raise RuntimeError('BOT_TOKEN not set in env and no fallback token found in bot.py')

# Optional admin chat id to forward contact submissions to
ADMIN_CHAT_ID = os.environ.get('ADMIN_CHAT_ID')
if ADMIN_CHAT_ID:
    try:
        ADMIN_CHAT_ID = int(ADMIN_CHAT_ID)
    except Exception:
        logger.warning('ADMIN_CHAT_ID environment variable is not an integer; ignoring')
        ADMIN_CHAT_ID = None
else:
    # Default to the provided admin chat id so bookings are forwarded to you
    try:
        ADMIN_CHAT_ID = 6814831560
    except Exception:
        ADMIN_CHAT_ID = None


class Booking(StatesGroup):
    waiting_for_name = State()
    waiting_for_phone = State()
    waiting_for_date = State()


def urlsafe_b64decode_nopad(data: str) -> bytes:
    # Accept URL-safe base64 without padding
    data = data.replace('-', '+').replace('_', '/')
    padding = len(data) % 4
    if padding:
        data += '=' * (4 - padding)
    return base64.b64decode(data)


async def handle_start(message: Message, state: FSMContext):
    """Handle /start [payload]. If payload present, try decode JSON and act on it."""
    args = message.get_args() or ''
    if not args:
        await message.answer(
            "Assalomu alaykum! Shifoxona botiga xush kelibsiz. /help yordam uchun."
        )
        return

    # Try to decode payload
    try:
        decoded = urlsafe_b64decode_nopad(args).decode('utf-8')
        payload = json.loads(decoded)
    except Exception as e:
        logger.exception('Failed to decode start payload')
        await message.answer('Kechirasiz, yuborilgan ma\'lumotni o\'qib bo\'lmadi.')
        return

    # Present payload back to the user
    parts = [f"📨 Qabul qilingan ma'lumot:"]
    for k in ('name', 'email', 'subject', 'message', 'phone', 'dept', 'date', 'from'):
        if k in payload:
            parts.append(f"• {k}: {payload[k]}")

    await message.answer('\n'.join(parts))

    # Forward to admin if configured
    if ADMIN_CHAT_ID:
        try:
            admin_msg = '<b>Yangi forma yuborildi</b>\n' + '\n'.join(parts[1:])
            await message.bot.send_message(ADMIN_CHAT_ID, admin_msg, parse_mode='HTML')
        except Exception:
            logger.exception('Failed to forward payload to admin')


async def cmd_help(message: Message):
    await message.answer(
        "Buyruqlar:\n/start - botni boshlash\n/help - yordam\n\n"
        "Kontakt yoki qabulga yozilish uchun saytimizdagi formadan foydalaning yoki menyudan tanlang."
    )


async def on_startup(bot: Bot):
    # Set bot commands (visible in clients)
    commands = [
        ("start", "Botni boshlash"),
        ("help", "Yordam"),
        ("cancel", "Bekor qilish"),
    ]
    try:
        await bot.set_my_commands([{'command': c, 'description': d} for c, d in commands])
    except Exception:
        logger.exception('Failed to set bot commands')


async def main():
    default_props = DefaultBotProperties(parse_mode='HTML')
    bot = Bot(token=BOT_TOKEN, default=default_props)
    dp = Dispatcher(storage=MemoryStorage())

    # Register handlers
    dp.message.register(handle_start, CommandStart())
    dp.message.register(cmd_help, Command(commands=['help']))

    # Basic error logging
    @dp.errors()
    async def global_error_handler(update, exception):
        logger.exception('Update caused error: %s', exception)

    logger.info('Starting professional bot...')
    await on_startup(bot)
    await dp.start_polling(bot)


if __name__ == '__main__':
    try:
        asyncio.run(main())
    except (KeyboardInterrupt, SystemExit):
        logger.info('Bot stopped')
