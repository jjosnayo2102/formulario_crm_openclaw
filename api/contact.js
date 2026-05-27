export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { name, email, company, message } = req.body;

    // Tu excelente lógica de separación de nombres se mantiene
    const nameParts = name.trim().split(' ');
    const firstName = nameParts[0] || 'Desconocido';
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(' ') : 'Desconocido';

    const payload = {
        firstName: firstName,
        lastName: lastName,
        emailAddress: email,
        accountName: company,
        description: message 
    };

    try {
        // Ahora le apuntamos a la URL de n8n guardada en tus variables de entorno
        // Ej. N8N_WEBHOOK_URL = https://tu-subdominio.ngrok.app/webhook-test/v1/contact-form
        const n8nResponse = await fetch(process.env.N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!n8nResponse.ok) {
            const errorData = await n8nResponse.text();
            console.error('Error de n8n:', errorData);
            return res.status(n8nResponse.status).json({ error: 'Error al procesar el flujo de automatización' });
        }

        // n8n por defecto responde con un JSON que confirma la recepción
        const data = await n8nResponse.json();

        return res.status(200).json({ success: true, message: 'Datos enviados al flujo correctamente' });

    } catch (error) {
        console.error('Error en el servidor de Vercel:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}