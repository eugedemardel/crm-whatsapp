const { Client, LocalAuth } = require('whatsapp-web.js');
const express = require('express');
const qrcode = require('qrcode');

const app = express();
const port = process.env.PORT || 3000;

let qrCodeData = '';
let clientStatus = 'Iniciando sesión...';

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--no-first-run',
            '--no-zygote',
            '--disable-gpu'
        ],
    }
});

client.on('qr', async (qr) => {
    console.log('QR recibido, generando imagen...');
    try {
        qrCodeData = await qrcode.toDataURL(qr);
        clientStatus = 'Escanea el código QR con tu WhatsApp';
    } catch (err) {
        console.error('Error al generar el QR', err);
    }
});

client.on('ready', () => {
    console.log('¡WhatsApp conectado con éxito!');
    clientStatus = '¡Conectado exitosamente a WhatsApp!';
    qrCodeData = '';
});

client.on('authenticated', () => {
    console.log('Autenticado correctamente.');
    clientStatus = 'Autenticado, cargando sesión...';
});

client.on('auth_failure', (msg) => {
    console.error('Fallo de autenticación', msg);
    clientStatus = 'Error de autenticación. Reinicia el servicio.';
});

app.get('/', (req, res) => {
    res.send(`
        <html>
            <head>
                <title>CRM WhatsApp - Conexión QR</title>
                <meta http-equiv="refresh" content="5">
                <style>
                    body { font-family: Arial, sans-serif; text-align: center; margin-top: 50px; background-color: #f4f4f9; }
                    h1 { color: #075e54; }
                    p { font-size: 18px; color: #333; }
                    .container { background: white; padding: 30px; border-radius: 10px; display: inline-block; box-shadow: 0px 4px 10px rgba(0,0,0,0.1); }
                    img { margin-top: 20px; width: 250px; height: 250px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>CRM WhatsApp Bot</h1>
                    <p><b>Estado:</b> ${clientStatus}</p>
                    ${qrCodeData ? <img src="${qrCodeData}" alt="Código QR WhatsApp"/> : '<p>Si ya está conectado o cargando, espera un momento...</p>'}
                </div>
            </body>
        </html>
    `);
});

app.listen(port, () => {
    console.log(Servidor web corriendo en el puerto ${port});
    client.initialize();
});
