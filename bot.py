import asyncio
from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command
from aiogram.types import Message, ReplyKeyboardMarkup, KeyboardButton, ReplyKeyboardRemove
from aiogram.fsm.storage.memory import MemoryStorage
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.client.bot import DefaultBotProperties
from datetime import datetime

TOKEN = "7691037351:AAGeVQPuD3GHkaVeEk4nkaxGHVqEHivrWB4"

class Booking(StatesGroup):
    waiting_for_name = State()
    waiting_for_phone = State()
    waiting_for_date = State()

menu_kb = ReplyKeyboardMarkup(
    keyboard=[
        [KeyboardButton(text="🏥 Xizmatlar")],
        [KeyboardButton(text="👨‍⚕️ Shifokorlar")],
        [KeyboardButton(text="📅 Qabulga yozilish")],
        [KeyboardButton(text="ℹ️ Biz haqimizda")],
    ],
    resize_keyboard=True,
    one_time_keyboard=False,
)

services = [
    "Umumiy ko'rik",
    "Bolalar shifokori",
    "Kardiologiya",
    "Laboratoriya xizmatlari",
]

doctors = [
    "Dr. Shoqosimova - Umumiy amaliyot",
    "Dr. Alimov - Kardiolog",
    "Dr. Nurmatov - Pediatr",
]

async def start_handler(message: Message, state: FSMContext):
    await state.clear()
    first = message.from_user.first_name or ""
    await message.answer(
        f"👋 Assalomu alaykum, {first}!\n\n"
        "Dr. Shoqosimova klinikasiga xush kelibsiz.\n"
        "Quyidagi menyudan tanlang:",
        reply_markup=menu_kb,
    )

async def menu_handler(message: Message, state: FSMContext):
    text = (message.text or "").strip()
    if text == "🏥 Xizmatlar":
        await message.answer("Bizning xizmatlarimiz:\n\n" + "\n\n".join(f"{s}" for s in services))
    elif text == "👨‍⚕️ Shifokorlar":
        await message.answer("Bizning shifokorlarimiz:\n\n" + "\n\n".join(f"{d}" for d in doctors))
    elif text == "📅 Qabulga yozilish":
        await message.answer("Iltimos, ismingizni kiriting:", reply_markup=ReplyKeyboardRemove())
        await state.set_state(Booking.waiting_for_name)
    elif text == "ℹ️ Biz haqimizda":
        await message.answer(
            "Dr. Shoqosimova klinikasi - sifatli va ishonchli tibbiy xizmatlar markazi.\n\n"
            "Bizning maqsadimiz - bemorlarimizga eng yaxshi g'amxo'rlik ko'rsatish."
        )
    else:
        await message.answer("Iltimos, menyudan biror tugmani tanlang.")

async def book_name(message: Message, state: FSMContext):
    await state.update_data(name=message.text)
    await message.answer("Telefon raqamingizni kiriting:")
    await state.set_state(Booking.waiting_for_phone)

async def book_phone(message: Message, state: FSMContext):
    phone = (message.text or "").strip()
    # Validate Uzbekistan phone format +998XXXXXXXXX
    if not (phone.startswith('+998') and len(phone) == 13 and phone[1:].isdigit()):
        await message.answer("❌ Telefon raqam noto'g'ri formatda. Iltimos +998901234567 shaklida kiriting.")
        return

    await state.update_data(phone=phone)
    await message.answer("Uchrashuv sanasini kiriting (YYYY-MM-DD, masalan: 2024-07-15):")
    await state.set_state(Booking.waiting_for_date)

async def book_date(message: Message, state: FSMContext):
    txt = (message.text or "").strip()
    try:
        dt = datetime.strptime(txt, "%Y-%m-%d")
        if dt.date() < datetime.now().date():
            await message.answer("❌ Kiritilgan sana o'tgan. Iltimos kelajakdagi sanani kiriting.")
            return
    except Exception:
        await message.answer("❌ Sana noto'g'ri formatda. Iltimos YYYY-MM-DD shaklida kiriting.")
        return

    await state.update_data(date=txt)
    data = await state.get_data()
    await message.answer(
        f"Uchrashuv uchun ma'lumot qabul qilindi:\n"
        f"Ism: {data.get('name')}\nTelefon: {data.get('phone')}\nSana: {data.get('date')}\n\n"
        "Tez orada siz bilan bog'lanamiz. Rahmat!",
        reply_markup=menu_kb,
    )
    await state.clear()

async def cancel_handler(message: Message, state: FSMContext):
    await state.clear()
    await message.answer("Buyurtma bekor qilindi.", reply_markup=menu_kb)

async def main():
    default_props = DefaultBotProperties(parse_mode="HTML")
    bot = Bot(token=TOKEN, default=default_props)
    dp = Dispatcher(storage=MemoryStorage())

    dp.message.register(start_handler, Command(commands=["start", "help"]))
    dp.message.register(
        menu_handler,
        F.text.in_({"🏥 Xizmatlar", "👨‍⚕️ Shifokorlar", "📅 Qabulga yozilish", "ℹ️ Biz haqimizda"}),
    )
    dp.message.register(book_name, Booking.waiting_for_name)
    dp.message.register(book_phone, Booking.waiting_for_phone)
    dp.message.register(book_date, Booking.waiting_for_date)
    dp.message.register(cancel_handler, Command(commands=["cancel"]))

    print("Bot ishga tushdi...")
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())