export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    const { name, email, company, message } = req.body;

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
        const espoResponse = await fetch(`${process.env.ESPOCRM_URL}/api/v1/Lead`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': process.env.ESPOCRM_API_KEY 
            },
            body: JSON.stringify(payload)
        });

        if (!espoResponse.ok) {
            const errorData = await espoResponse.text();
            console.error('Error de EspoCRM:', errorData);
            return res.status(espoResponse.status).json({ error: 'Error al comunicar con el CRM' });
        }

        const data = await espoResponse.json();

        return res.status(200).json({ success: true, leadId: data.id });

    } catch (error) {
        console.error('Error en el servidor:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}