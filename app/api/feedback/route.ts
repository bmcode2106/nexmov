import { NextResponse } from 'next/server';

/**
 * Fungsi ini memformat data dari formulir menjadi pesan yang rapi
 * untuk dikirim ke Telegram.
 *
 * @param body - Objek data yang diterima dari request klien.
 * @returns String pesan yang telah diformat untuk Telegram.
 */
const formatMessageForTelegram = (body: any): string => {
  const { type, name, url, issue, reason, logs, message, email } = body;

  let content = '';

  if (type === 'general') {
    content = `*💬 Umpan Balik Baru*\n\n*Pesan:*\n${message}\n\n*Email:*\n${email || '_Tidak diberikan_'}`;
  } else if (type === 'new-source') {
    content = `*📝 Usulan Sumber Baru*\n\n*Nama:*\n${name}\n\n*URL:*\n${url}\n\n*Alasan:*\n${reason}`;
  } else if (type === 'dead-source') {
    content = `*🐞 Laporan Sumber Rusak*\n\n*Nama:*\n${name}\n\n*Masalah:*\n${issue}\n\n*Log/Info:*\n${logs || '_Tidak ada_'}`;
  } else {
    // Fallback jika tipe tidak dikenali
    content = `*❓ Umpan Balik Tidak Dikenal*\n\n${JSON.stringify(body, null, 2)}`;
  }

  // Telegram MarkdownV2 memerlukan escaping karakter khusus.
  // Ini PENTING agar request tidak gagal.
  const escapedContent = content.replace(/([_{}\[\]()~>#+\-=|.!])/g, '\\$1');
  return escapedContent;
};

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Ambil kredensial dari environment variables
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    // Validasi apakah kredensial ada
    if (!botToken || !chatId) {
      console.error('Telegram Bot Token atau Chat ID tidak diatur di .env.local');
      // Kirim respons error ke klien
      return NextResponse.json(
        { success: false, error: 'Konfigurasi server tidak lengkap' },
        { status: 500 },
      );
    }

    // Siapkan pesan dan URL API Telegram
    const message = formatMessageForTelegram(body);
    const telegramApiUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;

    // Kirim permintaan HTTP POST ke API Bot Telegram menggunakan fetch
    const response = await fetch(telegramApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'MarkdownV2', // Mengizinkan format tebal, miring, dll.
      }),
    });

    const responseData = await response.json();

    // Periksa jika Telegram mengembalikan error
    if (!responseData.ok) {
      console.error('Error dari API Telegram:', responseData);
      throw new Error('Gagal mengirim pesan ke Telegram.');
    }

    // Jika berhasil, kirim respons sukses ke klien
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[FEEDBACK_TELEGRAM_ERROR]', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
